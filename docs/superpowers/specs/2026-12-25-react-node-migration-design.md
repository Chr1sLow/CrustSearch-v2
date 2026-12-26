# Flask to React and Node: design

Approved by the owner in conversation on 2026-12-25.

## Why

The owner wants the website in React and TypeScript with its own SCSS, so that they can redesign the UI next. Until then it should look mostly the same.

## Goals

- React client (HTML, SCSS, TypeScript) that calls an API on every search.
- Node API in place of `server/search_api.py` and `server/searching.py`.
- Same results and nearly the same look as the Flask version.
- The known bugs in `search.js` are not copied.

## Not included

- The crawler, the ranking and the `search.db` format stay as they are, in Python and SQLite.
- No redesign, no production deployment.

## Approaches

| Choice | Picked | Not picked, and why |
|---|---|---|
| API | Node + Fastify, asked for by the owner | Keeping Flask as a JSON API: less work, but two languages for the website |
| Styling | Own SCSS, asked for by the owner | Keeping Bootstrap: closest match, but in the way of a redesign |
| Database | Keep SQLite, because the crawler writes it | PostgreSQL: would mean changing the crawler |
| Query stemming | Port NLTK's tokenizer and stemmer, tested against NLTK's output | An npm Porter stemmer: gives other stems than the index ("news" becomes "new"), so searches miss pages |

## Decisions

- API routes moved under `/api`, because `/search` and `/images` are now pages of the client. They are GET and return named fields.
- The page number is in the URL, so refresh, Back and sharing work.
- A missing `search.db` gives a 503 with a message, where Flask gave a 500.
- Ties in the ranking are ordered by id, so that no result is repeated or lost between pages.
- Images whose address is not http(s) are left out.
- Images shrink to fit on phones. The old page scrolled sideways.

## How it was checked against the Flask version

- Stems and query words: identical to NLTK for 18,255 words and 20,051 queries.
- API answers: identical on 86 pages of web and image results from a 130-page sample index.
- Screenshots at 1280, 800 and 390 px: the home page is pixel-identical, and results pages are within 1 px, except for the image fix on phones.
