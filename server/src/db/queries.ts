import type { ImageResult, ImagesResponse, SearchResponse, SearchResult } from '@crust/shared';
import type { Database } from 'better-sqlite3';
import { searchWords } from '../text/searchWords.ts';

const PAGE_SIZE = 20;

const offsetOf = (page: number) => (page - 1) * PAGE_SIZE;

/**
 * Pages that contain any of the words in `search`. Best first: the number of words matched, then
 * the sum of their TF-IDF scores, then PageRank. The id keeps ties in the same order on every page.
 */
export function findPages(db: Database, search: string, page: number): SearchResponse {
  const words = searchWords(search);
  if (words.length === 0) return { results: [], page, pageCount: 0 };

  const bindings = words.map(() => '?').join(', ');
  const count = db
    .prepare<unknown[], number>(
      `SELECT COUNT(DISTINCT i.page_id)
       FROM INVERTED_INDEX i
       JOIN WORDS w ON w.id = i.word_id
       JOIN URLs u ON u.id = i.page_id
       WHERE w.word IN (${bindings})`,
    )
    .pluck()
    .get(...words)!;
  const results = db
    .prepare<unknown[], SearchResult>(
      `SELECT COALESCE(u.title, '') AS title, u.url, COALESCE(u.description, '') AS description
       FROM URLs u
       JOIN INVERTED_INDEX i ON i.page_id = u.id
       JOIN WORDS w ON w.id = i.word_id
       LEFT JOIN RANKS r ON r.url_id = u.id
       WHERE w.word IN (${bindings})
       GROUP BY u.id
       ORDER BY COUNT(*) DESC, SUM(i.score) DESC, r.rank DESC, u.id
       LIMIT ? OFFSET ?`,
    )
    .all(...words, PAGE_SIZE, offsetOf(page));

  return { results, page, pageCount: Math.ceil(count / PAGE_SIZE) };
}

/**
 * Images where the paragraph before them contains `search`. Addresses come from crawled pages, so
 * anything that is not a web address, such as "javascript:", is left out.
 */
export function findImages(db: Database, search: string, page: number): ImagesResponse {
  const images = db
    .prepare<unknown[], ImageResult>(
      `SELECT image, COALESCE(alt, '') AS alt, source_url AS sourceUrl
       FROM IMAGES
       WHERE context LIKE ? AND (image LIKE 'http://%' OR image LIKE 'https://%')
       ORDER BY id
       LIMIT ? OFFSET ?`,
    )
    // One more than a page, to know whether there is a next one.
    .all(`%${search}%`, PAGE_SIZE + 1, offsetOf(page));

  return { images: images.slice(0, PAGE_SIZE), page, hasMore: images.length > PAGE_SIZE };
}

export function findRandomPage(db: Database): string | undefined {
  return db
    .prepare<unknown[], string>('SELECT url FROM URLs WHERE crawled = 1 ORDER BY RANDOM() LIMIT 1')
    .pluck()
    .get();
}
