# Elasticsearch requirements

## Goal and scope

- Build the assignment's **Find it fast** demo: help a counter person find products from partial or messy search text.
- Use Elasticsearch locally in the Codespace. No deployment or production setup is required.
- MVP covers only the 38 products in [`sample-data/products.csv`](../sample-data/products.csv). Do not generate a larger catalog or add product-management actions.
- Elasticsearch is the demo's product store and search engine. A separate database is not required.

## Local environment

- Run one local Elasticsearch instance with Elastic Start Local and Docker Compose. Pin Elasticsearch 9.5.1 for both the local demo and Testcontainers. Kibana is optional for inspection.
- Keep the instance private to the Codespace. Do not commit generated Start Local files, credentials, or secrets.
- Use Elastic Search UI's Elasticsearch connector in the browser with a same-origin Vite development proxy. Private Codespaces forwarding blocked a direct Elasticsearch preflight. Forward only `POST` searches on `onsemble-products`; no separate backend service is required.
- Read the per-install `ES_LOCAL_API_KEY` from the ignored `elastic-start-local/.env` file in the development server. Start Local gives this key broad privileges, so keep it in Vite and out of browser code, builds, and Git.
- Document the fresh-clone path: `npm ci`, start local Elasticsearch, seed the catalog, then run the Vite dev server.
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
- Use the Bulk API and check its response for document-level failures. Report success only once the catalog is searchable. A failed seed must not be treated as a complete catalog on the next run.

## Search behavior

- Distinguish a successful zero-hit response from a failed search request. Surface failures to the UI without exposing raw Elasticsearch error details or credentials to the browser.
- The application must explicitly choose search fields; do not rely on Elasticsearch's default fields. Search `description`, `brand`, `category`, `size`, and `unit` as text. Search `sku` as an exact identifier, never fuzzily.
- Support exact whole-value matches for the `keyword` fields as well as analyzed text matches. Keep SKU and other exact-value matching separate from fuzzy matching.
- Use normal analyzed text matching for correctly spelled terms. Allow fuzzy matching on `description` for misspellings, keeping the sample's short fraction terms exact. Rank exact SKU and exact phrase matches above results found only through fuzzy matching.
- Enable `index_prefixes` on `description` and `brand` for 3–12 characters. Add a low-weight `bool_prefix` clause for a final word of 3–12 letters in the same search request. Match earlier terms normally across fields. Keep the existing exact, phrase, synonym, and fuzzy clauses; do not prefix-match SKUs or fractions. Rebuild the index from the unchanged sample CSV to enable indexed prefix lookups.
- Define custom analyzers in the index's `settings.analysis` before creating the index. Add a mapping character filter under `settings.analysis.char_filter` to normalize glyphs before tokenization: `¼` → `1/4`, `½` → `1/2`, `¾` → `3/4`, `⅛` → `1/8`, `⅜` → `3/8`, `⅝` → `5/8`, `⅞` → `7/8`, `×` → `x`, and `″` → `"`.
- Define `product_index` as a custom analyzer using character normalization, the standard tokenizer, and lowercase token filtering. Before tokenization, normalize `/` and `⁄` between digits to `⁄`, dropping spaces around the slash, so fractions stay whole. Define `product_search` using the same base analysis plus the `synonym_graph` token filter.
- Map `description`, `brand`, `category`, `size`, and `unit` as `text` with `product_index` as the index analyzer and `product_search` as the search analyzer. Keep `sku` and each `.keyword` subfield as `keyword`; do not apply fuzzy matching or these text analyzers to them. Analyzer normalization must not change the original `_source` values.
- Put the current synonym candidates in the search-time analyzer: `CU`/`copper`, `ELL`/`elbow`, `PEX-A`/`PEX A`, and `P-TRAP`/`P TRAP`/`PTRAP`. Apply them to the searchable text fields, not identifiers. These are demo assumptions based on the sample, not verified industry definitions; record them in `ASSUMPTIONS.md`.
- For analyzed text search, treat `3 / 4`, `3⁄4`, `3/4 in`, `3/4"`, and `¾` alike without converting units. Exact `keyword` matches compare the original whole value.
- Do not parse search text into typed attributes or apply an exact size filter in the MVP. Keep the complete user query available to text search; ambiguous or incomplete input must not be guessed into filters.
- Future work: bound search request duration and cancel timed-out requests so a stalled request cannot leave the UI loading indefinitely.

## Testing

- Use Vitest for unit and integration tests. Keep unit tests independent of Docker. Cover CSV conversion (including literal inch marks in `size`), SKU validation, and query construction.
- Use `@testcontainers/elasticsearch` for integration tests. Start a disposable Elasticsearch instance with the same version, index mapping, and analyzer settings as the local demo. Exercise the same query builder as the UI. Do not rely on a developer's running Elasticsearch instance.
- Load the actual 38 product records from the sample CSV into the test index using the same seed and mapping setup as the app. Keep expected SKUs in the curated query cases; do not substitute generated or separately copied product records.
- Verify index creation, field mappings, numeric conversion, document count, and unique SKU handling. Verify that seeding creates a missing index and leaves an existing index unchanged.
- Use a curated query set where each case names the expected product SKU(s). Cover exact SKU, exact field value, exact description phrase, a misspelling, each configured synonym group, and Unicode-to-ASCII glyph equivalents. Assert the expected SKU is the top result for unambiguous cases, and that exact matches rank above fuzzy-only matches.
- Verify the assignment's `3/4 in` and `¾` searches find the same product in context.
- Verify description and brand prefixes (`copp`, `muell`) and a final-word prefix with preceding terms in another field (`NIBCO valv`). Keep the existing top-result checks for exact SKU, synonyms, and fractions.
- Verify that fuzzy matching does not apply to SKU or exact `keyword` fields.
- Use Elasticsearch's `_analyze` API to test both custom analyzers: glyph-equivalent fractions must produce the same single term, and synonyms must expand only in the search analyzer. Verify that `1/2` does not match the 2-inch quarter bend.
- Full-application end-to-end tests are not required for the MVP.

## Reference

- [Create a custom analyzer](https://www.elastic.co/docs/manage-data/data-store/text-analysis/create-custom-analyzer)
- [Elastic Search UI](https://www.elastic.co/docs/reference/search-ui)
- [Elasticsearch connector for Search UI](https://www.elastic.co/docs/reference/search-ui/api-connectors-elasticsearch)
- [Elastic Start Local](https://github.com/elastic/start-local)
