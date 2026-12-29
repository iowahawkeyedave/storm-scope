# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

A mix of weather enthusiasts and storm chasers. Enthusiasts check a setup at home; chasers check it in the field, on a phone.

## Product Purpose

Rates how favorable the atmosphere is for tornado, hail and damaging wind, from a forecast loaded for a location or from values typed in by hand. Success is that a person sees the verdict and the reasons for it together.

## Positioning

Its own five-level estimate with the ingredient ratings and limiting factors behind it. It is not a Storm Prediction Center outlook, probability, forecast or warning, and must not look like one.

## Operating Context

Load a location and forecast hour, try a made-up example, or enter values. Read the level, hazards and ingredients. Look up terms in the glossary.

## Capabilities and Constraints

- Features: analyzer, location forecast (Open-Meteo), examples, info popups, glossary, cases page.
- Static Astro site with React islands and Tailwind. Light and dark follow the device.
- Forecast values come from a model, not an observed sounding, and are approximate.

## Brand Commitments

Name: Storm Scope. Five levels: Minimal, Low, Elevated, Strong, Extreme. Level colors stay distinct from the Storm Prediction Center's.

## Evidence on Hand

Four made-up example setups in `src/data/examples.ts`. No testimonials or verification against real events.

## Product Principles

- Verdict and reasons are visible together.
- Never present the estimate as official or certain.
- Usable on a phone at 320px wide.

## Accessibility & Inclusion

Keyboard operable, labeled inputs, and meaning never carried by color alone.
