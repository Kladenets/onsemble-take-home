# onsemble-take-home
Take home onsemble coding project

## GitHub Codespaces

The devcontainer provides Node.js 24.19.0, npm 12.2.0, Docker-in-Docker with Compose and Buildx, and the OpenCode CLI. Ports 9200 (Elasticsearch) and 5601 (Kibana) are forwarded for local learning and testing.

To use OpenCode with OpenRouter, add an `OPENROUTER_API_KEY` Codespaces secret in GitHub Settings and grant it access to this repository before creating or rebuilding the Codespace. Then run `opencode` in the Codespaces terminal.
