import type { ApiError } from '@crust/shared';

const UNREACHABLE = 'Could not reach the search server. Check that it is running, then try again.';

function isApiError(body: unknown): body is ApiError {
  return typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string';
}

/** GETs JSON from the API. On failure it throws an Error whose message can be shown to the user. */
export async function fetchJson<T>(path: string, params: URLSearchParams, signal: AbortSignal): Promise<T> {
  let response: Response;
  let body: unknown;
  try {
    response = await fetch(`${path}?${params}`, { signal });
    body = await response.json();
  } catch (error) {
    if (signal.aborted) throw error;
    throw new Error(UNREACHABLE, { cause: error });
  }

  if (!response.ok) throw new Error(isApiError(body) ? body.error : UNREACHABLE);
  // The server builds its responses with the same types from shared/.
  return body as T;
}
