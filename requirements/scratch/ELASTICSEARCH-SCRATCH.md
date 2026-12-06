# Elasticsearch requirements scratch notes

Working requirements and decisions for the product search demo. This is a learning project and a record of the current direction, not a production deployment plan. Some details are intentionally provisional until broader product data and representative searches are available.

## What we are building

- Implement the assignment's **Find it fast** idea: a small search UI over product data that helps a counter person find the right product from partial, messy descriptions.
- Learn Elasticsearch through a local-only demo. Nothing needs to be deployed, including to a development environment.
- Prioritize a working search experience over a large catalog. The assignment's timebox is about two hours; generating millions of products is optional if time allows.

## Local Elasticsearch environment

- Run one Elasticsearch instance in the Codespace using Docker-in-Docker and Elastic's `start-local` tooling. Start Local also provides Kibana for local inspection.
- Use the Codespaces devcontainer's Docker-in-Docker, Compose, and Buildx support. Ports 9200 (Elasticsearch) and 5601 (Kibana) are forwarded.
- Start Local is for local testing, not production. Keep the forwarded ports private; do not expose this instance as a public service.
- Start Local's documented installer is `curl -fsSL https://elastic.co/start-local | sh`. It creates an `elastic-start-local/` directory with Compose files and generated credentials. That directory must remain ignored by Git.
- The Elasticsearch Basic license is sufficient; trial-only features are not required. Start Local normally enables a 30-day trial and then switches to Basic. If Basic is desired immediately, activate Basic through Elasticsearch's license API after startup.
- The Codespace target discussed is 2 cores / 8 GB RAM, subject to availability. Treat it as a starting point, not a guarantee that a given dataset size or ingestion rate will fit. Measure actual memory, disk use, and performance.
- The Codespace's `OPENROUTER_API_KEY` is for OpenCode only; it is unrelated to Elasticsearch and must not be put in product documents or committed files.

## Data and indices

- Use one Elasticsearch instance with two separate indices:
  - An index for the 38 products in the uploaded Onsemble sample at [`products.csv`](../products.csv).
  - A separate, optional index for generated products, potentially millions if there is enough time and the Codespace can handle it.
- Create each index with one primary shard and zero replicas. This means two primary shards total across the two indices, not one shared shard. These settings are chosen when creating each index; changing shard count later generally means reindexing into a new index. Replica count can be changed later.
- Elasticsearch is the likely source of truth for this read-only demo; PostgreSQL is not currently required. There is no need to fetch product details from another database after a search result is found. Revisit this only if project behavior needs a separate durable source.
- Do not provide UI actions for adding or deleting products. The seed/bootstrap process may create the initial data, but normal use searches the existing catalog.
- Both indices must use the same product field structure and Elasticsearch mapping, based on the uploaded CSV. The generated index changes the records, not the schema.
- Keep original source labels/descriptions for display. Do not invent unsupported product attributes or assume that every `size` value is a nominal pipe dimension: the sample includes values such as `1/2" x 3/8"`, `1 lb`, `2 gal`, and `Standard`.
- Keep generated products isolated from the company-provided product index so synthetic results cannot pollute the assignment's real sample.

### Sample CSV fields and mapping

The sample has 38 records and eight columns. None of the sample fields are empty. CSV parsers return every value as a string, so the seed/importer must convert `price` and `in_stock` to numbers before indexing.

| CSV field | Example | Elasticsearch representation |
| --- | --- | --- |
| `sku` | `CU-L-050-10` | `keyword`; exact identifier and deterministic document `_id` (validate uniqueness when seeding; the current sample has 38 unique SKUs). |
| `description` | `COPPER TUBE TYPE L 1/2 X 10FT` | `text`; analyzed for product searches. |
| `brand` | `Mueller` | `text` with a `keyword` subfield for full-text search and exact filtering. |
| `category` | `Copper Pipe` | `text` with a `keyword` subfield for search and category filtering. |
| `size` | `1/2"` or `1/2" x 3/8"` | `text` with a `keyword` subfield; also add a derived `size_normalized` `keyword` field for canonicalized size-string matching. |
| `unit` | `EA (10 ft stick)` | `text` with a `keyword` subfield for search and exact filtering. |
| `price` | `18.40` | `scaled_float` with a scaling factor of 100, matching the sample's two-decimal values. |
| `in_stock` | `142` | `integer`. |

