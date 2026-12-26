---
name: Crust Search
description: One soft bread tan, one white search box, and results that are easy to read.
colors:
  background: "oklch(0.925 0.036 80)"
  surface: "oklch(1 0 0)"
  surface-muted: "oklch(0.965 0.018 82)"
  divider: "oklch(0.87 0.042 78)"
  text: "oklch(0.29 0.035 52)"
  text-muted: "oklch(0.46 0.04 56)"
  link: "oklch(0.4 0.08 50)"
  link-visited: "oklch(0.41 0.075 345)"
  accent: "oklch(0.42 0.075 52)"
  on-accent: "oklch(0.985 0.01 84)"
typography:
  display:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "3.25rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: "-0.008em"
  field:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.5
  small:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  small: "0.25rem"
  medium: "0.625rem"
  large: "1rem"
spacing:
  space-1: "0.25rem"
  space-2: "0.5rem"
  space-3: "1rem"
  space-4: "1.5rem"
  space-5: "3rem"
components:
  search-box:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.field}"
    rounded: "{rounded.large}"
    padding: "0 0.4375rem 0 1.25rem"
    height: "3.5rem"
  search-box-header:
    height: "3rem"
  button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.medium}"
    padding: "0 1.125rem"
    height: "2.75rem"
  button-hover:
    backgroundColor: "{colors.surface-muted}"
  quiet-link:
    textColor: "{colors.text-muted}"
    rounded: "{rounded.small}"
    padding: "0 0.5rem"
    height: "2.75rem"
  quiet-link-hover:
    textColor: "{colors.text}"
  tab:
    textColor: "{colors.text-muted}"
    typography: "{typography.label}"
    height: "2.75rem"
  tab-current:
    textColor: "{colors.text}"
  page-button:
    textColor: "{colors.text-muted}"
    rounded: "{rounded.medium}"
    width: "2.25rem"
    height: "2.75rem"
  page-button-hover:
    textColor: "{colors.text}"
  page-button-current:
    textColor: "{colors.text}"
  image-tile:
    backgroundColor: "{colors.surface-muted}"
    rounded: "{rounded.medium}"
---

# Design System: Crust Search

## Overview

**Creative North Star: "Toast"**

One soft bread tan covers every page, with dark crust-brown text on it and one white search box. The color says bread. There are no pictures, patterns or ornaments to say it again.

The owner rejected an earlier version with a gold ground, heavy rounded lettering and dark outlines as "too much and hard to look at", and asked for something "more minimalistic and slick". When a choice is open, take the quieter one.

**Key Characteristics:**

- One tan ground on every page, light theme only.
- White marks the place to type.
- One typeface in three weights.
- Results are plain text on the ground, without cards.
- Motion only shows where something went.

## Colors

Warm browns on tan. The CSS variables in `src/styles/tokens.scss` have the same names with `--color-` in front.

### Primary

- **Crust Brown** (`accent`): the search icon, the line under the current tab and the current page number, the focus ring, the text cursor, selected text and the spinner. Text on it uses `on-accent`.

### Neutral

- **Bread Tan** (`background`): the ground of every page. `theme-color` in `index.html` repeats it as `#f3e4cc`, so change both.
- **White** (`surface`): the search box and the "Try again" button.
- **Off-white** (`surface-muted`): the tile behind an image, and hover on white controls.
- **Tan Line** (`divider`): the line under the header and the border of the search box.
- **Dark Crust** (`text`): the site name, descriptions and controls.
- **Soft Crust** (`text-muted`): addresses, placeholder, other tabs and the quiet link.
- **Link Brown** (`link`): result titles and image captions.
- **Plum** (`link-visited`): result titles the visitor has already opened.

### Named Rules

**The White Rule.** White is only for the search box and buttons. Image tiles are off-white.

**The Crust Rule.** A crust brown line marks the current tab, the current page or focus. Do not use it to decorate.

## Typography

**Font:** Figtree, served from the site in Latin and extended Latin. Other scripts in crawled text use the system fonts listed in `--font-body`.

### Hierarchy

- **Display** (600, 3.25rem, 2.625rem below 768px): the site name on the home and not found pages.
- **Headline** (600, 1.375rem): the site name in the header.
- **Title** (500, 1.1875rem): result titles and the "No results" heading.
- **Field** (400, 1.0625rem): text in the search box. The "Page not found" heading uses this size at 500.
- **Body** (400, 1rem): descriptions and messages. Descriptions stop at 36rem, about 75 characters.
- **Label** (500, 0.9375rem): tabs. The quiet link uses this size at 400.
- **Small** (400, 0.875rem): addresses, image captions and the text of a missing image.

