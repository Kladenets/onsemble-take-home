import { expect, it } from 'vitest';
import { buildProductQuery } from './product-query.ts';

it('does not search a blank query', () => {
  expect(buildProductQuery('  ')).toEqual({ match_none: {} });
});

it('keeps exact whole-value clauses separate from description fuzziness', () => {
  const query = buildProductQuery(' CU-L-075-10 ');
  expect(query.bool?.should).toEqual(expect.arrayContaining([
    expect.objectContaining({
      constant_score: expect.objectContaining({ filter: { term: { sku: 'CU-L-075-10' } } }),
    }),
    { term: { 'brand.keyword': { value: 'CU-L-075-10', boost: expect.any(Number) } } },
  ]));
  const fuzzyClauses = (query.bool?.should as object[]).filter((clause) => JSON.stringify(clause).includes('fuzziness'));
  expect(fuzzyClauses).toEqual([
    { match: { description: expect.objectContaining({ query: 'CU-L-075-10', fuzziness: 'AUTO:4,7' }) } },
  ]);
});
