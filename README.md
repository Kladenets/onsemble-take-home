# Counter catalog

A local product search demo for counter staff. Search the 38-product sample catalog by SKU, description, brand, or size, with typo tolerance and support for common shorthand and fraction forms.

## Prerequisites

- **Local clone:** Node.js 24, npm, and a running Docker engine with Docker Compose. Use Linux, macOS, or WSL2 on Windows. Keep ports 9200 and 5173 available.
- **Codespaces:** The devcontainer supplies the same tools and forwards the app port.

## Run the demo

```sh
npm ci
npm run elastic:start
npm run seed
npm run dev
```

Open [localhost:5173](http://localhost:5173) locally, or the private **Product search** port in Codespaces. Try `¾ copper elbow`, `coupilng w/stop`, or `CU-90-075`. Click a result to expand or collapse its details.

Start Local runs Elasticsearch 9.5.1 on loopback. The seed command loads the sample CSV into `onsemble-products` and leaves a complete catalog unchanged on repeat runs. Vite forwards only the catalog search endpoint and reads the generated Elasticsearch key from `elastic-start-local/.env` server-side. The browser uses the same origin as the app.

## Checks

```sh
npm test                  # Unit and UI tests; Docker not required
npm run test:integration  # Disposable Elasticsearch container; Docker required
npm run build             # Type-check and build without a running Elasticsearch instance
```

Use `npm run dev` to run live search. The static build does not include the local Elasticsearch proxy.

See [`requirements/UI.md`](requirements/UI.md) for scope and [`NEXT_STEPS.md`](NEXT_STEPS.md) for follow-up work.
