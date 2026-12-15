# writeabout.net design system (A2)

## Rationale

- **Dawn over a city skyline.** Every page opens with a night band (desaturated blue-gray, darker toward the top, like the sky on the book cover). A procedural skyline silhouette and one thin amber **horizon line** close the band. That line is the signature element and the only warm light in the band.
- **Same family as thehorizonproblem.com.** The base palette uses the Horizon tokens: navy `#11233f`, gold `#b5812c`, cream `#f7f4ed`, blue `#2454a6` and ink `#101827`. Inter is the shared sans. The headings are a book serif (Source Serif 4).
- **Reading first.** Body text is Inter at 17–18 px with line height 1.7. The measure is `33.5em`, which comes out at a median of **70 characters per line** (measured). Code blocks, tables and figures can break out of the text column to `52rem`. Below 640 px, code runs edge to edge.
- **Dark mode is "night before dawn".** It uses the deep blue-gray of the cover with amber accents and dimmed cream text. It is not an inverted light mode. Each colour is declared once with `light-dark()`.
- **Code.** JetBrains Mono, with ligatures switched off. The Shiki themes `horizon-dawn` and `horizon-night` are generated from the `--syntax-*` tokens (`src/styles/shiki-themes.mjs`), so syntax colours are covered by the contrast check. A copy button is added by JS. Without JS, the blocks render plainly.
- **Accessibility.** WCAG 2.1 AA is proven by `node scripts/check-contrast.mjs` (168 checks, both modes). Other measures: a skip link, visible focus (blue on cream, amber on night), `prefers-reduced-motion`, and `prefers-color-scheme` with a persisted toggle.
- **No layout shift.** Six self-hosted woff2 files (133 KiB) with `font-display: swap` and metric-matched fallback faces (`size-adjust`, ascent/descent overrides). Every component image has `width` and `height` attributes.

## Files

| File | Purpose |
|---|---|
| `src/styles/tokens.css` | All tokens; naming contract `--bg-*`, `--fg-*`, `--ui-*`, `--syntax-*` |
| `src/styles/fonts.css` | @font-face + fallbacks |
| `src/styles/global.css` | base, band, `.prose`, code blocks, badges, buttons, motion, print |
| `src/styles/shiki-themes.mjs`, `token-utils.mjs` | theme generator, token parser |
| `scripts/check-contrast.mjs` | AA proof; exits 1 on failure or on an unchecked `--fg/--ui/--syntax` token |
| `scripts/screenshot.mjs` | screenshots + checks (overflow, measure, CLS, toggle, reduced motion, no-JS, copy) → `checks.json` |
| `/styleguide/`, `/styleguide/sample-post/` | noindex, excluded from the sitemap |

## Tokens (summary)

- **Colour:** `--bg-page`, `--bg-surface`, `--bg-code`, `--bg-inline-code`, `--bg-band-top/bottom/glow`, `--bg-skyline`, `--bg-callout-{note,tip,warn}`, `--bg-badge(-keynote|-workshop)`, `--bg-button`, `--bg-selection`, `--bg-table-head`. Text: `--fg-text`, `--fg-heading`, `--fg-muted`, `--fg-link`, `--fg-link-hover`, `--fg-accent`, `--fg-inline-code`, `--fg-band(-muted|-accent)`, `--fg-callout-*`, `--fg-badge*`, `--fg-button`. UI: `--ui-accent`, `--ui-focus`, `--ui-band-focus`, `--ui-border-strong`, `--ui-band-border`, `--ui-line`, `--ui-horizon`. Syntax: `--syntax-{text,comment,keyword,string,number,function,type,property,punctuation,tag,inserted,deleted}`.
- **Type:** `--font-serif|sans|mono`, `--text-xs … --text-4xl`, `--leading-body|snug|tight`, `--measure`, `--measure-wide`, `--page-max`.
- **Space:** `--space-3xs … --space-3xl`, `--gutter`. **Radius:** `--radius-sm|md|lg|pill`. **Shadow:** `--shadow-sm|md`. **Motion:** `--ease-out`, `--duration-fast|base`.

## Component API

All components live in `src/components/`, all layouts in `src/layouts/`.

**BaseLayout** `{ title, description?, canonical?, ogImage?, ogImageAlt?, ogType?: 'website'|'article', lang?: 'en'|'de', noindex?, publishedTime?, modifiedTime?, currentPath? }`. Slots: default (in `<main id="main">`), `hero` (inside the night band), `head`. The title gets " – writeabout.net" appended. `og:image` is only emitted when `ogImage` is set.

**PostLayout** `{ title, description?, canonical?, date: Date, updated?: Date, readingTime?: number, lang?, tags?: TagItem[], categories?: TagItem[], author?: string, ogImage?, noindex? }`. Slots: default (post body, styled as `.prose`), `before` (e.g. an old-post `<Callout>`), `after` (AuthorBox, prev/next, comments), `head`. It shows "Updated" only if the dates differ by at least a day, a "Deutsch" badge when `lang="de"`, and the first category as the eyebrow. It includes CodeCopy.

**PageLayout** `{ title, description?, canonical?, eyebrow?, lead?, prose? = true, width?: 'measure'|'wide', lang?, ogImage?, noindex? }`. Slots: default, `head`, `hero-extra`.

**Header** `{ currentPath? }`: nav from `site.ts` (`NAV`) with `aria-current`, the byline link to The Horizon Problem, and the ThemeToggle. **Footer** `{ links? }`.

**PostCard** `{ title, href, date: Date, excerpt?, tags?, readingTime?, lang?, cover?: {src, alt, width, height}, headingLevel?: 2|3, featured? }`: a stretched link with a 16:9 cover.

**TagList** `{ tags: (string | {label, href})[], base? = '/tag/', label? = 'Tags', size?: 'sm'|'md' }`. Pass `{label, href}` with the original WordPress slugs.

**Callout** `{ type?: 'note'|'tip'|'warning', title? }` + slot.

**AuthorBox** `{ name, bio, photo?: {src, alt?, width?, height?}, href? = '/about/', book?: {title, href, line?} | false, headingLevel? }`. Without a photo it shows a monogram.

**TalkList** `{ talks: Talk[], groupByYear? = true, headingLevel? }`. `Talk` uses the field names of `src/data/talks.yaml`: `date` (YYYY[-MM[-DD]]), `event`, `city`, `country`, `online`, `type`, `title`, `language`, `video`, `slides`. `keynote`/`track-keynote` get the keynote badge, `workshop` gets the workshop badge.

**HorizonLine** `{ variant?: 'band'|'rule', skyline? = true }`. **ThemeToggle**, **CodeCopy**: no props.

Helpers: `site.ts` (`SITE`, `NAV`, `LINKS`), `format.ts` (`formatDate`, `isoDate`, `formatPartialDate`), `reading-time.ts` (`readingTime(markdown)`).

**Notes for A6:** Markdown images need `width`/`height` attributes; Astro does not add them for `/public` images, so A1 or A6 must emit them. Add a class of `wide` to a figure to let it break out. Generated OG images should reuse the band and the horizon line.
