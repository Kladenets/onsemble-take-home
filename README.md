# Counter catalog

I picked **Find it fast** because counter staff often have a rough description or a SKU and need to identify the right part while a customer waits. This React and TypeScript demo searches the 38 supplied products in Elasticsearch as you type. Results show the fields needed for a quick comparison and expand inline for the full description, category, and selling unit.

## Run the demo

For a local clone, use Node.js 24, npm, and a running Docker engine with Docker Compose on Linux, macOS, or WSL2. Keep ports 9200 and 5173 available. The Codespaces devcontainer supplies the same tools.

```sh
npm ci
npm run elastic:start
npm run seed
npm run dev
```

Open [localhost:5173](http://localhost:5173), or the private **Product search** port in Codespaces. Start Local generates the Elasticsearch credentials; Vite keeps the API key server-side. No manual key setup is needed.

| Try | What to look for |
| --- | --- |
| `CU-90-075` or `copper 90 elbow 3/4` | The same copper elbow, listed as `CU 90 ELL`. |
| `NIBCO ball valve 3/4 in` or `NIBCO ball valve ¾` | `NIB-BV-075` ranks first with either size format. |
| `coupilng w/stop` | The copper coupling with stop, despite the typo. |
| `copp` or `muell` | Copper descriptions or Mueller products before you finish typing. |

### Checks

```sh
npm test                  # Unit and UI tests; Docker not required
npm run test:integration  # Testcontainers loads the same CSV into a fresh Elasticsearch index
npm run build             # Type-check and build without a running Elasticsearch instance
```

Use `npm run dev` for live search; the static build does not include the local proxy.

## Assumptions

The demo assumes an internal counter workflow, one product lookup at a time, and a read-only catalog snapshot. See [`ASSUMPTIONS.md`](ASSUMPTIONS.md) for the full list and what would change if each assumption is wrong.

## Questions I’d ask

- What do staff actually type? Can you share anonymized searches that are hard to get right?
- Which near matches are most costly to confuse: sizes, connection types, materials, or pack sizes? Which of those attributes are structured in the real catalog?
- Do price and stock vary by customer or profit center, and what must be visible before staff choose a product?
- Are customers intended to be able to use this functionality? Would this page ever be public?
- Are the ordering and searching functionalities part of one app?
- Is the sample product data representative of your general catalog? Also, what about the non-stock inventory, are those structured similarly? How is that relationship represented in the data?

## What’s rough and what I’d do next

The demo is search-only. Price and stock come from the sample snapshot. Search normalizes common fraction notation, but it doesn’t distinguish an order quantity from a mixed size like `2 1/2 elbows`. The sample tests show how matching works; they don’t establish production relevance or performance.

I’d first check ranking against a real catalog and counter queries, then add a selected-products list with quantities. I’d also add browser end-to-end tests and automated PR checks. See [`NEXT_STEPS.md`](NEXT_STEPS.md) for the rest.

## How I used AI

I used OpenCode to turn scratch notes into requirements, explore Elasticsearch options, and implement and test the demo. I didn’t treat suggested aliases as verified trade terminology or assume a plausible query ranked the right products. Elasticsearch’s `_analyze` output showed that the standard tokenizer split `1/2` into two terms; a live search exposed a false match for a 2-inch quarter bend. That drove the fraction normalization and a regression test. Search behavior was checked against actual Elasticsearch in Testcontainers, and the UI was checked in Chromium with keyboard navigation and axe-core.
