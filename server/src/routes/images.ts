import type { ImagesResponse } from '@crust/shared';
import type { FastifyInstance } from 'fastify';
import { withDatabase } from '../db/openDatabase.ts';
import { findImages } from '../db/queries.ts';
import { parseSearchQuery } from './searchQuery.ts';

export function imagesRoute(app: FastifyInstance, databaseFile: string) {
  app.get('/api/images', (request): ImagesResponse => {
    const { search, page } = parseSearchQuery(request.query);
    return withDatabase(databaseFile, (db) => findImages(db, search, page));
  });
}
