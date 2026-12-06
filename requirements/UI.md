# UI requirements

## Stage 1: product search

- Build a desktop-first React and TypeScript interface for counter staff. Treat this as an internal work tool: prioritize fast scanning, useful product information, and few clicks over promotion or merchandising.
- The first stage is search only. Staff must be able to search the 38-product Elasticsearch catalog and quickly identify relevant products. Do not add a selected-products list, quantities, filters, saved searches, export, checkout, or order submission in this stage.
- Make the search field the main focus of the page, with results directly below it. Update results as the user types, debounced by 300 ms. Show results in Elasticsearch relevance order.
- Use Elastic Search UI for search state and its Elasticsearch connector. Use a custom query function that follows [`ELASTICSEARCH.md`](ELASTICSEARCH.md). Use Mantine for the visual components and result presentation.
- Use the product `description` as the main result label. Show `sku`, `brand`, and `size` as identifying metadata, with `price` and `in_stock` easy to scan. Keep the presentation compact.
- Provide clear initial, loading, no-results, and error states. Meet WCAG accessibility guidance; the search and all interactive elements must work by keyboard, with visible focus and accessible labels/statuses.
- Add focused UI tests as interactions are developed. A full-application end-to-end test suite is not required for this stage.

## Later stages

- Add a multi-product list with quantities. Adding a product again increases its quantity; staff can remove products. Keep selected products in search results and mark them as selected rather than hiding them.
- Persist the list, and optionally recent searches, in browser storage. On restore, resolve saved SKUs against the current catalog. Use current data for matches; retain missing entries with saved SKU, brand, and size, and mark them unavailable without showing stale price or stock as current.
- Explore an expandable product detail view for the full description, `category`, and `unit`; configurable result fields; checkbox filters backed by Elasticsearch terms aggregations; and saved common searches or filters.
- Add copy/export for the gathered list, a user-triggered similar-product search for missing SKUs, and improved mobile layout and interactions.
- See [`NEXT_STEPS.md`](../NEXT_STEPS.md) for broader follow-up work, including full-app end-to-end tests and productization.
