# Assumptions

Track assumptions made while shaping and building the demo. For each one, note what would change if it proves incorrect.

## A1. Customers search in English

- **Assumption:** Customers will enter product searches in English.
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

- **Assumption:** The tool is part of a business application, not an open public website, and product search and order handling happen in the same application.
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
