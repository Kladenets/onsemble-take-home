# Assumptions

Track assumptions made while shaping and building the demo. For each one, note what would change if it proves incorrect.

## A1. Customers search in English

- **Assumption:** Customers will enter product searches in English.
- **Why:** The initial search experience and normalization rules need a language scope; English is the starting point.
- **If this is wrong:** Support the relevant additional languages, including language-aware query analysis and aliases, and verify that the product catalog contains suitable translated terms.

## A2. Customers commonly order multiple products together

- **Assumption:** A typical task involves finding and gathering several products, not just looking up one item.
- **Why:** The assignment describes turning a materials list into an order, and counter staff need to collect related items.
- **If this is wrong:** Keep the interaction focused on fast single-item lookup and avoid making a multi-item selection list the main workflow.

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

## A6. Customers can search, but cannot submit orders themselves

- **Assumption:** Customers may use the search tool to gather products and bring a list of SKUs to counter staff, but ordering remains staff-assisted.
- **Why:** A customer-facing search can help prepare an accurate order without assuming that checkout or payment belongs in this demo.
- **If this is wrong:** If customers can place orders, add the appropriate order review, pricing/availability validation, and submission flow. If customers cannot operate the tool themselves, optimize it for counter staff assisting them.

## A7. Exporting a gathered product list could be useful

- **Assumption:** Customers or staff may benefit from exporting or copying a selected list of products after search, especially if customers bring SKU lists to place orders.
- **Why:** A portable list can bridge product discovery and the staff-assisted ordering process.
- **If this is wrong:** Keep selections usable in the application and omit export functionality. If confirmed, determine the useful output format and fields before implementing it.

## A8. The search interface should be accessible and straightforward

- **Assumption:** Customers have varying levels of web experience, so the interface should be easy to understand and operable without relying on search expertise.
- **Why:** A counter tool is useful only if customers and staff can quickly enter a query, understand results, and gather the right products.
- **If this is wrong:** Do not remove accessibility basics; instead, tailor guidance and workflow complexity to observed users and their familiarity.

## A9. Search state should persist in the browser

- **Assumption:** It is useful to retain a customer's selected products and recent searches in the same browser between page visits or reloads.
- **Why:** Customers may build a list over several searches or need to resume after navigating away.
- **If this is wrong:** Keep state only for the current page/session and avoid restoring old selections unexpectedly.
- **Provisional approach:** Prefer `localStorage` for this browser-only state: it is simple, offers more room than cookies, and is not automatically sent with every HTTP request. It is also accessible to page JavaScript and stays on that browser/device, so do not store sensitive data and provide a way to clear it. Cookies are more suitable when the server needs the state on requests or needs server-controlled attributes such as `HttpOnly`; they are size-limited and are automatically sent with matching requests. Cookie-consent requirements depend on jurisdiction and purpose, so revisit them if cookies or nonessential tracking are introduced. This is a tradeoff note, not a final implementation choice.

## A10. Initial search synonyms are demo assumptions

- **Assumption:** For the MVP, `CU` means copper, `ELL` means elbow, and `PEX-A`/`PEX A` and `P-TRAP`/`P TRAP`/`PTRAP` are spelling variants.
- **Why:** These forms appear in the sample product descriptions and provide concrete synonym cases to implement and test.
- **If this is wrong:** Remove or revise the affected synonym rules. Do not treat these candidates as verified industry terminology or expand other abbreviations without evidence.