Example indexed document based on the first CSV row (with `price` and `in_stock` converted to JSON numbers and the derived normalized field added):

```json
{
  "sku": "CU-L-050-10",
  "description": "COPPER TUBE TYPE L 1/2 X 10FT",
  "brand": "Mueller",
  "category": "Copper Pipe",
  "size": "1/2\"",
  "size_normalized": "1/2\"",
  "unit": "EA (10 ft stick)",
  "price": 18.4,
  "in_stock": 142
}
```

Use the same mapping body below when creating `onsemble-products` and `generated-products`; only change the index name. The mappings are explicit and strict so unexpected fields or incompatible imported types fail visibly instead of being silently added.

```http
PUT /onsemble-products
{
  "settings": {
    "number_of_shards": 1,
    "number_of_replicas": 0,
    "analysis": {
      "char_filter": {
        "fraction_glyphs": {
          "type": "mapping",
          "mappings": [
            "¼ => 1/4",
            "½ => 1/2",
            "¾ => 3/4",
            "⅛ => 1/8",
            "⅜ => 3/8",
            "⅝ => 5/8",
            "⅞ => 7/8"
          ]
        }
      },
      "filter": {
        "product_synonyms": {
          "type": "synonym_graph",
          "synonyms": [
            "cu, copper",
            "ell, elbow",
            "pex-a, pex a",
            "p-trap, p trap, ptrap"
          ]
        }
      },
      "analyzer": {
        "product_text": {
          "type": "custom",
          "char_filter": ["fraction_glyphs"],
          "tokenizer": "standard",
          "filter": ["lowercase"]
        },
        "product_search": {
          "type": "custom",
          "char_filter": ["fraction_glyphs"],
          "tokenizer": "standard",
          "filter": ["lowercase", "product_synonyms"]
        }
      }
    }
  },
  "mappings": {
    "dynamic": "strict",
    "properties": {
      "sku": { "type": "keyword" },
      "description": {
        "type": "text",
        "analyzer": "product_text",
        "search_analyzer": "product_search"
      },
      "brand": {
        "type": "text",
        "analyzer": "product_text",
        "fields": { "keyword": { "type": "keyword" } }
      },
      "category": {
        "type": "text",
        "analyzer": "product_text",
        "fields": { "keyword": { "type": "keyword" } }
      },
      "size": {
        "type": "text",
        "analyzer": "product_text",
        "fields": { "keyword": { "type": "keyword" } }
      },
      "size_normalized": { "type": "keyword" },
      "unit": {
        "type": "text",
        "analyzer": "product_text",
        "fields": { "keyword": { "type": "keyword" } }
      },
      "price": { "type": "scaled_float", "scaling_factor": 100 },
      "in_stock": { "type": "integer" }
    }
  }
}
```

For the second index, create `PUT /generated-products` with the same settings and mappings. Keep the eight CSV fields in each document; `size_normalized` is the one additional derived search field, generated consistently for both datasets.

### Mapping and analyzer terminology

Elasticsearch uses “mapping” in two related but distinct ways:

- The **index mapping**, under the request's `"mappings"` section, is the index schema. It defines field types and options, such as `sku` as `keyword` and `description` as `text`.
- An **analyzer**, defined under index `"settings"` → `"analysis"`, processes text through character filters, a tokenizer, and token filters. `product_text` replaces fraction glyphs before tokenization and lowercases tokens at index time. `product_search` applies those same steps plus the synonym graph at search time.
- A **mapping character filter** is the character-filter type `"mapping"` in the analyzer settings. It performs literal replacements such as `¼ => 1/4`; it is not the index's field mapping.

The field mapping connects a text field to its analyzers: `description` is `text`, indexes with `"analyzer": "product_text"`, and searches with `"search_analyzer": "product_search"`. A `keyword` field such as `sku` is exact-value data and is not processed by these text analyzers. Analyzer processing affects indexed/search tokens, not the original `_source` value.

## Seeding and persistence

