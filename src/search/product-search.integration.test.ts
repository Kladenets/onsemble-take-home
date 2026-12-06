import { Client } from '@elastic/elasticsearch';
import { ElasticsearchContainer, type StartedElasticsearchContainer } from '@testcontainers/elasticsearch';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { readSampleProducts, seedProducts } from '../../scripts/catalog-seed.ts';
import { ELASTICSEARCH_VERSION, PRODUCT_INDEX, type Product } from './product-index.ts';
import { buildProductQuery } from './product-query.ts';

let container: StartedElasticsearchContainer | undefined;
let client: Client;
let products: Product[];

beforeAll(async () => {
  const started = await new ElasticsearchContainer(`docker.elastic.co/elasticsearch/elasticsearch:${ELASTICSEARCH_VERSION}`)
    .withEnvironment({ ES_JAVA_OPTS: '-Xms512m -Xmx512m' })
    .start();
  container = started;
  client = new Client({
    node: started.getHttpUrl(),
    auth: { username: started.getUsername(), password: started.getPassword() },
  });
  products = await readSampleProducts();
  expect(await seedProducts(client, products)).toBe('created');
}, 150_000);

afterAll(async () => {
  try {
    await client?.close();
  } finally {
    await container?.stop();
  }
}, 30_000);

async function searchSkus(text: string): Promise<string[]> {
  const response = await client.search<Product>({ index: PRODUCT_INDEX, query: buildProductQuery(text), size: 38 });
  return response.hits.hits.map((hit) => hit._source!.sku);
}

async function analyze(analyzer: string, text: string): Promise<string[]> {
  const result = await client.indices.analyze({ index: PRODUCT_INDEX, analyzer, text });
  return (result.tokens ?? []).map(({ token }) => token);
}

it('creates the explicit mapping and indexes 38 searchable products with numeric fields', async () => {
  const mappings = (await client.indices.getMapping({ index: PRODUCT_INDEX }))[PRODUCT_INDEX].mappings;
  expect(mappings).toMatchObject({
    dynamic: 'strict',
    properties: {
      sku: { type: 'keyword' },
      description: {
        type: 'text', analyzer: 'product_index', search_analyzer: 'product_search',
        index_prefixes: { min_chars: 3, max_chars: 12 },
      },
      brand: { type: 'text', index_prefixes: { min_chars: 3, max_chars: 12 } },
      size: { type: 'text', fields: { keyword: { type: 'keyword' } } },
      price: { type: 'scaled_float', scaling_factor: 100 },
      in_stock: { type: 'integer' },
    },
  });
  expect(await client.count({ index: PRODUCT_INDEX })).toMatchObject({ count: 38 });
  const entry = await client.get<Product>({ index: PRODUCT_INDEX, id: 'BC-AS-050' });
  expect(entry._source).toMatchObject({ size: '1/2" x 3/8"', price: 9.85, in_stock: 120 });
});

it('leaves a complete existing catalog unchanged on reseed', async () => {
  const changed = products.map((product) => ({ ...product, in_stock: 0 }));
  expect(await seedProducts(client, changed)).toBe('existing');
  const entry = await client.get<Product>({ index: PRODUCT_INDEX, id: 'BC-AS-050' });
  expect(entry._source?.in_stock).toBe(120);
});

it.each([
  ['CU-L-075-10', 'CU-L-075-10'],
  ['COPPER TUBE TYPE L 3/4 X 10FT', 'CU-L-075-10'],
  ['coupilng w/stop', 'CU-CPL-075'],
  ['copper 90 elbow 3/4', 'CU-90-075'],
  ['pex a tubing red', 'PEXA-050-R100'],
  ['ptrap', 'PVC-PT-150'],
  ['p trap', 'PVC-PT-150'],
  ['angle stop ½″×⅜″', 'BC-AS-050'],
  ['NIBCO ball valve 3/4 in', 'NIB-BV-075'],
  ['NIBCO ball valve 3 / 4 in', 'NIB-BV-075'],
  ['NIBCO ball valve ¾', 'NIB-BV-075'],
  ['SharkBite 3/4 elbow', 'SB-U256LF'],
])('finds the expected product for %s', async (text, expectedSku) => {
  const skus = await searchSkus(text);
  expect(skus[0]).toBe(expectedSku);
});

