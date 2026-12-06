import { readFile } from 'node:fs/promises';
import { errors, type Client, type estypes } from '@elastic/elasticsearch';
import { parse } from 'csv-parse/sync';
import { PRODUCT_INDEX, productIndexDefinition, type Product } from '../src/search/product-index.ts';

const sampleFile = new URL('../sample-data/products.csv', import.meta.url);
const csvFields = ['sku', 'description', 'brand', 'category', 'size', 'unit', 'price', 'in_stock'];

export function parseProducts(csv: string): Product[] {
  const rows = parse(csv, {
    bom: true,
    columns: (header: string[]) => {
      if (header.length !== csvFields.length || csvFields.some((field, index) => field !== header[index])) {
        throw new Error(`Expected CSV columns: ${csvFields.join(', ')}`);
      }
      return header;
    },
    // The supplied CSV contains unquoted values such as 1/2" x 3/8".
    relax_quotes: true,
    skip_empty_lines: true,
  }) as Array<Omit<Product, 'price' | 'in_stock'> & { price: string; in_stock: string }>;

  if (rows.length === 0) throw new Error('The product CSV contains no records');

  const seen = new Set<string>();
  return rows.map((row) => {
    const sku = row.sku.trim();
    if (!sku) throw new Error('A product is missing its SKU');
    if (seen.has(sku)) throw new Error(`Duplicate SKU: ${sku}`);
    seen.add(sku);

    const price = Number(row.price);
    const in_stock = Number(row.in_stock);
    if (!/^\d+(?:\.\d{1,2})?$/.test(row.price) || !Number.isFinite(price)) {
      throw new Error(`Invalid price for ${sku}: ${row.price}`);
    }
    if (!/^\d+$/.test(row.in_stock) || in_stock > 2_147_483_647) {
      throw new Error(`Invalid stock for ${sku}: ${row.in_stock}`);
    }
    return { ...row, sku, price, in_stock };
  });
}

export async function readSampleProducts(): Promise<Product[]> {
  return parseProducts(await readFile(sampleFile, 'utf8'));
}

export async function seedProducts(client: Client, products: Product[]): Promise<'created' | 'existing'> {
  async function checkCatalogCount() {
    const { count } = await client.count({ index: PRODUCT_INDEX });
    if (count !== products.length) {
      throw new Error(`${PRODUCT_INDEX} has ${count} searchable products; expected ${products.length}`);
    }
  }

  if (await client.indices.exists({ index: PRODUCT_INDEX })) {
    await checkCatalogCount();
    return 'existing';
  }

  try {
    await client.indices.create({ index: PRODUCT_INDEX, ...productIndexDefinition });
  } catch (error) {
    if (!(error instanceof errors.ResponseError) || error.body.error?.type !== 'resource_already_exists_exception') {
      throw error;
    }
    await checkCatalogCount();
    return 'existing';
  }

  try {
    const operations = products.flatMap<estypes.BulkOperationContainer | Product>((product) => [
      { create: { _id: product.sku } },
      product,
    ]);
    const result = await client.bulk({ index: PRODUCT_INDEX, operations, refresh: 'wait_for' });
    if (result.errors) {
      const failures = result.items.flatMap(({ create }) =>
        create?.error ? [`${create._id}: ${create.error.reason}`] : [],
      );
      throw new Error(`Bulk indexing failed: ${failures.join('; ')}`);
    }
    await checkCatalogCount();
  } catch (error) {
    // Roll back only an index created by this seed run.
    try {
      await client.indices.delete({ index: PRODUCT_INDEX }, { ignore: [404] });
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], `Seeding failed and could not clean up ${PRODUCT_INDEX}`);
    }
    throw error;
  }

  return 'created';
}
