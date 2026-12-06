# UI requirements

## Stage 1: product search

- Build a desktop-first interface for counter staff with React 19.2 and TypeScript. Prioritize fast scanning, useful product information, and few clicks over merchandising.
- Use Vite for development and builds, Node 24 and npm for tooling, and commit `package-lock.json` for reproducible installs.
- The first stage is search only. Staff must be able to search the 38-product Elasticsearch catalog and quickly identify relevant products. Do not add a selected-products list, quantities, filters, saved searches, export, checkout, or order submission in this stage.
- Give search and results the full content width. Place results directly below the search field. Update results as the user types, debounced by 300 ms, and show them in Elasticsearch relevance order.
- Use Elastic Search UI for search state and its Elasticsearch connector. Use a custom query function that follows [`ELASTICSEARCH.md`](ELASTICSEARCH.md). Use Mantine for the visual components and result presentation.
- Use the product `description` as the main result label. Show `sku`, `brand`, and `size` as identifying metadata, with `price` and `in_stock` easy to scan. Keep the presentation compact.
- Clicking a result row expands its full description, category, and unit inline. Clicking it again collapses the details. Keep summary fields visible in both states.
- Provide clear initial, loading, no-results, and error states. Target WCAG 2.2 AA: all controls must work by keyboard, with visible focus and accessible labels, disclosure states, and search status updates.
- Distinguish a failed search from a successful search with no matches. For a failed search, keep the query, show a generic accessible error and retry action, and do not expose raw Elasticsearch error details.
- Use Vitest for focused UI tests as interactions are developed. A full-application end-to-end test suite is later work.

## Later stages

- On desktop, keep search and results on the left and a narrower **Selected products** panel open on the right. On narrow screens, use a **Selected** button with a count to open the list in a drawer.
- Add animations where applicable, loading states, skeletons for initial load
- Bound search request duration and cancel timed-out requests so a stalled search becomes a recoverable error rather than an indefinite loading state.
- Give each result an **Add one** action. Adding a product again increases its quantity. Keep selected products in the results with a text indicator such as **2 in list**. Put quantity edits and removal in the **Selected products** panel.
- Persist the list, and optionally recent searches, in browser storage. On restore, resolve saved SKUs against the current catalog. Use current data for matches. Keep missing entries with saved SKU, brand, and size, label them **Not in catalog**, and offer a **Find similar** action. Do not show stale price or stock as current.
- Put checkbox filters next to the search field, backed by Elasticsearch terms aggregations. Add configurable result fields, saved common searches or filters, and copy/export for the selected list, have all products (paginated) shown on initial load and when search is empty.
- See [`NEXT_STEPS.md`](../NEXT_STEPS.md) for broader follow-up work, including full-app end-to-end tests and productization.
