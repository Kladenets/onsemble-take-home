import type { estypes } from '@elastic/elasticsearch';

export const ELASTICSEARCH_VERSION = '9.5.1';
export const PRODUCT_INDEX = 'onsemble-products';
export const PRODUCT_PREFIX_LENGTHS = { min_chars: 3, max_chars: 12 };

export interface Product {
  sku: string;
  description: string;
  brand: string;
  category: string;
  size: string;
  unit: string;
  price: number;
  in_stock: number;
}

export const WHOLE_VALUE_FIELDS = ['brand', 'category', 'size', 'unit'] as const;

const productText = {
  type: 'text',
  analyzer: 'product_index',
  search_analyzer: 'product_search',
} satisfies estypes.MappingTextProperty;

const productTextWithKeyword = {
  ...productText,
  fields: { keyword: { type: 'keyword' } },
} satisfies estypes.MappingTextProperty;

const textAnalysis = {
  type: 'custom',
  char_filter: ['product_glyphs', 'fraction_spacing', 'inch_notation', 'dimension_separator'],
  tokenizer: 'standard',
} satisfies estypes.AnalysisCustomAnalyzer;

export const productIndexDefinition = {
  settings: {
    number_of_shards: 1,
    number_of_replicas: 0,
    analysis: {
      char_filter: {
        product_glyphs: {
          type: 'mapping',
          mappings: [
            '¼ => 1/4', '½ => 1/2', '¾ => 3/4', '⅛ => 1/8',
            '⅜ => 3/8', '⅝ => 5/8', '⅞ => 7/8', '× => x', '″ => "',
          ],
        },
        fraction_spacing: {
          type: 'pattern_replace',
          // The standard tokenizer keeps digits joined by the Unicode fraction slash.
          pattern: '(?<=\\d)\\h*[/⁄]\\h*(?=\\d)',
          replacement: '⁄',
        },
        inch_notation: {
          type: 'pattern_replace',
          pattern: '(?i)(?<=\\d)\\s*(?:in(?:ch(?:es)?)?\\b|")',
          replacement: ' ',
        },
        dimension_separator: {
          type: 'pattern_replace',
          pattern: '(?i)(?<=\\d)\\s*x\\s*(?=\\d)',
          replacement: ' x ',
        },
      },
      filter: {
        product_synonyms: {
          type: 'synonym_graph',
          synonyms: ['cu, copper', 'ell, elbow', 'pex-a, pex a', 'p-trap, p trap, ptrap'],
        },
      },
      analyzer: {
        product_index: { ...textAnalysis, filter: ['lowercase'] },
        product_search: { ...textAnalysis, filter: ['lowercase', 'product_synonyms'] },
      },
    },
  },
  mappings: {
    dynamic: 'strict',
    properties: {
      sku: { type: 'keyword' },
      description: { ...productText, index_prefixes: PRODUCT_PREFIX_LENGTHS },
      brand: { ...productTextWithKeyword, index_prefixes: PRODUCT_PREFIX_LENGTHS },
      category: productTextWithKeyword,
      size: productTextWithKeyword,
      unit: productTextWithKeyword,
      price: { type: 'scaled_float', scaling_factor: 100 },
      in_stock: { type: 'integer' },
    },
  },
} satisfies Omit<estypes.IndicesCreateRequest, 'index'>;