it('finds all exact BrassCraft brand matches', async () => {
  expect(await searchSkus('BrassCraft')).toEqual(expect.arrayContaining(['BC-AS-050', 'BC-FS-12', 'BC-TS-12', 'BC-WH-075-18']));
});

it('can match a brand and a description term in the same query', async () => {
  expect(await searchSkus('SharkBite elbow')).toEqual(expect.arrayContaining(['SB-U248LF', 'SB-U256LF']));
});

it('ranks copper prefix matches ahead of unrelated description typos for copp', async () => {
  const skus = await searchSkus('copp');
  expect(skus.slice(0, 5)).toEqual(expect.arrayContaining([
    'CU-L-050-10', 'CU-L-075-10', 'CU-M-075-10', 'CU-L-100-10', 'STRAP-CU-075',
  ]));
});

it('finds Mueller products for the brand prefix muell', async () => {
  expect(await searchSkus('muell')).toEqual(expect.arrayContaining([
    'CU-L-050-10', 'CU-L-075-10', 'CU-M-075-10', 'CU-L-100-10',
  ]));
});

it('matches earlier words across fields before completing the final word', async () => {
  const skus = await searchSkus('NIBCO valv');
  expect(skus.sort()).toEqual(['NIB-BV-050', 'NIB-BV-075']);
});

it('ranks exact terms above a fuzzy-only hit and never fuzzes an SKU', async () => {
  const skus = await searchSkus('tape');
  expect(skus[0]).toBe('PTFE-520');
  expect(skus).toContain('CU-L-050-10'); // TYPE is a fuzzy-only description match.
  expect(await searchSkus('OAT-30883')).toEqual([]);
});

it.each(['product_index', 'product_search'])('keeps normalized fractions whole in %s', async (analyzer) => {
  expect(await analyze(analyzer, '½″×⅜″')).toEqual(['1⁄2', 'x', '3⁄8']);
  expect(await analyze(analyzer, '1/2" x 3/8"')).toEqual(['1⁄2', 'x', '3⁄8']);
  expect(await analyze(analyzer, '1 / 2')).toEqual(['1⁄2']);
  expect(await analyze(analyzer, '3/4 in')).toEqual(['3⁄4']);
  expect(await analyze(analyzer, '¾')).toEqual(['3⁄4']);
  expect(await analyze(analyzer, '1 ⁄ 2')).toEqual(['1⁄2']);
});

it('keeps standard token boundaries for decimals and punctuation within words', async () => {
  expect(await analyze('product_index', '3.14 O’RING PTFE_TAPE')).toEqual(['3.14', 'o’ring', 'ptfe_tape']);
});

it('does not match unrelated dimensions or fuzz one sample fraction into another', async () => {
  const skus = await searchSkus('1/2');
  expect(skus).toContain('CU-L-050-10');
  expect(skus).not.toContain('PVC-QB-200'); // A 2-inch quarter bend, with 1/4 in its description.
});

it('expands synonyms only during search analysis', async () => {
  expect(await analyze('product_index', 'CU ELL')).toEqual(['cu', 'ell']);
  expect(await analyze('product_search', 'CU ELL')).toEqual(
    expect.arrayContaining(['cu', 'copper', 'ell', 'elbow']),
  );
  expect(await analyze('product_search', 'ptrap')).toEqual(expect.arrayContaining(['p', 'trap', 'ptrap']));
});

it('cleans up a failed initial bulk load so the next seed can succeed', async () => {
  await client.indices.delete({ index: PRODUCT_INDEX });
  const invalidProduct = { ...products[0], unexpected: 'rejected by the strict mapping' };
  await expect(seedProducts(client, [invalidProduct, ...products.slice(1)])).rejects.toThrow('Bulk indexing failed');
  expect(await client.indices.exists({ index: PRODUCT_INDEX })).toBe(false);
  expect(await seedProducts(client, products)).toBe('created');
});
