---
name: Storm Scope
description: A weather analysis chart made into a plain working screen.
colors:
  paper: "#ffffff"
  rail: "#e9efe6"
  field: "#ffffff"
  ink: "#161c24"
  mute: "#4d5747"
  line: "#b9c4b6"
  blue: "#1d4fa3"
  red: "#b3362b"
typography:
  display:
    fontFamily: "Archivo Variable, system-ui, sans-serif"
    fontWeight: 800
    lineHeight: 1
    fontVariation: "'wdth' 75"
  body:
    fontFamily: "Archivo Variable, system-ui, sans-serif"
    fontSize: "0.875rem"
rounded:
  sm: "2px"
  md: "4px"
---

# Design System: Storm Scope

## Overview

A hand-analyzed weather chart: white sheet, pale green control rail, ink rules, blue and red pencil. Flat and dense, with the verdict and its reasons in one table.

## Colors

Tokens live in `src/styles/global.css`, which also holds the dark values; the theme follows the device. Red fills mark hazards and the active nav item. Red also marks input errors. Blue fills mark ingredients, links' focus rings and text selection. Color never encodes the level.

## Typography

Archivo, self-hosted. Page and verdict headings use the 75% width at weight 800. Figures are tabular.

## Layout

From 64rem, a 22rem rail holds navigation and controls, with a 2px ink rule beside it. Below that the order is header, location and examples, results, setup values. Result rows switch to four columns by container width.

## Elevation & Depth

Flat. Only the info popup has a shadow.

## Shapes

Small radii, 1px `line` rules between rows, 2px `ink` rules under headings. No cards.

## Components

- **Sky cover** (`SkyCover.tsx`): a circle filled by quarters for levels 1 to 5, dashed when there is no level. Always beside the written level.
- **Buttons** (`.btn`, `.btn-primary`): ink outline, ink fill when primary or pressed.
- **Fields** (`.field`): 1px `line` border; red border when invalid.

## Do's and Don'ts

- **Do** write the level number and name beside every circle.
- **Don't** color levels like a Storm Prediction Center outlook.
- **Don't** add tinted cards around sections.
