# onsemble-take-home
Take home onsemble coding project

## GitHub Codespaces

The devcontainer provides Node.js 24, npm, and Docker-in-Docker with Compose. You can also run the search setup locally with Node 24, npm, and Docker Compose.

## Run the Elasticsearch demo setup

```sh
npm ci
npm run elastic:start
npm run seed
```

The start command installs or starts Elasticsearch 9.5.1 on loopback using Elastic Start Local. The seed command reads the generated credentials from `elastic-start-local/.env` and loads the sample CSV into `onsemble-products`. Repeat runs leave a complete catalog unchanged. For browser development, the allowed origin defaults to `http://localhost:5173`; set `ELASTICSEARCH_APP_ORIGIN` when starting Elasticsearch if the app uses a different origin.

```sh
npm test                  # Unit tests; Docker not required
npm run test:integration  # Disposable Elasticsearch container; Docker required
npm run typecheck
```

The browser UI is a separate implementation stage; its requirements are in [`requirements/UI.md`](requirements/UI.md).
