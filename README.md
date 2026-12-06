# Counter catalog

I went with the **Find it fast** prompt because I knew Onsemble was migrating to Elasticsearch to support your handling of non-stock inventory, and because I hadn't worked with Elasticsearch myself and it seemed like a fun learning exercise. I also thought this would be a good example for demonstrating my typical agentic development workflow, at least via code since you don't have access to my actual sessions.

This React and TypeScript demo searches the 38 supplied products in Elasticsearch as you type, and handles typos, normalization of common non-ASCII glyphs, support for tokenizing multiple fractional formats, and partial matching of queries. Results show the fields needed for a quick comparison and expand inline for the full description, category, and selling unit.

## Run the demo

For a local clone, use Node.js 24, npm, and a running Docker engine with Docker Compose on Linux, macOS, or WSL2. Keep ports 9200 and 5173 available. The Codespaces devcontainer supplies the same tools.

```sh
npm run demo
```

`npm run demo` installs dependencies, checks Node.js and Docker/Compose, starts Elasticsearch, seeds the sample catalog if needed, and runs the Vite dev server. Open [localhost:5173](http://localhost:5173), or the private **Product search** port in Codespaces. Start Local generates the Elasticsearch credentials; Vite keeps the API key server-side. No manual key setup is needed.

To run the steps individually:

```sh
npm ci
npm run preflight
npm run elastic:start
npm run seed
npm run dev
```

`npm run seed` creates the index only if it doesn't already exist; it leaves an existing catalog unchanged. If you edit the CSV, recreate the index before seeding again. `npm run dev` starts only the UI and assumes Elasticsearch is already running.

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

The demo is search-only and the demo script is a little coarse, it runs npm ci every time but it's simple and the app is small. The price and stock come from the sample snapshot. The data is also seeded once and doesn't change; updating anything in the index would require rebuilding it manually after editing the sample products data. Search normalizes common fraction notation, but it doesn’t distinguish an order quantity from a mixed size like `2 1/2 elbows`, so a catalog with both sizes could return both 2-1/2 and 1/2 size parts. The sample doesn't include a 2-1/2 elbow to demonstrate that case. Prefix matching is only for the final word in descriptions and brands; SKU matching is exact. The sample tests show how matching works; they don’t establish production relevance or performance. The local Elasticsearch container uses a generated API key, but there's no app-level user authentication or authorization, and the Vite proxy is only for local development. Elasticsearch is my whole backend at this point, I'm assuming there is more data than just what's in the sample product document, so would be good to connect to that source. The Elasticsearch configuration is also probably too simplistic; for a production application we'd need better synonym and analyzer coverage, along with better tokenization/prefix searching probably, could tune the ranking a bit more too.

I’d first check ranking against a real catalog and counter queries, then add a selected-products list with quantities. I’d also add workflows with browser end-to-end tests and automated PR checks for linting, tests, vulnerabilities, dependency updates, accessibility audits, etc. See [`NEXT_STEPS.md`](NEXT_STEPS.md) for the rest.

## How I used AI

I used AI to help organize my thoughts into scratch notes, build requirements from those, explore Elasticsearch and its configuration, and implement and test the demo. I split the requirements themselves into manageable (for me) chunks, so that I'd be able to review the agent's work at each step. Anything I saw in the generated code that I may have missed in the requirements or changed my mind about after testing would be iterated on with the agent, updating the requirements with any decisions before changing implementations. I had the agent run tests while also testing the app directly myself in the browser. I'll also have the agent review code itself, audit for accessibility, brainstorm additional test cases, and explain generated code that I'm unfamiliar with (like with Elasticsearch, having only a general understanding from this project and my own browsing of their docs). I also used AI to help me organize the assumptions I made as I was working on this, usually by making an aside in my session about an assumption I had noted and having it format it and suggest changes if the assumption proves false.
