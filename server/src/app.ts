import type { ApiError } from '@crust/shared';
import Fastify, { type FastifyInstance, type FastifyServerOptions } from 'fastify';
import { IndexUnavailableError } from './db/openDatabase.ts';
import { imagesRoute } from './routes/images.ts';
import { luckyRoute } from './routes/lucky.ts';
import { searchRoute } from './routes/search.ts';
import { InvalidQueryError } from './routes/searchQuery.ts';

interface AppOptions {
  /** Path of the search.db that main.py writes. */
  databaseFile: string;
  logger?: FastifyServerOptions['logger'];
}

export function buildApp({ databaseFile, logger = false }: AppOptions): FastifyInstance {
  const app = Fastify({ logger });

  app.setErrorHandler((error, request, reply): ApiError => {
    if (error instanceof InvalidQueryError || error instanceof IndexUnavailableError) {
      reply.code(error.statusCode);
      return { error: error.message };
    }
    request.log.error(error);
    reply.code(500);
    return { error: 'Something went wrong.' };
  });
  app.setNotFoundHandler((_request, reply): ApiError => {
    reply.code(404);
    return { error: 'Not found.' };
  });

  app.get('/api/health', () => ({ ok: true }));
  searchRoute(app, databaseFile);
  imagesRoute(app, databaseFile);
  luckyRoute(app, databaseFile);

  return app;
}
