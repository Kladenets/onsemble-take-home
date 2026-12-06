# Elasticsearch requirements

## Goal and scope

- Build the assignment's **Find it fast** demo: help a counter person find products from partial or messy search text.
- Use Elasticsearch locally in the Codespace. No deployment or production setup is required.
- MVP covers only the 38 products in [`sample-data/products.csv`](../sample-data/products.csv). Do not generate a larger catalog or add product-management actions.
- Elasticsearch is the demo's product store and search engine. A separate database is not required.

## Local environment

- Run one local Elasticsearch instance with Elastic Start Local in the Codespace. Kibana may be used to inspect data and test analyzers.
- Keep the instance private to the Codespace. Do not commit generated Start Local files, credentials, or secrets.
- Elasticsearch Basic features must be sufficient; do not depend on trial-only features.

## Product index and data

- Create one `onsemble-products` index for the sample catalog, with one primary shard and zero replicas.
- Use an explicit mapping with `dynamic: strict`, so unexpected fields and types fail visibly.
- Map the CSV fields as follows:

  | Field | Mapping and purpose |
  | --- | --- |
  | `sku` | `keyword`; exact identifier and deterministic document ID. |
  | `description` | Analyzed `text` for product search. |
  | `brand`, `category`, `size`, `unit` | Analyzed `text` for search, with `keyword` subfields for exact whole-value matches. |
  | `price` | `scaled_float` with scaling factor 100. |
  | `in_stock` | `integer`. |

- Preserve source strings for display. Parse `price` and `in_stock` as numbers. Do not infer product attributes the CSV does not provide; `size` may contain dimensions, quantities, or labels such as `Standard`.
- Validate that SKUs are unique before indexing and use each SKU as its document ID.
- Seed only when the index does not exist. If it exists, leave it unchanged. A seed run must not duplicate or update products.
- Use the Bulk API and check its response for document-level failures.

## Search behavior

- The application must explicitly choose search fields; do not rely on Elasticsearch's default fields. Search `description`, `brand`, `category`, `size`, and `unit` as text. Search `sku` as an exact identifier, never fuzzily.
- Support exact whole-value matches for the `keyword` fields as well as analyzed text matches. Keep SKU and other exact-value matching separate from fuzzy matching.
- Use normal analyzed text matching for correctly spelled terms. Also allow fuzzy matching on `description` for misspellings. Rank exact SKU and exact phrase matches above results found only through fuzzy matching.
- Configure the current synonym candidates as search-time synonym rules: `CU`/`copper`, `ELL`/`elbow`, `PEX-A`/`PEX A`, and `P-TRAP`/`P TRAP`/`PTRAP`. Apply them to relevant searchable text fields, not identifiers. These are demo assumptions based on the sample, not verified industry definitions; record them in `ASSUMPTIONS.md`.
- Normalize common Unicode forms in both indexed text and queries so they can match the sample's ASCII forms. Support the common fraction glyphs `¼`, `½`, `¾`, `⅛`, `⅜`, `⅝`, and `⅞`, plus `×` as `x` and `″` as `"`. Preserve original source values for display.
- Do not parse search text into typed attributes or apply an exact size filter in the MVP. Keep the complete user query available to text search; ambiguous or incomplete input must not be guessed into filters.

## Verification

- Add a small, curated search test set using the sample catalog. Cover exact SKU, exact field values, exact description phrases, a misspelling, each configured synonym group, and Unicode-to-ASCII glyph equivalents.
- Verify that exact matches rank above fuzzy-only matches and that fuzzy matching does not affect SKU or exact field-value matching.
- Use Elasticsearch's analyzer inspection tools as needed to verify punctuation, synonyms, and glyph normalization.