### Named Rules

**The Three Weights Rule.** 400 for reading, 500 for titles and controls, 600 for the site name only.

## Layout

- **Home and not found:** one centered group, up to 35rem wide. The bottom padding (6.5rem) is larger than the top, which lifts the group a little.
- **Results:** the search box and the text results share one width (40rem). From 992px the site name has its own 10rem column, and the search box, tabs and results share one left edge beside it. Below that, everything stacks.
- **Images:** the grid fills the full width with columns of at least 8rem, or 10rem from 576px. Phones get two in a row.
- **Sides:** 1.25rem, or 2rem from 768px.
- **Rhythm:** 1.875rem between results, 0.125rem from title to address, 0.25rem from address to description.
- **Breakpoints:** 576px, 768px and 992px, through the `from()` mixin.
- **Tap size:** buttons, tabs and page numbers are 2.75rem (44px) high.

## Elevation & Depth

The site is flat. Tone separates things, and one line separates the header.

### Shadow Vocabulary

- **Raised** (`0 1px 2px oklch(0.4 0.06 60 / 0.08), 0 6px 24px oklch(0.4 0.06 60 / 0.1)`): the search box on the home and not found pages. It has no shadow in the header.

## Shapes

- **Large** (1rem): the search box.
- **Medium** (0.625rem): buttons, page numbers and image tiles.
- **Small** (0.25rem): links and tabs, where it shapes the focus ring.
- The button inside the search box takes the corner of the box less the space between them (1rem - 0.4375rem).
- Icons are drawn on a 24 by 24 grid with a stroke of 2 and round ends.

## Components

### Search box

White with a thin tan border. 3.5rem high in the middle of a page and 3rem in the header. On focus the border and a 1px outline turn crust brown. The search button inside is transparent, with an off-white hover.

### Buttons and quiet link

- **Button:** white without a border, off-white on hover, 60% opacity when disabled.
- **Quiet link:** soft crust text without a background, for extra actions such as "I'm feeling lucky". Hover makes it darker and underlines it.
- Both shrink to 0.97 while pressed, as do the search button and page numbers. The current page does not.

### Tabs

Text only. The current tab has dark text and a 2px crust line that covers the header line. The others are soft crust.

### Page numbers

Up to nine numbers, with the current page in the middle where possible. On each side, one arrow goes one page and an arrow with a bar goes all the way. Everything is muted text without a background, darker on hover. The current page is dark, 600, with the same crust brown line as the current tab. Arrows that lead nowhere have 35% opacity. Below 576px the numbers get their own row above the arrows. With one page, nothing is shown.

### Text result

Title, address, description. No card and no line between results. Titles are underlined on hover and plum once visited. The address stays on one line and is cut with an ellipsis.

### Image result

A 4:3 off-white tile with the source address below. Images are never enlarged or cropped. A missing image shows its alternative text in the same tile.

### Empty, loading and error states

They sit where the results would be, aligned left. The empty state is a heading and three tips. The error is a message and a white "Try again" button. The spinner is a 1.25rem crust ring that waits 300ms before it appears.

### Focus

A 2px crust outline, 3px away from the element. It is 2px away on the site name and touches the search button.

### Motion

All of it is in `src/styles/viewTransitions.scss` and the `pressable` mixin, apart from the spinner and the fade below.

- **Name and search box** glide between the middle of the home page and the header in 300ms.
- **Tab line** slides to the other tab in 200ms.
- **Press** shrinks a control to 0.97 in 150ms. Hover colors fade in 150ms.
- **Results** appear at once. The exception is arriving from the home page: tabs and content wait 100ms and fade in over 150ms, because the search box is passing over them.
- `:root` has `view-transition-name: none`, so the page stays clickable during a transition. Keep it.
- With reduced motion, nothing glides or slides.

## Do's and Don'ts

### Do:

- **Do** take colors, spacing and corners from `tokens.scss`.
- **Do** keep results as plain text on the tan ground.
- **Do** put hover styles in the `hover` mixin, so they do not stick on touch screens.
- **Do** keep a 2.75rem tap size and a visible focus ring on every new control.

### Don't:

- **Don't** bring back the gold ground, heavy rounded lettering or dark outlines.
- **Don't** add textures, bread pictures or other decoration.
- **Don't** put results in cards, or use white for anything but the search box and buttons.
- **Don't** animate results in, except for the short fade after the home page.
- **Don't** give the header search box a shadow.
