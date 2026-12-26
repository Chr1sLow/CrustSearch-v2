import type { SearchResponse } from '@crust/shared';
import type { FastifyInstance } from 'fastify';
import { withDatabase } from '../db/openDatabase.ts';
import { findPages } from '../db/queries.ts';
import { parseSearchQuery } from './searchQuery.ts';

export function searchRoute(app: FastifyInstance, databaseFile: string) {
  app.get('/api/search', (request): SearchResponse => {
    const { search, page } = parseSearchQuery(request.query);
    return withDatabase(databaseFile, (db) => findPages(db, search, page));
  });
}
