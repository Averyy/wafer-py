# The wafer-py website

The home page and the docs, built with [Astro](https://astro.build) into static files.

```bash
npm install
npm run dev
npm run build && npm run preview
npm test
```

## Where things come from

- **Docs:** `/docs` is made from the repository's `docs/guide.md` on every build, one page per section. Change the guide and the page follows. `src/lib/menu.ts` holds the menu's groups and order, each page's search description, and the sections that stay out. A new section in the guide appears under "More" until it gets a place there.
- **`/llms.txt`** is the repository's file, unchanged.
- **Home page:** `src/pages/index.astro`. The build stops when the guide counts a different number of challenges than the list there.
- **Links in the guide** to files go to GitHub, and links to headings go to the docs page that has them. The build stops at a link that leads nowhere.

## Pictures, fonts and colours

- Every drawing is an SVG. `wafer.svg` and `escape.svg` (the 404 page) are written into the page itself, so that the eyes can blink. The night scene in `getaway/` is a stack of separate files, listed from back to front in `layers.json`: `depth` (0 to 1) is how far a layer slides with the camera and `drift` lets clouds glide. `src/scripts/getaway.js` moves them. `flight.svg` is the wafer for visitors without JavaScript.
- Files in `src/assets` get a new name whenever their content changes, so browsers can keep them for a year.
- `src/styles/site.css` holds the colours, type and shared parts. `home.css`, `docs.css` and `lost.css` (the 404 page) each start by importing it, which keeps the order of the rules fixed.
- The picture for link previews (`src/assets/social.jpg`) is made from the home page's opening screen, and `favicon.ico` and the touch icon from `src/assets/icon.svg`. The logo in the header is `mark.svg`: the same drawing without the black behind the eyes. Make them again when either changes: `uv run python site/tools/share.py http://localhost:4321/` in the repository root, with the site running.
- The fonts hold ASCII, a few typographic characters and the accents the docs use, which halves their size. Any other character shows in the system font.
- Code in the docs takes its colours from `src/styles/code-theme.mjs`, the same ones the home page uses. `src/lib/code-layout.mjs` decides where its long lines break on a phone and how far they are indented.

## Hosting

On Vercel, the project's Root Directory is `site`, with files outside the root directory included, because the docs read `../docs/guide.md` and `../llms.txt`. `vercel.json` skips the build when none of the three changed since the last deployment.

The site's address, used in canonical links, the sitemap and link previews, is `site` in `astro.config.mjs`.

Vercel Web Analytics runs on the live site only. `src/lib/analytics.ts` takes the script's address from the setting that Vercel passes to the build. After switching analytics on or off in Vercel, deploy again.
