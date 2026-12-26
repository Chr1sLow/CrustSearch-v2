# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

Crust Search is a small Google-style search engine: a Python crawler builds a SQLite index, and a React website searches it through a Node API. The UI is deliberately minimal: one bread-tan page color and one white search box. The owner rejected a more decorated version as "too much", so keep it quiet.

## Commands

Run everything from the repo root.

```bash
pip install -r requirements.txt
python main.py          # crawl, index and rank into search.db

docker compose up       # website on http://localhost:5173, API behind it
npm install             # or without Docker (Node 22.22+):
npm run dev

npm test                # Vitest, server and client
npm run typecheck
npm run build           # production build of the client into client/dist
npx vitest run src/routes/search.test.ts   # one test file, from inside server/ or client/
```

- `main.py` writes `search.db` to the current directory, but the API always reads it from the repo root (or from `SEARCH_DB`). Running the crawler from elsewhere creates a database the website never sees.
- `search.db` is not in the repo. Until `main.py` has created it, the API answers 503 with a message that the website shows.
- `main.py` crawls the live web, up to 10000 pages with 20 threads (`NUM_WORKERS` in `spider_bot`). Set a lower `URLS_TO_PARSE` in `.env` for development. Later runs resume from rows with `crawled = 0`.
- Ranking runs only after the crawl ends, so an interrupted crawl leaves new pages without scores. For long crawls, run several smaller batches.
- NLTK data (`punkt_tab`, `stopwords`) downloads automatically on first use.
- `.npmrc` turns off npm install scripts, because `better-sqlite3` would otherwise try to compile and fail. A new package that needs an install script will not work until that is handled.
- The Python code has no tests, and there is no linter.

## Architecture

There are two separate programs that share only `search.db`:

1. **Offline pipeline** (Python: `main.py`, `indexing/`, `ranking/`): `spider_bot` runs the `crawl` workers, then `ranking` (PageRank), `tf_idf` and `combine_scores`, in that order.
2. **Website** (TypeScript, npm workspaces): `client/` (React, Vite, React Router, TanStack Query, SCSS Modules) calls `server/` (Fastify, better-sqlite3), and both use the response types in `shared/`. The API only reads the database. In development, Vite serves the client and proxies `/api` to the server on port 3001. There is no production server setup yet.

The schema is defined only in `main.py`'s `db_connect()`. `ranking/pagerank.py` has its own `db_connect()` that does not create tables, and `server/test/searchDatabase.ts` repeats the tables the API reads, for tests.

Things that are not obvious from a single file:

- **Result order:** a page matches if it contains *any* query word. Results sort by number of distinct query words matched, then the sum of their TF-IDF scores (`INVERTED_INDEX.score`), then PageRank (`RANKS.rank`). `combine_scores` still fills `URLs.final_rank`, but nothing reads it.
- **Text processing is duplicated and must stay in sync.** `indexing/indexer.py` and `server/src/text/searchWords.ts` each lowercase, tokenize, drop non-alphabetic tokens and stopwords, and Porter-stem. If they differ, queries stop matching the index.
- **The TypeScript side is a port of NLTK's own tokenizer and stemmer.** NLTK differs from the published Porter algorithm ("news" stays "news", "play" stays "play"), so do not swap in an npm stemmer. The tests compare it with NLTK's real output in `server/test/fixtures/nltk.json`. After changing the nltk version, run `python server/test/fixtures/generate_nltk.py` and then the tests.
- **Image search skips the index.** It is a `LIKE` on `IMAGES.context`, the paragraph preceding the image.
- `IMAGES.source_url` holds the page URL as text, although it is declared as an integer foreign key to `URLs(id)`.
- `URLs.word_count` is the number of *distinct* stems, not total words.
- Pages that fail to download or are disallowed by robots.txt are deleted from `URLs` and added to `BLOCKED_URLs`, so they are never retried. The exceptions are 419 and 429 responses: the domain is paused and the page is tried again, and after four refusals in a row the domain is left for the next run.

### Crawler threading

- All workers share one SQLite connection and cursor, so **every** database call in a worker must be inside `with args["lock"]`. Missing it once crashed the whole Python process with an access violation, not a normal exception.
- Keep network requests and sleeps outside the lock. It is not reentrant, and `index()` and `parse_links()` take it themselves, so never call them while holding it.
- `Frontier` in `main.py` holds the URLs left to crawl, one queue per domain, and `take()` gives out the oldest URL whose domain can be visited now. This caps each domain at 30 pages per minute (`DOMAIN_DELAY`), so crawl speed depends mostly on how many different domains are queued. It has its own lock, so it may be called while holding `args["lock"]`, but it must never take `args["lock"]` itself.
- A worker holds the domain from `take()` until `release()`, so two workers never fetch the same robots.txt at once. Rules are kept in `args["robots"]` for the run.
- `download_nltk()` must run before the thread pool starts. NLTK's lazy corpus loader is not thread-safe, and loading it from several workers loses pages.
- The thread pool's futures are never checked, so an exception that escapes `crawl` kills that worker silently.

### API

All routes are GET, and errors are `{error}` with a message that can be shown to the user. Types are in `shared/src/types.ts`.

| Route | Response |
|---|---|
| `/api/search?search=&page=` | `{results: [{title, url, description}], page, pageCount}` |
| `/api/images?search=&page=` | `{images: [{image, alt, sourceUrl}], page, hasMore}` |
| `/api/lucky` | redirect to a random crawled page, or `/` if there are none |
| `/api/health` | `{ok: true}` |

Pages hold 20 items. Web results use numbered pagination and images use infinite scroll. An invalid `page` is a 400, and a missing, empty or locked `search.db` is a 503.

`server/src/db/openDatabase.ts` opens `search.db` for each request on purpose, so that a new or replaced file is picked up without a restart.

### Client

- The page addresses are `/`, `/search?search=&page=` and `/images?search=`. The search and the page live only in the URL.
- Every component has its own folder (`Name/Name.tsx`, `Name.module.scss`, `Name.test.tsx`), and `structure.test.ts` enforces it. Shared ones are in `components/`, the others in `features/<feature>/`. Tests of whole pages are lowercase files in the feature folder.
- Colors, spacing, radii and motion curves are CSS variables in `styles/tokens.scss`. There is no CSS framework. `client/DESIGN.md` explains the design, and `client/PRODUCT.md` what the product promises.
- The name, the search box and the current tab's line move between pages with view transitions (`styles/viewTransitions.scss`). A navigation only animates when it passes `viewTransition`. `:root` has `view-transition-name: none` on purpose: with it, the page ignores clicks until the animation ends.
- After a navigation, `ResultsLayout` moves the focus to the results, so the next Tab press reaches the first one.
- Crawled text is untrusted. Render it as text, never with `dangerouslySetInnerHTML`. It can be in any language, so give it `dir="auto"`.

## Known issues

Remove entries as they are fixed.

Performance:

- `tf_idf` runs one `COUNT(*)` query per word per page. A single `GROUP BY word_id` would replace them.
- `parse_links` checks `BLOCKED_URLs` one link at a time.
