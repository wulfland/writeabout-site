# A8 report: performance, accessibility, content fixes

Method: Lighthouse (mobile, default throttling, 3 runs per page, median) against `wrangler dev` on :8787 and once against the
preview; `@axe-core/playwright` (wcag2a/aa, 2.1 a/aa, best-practice; light and dark); Playwright at 360 px for all 144 posts.
Long posts with code: gitvent (2020/12/03), eigene-webservices (2013/12/04), unraveling-github-actions-runner-controller (2023/12/19).

## Lighthouse, local (median of 3; all three runs identical per page unless noted)

| Page | Perf | A11y | BP | SEO | LCP s | CLS | TBT ms |
|---|---|---|---|---|---|---|---|
| / | 100 | 100 | 100 | 100 | 0.76 | 0.0001 | 0 |
| /conferences/ | 100 | 100 | 100 | 100 | 0.76 | 0.0001 | 0 |
| /about/ | 100 | 100 | 100 | 100 | 0.76 | 0.0001 | 0 |
| gitvent | 100 | 100 | 100 | 100 | 0.91 | 0.0001 | 0 |
| eigene-webservices | 100 | 100 | 100 | 100 | 0.91 | 0.0001 | 0 |
| unraveling-github-actions | 100 | 100 | 100 | 100 | 0.91 | 0.0001 | 0 |

## Baseline preview (workers.dev, before fixes)

Perf 100 everywhere, LCP 0.95-1.13 s, CLS 0.0001, TBT 0. A11y 100 except gitvent and unraveling 98 (heading-order). Best Practices
100 except gitvent 77 (third-party cookie set by a `t.co` image). SEO 61-69 on all pages (X-Robots-Tag noindex on workers.dev, plus the
unusable `<siteurl>` links on eigene-webservices). Local SEO before the fixes: 100, except eigene-webservices 92 (crawlable-anchors).

## Fixes

- heading-order: new `rehypeHeadingOrder` (headings never skip a level; body starts at h2). gitvent had an h6 after h2, unraveling an h4 after h2.
- t.co image (gitvent) rendered as a plain link (`rehypeTcoImages`): no third-party cookie.
- Links with a placeholder URL (`http://<siteurl>/...`) become plain text at import (they were uncrawlable).
- axe `region`: hero in BaseLayout is now `<section aria-label="Page header">`.
- 360 px overflow: 17 posts overflowed (long URLs in old comments, in prose and in a post-card excerpt). Fixed with `overflow-wrap: anywhere` on `.prose`,
  `.old-comment` and `.post-card__body`, `min-width: 0` on `.old-comment` and `.post-card`. No content edited.
- Gotcha: after changing `src/data/*.json` delete `.astro/` and `node_modules/.astro` before building (the content cache keeps rendered HTML).

## Acceptance criteria

1. Lighthouse: PASS on all 6 pages (table above). Preview baseline above; SEO on workers.dev is below 100 only because of the intentional noindex.
2. axe: PASS, 0 violations on /, /conferences/, /about/, /archive/, gitvent, eigene-webservices, unraveling, and a German post (fluent-assertions), light and dark.
   `@axe-core/playwright` and `lighthouse` added as devDependencies. Keyboard: skip link focuses `#main`; theme toggle ("Switch to dark theme") and
   copy buttons ("Copy bash code") have names; tab cycling on /, a post and /conferences/ (24-178 stops) shows no trap; focus is visible everywhere
   (post cards show the ring on the card via `:has(:focus-visible)`).
3. 360 px: PASS, 144/144 posts `scrollWidth <= 360` (17 offenders before, 0 after).
4. Alt text: PASS. 0 `<img>` without alt attribute; 149 occurrences (147 unique images) had empty alt: 145 unique (147 occurrences) described in
   `src/data/alt-text.json`, 2 decorative (empty alt on purpose): `/wp-content/uploads/2020/02/nicholas-sampson-izreetu3fkk-unsplash.jpg` and
   `/wp-content/uploads/2020/02/amanda-dalbjorn-mcox6d7zto0-unsplash.jpg` (stock mood photos in "Time to say goodbye"). The map is applied in
   `src/lib/rehype-post.mjs` only where the WordPress alt is empty. Thumbs up/down icons get "Thumbs up: recommended" / "Thumbs down: not recommended".
   Remote images: dimensions in `src/data/remote-image-sizes.json` (5 GitHub, PowerShell gallery icon, alm-days logo 450x200 measured from the web archive).
5. Literal text at source: PASS. `scripts/import-wp.mjs` escapes `<` before a tag-like token in turndown text (prose and link text, not code). 14 posts changed;
   `remarkLiteralUnknownTags` removed from the plugin file and `astro.config.mjs`. Rendered pages show `<siteurl>`, `Resolve<T>`, `<name>` literally.
   check-content --idempotent 6/6 PASS.
6. Build and URLs: PASS. `npm run build` ok; `verify-urls.mjs http://localhost:8787` 945/945.

## Orchestrator items

1. Comment author `mkaufmannblog` is now "Michael Kaufmann" (10 comment files changed).
2. `/mentions/<name>/` links are plain text in posts and comments (the "@mkaufmannblog" text remains).
3. `.../comment-page-1/#comment-9127` is now `.../#comment-9127`; OldComments already renders `id="comment-<id>"` (no component change needed).
   Also: links containing `<`/`>` placeholders are unwrapped (see fixes).

## Open

- alm-days.de/assets/img/sponsor/alegri-logo.jpg (post 2016/03/11 alm-days-2016-in-kln) no longer loads from the live site (no response); only the dimensions were added.
  Decision for Michael/orchestrator: vendor the archived copy or drop the image.
- Five user-images.githubusercontent.com screenshots still hotlink (hence no Best Practices penalty today).
