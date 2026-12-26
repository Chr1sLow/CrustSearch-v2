import Database from 'better-sqlite3';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

interface PageFixture {
  url: string;
  title?: string;
  description?: string;
  crawled?: boolean;
  /** Stemmed word to TF-IDF score, as the crawler stores them. */
  words?: Record<string, number>;
  rank?: number;
}

interface ImageFixture {
  image: string;
  alt?: string;
  context?: string | null;
  sourceUrl?: string;
}

/** A search.db in a temporary folder, with the tables that main.py creates and the API reads. */
export function createSearchDatabase({ pages = [], images = [] }: { pages?: PageFixture[]; images?: ImageFixture[] } = {}) {
  const folder = mkdtempSync(path.join(tmpdir(), 'crust-search-'));
  const file = path.join(folder, 'search.db');
  const db = new Database(file);

  db.exec(`
    CREATE TABLE URLs (id INTEGER PRIMARY KEY AUTOINCREMENT, url TEXT UNIQUE NOT NULL, title TEXT, description TEXT,
                       word_count INTEGER, final_rank REAL DEFAULT NULL, crawled BOOLEAN DEFAULT 0);
    CREATE TABLE WORDS (id INTEGER PRIMARY KEY AUTOINCREMENT, word TEXT UNIQUE NOT NULL);
    CREATE TABLE IMAGES (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, alt TEXT, context TEXT,
                         source_url INTEGER NOT NULL, image TEXT UNIQUE NOT NULL);
    CREATE TABLE INVERTED_INDEX (word_id INTEGER NOT NULL, page_id INTEGER NOT NULL, frequency INTEGER DEFAULT 1,
                                 score DEFAULT NULL, UNIQUE (word_id, page_id));
    CREATE TABLE RANKS (url_id INTEGER UNIQUE NOT NULL, rank REAL NOT NULL);
  `);

  for (const { url, title = url, description = '', crawled = true, words = {}, rank } of pages) {
    const { lastInsertRowid: pageId } = db
      .prepare('INSERT INTO URLs (url, title, description, crawled) VALUES (?, ?, ?, ?)')
      .run(url, title, description, crawled ? 1 : 0);
    for (const [word, score] of Object.entries(words)) {
      db.prepare('INSERT OR IGNORE INTO WORDS (word) VALUES (?)').run(word);
      db.prepare(
        'INSERT INTO INVERTED_INDEX (word_id, page_id, score) VALUES ((SELECT id FROM WORDS WHERE word = ?), ?, ?)',
      ).run(word, pageId, score);
    }
    if (rank !== undefined) db.prepare('INSERT INTO RANKS (url_id, rank) VALUES (?, ?)').run(pageId, rank);
  }

  for (const { image, alt = '', context = null, sourceUrl = 'https://example.com/' } of images) {
    db.prepare('INSERT INTO IMAGES (image, title, alt, source_url, context) VALUES (?, ?, ?, ?, ?)').run(
      image,
      '',
      alt,
      sourceUrl,
      context,
    );
  }
  db.close();

  return { file, folder, remove: () => rmSync(folder, { recursive: true, force: true }) };
}
