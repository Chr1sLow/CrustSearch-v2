import type { FastifyInstance } from 'fastify';
import { withDatabase } from '../db/openDatabase.ts';
import { findRandomPage } from '../db/queries.ts';

/** "I'm feeling lucky": the browser follows this link straight to a random crawled page. */
export function luckyRoute(app: FastifyInstance, databaseFile: string) {
  app.get('/api/lucky', (_request, reply) => {
    const url = withDatabase(databaseFile, findRandomPage);
    return reply.header('cache-control', 'no-store').redirect(url ?? '/');
  });
}
