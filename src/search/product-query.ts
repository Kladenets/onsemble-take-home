import type { estypes } from '@elastic/elasticsearch';
import { WHOLE_VALUE_FIELDS } from './product-index.ts';

const searchableFields = ['description^3', 'brand^2', 'category', 'size^2', 'unit'];

export function buildProductQuery(input: string) {
  const query = input.trim();
  if (!query) return { match_none: {} };

  return {
    bool: {
      minimum_should_match: 1,
      should: [
        { constant_score: { filter: { term: { sku: query } }, boost: 100 } },
        ...WHOLE_VALUE_FIELDS.map((field) => ({
          term: { [`${field}.keyword`]: { value: query, boost: 4 } },
        })),
        { match_phrase: { description: { query, analyzer: 'product_index', boost: 4 } } },
        { match_phrase: { size: { query, analyzer: 'product_index', boost: 2 } } },
        {
          combined_fields: {
            query,
            fields: searchableFields,
            minimum_should_match: '2<75%',
          },
        },
        {
          match: {
            description: {
              query,
              analyzer: 'product_index',
              // The sample's fractions are three characters, so require exact matches for them.
              fuzziness: 'AUTO:4,7',
              minimum_should_match: '2<75%',
              boost: 0.2,
            },
          },
        },
      ],
    },
  } satisfies NonNullable<estypes.QueryDslQueryContainer>;
}
