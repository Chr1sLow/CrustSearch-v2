import { fileURLToPath } from 'node:url';
import { buildApp } from './app.ts';

// main.py writes search.db to the folder it runs from, which should be the repo root.
const databaseFile = process.env.SEARCH_DB ?? fileURLToPath(new URL('../../search.db', import.meta.url));

const app = buildApp({ databaseFile, logger: { level: 'warn' } });
const address = await app.listen({
  host: process.env.HOST ?? '127.0.0.1',
  port: Number(process.env.PORT ?? 3001),
});
console.log(`API running at ${address}, reading ${databaseFile}`);
