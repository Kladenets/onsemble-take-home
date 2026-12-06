# UI scratch

Loose thoughts and questions for the UI. This is brainstorming, not settled requirements. Keep rough notes here; distill decisions into a focused UI requirements file later.

## Current direction

- “Find it fast”: search the small product catalog and help get to a confident order faster.
- Desktop-first. Likely used by counter staff while helping a customer; mobile should still be usable.
- the first stage of the MVP should really just be a search bar that is able to use elastic search to effectively search products and handle the variables we identified from the assignment and already laid out in the elasticsearch requirements. everything else is future work really.
- Overall app idea: search products and gather several into a list, with no checkout or order submission. First UI stage is just effective product search; the list comes later.
- Later, keep selected products and possibly recent searches in browser storage. When restoring a list, look up each saved SKU in Elasticsearch. Use current catalog details when found; keep missing products visible with saved SKU, brand, and size, and mark them unavailable.
- A “find similar product” action for retired SKUs is a possible later feature, not an automatic replacement.
- the UI should be simple, comply with accessibility WCAG guidelines (so also keyboard navigable), and the search should be the main component on the page
- I'm assuming that this page is used mostly internally, and so is less about conversion, advertising, highlighting products and more about usability, maximizing accessible information on the screen without being overwhelming, and minimizing the amount of clicks in a standard workflow for the employees
- for future work, it would be great to be able to control what fields are shown in the search results, use elasticsearch terms aggregation for checkbox filters based on possible values from the data, add the option to save custom filters/search that are used commonly
- list should support quantity when selecting products, and selecting a product to the list should not filter it from the result data, but should add a visual indicator that it has been selected already, like a small color tint to the item in the results pane.
- my vision for later is a full page app, two columns, one with search and results and one with selected items, but I'm not sold on the design. An expandable item detail could show the full description, category, and unit without crowding the result row.

## Things to decide

1. Who operates the UI day to day: staff, customers, or both? - staff
2. Does search update as the user types, or after a Search action? Should recent searches be visible and reusable? - search should update as user types, with a 300 ms debounce. Recent searches are still undecided.
3. What happens when a result is added more than once? Can users edit quantities and remove items? - yes it would just add another quantity, and you should be able to remove items
4. Which fields belong in result rows and the gathered list: SKU, description, brand, category, size, unit, price, stock? - I think sku, brand, size, price, stock. Draft assumption: show description as the main product label so staff can identify a result.
5. If a saved product is missing, which saved details should remain visible? Avoid showing stale price or stock as current. sku, brand, size
6. What does “mobile should still be usable” mean for this counter-first workflow? - don't focus on that much, we probably won't have time, just add it to future work

## Component library direction

- Elasticsearch does have **Search UI**, a React search toolkit with state, components, an Elasticsearch connector, and a custom query hook. It supports search-as-you-type and custom Elasticsearch queries. Elastic recommends proxying requests through a backend rather than exposing Elasticsearch credentials in the browser.
- **Mantine** is a general React component library, independent of Elasticsearch. It has ready-made inputs, buttons, layout, and table components, with accessibility support and CSS-based styling.
- Use Mantine for visual components and Elastic Search UI for search state and the Elasticsearch connector. Keep the search behavior in a custom query function that follows `requirements/ELASTICSEARCH.md`.
- Direct browser access is acceptable for this private, local demo only. The app cannot read a local file from browser code; the development server can read only `ES_LOCAL_API_KEY` from `elastic-start-local/.env` and pass it to Search UI. Start Local's generated key has broad `elastic` privileges and will be visible in browser code, so accept that only for this private sample-data demo. Do not expose the whole `.env`, commit the key, or include it in a production build. CORS must allow the app origin only. For a deployed app, proxy through a backend instead.
- Search UI has a debounce setting for search-as-you-type. Use 300 ms for the initial interaction.
- UI tests can be added alongside the interactions as they are built; no separate exhaustive UI test plan is needed up front. Full-app end-to-end tests remain future work.

