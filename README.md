# Timefusionsidk

Static company website for https://timefusionsidk.com. No runtime dependencies, database or account system.

## Build and verify

Run `npm run build`, then `npm test`. Node 20 or newer is required. Output is in `dist/`.

## Vercel

Import this repository, select the Other framework preset, use `npm run build` and output directory `dist`. Add `timefusionsidk.com` and optionally `www.timefusionsidk.com` in Domains; redirect www to the root domain. Use Vercel's supplied DNS values. Existing app subdomains remain on their own projects.

The generated sitemap is https://timefusionsidk.com/sitemap.xml. Submit it alongside the six app sitemaps. Unknown paths use the generated 404 page.

## Analytics

The directory loads GA4 `G-F653VYXS68` only after visitors accept optional analytics. Cookie preferences are local to this origin. This does not change consent behavior on the five independently deployed apps. No ads are configured and no placeholder publisher ID is shipped.

## Where things live

- `pages.mjs`: text and markup for home, services, products, lab, tools and about
- `build.mjs`: titles and descriptions, contact, policies and 404, and the build itself
- `layout.mjs`: header, footer and page frame
- `samples.mjs`, `samples.js`, `samples/`: the websites we show as samples, how they open, and their pictures
- `mark.mjs`: the logo drawings, one treatment per tool
- `story.js`: the 3D logo on the home page, drawn on a 2D canvas
- `stage.js`: the interactive logo on the tools page
- `play.js`: the project builder, toy till, lab experiments and contact brief
- `style.css`: shared styles, with each part's colours at the top; `company.css`: the company pages
- `sfx.js`: sound effects, synthesised in the browser, and the mute button
- `film.js`, `film/`: the brand film at the end of the home page and how it opens
- `analytics.js`: cookie preference behavior
- `og.png`: the link preview image
- `fonts/`: self-hosted Anybody and Instrument Sans (SIL Open Font License)

To add a tool, add it to `tools` and `controls` in `pages.mjs`, `minis` and `scenes` in `mark.mjs`, a scene in `stage.js` and a colour set in `style.css`.
