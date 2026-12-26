# Product

<!-- impeccable:product-schema 1 -->

Facts marked *(inferred)* come from the code and the redesign request. The owner has not confirmed them.

## Platform

web

## Users

Someone with a question who wants a page or an image to open *(inferred)*. They type a few words, scan the results and leave.

## Product Purpose

Crust Search is a small search engine with its own crawler and index. Success is a visitor reaching a useful page quickly.

## Positioning

It searches its own hand-crawled index, not another engine's results.

## Operating Context

The website reads `search.db`, which `main.py` creates by crawling the live web. The index can be missing, small or half ranked. Titles, descriptions, image addresses and alternative text come from other people's pages, in any language, and can be messy or broken.

## Capabilities and Constraints

- Web results with numbered pages (20 per page), and image results with infinite scroll.
- "I'm feeling lucky" opens a random crawled page.
- The API gives a page count but no total number of results, so the website must not show one.
- Crawled text is untrusted and is only ever rendered as text.
- There are no accounts, history or suggestions.

## Brand Commitments

- The name is Crust Search.
- Bread colors, with crust as the theme.
- A simple search engine interface. The first page has the title and the search bar in the middle.

## Product Principles

1. The search bar comes first on every page.
2. Results are for reading. Nothing competes with them.
3. Use controls people know from other search engines.
4. Say what went wrong and what to do next.

## Accessibility & Inclusion

WCAG 2.2 AA *(inferred)*: keyboard operation, visible focus, readable contrast and reduced motion.