- Seed the small company dataset first and make it searchable end to end before attempting scale work.
- Validate that `sku` values are unique before using them as document `_id`; the current 38-row sample has unique SKUs. Parse `price` and `in_stock` into JSON numbers; retain the other six source text fields as strings.
- If the generated dataset is implemented, generate documents and index them in bounded batches. Do not build millions of JavaScript objects in memory.
- Use Elasticsearch's Bulk API. Start with one worker and tune batches by request payload size (roughly 5–10 MB is an initial experiment, not a fixed rule). Check every bulk response for per-document failures and report failures explicitly.
- Use deterministic document IDs so a seed can safely be rerun or resumed. Create an index only when needed; do not silently duplicate documents on each app start.
- Keep data in the Start Local Docker volume across ordinary service restarts. Treat removal of the volume or loss of the Codespace as possible data loss; the seed should be repeatable.
- Do not assume 15 million documents will take 3–5 minutes or fit in 1.5–4 GB. Those are unvalidated estimates. Benchmark a representative sample and record indexing throughput, actual index size, memory use, and search latency before deciding on a larger run.

## Search and normalization

- Elasticsearch analyzers normalize and tokenize text; they do not parse a partial user query into typed product attributes. The application must do that parsing.
- Parse the current input as the user types, after a short debounce. Represent the result as a partial query with optional typed fields, remaining text terms, and incomplete or ambiguous parts; do not require a complete product description.
- Apply the same normalization rules to product data and user queries. Use the company data's terminology and verified aliases as the source for mappings.
- The uploaded sample currently writes fractions with ASCII digits (such as `1/2`) and contains no fraction glyphs. Still normalize common glyphs in both the text analyzer and importer/query parser so a glyph search such as `¼` can match an indexed string such as `1/4`.
- The `fraction_glyphs` mapping character filter in the index settings changes analyzed text before tokenization. Because `product_text` is used on `description`, `brand`, `category`, `size`, and `unit`, searches through those fields treat mapped glyphs and their ASCII fraction forms alike.
- The analyzer affects indexed/search tokens only: it does not rewrite Elasticsearch `_source`, nor does it normalize the `keyword` subfields. Preserve `size` as supplied for display, and populate `size_normalized` in the importer by replacing known fraction glyphs, lowercasing, trimming, and collapsing whitespace. Apply the same helper to user input. For example, `¼" x ⅜"` becomes `1/4" x 3/8"`; this is string normalization, not inference of nominal/physical measurement semantics.

The application-side normalization for `size_normalized` and exact size filters should use the same glyph table as the Elasticsearch analyzer:

```ts
const fractionGlyphs: Record<string, string> = {
  "¼": "1/4",
  "½": "1/2",
  "¾": "3/4",
  "⅛": "1/8",
  "⅜": "3/8",
  "⅝": "5/8",
  "⅞": "7/8",
};

function normalizeSize(value: string): string {
  return value
    .replace(/[¼½¾⅛⅜⅝⅞]/g, (glyph) => fractionGlyphs[glyph] ?? glyph)
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}
```

### Synonym candidates from the description sample

The 38 descriptions contain repeated shorthand and catalog-specific codes. Treat this as a discovery list, not as confirmation of each term's meaning. Verify aliases with the product data or a domain reference before adding expansions; some codes distinguish products and must remain exact.

The initial synonym graph in the index settings includes these plausible equivalences found by comparing descriptions:

- `CU` / `COPPER`
- `ELL` / `ELBOW`
- Spelling variants `PEX-A` / `PEX A`
- Spelling variants `P-TRAP` / `P TRAP` / `PTRAP`

Investigate these forms for customer-facing alternatives and add verified equivalents to `product_synonyms`:

