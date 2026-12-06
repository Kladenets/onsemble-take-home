import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import { ELASTICSEARCH_VERSION } from '../src/search/product-index.ts';

const repoRoot = fileURLToPath(new URL('../', import.meta.url));
const installDir = fileURLToPath(new URL('../elastic-start-local/', import.meta.url));
const envFile = new URL('../elastic-start-local/.env', import.meta.url);
const composeOverride = fileURLToPath(new URL('./elasticsearch.compose.yml', import.meta.url));

try {
  const appOrigin = new URL(process.env.ELASTICSEARCH_APP_ORIGIN ?? 'http://localhost:5173');
  if (!['https:', 'http:'].includes(appOrigin.protocol) || appOrigin.hostname.includes('*') || appOrigin.href !== `${appOrigin.origin}/`) {
    throw new Error('ELASTICSEARCH_APP_ORIGIN must be one exact HTTP or HTTPS origin.');
  }

  if (!existsSync(envFile)) {
    console.log(`Installing Elasticsearch ${ELASTICSEARCH_VERSION} with Elastic Start Local…`);
    const installer = await fetch('https://elastic.co/start-local', { signal: AbortSignal.timeout(30_000) });
    if (!installer.ok) throw new Error(`Could not download Elastic Start Local (HTTP ${installer.status}).`);

    const result = spawnSync('sh', ['-s', '--', '-v', ELASTICSEARCH_VERSION, '--esonly'], {
      input: Buffer.from(await installer.arrayBuffer()),
      cwd: repoRoot,
      env: { ...process.env, ES_LOCAL_DIR: 'elastic-start-local' },
      // Start Local prints the generated credentials to stdout.
      stdio: ['pipe', 'ignore', 'inherit'],
    });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error('Elastic Start Local failed. Check Docker and error-start-local.log.');
  }

  const { ES_LOCAL_VERSION, ES_LOCAL_API_KEY } = parseEnv(readFileSync(envFile, 'utf8'));
  if (ES_LOCAL_VERSION?.replace(/-arm64$/, '') !== ELASTICSEARCH_VERSION) {
    throw new Error(`Existing Start Local version is ${ES_LOCAL_VERSION ?? 'unknown'}; expected ${ELASTICSEARCH_VERSION}.`);
  }
  if (!ES_LOCAL_API_KEY) throw new Error('The Start Local configuration is missing ES_LOCAL_API_KEY.');

  execFileSync('docker', ['compose', '-f', 'docker-compose.yml', '-f', composeOverride, 'up', '--detach', '--wait'], {
    cwd: installDir,
    env: { ...process.env, ELASTICSEARCH_APP_ORIGIN: appOrigin.origin },
    stdio: 'inherit',
  });
  console.log(`Elasticsearch is ready. Browser search origin: ${appOrigin.origin}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
