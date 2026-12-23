---
name: Dennis Wiredu, Portfolio
description: Leitband. Flat bands whose width is the number of users on a platform.
colors:
  sky: "#a9d8f0"
  blue: "#0f4c9c"
  green: "#2f9e58"
  orange: "#f28a1e"
  yellow: "#ffd02e"
  night: "#0b2f63"
  white: "#ffffff"
  stage: "#17171a"
  deep: "#04142e"
typography:
  section-head:
    fontFamily: "Archivo Variable, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "clamp(2.5rem, 5.9vw, 5.5rem)"
    fontWeight: 700
    lineHeight: 0.96
    letterSpacing: "-0.04em"
  section-head-quiet:
    fontFamily: "Archivo Variable, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "clamp(1.375rem, 2vw, 1.75rem)"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  meta:
    fontFamily: "Archivo Variable, Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "0.9375rem"
    lineHeight: 1.4
spacing:
  gutter: "max(clamp(1rem, 3.9vw, 3.5rem), (100vw - 110rem) / 2)"
  section: "clamp(4rem, 7vw, 6.5rem)"
components:
  action:
    backgroundColor: "{colors.night}"
    textColor: "{colors.white}"
    padding: "0.7rem 1.25rem"
    height: "3rem"
  action-hover:
    backgroundColor: "{colors.white}"
    textColor: "{colors.night}"
---

## Overview

The business side is a wayfinding system. Four platforms are four coloured bands, and the width of a band is the number of people who worked on it. Everything else (projects, principles, career, contact) uses the same flat shapes and the same few colours.

The private page behind the password is a separate world with its own rules in `docs/PRIVATE-DESIGN.md`. Nothing here applies to it.

## Colors

One colour belongs to one platform and stays with it on the overview, in the list and on its own page: blue is the automotive manufacturer, green the federal agency, orange the greenfield build, yellow the operations work.

- Sky and white are the grounds, night blue is text and the dark ground.
- Text on blue is white. Text on green, orange and yellow is `deep`, because night blue only reaches 3.9:1 on the green.
- `stage` is only the ground behind Upkeep, whose own interface is that dark.

Every text pair clears 4.5:1, and `scripts/taste-check.mjs` measures it.

## Typography

Archivo in one family, bold for headings and figures, regular for text. There are two heading tiers and no third. Counts, years and periods use tabular figures so they line up. No uppercase labels, no text above a heading, no monospace.

## Layout

`.wrap` is the one content column. Bands ignore it and run off the page. The gutter grows on very wide windows so text and bands keep a shared left edge.

Each section has its own composition: bands in the hero, a list with one open row, three stages side by side, a staircase at 45 degrees, a line with eight stations. Repeating one of them for a new section would weaken both.

Below 1024px the stages and stations stack. The staircase begins at 1280px.

## Elevation & Depth

None. No shadows, gradients, blur or transparency. Order comes from colour and size.

## Shapes

Square corners everywhere. Lines run at 0, 45 or 90 degrees. Band geometry comes from `bandStack()` in `src/lib/bands.ts` and is never drawn by hand, so a platform cannot be shown larger than it was.

## Components

- **Action:** solid, square, 48px tall. The two colours swap on hover.
- **Disclosure:** platforms, projects and stations are native `<details>` with a shared `name`. One is open at a time and all of them work without JavaScript.
- **Project stage:** the open project takes the room, the others are strips with their name turned by 90 degrees.
- **List marker:** a short square dash.
- **Focus:** a 3px outline with 3px offset.

Motion: the bands draw in once on load, and the career line follows the scroll. Everything is complete without either, and reduced motion removes them.

## Do's and Don'ts

- Do change `users` in `src/lib/content.ts` when a figure changes. The band follows.
- Do show own projects with real screens and demo data.
- Don't link Forkcast, it is a private household app. Tabiyume and Upkeep are linked.
- Don't drop the card image credit on the Upkeep stage.
- Don't give a platform colour to something that has nothing to do with that platform, except the three project stages.
- Don't animate figures upwards.
