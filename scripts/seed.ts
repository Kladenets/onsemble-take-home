import { Client } from '@elastic/elasticsearch';
import { readFile } from 'node:fs/promises';
import { parseEnv } from 'node:util';
import { readSampleProducts, seedProducts } from './catalog-seed.ts';

try {
  const envFile = new URL('../elastic-start-local/.env', import.meta.url);
  const { ES_LOCAL_API_KEY, ES_LOCAL_PORT } = parseEnv(await readFile(envFile, 'utf8'));
  if (!ES_LOCAL_API_KEY || !ES_LOCAL_PORT) {
    throw new Error('Start Local credentials or port are missing. Run npm run elastic:start first.');
  }

  const client = new Client({ node: `http://127.0.0.1:${ES_LOCAL_PORT}`, auth: { apiKey: ES_LOCAL_API_KEY } });
  try {
    const products = await readSampleProducts();
    const result = await seedProducts(client, products);
    console.log(result === 'created' ? `Seeded ${products.length} products.` : 'Catalog already exists; left unchanged.');
  } finally {
    await client.close();
  }
} catch (error) {
  if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
    console.error('Start Local configuration was not found. Run npm run elastic:start first.');
  } else {
    // Print the message only; an Elasticsearch client error can also carry request metadata.
    console.error(error instanceof Error ? error.message : String(error));
  }
  process.exitCode = 1;
}
