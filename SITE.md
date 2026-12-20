# Developing the research website

The English edition starts at [localhost:3001](http://localhost:3001/). The [Portuguese edition](http://localhost:3001/pt) uses the same paths with a `/pt` prefix. The two editions share section IDs so readers can change languages at a section link.

The desktop menus and the single mobile menu share the `navigation` groups in [site.ts](src/lib/site.ts). The language picker reads the supported language tags and native names from [locale.ts](src/lib/locale.ts). When adding an edition, register its code there and supply its translated content, including both manuscripts and the localized error page. English stays at the root.

Articles open with a single centered column of text. The robot illustration leads the home page and appears in the article when a thousand firms compete for one account. Keep artwork beside the passage it illustrates in both languages. The contents menu sits with the citation, print and source icons above the text. Each icon has a localized accessible name that also appears on hover and keyboard focus.

[The reading animation](src/styles/motion.css) follows a paragraph’s first entrance from below the viewport. Browsers without scroll timelines use a short timed entrance. Following an anchor, moving keyboard focus and rereading a passage keep the text at full contrast. Static HTML, print and reduced-motion views show the text immediately.

## Run locally

Use Node.js 22 with npm. Run these commands in the repository root.

```sh
npm ci
npm run dev
```

The first run creates responsive images from the versioned artwork. The development server also serves the CSV and RSS files.

## Check a release

```sh
npm run lint
npm test
npm run build
npm run preview
```

The development server and Wrangler preview both default to port 3001. Stop the development server before switching to the preview. The preview serves the production build locally.

With the preview running, use a second terminal and an installed Google Chrome to run `npm run test:browser`. Set `PREVIEW_URL` for a different local preview address. The suite uses one page at a time in an isolated browser and simulates clipboard and print actions. It checks every public page at desktop and mobile widths, runs axe, verifies CSV and citation downloads, and exercises navigation, reading with and without motion, keyboard interaction, charts, the cost example, localized 404 pages and reading with JavaScript disabled.

The production build runs image optimization, Vite's client and server builds, static rendering, an internal link and asset crawl, then TypeScript. `npm run crawl` checks an existing build. `npm run format` applies Biome.

## Hosting and subscriptions

The [public site](https://pedroodelvalle.github.io/economics-of-abundance/) uses GitHub Pages. A maintainer starts the **Publish research site** workflow manually from `main`. The workflow checks the data, builds the static site and crawls the output before uploading only `dist/`. Set the repository's Pages source to **GitHub Actions**. A subdirectory in `VITE_SITE_URL` sets the router base, asset prefix and directory indexes for deep links.

Cloudflare Pages can serve the static `dist/` directory from `npm run build`. The repository root is the build directory. The server bundle in `dist-ssr/` only runs during the build. The output includes HTML, localized error pages, language alternates, structured metadata, RSS, CSV, sitemap, robots and the rules in `public/_headers`.

All settings in [.env.example](.env.example) are optional, public and evaluated at build time. Keep credentials out of these variables.

| Setting | Effect |
| --- | --- |
| `VITE_SITE_URL` | Canonical origin for search, citations, feed entries and sharing. Defaults to `CF_PAGES_URL` on Pages or `http://localhost:3001` locally. Set the permanent origin before publishing under a custom domain. |
| `VITE_SUBSTACK_URL` | Displays a link to the publication or its subscription page. |
| `VITE_NEWSLETTER_FORM_URL` | Enables a standard HTML form that posts the field `email` to a public subscription endpoint. The provider handles confirmation, errors and storage. Use an HTTPS endpoint that accepts form submissions. |

The default site offers [English RSS](http://localhost:3001/feed.xml), [Portuguese RSS](http://localhost:3001/pt/feed.xml) and GitHub updates. It collects no email addresses. Contribution links open issue drafts on GitHub for the reader to review and submit.

## Maintain the publications

- The manuscript comes from [essay.md](essay.md) and [essay.pt-BR.md](essay.pt-BR.md). Update both editions together. When publishing a new version, update its metadata in `src/content/publications.ts` and the revision used for citations in `src/lib/site.ts`.
- The illustrated article is a separate edition. `src/content/archive/` contains the two manuscripts from [revision f9744af](https://github.com/Pedroodelvalle/economics-of-abundance/tree/f9744af2f17e6ff6d29759db0b94274f4989efdc). Its illustrations, chart placements and editorial notes are rendered by `src/components/article.tsx` and `src/components/endnotes.tsx`.
- `scripts/markdown.ts` parses the local Markdown at build time. Its `readingCopy` function handles wording specific to the web edition while preserving the cited source files. The article component renders supported elements and maps research links and section IDs. Keep both languages aligned when adding a heading or a new kind of content.
- The proposed study in `src/components/study.tsx` develops the [distribution test](hypotheses.md#distribution). Its cost calculator illustrates a ratio with hypothetical inputs.
- `src/content/questions.ts` follows the order of the five [public discussions](README.md#research-questions). `src/content/community.ts` holds the founder's letter, principles and contribution prompts.
- Original illustrations and chart images live in [figures](figures/README.md). Additional editorial images and the founder's portrait from the Conty author profile live in `src/assets/`. Declare source dimensions in `src/lib/art.ts`. `npm run images` builds local WebP variants and JPEG link previews in `public/media/`.

## Publish data

The Observatory presents six indicators based on the [original figures](figures/) and [reference notes](references.md). Each chart, table and CSV uses the same observations. Employment uses the ten US estimates in [Maddison's appendix, table 1](https://www.doria.fi/bitstream/handle/10024/148637/j33.pdf?isAllowed=y&sequence=1#page=118). The other figures reproduce the project's reported values or compute ratios from the published endpoints. The methodology and limitations on each page describe the scope of the evidence.

The Spotify page also provides the annual hours, quarterly audience figures and calculation steps in a separate CSV. The function in `src/lib/economics.ts` uses the quarterly mean as the denominator. Each source is linked on the indicator page.

To add an indicator, register the sources and reference group in `src/content/sources.ts`. Add the figure and a bilingual entry in `src/content/datasets.ts` with a stable slug, sharing image, period, labels, units, observations, methodology and limitations. Check ordering, coverage and totals. Update the essay placement and its browser check only when the indicator belongs to that edition. The build derives both detail pages, CSVs, feed entries, sitemap and dataset metadata from the registry. CSVs use UTF-8, a comma delimiter, a decimal point and localized headings.

Routes live in `src/routes/` and TanStack Router generates `src/routeTree.gen.ts`. Register new static pages in `src/lib/metadata.ts`. The build checks every internal link and fragment against the rendered files.
