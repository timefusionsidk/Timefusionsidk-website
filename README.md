# Timefusions

Static homepage and tool directory for https://timefusionsidk.com. No runtime dependencies, database or account system.

## Build and verify

Run `npm run build`, then `npm test`. Node 20 or newer is required. Output is in `dist/`.

## Vercel

Import this repository, select the Other framework preset, use `npm run build` and output directory `dist`. Add `timefusionsidk.com` and optionally `www.timefusionsidk.com` in Domains; redirect www to the root domain. Use Vercel's supplied DNS values. Existing app subdomains remain on their own projects.

The generated sitemap is https://timefusionsidk.com/sitemap.xml. Submit it alongside the six app sitemaps. Unknown paths use the generated 404 page.

## Analytics

The directory loads GA4 `G-F653VYXS68` only after visitors accept optional analytics. Cookie preferences are local to this origin. This does not change consent behavior on the five independently deployed apps. No ads are configured and no placeholder publisher ID is shipped.

## Where things live

- `layout.mjs`: tool names and text, home page, header and footer
- `build.mjs`: the other pages' text, and the build itself
- `mark.mjs`: the logo drawings, one treatment per tool
- `stage.js`: the interactive logo on the home page
- `style.css`: styles, including each tool's colours at the top
- `analytics.js`: cookie preference behavior
- `og.png`: the link preview image
- `fonts/`: self-hosted Anybody and Instrument Sans (SIL Open Font License)

To add a tool, add it to `tools`, `controls` in `layout.mjs`, `minis` and `scenes` in `mark.mjs`, a scene in `stage.js` and a colour set in `style.css`.
 VectorMint currently links to its Vercel production URL; switch the link to a Timefusions subdomain when that domain is connected.
