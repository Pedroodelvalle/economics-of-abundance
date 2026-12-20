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

The public site offers [English RSS](https://pedroodelvalle.github.io/economics-of-abundance/feed.xml), [Portuguese RSS](https://pedroodelvalle.github.io/economics-of-abundance/pt/feed.xml) and GitHub updates. It collects no email addresses. Contribution links open issue drafts on GitHub for the reader to review and submit.

## Maintain the publications

- The manuscript comes from [essay.md](essay.md) and [essay.pt-BR.md](essay.pt-BR.md). Update both editions together. When publishing a new version, update its metadata in `src/content/publications.ts` and the revision used for citations in `src/lib/site.ts`.
- The illustrated article is a separate edition. `src/content/archive/` contains the two manuscripts from [revision f9744af](https://github.com/Pedroodelvalle/economics-of-abundance/tree/f9744af2f17e6ff6d29759db0b94274f4989efdc). The Portuguese reading copy in [article.pt-BR.md](src/content/article.pt-BR.md) revises the prose while preserving the archived source for citation. Its illustrations, chart placements and editorial notes are rendered by `src/components/article.tsx` and `src/components/endnotes.tsx`.
- `scripts/markdown.ts` parses the local Markdown at build time. Its `readingCopy` function handles wording specific to the web edition while preserving the cited source files. The article component renders supported elements and maps research links and section IDs. Keep both languages aligned when adding a heading or a new kind of content.
- The [note on human agency](research/agency/) uses two Markdown editions and the same verified numerical release as the data explorer. Keep its source revision in `src/lib/site.ts` aligned with the files cited. Update the numerical checks in `research/agency/test_edition.py` with any new claims.
- The bilingual answers use [questions.ts](src/content/questions.ts), with details on [how each theory could fail](hypotheses.md). The forecast table reads the locked December 2026 [register](research/forecasts/ledger.json). Publish scores in a separate release. Keep [the issue date and rules](research/forecasts/) intact.
- The proposed study in `src/components/study.tsx` develops the [distribution test](hypotheses.md#distribution). Its cost calculator illustrates a ratio with hypothetical inputs. The running club example tests how a free alternative changes a fee ceiling. Both use functions in [economics.ts](src/lib/economics.ts).
- `src/content/questions.ts` follows the order of the five [public discussions](README.md#research-questions). `src/content/community.ts` holds the founder's letter, principles and contribution prompts.
- Original illustrations and chart images live in [figures](figures/README.md). Additional editorial images and the founder's portrait from the Conty author profile live in `src/assets/`. Declare source dimensions in `src/lib/art.ts`. `npm run images` builds local WebP variants and JPEG link previews in `public/media/`.

## Publish data

The [evidence register](research/README.md) links each open question to sources, verification commands and exclusions. The public explorer groups indicators by topic, including a separate section for subjective forecasts. Estimates, reported observations and experimental results are distinguished in each method note. The older [artwork](figures/) stays with its publication. Archived indicators have short explanations at their existing URLs and are excluded from current data downloads.

1. Preserve an extract with dates, table or field identifiers, units, rounding rules, coverage, inclusion criteria, data rights and exact source URLs. If a source cannot be redistributed, publish the extraction procedure with revision checks.
2. Add numerical checks and rejection cases to the appropriate package in `research/`. Extend [derive.py](research/derive.py), [test_release.py](research/test_release.py) and [verify.py](research/verify.py). Regenerate `research/series.json` from the reviewed sources. Run the offline and online checks in the [reproduction guide](research/README.md#reproduce-this-release).
3. Register indicator links in `src/content/sources.ts`. Keep the article's reference groups tied to its edition. Add a bilingual entry in `src/content/datasets.ts` with a stable slug, a sharing illustration, units, period, question, method, limitations, and an audit link. Give a materially different series a new slug. Use `src/content/revisions.ts` for a withdrawn chart.
4. The build derives the localized pages, chart values, tables, CSVs, feeds, sitemap and structured metadata. CSVs use UTF-8, comma separators, decimal points and localized headings. The Spotify, Netflix, eBay and Lean pages also offer the inputs as separate CSVs. Original precision and source details remain in the evidence packages.
5. The manual GitHub Pages workflow verifies the numeric release without downloading live sources and checks the compiled site in Chrome. [The browser check](scripts/test-pages.ts) serves the built files under the Pages project path on a temporary loopback port inside the runner. It closes the listener when the test finishes. Its review images are a separate one-day build artifact. They are never copied into the site.

Routes live in `src/routes/` and TanStack Router generates `src/routeTree.gen.ts`. Register new static pages in `src/lib/metadata.ts`. The build checks every internal link and fragment against the rendered files.
