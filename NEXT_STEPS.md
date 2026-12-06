# Next steps

- Add a multi-product list with quantities. Adding an item again increases its quantity; staff can remove items. Keep selected products in search results and mark them as selected instead of hiding them.
- Add saved-list persistence and exact-SKU reconciliation, with recent-search history if useful. Show current catalog data for matches; retain missing items with saved SKU, brand, and size, marked unavailable.
- Let staff choose which fields appear in results; add checkbox filters using Elasticsearch terms aggregations and save commonly used searches or filters.
- Improve mobile layout and interaction after the desktop workflow works well.
- Add copy/export for the gathered product list.
- If the demo is productized, proxy Elasticsearch through a backend, use scoped credentials, and connect a real product-data source.
- Map the remaining Unicode fraction glyphs. Normalize mixed-number forms like `1-1/2`, `1 1/2`, and `1½` to one token (`1-1/2`). When input is ambiguous, search both interpretations: `2 1/2 elbows` can return both `1/2`-inch and `2-1/2`-inch elbows without assuming a quantity.
- Add cautious size extraction and exact normalized-size filtering for unambiguous inputs.
- Add a bounded search timeout with cancellation so a stalled Elasticsearch request becomes a recoverable UI error instead of leaving the loading indicator running indefinitely.
- Generate 10–15 million unique synthetic products in the sample catalog's style and index them in a separate index in the local Elasticsearch container. Benchmark bulk indexing, storage, and representative search workloads while varying primary-shard counts (including one or two additional shards) and replica settings. On a single-node container replicas stay unassigned, so use a multi-node setup if testing replica allocation or failover.
- Capture search misses as synonym suggestions for human review; never trust them automatically.
- Add a “Find similar products” action for saved items whose SKUs are no longer in the catalog; let users choose replacements rather than silently swapping products.

## CI and deployment

- Add GitHub Actions workflows to build the app and run unit, UI, and Elasticsearch integration tests on pull requests. Require passing checks before merging.
- Add browser end-to-end tests against Elasticsearch for the main search flow, result details, and error recovery. Run them in CI, including automated axe-core checks; complete a manual WCAG 2.2 AA review as well.
- Automate deployment of validated builds once the app is ready to deploy.
