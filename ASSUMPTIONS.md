# Assumptions

Track assumptions made while shaping and building the demo. For each one, note what would change if it proves incorrect.

## A1. Counter staff search in English

- **Assumption:** Counter staff will enter product searches in English.
- **Why:** The initial search experience and normalization rules need a language scope; English is the starting point.
- **If this is wrong:** Support the relevant additional languages, including language-aware query analysis and aliases, and verify that the product catalog contains suitable translated terms.

## A2. Counter tasks often involve multiple products

- **Assumption:** A typical counter task may involve finding several products. The first UI stage focuses on product search; gathering products into a list is later work.
- **Why:** The assignment describes turning a materials list into an order, and counter staff need to collect related items.
- **If this is wrong:** Keep the experience focused on single-item lookup and omit the later selection-list workflow.

## A3. Customers share common product terminology

- **Assumption:** Product sizes and terminology follow industry conventions, and many abbreviations or alternate terms in the catalog are familiar to customers.
- **Why:** Verified aliases and synonyms could help customers find products using their own wording.
- **If this is wrong:** Avoid broad global synonym rules; use catalog- or product-specific aliases, ask clarifying questions, or show results without assuming terms are interchangeable.

## A4. Unknown synonyms should be captured for review

- **Assumption / future feature:** Search may encounter useful terms or synonyms that are not yet in the verified catalog vocabulary. It would be valuable to capture these as candidates for later review.
- **Why:** Search misses and repeated customer wording can reveal gaps in aliases and terminology.
- **If this is wrong:** Do not add a capture workflow. If pursued, treat captured terms as suggestions for a human to review, not as automatically trusted synonym rules; decide what query context to retain and how to handle privacy before collecting it.

## A5. The application is not a public-facing web app

- **Assumption:** Product search would sit inside a private business ordering application. This demo covers product lookup only; staff handle order entry outside the demo.
- **Why:** The assignment is about helping contractors and counter staff prepare orders through Onsemble's ordering workflow.
- **If this is wrong:** Revisit access control, customer identity, public catalog visibility, and whether search needs to work as a standalone product-discovery experience.

## A6. Counter staff are the primary users

- **Assumption:** Staff use the tool at the counter to help customers find products. Customers do not use it to submit orders.
- **Why:** The demo supports an internal counter workflow; staff need to find the right products while helping a customer.
- **If this is wrong:** If customers operate the tool themselves, revisit access, catalog visibility, and the customer-facing workflow. If customers can submit orders, add order review and submission requirements.

## A7. Exporting a gathered product list could be useful

- **Assumption:** Customers or staff may benefit from exporting or copying a selected list of products after search, especially if customers bring SKU lists to place orders.
- **Why:** A portable list can bridge product discovery and the staff-assisted ordering process.
- **If this is wrong:** Keep selections usable in the application and omit export functionality. If confirmed, determine the useful output format and fields before implementing it.

## A8. The search interface should be accessible and straightforward

- **Assumption:** Staff have varying levels of web experience. Keep the interface straightforward, follow WCAG accessibility guidance, and make search and results keyboard navigable.
- **Why:** Staff need to enter queries and understand results quickly, without relying on search expertise or a mouse.
- **If this is wrong:** Do not remove accessibility basics; instead, tailor guidance and workflow complexity to observed users and their familiarity.

## A9. A future saved product list should reconcile with the catalog

- **Assumption / future feature:** If a saved product list is added, retain it between visits. SKUs stay stable, but products may be added or retired. Recent-search persistence is also a possible follow-up.
- **Behavior if implemented:** On load, look up saved SKUs in the current catalog using exact matches. Use current details for matches. Keep missing entries with their saved SKU, brand, and size, and mark them unavailable. Do not silently remove them or present stale price or stock as current.
- **Why:** Staff may return to a list after the catalog changes; a retired item may still be needed, even if they must find its replacement SKU.
- **If this is wrong:** If SKUs can change or be reused, reconcile using a stable product identifier or SKU history. If missing entries should not remain, provide a clear user-controlled way to remove them.
- **Provisional approach:** Prefer `localStorage` for this browser-only state: it is simple, offers more room than cookies, and is not automatically sent with every HTTP request. It is also accessible to page JavaScript and stays on that browser/device, so do not store sensitive data and provide a way to clear it. Cookies are more suitable when the server needs the state on requests or needs server-controlled attributes such as `HttpOnly`; they are size-limited and are automatically sent with matching requests. Cookie-consent requirements depend on jurisdiction and purpose, so revisit them if cookies or nonessential tracking are introduced. This is a tradeoff note, not a final implementation choice.

## A10. Initial search synonyms are demo assumptions

- **Assumption:** For the MVP, `CU` means copper, `ELL` means elbow, and `PEX-A`/`PEX A` and `P-TRAP`/`P TRAP`/`PTRAP` are spelling variants.
- **Why:** These forms appear in the sample product descriptions and provide concrete synonym cases to implement and test.
- **If this is wrong:** Remove or revise the affected synonym rules. Do not treat these candidates as verified industry terminology or expand other abbreviations without evidence.

