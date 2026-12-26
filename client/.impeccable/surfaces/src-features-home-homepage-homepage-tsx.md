---
version: 1
slug: "src-features-home-homepage-homepage-tsx"
primary_target: "src/features/home/HomePage/HomePage.tsx"
related_targets: ["src/features/web-search/SearchPage/SearchPage.tsx","src/features/image-search/ImagesPage/ImagesPage.tsx","src/features/not-found/NotFoundPage/NotFoundPage.tsx"]
---

# Crust Search website

- **Scope:** every page: home, web results, image results, not found, plus loading, empty and error states.
- **Mode:** Operate.
- **Audience and job:** someone with a question who types a few words, scans, and opens a page.
- **Constraints:** routes, API, URL state and native controls stay. No invented result totals. Crawled text is messy and untrusted.
- **History:** a first version (gold ground, heavy rounded lettering, dark outlines) was rejected as "too much and hard to look at". The owner asked for "more minimalistic and slick", chose "Toast" from three mockups with the search bar from "Crumb", and approved the built pages.

## Direction contract

- **THESIS:** One soft bread tan and one white search box. It refuses decoration: the color alone says bread.
- **OWN-WORLD:** A single tan ground on every page, dark crust-brown text, and white only for the search box and buttons. Crust brown marks the current tab, the current page and focus. Figtree throughout, in three weights.
- **STORY:** The visitor sees where to type, types, and reads results without distraction. The current tab and page are obvious.
- **FIRST VIEWPORT:** The name centred above one white search box with 16px corners and a soft shadow, in the middle of the screen. "I'm feeling lucky" is quiet text below. Nothing else.
- **FORM:** Standard search engine screens. Signature move: the name and the search box glide from the middle of the home page to the header after a search. seed: none (pinned): "The starting page should have the title and the search bar in the middle"; "a bread color with the theme of crust"; "I want Toast. I like the border radius for the search bar in Crumb, so combine that search bar in"; "This looks good. Move on."
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance".
