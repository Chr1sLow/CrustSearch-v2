# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

Crust Search is a small Google-style search engine: a crawler builds a SQLite index, and a web app searches it. This repo (v2) starts from a copy of v1. The crawler, ranking and search queries have been fixed and improved; the next goal is to **replace the Flask/Jinja/vanilla-JS UI with React**. No React code or Node tooling exists yet.

## Commands

Run everything from the repo root.

```bash
pip install -r requirements.txt
python main.py                      # crawl, index and rank into search.db
flask --app server/search_api run   # http://127.0.0.1:5000
```

- `main.py` writes `search.db` to the current directory, but the web app always reads it from the repo root (`DB_PATH` in `server/searching.py`). Running the crawler from elsewhere creates a database the app never sees.
- `search.db` is not in the repo. Until `main.py` has created it, `/search`, `/images` and `/lucky` return 500 (`no such table`).
- `main.py` crawls the live web, up to `MAX_URLS = 10000` pages with 20 threads (both set in `spider_bot`). Lower `MAX_URLS` for development. Later runs resume from rows with `crawled = 0`.
- Ranking runs only after the crawl ends, so an interrupted crawl leaves new pages without scores. For long crawls, run several smaller batches.
- NLTK data (`punkt_tab`, `stopwords`) downloads automatically on first use.
- There are no tests, linter or build step.

## Architecture

There are two separate programs that share only `search.db`:

1. **Offline pipeline** (`main.py`, `indexing/`, `ranking/`): `spider_bot` runs the `crawl` workers, then `ranking` (PageRank), `tf_idf` and `combine_scores`, in that order.
2. **Web app** (`server/`): `search_api.py` has the routes and `searching.py` has the queries. It only reads the database.

The schema is defined only in `main.py`'s `db_connect()`. `ranking/pagerank.py` and `server/searching.py` have their own `db_connect()` that do not create tables.

Things that are not obvious from a single file:

- **Result order:** a page matches if it contains *any* query word. Results sort by number of distinct query words matched, then the sum of their TF-IDF scores (`INVERTED_INDEX.score`), then PageRank (`RANKS.rank`). `combine_scores` still fills `URLs.final_rank`, but nothing reads it.
- **Text processing is duplicated and must stay in sync.** `indexing/indexer.py` and `server/searching.py` each lowercase, tokenize, drop non-alphabetic tokens and stopwords, and Porter-stem. If they differ, queries stop matching the index.
- **Image search skips the index.** It is a `LIKE` on `IMAGES.context`, the paragraph preceding the image.
- `IMAGES.source_url` holds the page URL as text, although it is declared as an integer foreign key to `URLs(id)`.
- `URLs.word_count` is the number of *distinct* stems, not total words.
- Pages that fail to download or are disallowed by robots.txt are deleted from `URLs` and added to `BLOCKED_URLs`, so they are never retried.

### Crawler threading

- All workers share one SQLite connection and cursor, so **every** database call in a worker must be inside `with args["lock"]`. Missing it once crashed the whole Python process with an access violation, not a normal exception.
- Keep network requests and sleeps outside the lock. It is not reentrant, and `index()` and `parse_links()` take it themselves, so never call them while holding it.
- `args["next_request"]` is the shared per-domain schedule: a worker reserves its slot under the lock, then sleeps outside it. This caps each domain at 30 pages per minute, so crawl speed depends mostly on how many different domains are queued.
- `download_nltk()` must run before the thread pool starts. NLTK's lazy corpus loader is not thread-safe, and loading it from several workers loses pages.
- The thread pool's futures are never checked, so an exception that escapes `crawl` kills that worker silently.

### HTTP interface

The same URL returns HTML for GET and JSON for POST (status 201). Rows are positional arrays, not objects.

| Route | JSON (POST) request | Response |
|---|---|---|
| `/search` | `?search=&page=` in the query string | `{data: [[title, url, description]], page_count}` |
| `/images` | `?search=` in the query string, `{page}` in the JSON body | `{data: [[image, alt, source_url]]}`, no page count |
| `/lucky` | GET only | redirect to a random crawled page, or `/` if there are none |

Pages hold 20 items. Web results use numbered pagination and images use infinite scroll. The first page of each is rendered on the server by `templates/search.html`, and later pages by `static/search-engine/search.js`, so the result markup exists in both.

## Known issues

Remove entries as they are fixed.

In `static/search-engine/search.js`, which React will replace (do not copy these into the new UI):

- `loadImages` does not send the search term, so scrolling loads images unrelated to the query.
- Crawled titles, descriptions and alt text go through `innerHTML` unescaped, which allows XSS from crawled pages.
- On the last page of four or more, the first page button (labelled `page - 2`) goes to `page - 1`. The check in `searchPage` has an `innerHtml` typo and also compares the wrong value.

Performance:

- `tf_idf` runs one `COUNT(*)` query per word per page. A single `GROUP BY word_id` would replace them.
- `parse_links` checks `BLOCKED_URLs` one link at a time.
- `can_parse` downloads robots.txt again for every page instead of caching it per domain.