## A11. Primary use is desktop at the counter

- **Assumption:** Staff will use the app mostly on desktop while helping customers place orders. Prioritize desktop in the MVP; broader mobile layout work can come later.
- **Why:** The demo supports a counter workflow, where staff are likely to use a workstation.
- **If this is wrong:** Prioritize mobile and touch interactions earlier.

## A12. The UI is an internal work tool, not a sales page

- **Assumption:** Prioritize fast scanning, useful product information, and few clicks. Do not design around advertising, product promotion, or conversion.
- **Why:** The primary user is counter staff helping a customer complete an order.
- **If this is wrong:** Revisit the information hierarchy and consider customer-facing discovery or merchandising needs.

## A13. Sample prices are displayed in USD

- **Assumption:** Format the sample's numeric prices as US dollars.
- **Why:** The CSV has a price column and no currency field.
- **If this is wrong:** Use the actual catalog currency and the staff member's locale for formatting.

## A14. One search is for one product

- **Assumption:** Staff look up one product at a time and choose from ranked results. A query like `2 1/2 elbows` does not tell the app which size or order quantity to select.
- **Why:** A single lookup is enough to demonstrate **Find it fast**, and staff can judge ambiguous matches in context.
- **If this is wrong:** Add a materials-list workflow that separates quantities from sizes and asks staff to confirm ambiguous items.

## A15. Staff start with a search clue

- **Assumption:** Staff can start with a description, brand, size, or SKU. They benefit from results as they type, and an unfinished word is usually at the end of the query.
- **Why:** This supports a search-first page with a short debounce and final-word prefix matching.
- **If this is wrong:** Add catalog browsing or category shortcuts. Revisit when searches run or which fragments match if staff prefer submitting complete queries or typing other kinds of partial terms.

## A16. The result summary is enough to shortlist a product

- **Assumption:** Description, SKU, brand, size, price, and stock are enough to compare likely matches. Category and selling unit can sit in the expanded details.
- **Why:** Staff can scan more results without losing access to the rest of the catalog information.
- **If this is wrong:** Surface the deciding fields in the summary. For example, put the selling unit beside the price if staff must distinguish a 10 ft stick from a per-foot item.

## A17. The sample size field is a label

- **Assumption:** Treat `size` as searchable catalog text, not a typed measurement. Normalize equivalent notation without inferring dimensions or converting units.
- **Why:** The same field contains values such as `1/2" x 3/8"`, `1 lb`, `2 gal`, and `Standard`.
- **If this is wrong:** If the real catalog has structured dimensions and units, index those separately and use them for exact filtering.

## A18. Sample price and stock are reference values

- **Assumption:** The snapshot is useful for comparing products. It does not confirm current price or availability at a particular counter, or reserve stock.
- **Why:** The demo reads the supplied catalog without a live inventory or pricing feed.
- **If this is wrong:** Connect the live sources and show the relevant location, selling unit, and freshness before staff rely on those values for an order.

## A19. The demo catalog is read-only and rebuildable

- **Assumption:** The sample CSV can recreate the full index. Elasticsearch can serve both search and product details without a separate product database.
- **Why:** The demo has no catalog edits to preserve and no second source to reconcile.
- **If this is wrong:** Use a durable catalog source and sync its changes into Elasticsearch.

## A20. The sample is enough to demonstrate search behavior

- **Assumption:** The 38 products and curated queries are enough to show SKU, typo, alias, prefix, and fraction matching. They do not establish production relevance or performance.
- **Why:** The take-home prioritizes a working search over a large catalog.
- **If this is wrong:** Validate with real catalog data and representative counter queries. Benchmark indexing and search at the expected scale.

## A21. Reviewers can run the demo locally

- **Assumption:** Reviewers can run a private, sample-only demo with Node.js and Docker. Codespaces is optional, and Vite's development proxy is enough for local review.
- **Why:** The assignment asks for a runnable repo and does not require deployment.
- **If this is wrong:** Provide a hosted demo with a backend, scoped Elasticsearch access, and deployment checks.

## A22. Production product data is richer than the sample

- **Assumption / future architecture:** The 38-row CSV is only a simplified search catalog. A production catalog will likely contain more attributes and related data, and Elasticsearch may be a search index rather than the authoritative product database. After Elasticsearch finds candidate products, a backend may use their stable IDs to fetch or enrich full product details from a catalog database or service.
- **Why:** The sample has only a small set of flat fields, while real product details may live in other systems and change at different rates.
- **If this is wrong:** Keep Elasticsearch as the source for all result details, or choose another architecture based on the real catalog. If enrichment is needed, define which fields are indexed versus fetched, how stale or missing records are handled, and how the added lookup affects latency.
