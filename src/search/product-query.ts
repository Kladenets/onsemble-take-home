import type { estypes } from '@elastic/elasticsearch';
import { PRODUCT_PREFIX_LENGTHS, WHOLE_VALUE_FIELDS } from './product-index.ts';

const searchableFields = ['description^3', 'brand^2', 'category', 'size^2', 'unit'];

function buildPrefixClause(query: string) {
  const lastWord = /(?:^|\s)(\p{L}+)$/u.exec(query);
  if (!lastWord) return;

  const prefix = lastWord[1];
  const length = Array.from(prefix).length;
  if (length < PRODUCT_PREFIX_LENGTHS.min_chars || length > PRODUCT_PREFIX_LENGTHS.max_chars) return;

  const earlierTerms = query.slice(0, lastWord.index);
  return {
    bool: {
      must: {
        multi_match: {
          query: prefix,
          type: 'bool_prefix',
          fields: ['description', 'brand'],
          analyzer: 'product_index',
        },
      },
      ...(earlierTerms && {
        // Earlier words still match across fields, including brand and description.
        filter: { combined_fields: { query: earlierTerms, fields: searchableFields, operator: 'and' } },
      }),
      boost: 0.5,
    },
  } satisfies NonNullable<estypes.QueryDslQueryContainer>;
}

export function buildProductQuery(input: string) {
  const query = input.trim();
  if (!query) return { match_none: {} };

  const prefixClause = buildPrefixClause(query);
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
        ...(prefixClause ? [prefixClause] : []),
      ],
    },
  } satisfies NonNullable<estypes.QueryDslQueryContainer>;
}
