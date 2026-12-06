# onsemble-take-home
Take home onsemble coding project

## GitHub Codespaces

The devcontainer provides Node.js 24.19.0, npm 12.2.0, Docker-in-Docker with Compose and Buildx, and the OpenCode CLI. Ports 9200 (Elasticsearch) and 5601 (Kibana) are forwarded for local learning and testing.

To start Elasticsearch and Kibana, run `curl -fsSL https://elastic.co/start-local | sh` from the repository root before using the forwarded ports. Then run `opencode` in the Codespaces terminal.
