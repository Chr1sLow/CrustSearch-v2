import { z } from 'zod';

/** The query string of /api/search and /api/images. */
const searchQuery = z.object({
  search: z.string().max(2000).default(''),
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
});

export class InvalidQueryError extends Error {
  readonly statusCode = 400;
}

export function parseSearchQuery(query: unknown): z.infer<typeof searchQuery> {
  const parsed = searchQuery.safeParse(query);
  if (parsed.success) return parsed.data;

  const [issue] = parsed.error.issues;
  throw new InvalidQueryError(`Invalid ${issue?.path.join('.') || 'query'}: ${issue?.message}`);
}