| Observed form(s) | Sample context |
| --- | --- |
| `C X C`, `C X MPT` | Copper fitting connection notation; treat each full phrase as context-sensitive, not `C` as a standalone synonym. |
| `MPT`, `FIP`, `COMP`, `SWT`, `HXH`, `HXHXH` | Connection/fitting abbreviations. |
| `SCH40`, `DWV` | Pipe specification/category abbreviations. |
| `W/STOP`, `W/UNION`, `W/HORN` | Repeated slash shorthand in descriptions. |
| `MED` | Cement descriptor (`MED BODY`). |
| `SAFETY-SILV`, `SILV`, `LF`, `SS`, `BC`, `CONN`, `PUSH` | Material, attribute, or product shorthand; verify customer-facing alternatives. |
| `PTFE`, `PEX-A`, `PVC`, `ABS`, `CPVC` | Material/product codes; add full-form aliases only if those terms are used by customers. |
| `BAG/25`, `NO.95` | Package/grade-like identifiers; preserve their exact values and only add verified spelling variants. |

Do not treat every compact token as a synonym. `L` and `M` in `TYPE L` / `TYPE M`, angles such as `90` and `45`, sizes, colors, and material distinctions are product attributes, not interchangeable terms. The quantity/unit forms `10FT`, `100FT`, `12IN`, `18IN`, `520IN`, `8OZ`, `4OZ`, `1LB`, and `2 GAL` should be handled by query/unit normalization so variants like `10 ft` can match; do not make `FT`, `IN`, `OZ`, `LB`, or `GAL` broad synonyms that erase the quantity.

Configure confirmed synonym equivalences in the `synonym_graph` token filter and attach it to the search analyzer only. Comma-separated entries are bidirectional alternatives; use `=>` for a deliberately one-way expansion. Keep the same confirmed synonym rules in both product indices. For example, `"cu, copper"` lets either term search for the other in the description field, while the application's normalized structured filters remain separate. Use Elasticsearch's `_analyze` API to inspect punctuation-heavy forms and test each proposed rule against sample queries before treating it as valid.

- Keep the raw query and product display strings. Only turn a size into a structured exact filter when the input and product data support an unambiguous interpretation; leave ambiguous or incomplete text as a text term rather than guessing.
- Use the explicit mapping above for both indices. Search descriptions and remaining words with analyzed text; use `sku` and keyword subfields for exact SKU/category/brand/unit filters, and `size_normalized` for exact normalized size strings.
- Start with fraction normalization, basic text search, and the initial synonym candidates above. Add more synonym rules or fuzzy matching only when supported by real product terms and tested search cases.
- Fuzzy matching is for descriptions and appropriate aliases, not exact identifiers, SKUs, or size fields. Apply exact structured filters to confidently parsed dimensions and connection attributes.
- Do not assume the flat CSV establishes product-family-specific structured dimensions: the sample has only a general `size` string. Revisit richer nested attributes only if the company data provides them and searches need them.
- Test searches with representative cases from the dataset: partial terms, common misspellings, verified aliases, and equivalent fraction glyph/text forms. A small, curated quality test set is more useful initially than a huge catalog.

## Indexing and performance tuning

- Create index mappings and settings after Start Local is running; Start Local does not decide the number of application indices or their mappings.
- For a large initial bulk load, consider temporarily setting `refresh_interval` to `-1`, explicitly refresh after indexing, then restore a normal interval (for example `1s`). Validate behavior before adopting this optimization for the small catalog.
- Start with the default index codec. Consider `best_compression` only after comparing real disk savings against indexing and query performance.
- If tuning JVM heap, Start Local's generated `.env` uses `ES_LOCAL_JAVA_OPTS` and passes it to Elasticsearch as `ES_JAVA_OPTS`. The default is `-Xms128m -Xmx2g`; a fixed 2 GB heap is only a candidate to benchmark, not a settled requirement. Leave enough memory for the OS, Docker, the app, and filesystem cache.
- Do not choose shard count from a simple one-shard-per-CPU rule. One primary shard per small index is the current simple setup; revisit only with measurements.

## Not decided yet

- Whether the optional generated catalog reaches millions (or the previously discussed 15 million) depends on time, memory, and benchmark results.
- Exact query syntax, ranking weights, and which aliases are valid should be determined from the real catalog and a few representative searches.
- Whether to retain both Elasticsearch and PostgreSQL can be reconsidered if the project later needs a distinct source of truth; current direction is Elasticsearch-only.

## References

- Elastic Start Local: <https://github.com/elastic/start-local>
- GitHub Codespaces billing and included usage: <https://docs.github.com/en/billing/concepts/product-billing/github-codespaces>
