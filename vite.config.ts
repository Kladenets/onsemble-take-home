import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { PRODUCT_INDEX } from './src/search/product-index.ts';

export default defineConfig(({ command, mode, isPreview }) => {
  const plugins = [react()];
  if (command !== 'serve' || mode === 'test' || isPreview) return { plugins };

  let localConfig;
  try {
    localConfig = parseEnv(readFileSync(new URL('./elastic-start-local/.env', import.meta.url), 'utf8'));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    throw new Error('Run npm run elastic:start before starting the UI.');
  }

  const { ES_LOCAL_API_KEY, ES_LOCAL_PORT } = localConfig;
  if (!ES_LOCAL_API_KEY || !ES_LOCAL_PORT || !/^\d+$/.test(ES_LOCAL_PORT)) {
    throw new Error('Start Local configuration is missing a valid Elasticsearch API key or port.');
  }

  const port = 5173;
  const { CODESPACE_NAME, GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN } = process.env;
  const codespacesHost = CODESPACE_NAME && GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN
    ? `${CODESPACE_NAME}-${port}.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}`
    : undefined;

  return {
    plugins,
    server: {
      port,
      strictPort: true,
      allowedHosts: codespacesHost ? [codespacesHost] : [],
      proxy: {
        [`^/api/catalog/${PRODUCT_INDEX}/_search$`]: {
          target: `http://127.0.0.1:${ES_LOCAL_PORT}`,
          headers: { Authorization: `ApiKey ${ES_LOCAL_API_KEY}` },
          bypass: (request) => request.method === 'POST' ? undefined : false,
          rewrite: (path) => path.replace('/api/catalog', ''),
        },
      },
    },
  };
});
