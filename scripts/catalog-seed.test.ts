import { describe, expect, it } from 'vitest';
import { parseProducts, readSampleProducts } from './catalog-seed.ts';

const header = 'sku,description,brand,category,size,unit,price,in_stock';
const product = 'SKU-1,TEST PRODUCT,Brand,Fittings,1/2",EA,1.25,10';

describe('catalog CSV', () => {
  it('preserves the sample inch marks and parses stock and price as numbers', async () => {
    const products = await readSampleProducts();
    expect(products).toHaveLength(38);
    expect(products.find(({ sku }) => sku === 'BC-AS-050')).toMatchObject({
      size: '1/2" x 3/8"',
      price: 9.85,
      in_stock: 120,
    });
  });

  it('rejects duplicate and blank SKUs before indexing', () => {
    expect(() => parseProducts(`${header}\n${product}\n${product}`)).toThrow('Duplicate SKU: SKU-1');
    expect(() => parseProducts(`${header}\n${product.replace('SKU-1', ' ')}`)).toThrow('missing its SKU');
  });

  it('rejects invalid numeric fields', () => {
    expect(() => parseProducts(`${header}\n${product.replace('1.25', 'no price')}`)).toThrow('Invalid price');
    expect(() => parseProducts(`${header}\n${product.replace(',10', ',1.5')}`)).toThrow('Invalid stock');
  });
});
