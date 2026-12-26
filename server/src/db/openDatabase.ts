import Database from 'better-sqlite3';
import { existsSync } from 'node:fs';

/** The search index is missing, unfinished or locked, so searches cannot be answered yet. */
export class IndexUnavailableError extends Error {
  readonly statusCode = 503;
}

const NOT_BUILT = 'The search index has not been built yet. Run "python main.py" from the project folder first.';

function toIndexError(error: unknown): unknown {
  if (!(error instanceof Database.SqliteError)) return error;
  if (error.message.startsWith('no such table')) return new IndexUnavailableError(NOT_BUILT);
  if (error.code.startsWith('SQLITE_BUSY')) {
    return new IndexUnavailableError('The search index is being updated. Try again in a moment.');
  }
  return error;
}

/**
 * Runs `read` with a connection to search.db, which the Python crawler creates and writes.
 *
 * It opens the file for each request, so the API picks up a new or replaced search.db without a
 * restart, and never keeps the file locked on Windows.
 */
export function withDatabase<T>(file: string, read: (db: Database.Database) => T): T {
  if (!existsSync(file)) throw new IndexUnavailableError(NOT_BUILT);

  let db: Database.Database | undefined;
  try {
    // Not opened as read-only: SQLite has to be able to clean up after an interrupted crawl.
    // query_only still makes sure that no query here can change the data.
    db = new Database(file, { fileMustExist: true, timeout: 5000 });
    db.pragma('query_only = ON');
    return read(db);
  } catch (error) {
    throw toIndexError(error);
  } finally {
    db?.close();
  }
}
