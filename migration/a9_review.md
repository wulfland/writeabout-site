# A9 design review: writeabout.net (Horizon dawn design)

Reviewer: A9 (independent). Preview: https://writeabout.kaufmannm.workers.dev, reviewed 2026-12-15.
Method: Playwright 1.60 / Chromium, light and dark (`prefers-color-scheme`), widths 360 (DPR 2) and 1280.
All screenshots are in `migration/a9/`, named `<page>_<scheme>_<width>.png`. Full-page JPEGs are `*_full.jpg`.
Detail crops are `myflow_code_*`, `myflow_yaml_*`, `myflow_bash_*`, `myflow_tail0-3_*`, `table_*`, `keystrokes_light_360.png` and `interact_*`.
I formed this judgement before reading any design README or agent report. No code was changed.

## Scores

| # | Criterion | Score |
|---|-----------|:-----:|
| 1 | Recognisably part of the Horizon Problem family (and not a sales page) | **9** |
| 2 | Reading comfort for long technical posts | **7** |
| 3 | Code readability in both modes | **6** |
| 4 | Hierarchy and navigation on mobile | **6** |
| 5 | Polish and consistency | **5** |

## Orchestrator suspicions

**(a) On desktop the post title column is offset from the body column. CONFIRMED.**
Measured at 1280 px: `h1` left = 224 px, width 832 (`.post-hero`, `max-width: var(--measure-wide)` = 52rem). The body `p`, `h2` and `pre` start at left = 339 px, width 603 (`--measure` = 33.5em).
That is a 115 px step between the eyebrow, title and meta and the first paragraph. It shows on every post and on prose pages that use the same pattern: About and Publications.
Evidence: `myflow_light_1280.png`, `new2026_dark_1280.png`, `de2013_light_1280.png`, `about_light_1280.png`, `publications_light_1280.png`.
Listing pages (Talks, 404, home, category) use the 832 px column for both hero and content, so they are internally consistent. The step only appears where hero and prose meet.

**(b) On mobile the dot separator in the post meta wraps to the start of a line. CONFIRMED,** and there is a second bug in the same rule.
- `new2026_light_360.png`: "4 March 2026 • Updated 2 March 2026" then a new line starting "• 3 min read".
- `keystrokes_light_360.png`: worse. Each of the three items is on its own line and two lines start with an orphan dot.
- The dot is a `::before` on the following `span` (`PostLayout.astro`, `.post-hero__meta > span:not(.badge) + span::before`), so it always travels with the item that wraps.
- Second bug: the selector `span:not(.badge) + span` also matches the **Deutsch badge**, because the badge follows a non-badge span. The amber dot is drawn *inside* the pill. See `de2013_light_1280.png` and `de2013_dark_360.png`.

## Evidence by criterion

### 1. Family resemblance: 9
- The night band uses navy to blue-gray with a dawn glow, a flat skyline silhouette and a thin amber horizon line. Under the band the body is cream in light mode and deep navy in dark mode. Accents are amber and type is Source Serif 4. This reads clearly as the book's world without copying the book page (`home_light_1280.png`, `home_dark_1280_full.jpg`, `conferences_dark_360.png`).
- There is no book cover, no buy button and no hero promo. The book appears only as a tagline link, the author box line and a Substack block. That is the right restraint for a technical blog.
- Dark mode is the more atmospheric variant and the light mode keeps the band, so both stay in the family.
- Small deduction: the dark-mode theme-toggle icon (a sun on the horizon) is the only branded micro-detail. A gold "dawn" touch is missing in light-mode interactive states: links are a generic blue (`#2b5aa8`-ish) that is not in the book palette (`myflow_light_1280.png`).

### 2. Reading comfort: 7
Good:
- Body is Inter 18 px / 30.6 px (1.7) at about 70 characters (603 px). That is a comfortable measure and rhythm.
- H2 is Source Serif 32 px with clear space above (`myflow_tail*_light_1280.png`).
- Lists have amber bullets with comfortable spacing.
- Tables have a quiet header row and row rules (`table_light_1280.png`).
- Captions are italic, and figures fill the column width (`myflow_end*` and `myflow_tail*`).

Problems:
- The title and body misalignment from (a) breaks the reading line at the most important moment.
- There is dead space between the horizon line and the first paragraph: about 100 px at 1280 and about 75 px at 360 (`myflow_light_1280.png`, `myflow_light_360.png`, `new2026_light_360.png`). Above-the-fold space is precious for search visitors.
- Old posts (2013) render WordPress `_thumb` images at their natural 205 to 244 px, centred. The screenshots inside them are unreadable, and nothing signals that they link to the full image (`de2013_light_1280_full.jpg`).
- On mobile, tables scroll horizontally inside a `display:block` table with no affordance: the last column is simply cut ("Hier sol…", "Lib.cs…") with no fade or shadow (`table_dark_360.png`; table scrollWidth 371 vs clientWidth 326).
- The post footer shows two pill rows with duplicates: Categories "#DevOps #Git #GitHub" and Tags "#Featured #Git #GitHub". "Featured" is a WordPress artefact. The two rows are also not labelled visibly (`myflow_tail0_light_1280.png`).
- `text-wrap: pretty/balance` produces very short second lines in paragraphs and list items ("…new commits / are pushed.", "…into one / single commit:"). This is fine in headings but reads oddly in body text (`myflow_end1_light_1280.png`, `myflow_bash_dark_1280.png`).

### 3. Code readability: 6
Good:
- Shiki has custom horizon-dawn and horizon-night themes. Syntax colours are restrained and legible in both modes: YAML keys, strings and numbers, shell `$` and commands (`myflow_yaml_light_1280.png`, `myflow_yaml_dark_360.png`, `myflow_bash_dark_1280.png`).
- Language labels ("YAML", "SHELL") are shown.
- `pre` blocks are focusable (`tabindex=0`) and scroll horizontally on mobile.
- The copy button has an `aria-label` ("Copy bash code"), shows a "Copied" state and works.

Problems:
- **Code font is 13.44 px against 18 px body (0.75 ratio).** It looks noticeably small next to the prose, especially at 1280 (`myflow_code_light_1280.png`). Aim for 15 to 16 px.
- **Copy includes the shell prompt.** Clicking Copy on `$ git commit --amend` puts `"$ git commit --amend"` on the clipboard (verified with `navigator.clipboard.readText()`). Pasted into a terminal, this fails. For the main audience (people copying a command from a search result) this is the most important code interaction.
- 18 of the 24 blocks in the MyFlow post are `data-language="text"`. They have no label and no highlighting, even though most are shell commands starting with `$`. So identical-looking content alternates between highlighted "SHELL" blocks and grey "text" blocks (`myflow_code_dark_1280.png` vs `myflow_bash_dark_1280.png`).
- An import artefact: the prose sentence "Note that I use the GitHub CLI to interact with pull requests as I find i…" is rendered as a one-line code block with a copy button (`myflow_code_light_1280.png`, `myflow_code_dark_360.png`).
- The `PostLayout` header comment promises that "code blocks and tables may break out wider" (to `--measure-wide`), but `pre` and `table` are exactly 603 px wide. Long YAML lines scroll at 1280 even though there is 800+ px of free space (`myflow_yaml_dark_360.png` for mobile; the desktop measurement is in the notes).
- The copy button sits in its own top row. For one-line blocks this nearly doubles the block height (`myflow_code_light_1280.png`).

### 4. Mobile hierarchy and navigation: 6
Good:
- All five nav items are visible without a hamburger, and the active state is an amber underline.
- The theme toggle is a 40 px circle (a good touch target).
- Prev and next post cards, related posts and the newsletter come after the author box in a sensible order. The footer is simple (`myflow_tail0_dark_360.png`, `myflow_tail3_dark_360.png`).
- The keynote filter pills and the Search page are reachable.

Problems:
- **The header costs about 125 CSS px** (logo, a two-line tagline, the nav row). Add the eyebrow, title and meta and then the 75 px gap: on a 360×780 viewport the first body line appears at about y = 580 for a 3-line title. For "Stop Counting Keystrokes…" the body is effectively below the fold (`keystrokes_light_360.png`, `new2026_light_360.png`). A search visitor sees only chrome and title on arrival.
- On the home page at 360, no post is visible above the fold: the hero intro fills the whole screen (`home_light_360.png`).
- The meta line wraps with orphan dots, as in (b).
- The Search page is the default Pagefind UI, only lightly themed. Result titles are in Inter, not the Source Serif used everywhere else. The "Clear" button has a hard black or white 2 px default border. Meta shows a raw "Date: 2018-05-04" chip. The mobile title line-height is very loose (`search_light_1280.png`, `search_dark_360.png`).
- The category page has no count or description and drops straight into cards (`category_light_360.png`). The cards' double padding (page 16 px + card 24 px) leaves only about 260 px for text.
- There is no way to reach topics or categories from a post except the small eyebrow link. The home "Topics" list is at the very bottom, after pagination (`home_dark_1280_full.jpg`).

### 5. Polish and consistency: 5
- **The keynote filter on /conferences/ is broken.** Clicking "Keynotes only (11)" sets `aria-pressed` and `#keynotes` and puts `hidden` on 100 `li.talk` elements. But `TalkList.astro` sets `.talk { display: grid }`, which overrides the UA `[hidden]` rule, so 60 talks stay visible. Only the year sections without keynotes disappear. The first visible item after filtering is still a "Talk" (`interact_keynotes_light_1280.png`).
- **"Updated" earlier than the publish date:** "4 March 2026 • Updated 2 March 2026" (`new2026_light_360.png`) and "24 February 2026 • Updated 20 February 2026" (`keystrokes_light_360.png`). `showUpdated` uses `Math.abs(...)`, so it also shows an "update" that is older than the post.
- The Deutsch badge has the stray dot inside it, as in (b).
- The German post shows an English callout: "Note: This post is from 2013; some details may be out of date." It is also in a blue info style that is the only blue surface in the palette (`de2013_light_1280.png`, `de2013_dark_360.png`).
- Earlier comments:
  - The author and the date run together: "Erik P. Ernst (@EPErnst)29 December 2021".
  - Pingback titles show raw entities: "Git Branching Guidance for DevOps Teams &#8211; writeabout.net".
  - Pingbacks are mixed in with real comments (`myflow_tail2_light_1280.png`, `myflow_tail3_light_1280.png`).
- The Giscus "Comments" section is an empty block of about 120 px under its intro line in my captures (`myflow_tail3_light_1280.png`). The section lazy-loads, so I could not confirm whether it fills on scroll. At minimum, reserve less space or show a "Loading comments…" or "Load comments" button.
- Archive: the date and title sit inline, so long titles wrap under the date with no hanging indent. This makes a ragged list (`archive_dark_1280.png`). A two-column grid (date | title) would fix it.
- The search UI differs between pages. On 404 it is an input plus a navy "Search" button in the content column; on /search/ it is the Pagefind box with a "Clear" button in the prose column (`notfound_light_1280.png` vs `search_light_1280.png`).
- On the Talks page, "thehorizonproblem.com/speaking" is plain text, not a link (`conferences_light_1280.png`).
- Filter pills are navy when active in light mode and amber when active in dark mode. That is acceptable, but the inactive pill in light mode has almost the same weight as the active one.
- Good:
  - Keyboard: the skip link comes first, the tab order follows reading order (logo → tagline link → nav → theme toggle → eyebrow → body links → `pre` → Copy), and every stop has a visible 2 px focus ring (`interact_tab1_light_1280.png`, `interact_tab9_light_1280.png`).
  - The theme toggle updates its `aria-label` ("Switch to light theme"), stores the choice in `localStorage` and keeps it after a reload (`interact_toggle_dark_1280.png`).
  - German umlauts render correctly in Inter and Source Serif ("näher", "Außerdem", "für").
  - The 404 page gives a search box and the newest posts.

## Prioritised fix list

### Must-fix (criteria 2, 3, 4 and 5 are below 8)

1. **Keynote filter does nothing visible.**
   - Where: `src/components/TalkList.astro`.
   - Fix: add `.talk[hidden] { display: none; }`, or globally `[hidden] { display: none !important; }` in `src/styles/global.css`.
   - Why: a shipped feature is broken.
   - Effect: the filter shows exactly 11 talks.
2. **Align the post title block with the body column.**
   - Where: `src/layouts/PostLayout.astro`, `.post-hero` (and the About and Publications page heroes in `PageLayout.astro`).
   - Fix: give `.post-hero` `max-width: var(--measure)` with the same `margin-inline: auto` as `.post__narrow`, so the eyebrow, title, meta and body share one left edge at 339 px. The title may still be allowed to run wider to the right. Alternatively, left-align the prose column to the hero's left edge.
   - Why: the 115 px step is the most visible layout flaw on every post.
   - Effect: one strong reading axis from category to first paragraph.
3. **Meta line separators.**
   - Where: `PostLayout.astro`, `.post-hero__meta`.
   - Fix: stop drawing the dot as a `::before` on the next item. Either use `gap` without dots, or put the dot as `::after` on the *preceding* item and hide it on the last item of each line. The simplest robust option is a `·` text separator inside a `white-space: nowrap` group per item ("4 March 2026 ·"). Exclude the badge explicitly: `span:not(.badge) + span:not(.badge)::before`.
   - Why: orphan dots at line starts, and a dot inside the Deutsch pill.
   - Effect: a clean meta line at 360 px and a clean badge.
4. **"Updated" only when later than the publish date.**
   - Where: `PostLayout.astro` line 40.
   - Fix: `showUpdated = updated && updated.getTime() - date.getTime() >= 86_400_000` (no `Math.abs`).
   - Why: "Updated 2 March" on a post from 4 March looks wrong and costs trust.
   - Effect: the meta is correct and shorter on mobile.
5. **Copy button must not copy prompts.**
   - Where: `src/components/CodeCopy.astro`.
   - Fix: when the block language is shell, bash, sh, console or text, strip a leading `$ ` or `> ` from each line before writing to the clipboard (and drop output lines if you mark them).
   - Why: the core use case is copying a command from a search hit, and today the pasted command fails.
   - Effect: copy-paste just works.
6. **Bigger code type.**
   - Where: `src/styles/global.css` or the prose styles for `pre`/`code` (currently 13.44 px).
   - Fix: set `pre` to about 15 px (0.85em) with line-height 1.6, and inline `code` to 0.9em.
   - Why: the 0.75 ratio makes code look secondary in a code-heavy blog.
   - Effect: noticeably easier scanning of commands and YAML in both modes.
7. **Let code blocks and tables break out to `--measure-wide` on desktop, as the layout comment promises.**
   - Where: prose styles: `.prose pre, .prose table { width: min(var(--measure-wide), 100vw - 2*gutter); margin-inline: calc((var(--measure) - that) / 2) }`, or a grid with named full and wide columns.
   - Why: long YAML and PowerShell lines scroll needlessly at 1280.
   - Effect: less horizontal scrolling, and the wide column visually matches the hero width.
8. **Compact the mobile chrome above posts.**
   - Where: `src/components/Header.astro`, `PostLayout.astro`, `BaseLayout.astro` (`.band__hero`).
   - Fix:
     - Below 600 px, hide the "author of The Horizon Problem" tagline or move it to the footer.
     - Put the nav on the logo row, or make it a single horizontally scrollable row.
     - Reduce the hero's top padding and the `.post { padding-top: var(--space-xl) }` gap to about `--space-m`.
     - Scale the mobile `h1` from about 36 px to about 30 px.
   - Why: search visitors see no body text on arrival.
   - Effect: the first paragraph appears above the fold on 360×780 for titles of three lines or fewer, and the gain is about 150 px.
9. **Theme the search results.**
   - Where: `src/components/SearchBox.astro` (Pagefind CSS variables plus overrides).
   - Fix:
     - Set result titles in Source Serif at the card-title size with normal line-height.
     - Format the date like the rest of the site ("4 May 2018") instead of the raw "Date: 2018-05-04" chip.
     - Style "Clear" as a quiet text button.
     - Use the same input style on 404 and /search/.
   - Why: this is the main navigation tool for a 144-post archive, and it currently looks like a foreign widget.
   - Effect: consistent, more trustworthy search.
10. **Fix the earlier-comments rendering.**
    - Where: `src/components/OldComments.astro` and the comment data.
    - Fix:
      - Add a gap or separator between author and date: the meta is a flex or grid container, so the literal space collapses.
      - Decode HTML entities in pingback author names.
      - Move pingbacks into a collapsed "Mentioned in" list, or drop them.
    - Why: visible glitches at the end of the most-read posts.
    - Effect: clean comment threads.
11. **Mobile tables need a scroll cue.**
    - Where: prose table styles.
    - Fix: wrap tables in a scroll container with an edge fade or shadow (or `background-attachment: local` shadows), and allow long tokens to break (`overflow-wrap: anywhere` in cells).
    - Why: content is silently cut (`table_dark_360.png`).
    - Effect: readers notice there is more, and less needs scrolling.
12. **De-duplicate the post footer tags.**
    - Where: `PostLayout.astro` and `TagList.astro`.
    - Fix: merge categories and tags into one row, de-duplicate them case-insensitively, drop "Featured", and add a small visible label ("Filed under").
    - Why: the two near-identical rows look like a bug.
    - Effect: one clean row of tags.

### Nice-to-have

13. Give `text`-language blocks that start with `$` the shell highlighting and a "SHELL" label at import or render time. Re-convert prose lines that were imported as code (MyFlow "Note that I use the GitHub CLI…"). Effect: consistent code blocks.
14. Old WordPress thumbnails:
    - Render the linked full-size image at column width instead of the `_thumb` (or use `srcset`).
    - Otherwise add a visible "click to enlarge" cue or a lightbox.
    - Also serve resized images: some originals are 4290 px PNGs displayed at 603 px (MyFlow).
15. German posts: localise the "This post is from 2013" callout ("Dieser Beitrag ist von 2013 …"). Consider an amber or neutral note style instead of the off-palette blue.
16. Home page:
    - Show the first post card above the fold on mobile by shortening the intro.
    - Move "Topics" (or a compact topic row) above the post list, so people can browse by subject right away.
17. Archive: use a date | title grid with a hanging indent and tabular numbers.
18. Category pages: add a post count and a one-line description under the title, and reduce the card padding on mobile.
19. Make "thehorizonproblem.com/speaking" on the Talks page a link. Give the inactive filter pill a lighter weight in light mode.
20. Use `text-wrap: pretty` only on headings and card titles, not on body paragraphs and list items.
21. Giscus: replace the empty reserved block with a "Load comments" button or a skeleton, so the end of the page does not look broken before it loads.
22. Consider a warm amber or gold link-hover or underline colour in light mode, to tie body links to the palette (the book uses gold), while keeping AA contrast.

## Three screenshots that best show the main issues
- `migration/a9/myflow_light_1280.png`: title, eyebrow and meta are offset 115 px from the body column, with a large gap before the first paragraph.
- `migration/a9/keystrokes_light_360.png`: meta dots wrap to line starts, the "Updated" date is earlier than the publish date, and the body is pushed below the fold.
- `migration/a9/interact_keynotes_light_1280.png`: "Keynotes only" is active, yet a regular "Talk" is still listed (the filter is broken).

---

# Round 2 (re-review after a9f94af / 390f3cd)

Reviewed 2026-12-15, about 19:40 CET. Screenshots are in `migration/a9/round2-review/` with the same naming as round 1, plus `fluent_*` (German 2013 post /2013/08/27/fluent-assertions/), `table_*`, `keystrokes_*`, `myflow_author_*` and `myflow_mentions_*`.

## Important: the live preview is stale

https://writeabout.kaufmannm.workers.dev still serves the **round-1 build**:
- CSS bundle `BaseLayout.C5ZGLmDO.css`, with no `[hidden]` rule.
- The post `h1` sits at x=224 and the body at x=339.
- `pre` is 13.44 px.
- Copy keeps the `$ ` prompt.
- "Keynotes only" leaves 60 talks visible.
- "Updated 2 March 2026" is still shown on the 4 March post.

Evidence: `live_stale_myflow_light_1280.png` and `live_stale_keynotes_light_1280.png`. Cloudflare returned `cf-cache-status: HIT`.

The local `dist/` (built 19:35 from HEAD 390f3cd, bundle `BaseLayout.C2jXzZgS.css`) contains the fixes. **All round-2 judgements below are therefore made on `dist/` served locally (static server on localhost:8799) with the same Playwright script, not on the live URL.** The 404 page was captured as `/404.html`. Giscus cannot load from localhost, so it was not re-tested. **The build must be deployed (`npm run deploy`) and the preview re-checked before sign-off.**

Side note: commit 390f3cd contains some of *my* in-progress files from `migration/a9/round2-review/` (taken mid-run from the stale live site). They have since been overwritten with the local-build captures.

## Scores, round 2 (local build of HEAD)

| # | Criterion | R1 | R2 |
|---|-----------|:--:|:--:|
| 1 | Horizon Problem family | 9 | **9** |
| 2 | Reading comfort, long posts | 7 | **8** |
| 3 | Code readability | 6 | **9** |
| 4 | Mobile hierarchy and navigation | 6 | **8** |
| 5 | Polish and consistency | 5 | **7** |

## Status of the 12 round-1 must-fix items

| # | Item | Status | Evidence |
|---|------|--------|----------|
| 1 | Keynote filter | **Fixed** | 11 of 111 visible after clicking, 0 non-keynotes. "All talks" brings back 111. A fresh load of `/conferences/#keynotes` shows 11. `interact_keynotes_light_1280.png` |
| 2 | Title column offset | **Fixed** | Eyebrow, `h1` and meta are at x=339, the same as the body (`h1` may run to 718 px wide). `myflow_light_1280.png`, `new2026_light_1280.png`, `search_light_1280.png`, `archive_light_1280.png` |
| 3 | Meta dots and badge dot | **Fixed** | "24 February 2026 • 11 min read" on one line at 360 (`keystrokes_light_360.png`). The Deutsch pill has no dot (`de2013_dark_360.png`) |
| 4 | "Updated" before the publish date | **Fixed** | Meta is now "4 March 2026 · 3 min read" and "24 February 2026 · 11 min read" |
| 5 | Copy includes the prompt | **Fixed** | Clipboard after Copy: `git commit --amend` and `git reset --soft HEAD~3\ngit commit`. There is a "Copied" state. `myflow_code_light_1280.png` |
| 6 | Code font size | **Fixed** | `pre` is 15.3 px / 24.5 px at desktop and 14.5 px on mobile. `myflow_code_*`, `fluent_code_light_1280.png` |
| 7 | Code and table breakout | **Fixed** | `pre` is 832 px at x=224 on desktop and full-bleed 360 on mobile. `myflow_yaml_light_1280.png`, `myflow_code_dark_360.png` |
| 8 | Mobile chrome above the fold | **Fixed** | The header is 90 px (was about 125). First body line: keystrokes y=397, new2026 y=335, fluent y=241 (on a 780 px viewport). The home page shows the first card above the fold (`home_light_360.png`) |
| 9 | Search theming | **Fixed** | Serif result titles, "4 May 2018" dates, a quiet "Clear" button, and the same pill input on 404. `search_light_1280.png`, `search_dark_360.png`, `notfound_dark_1280.png` |
| 10 | Earlier comments | **Fixed** | "Erik P. Ernst (@EPErnst)  29 December 2021" is spaced. Pingbacks sit in a collapsed "Mentioned in 2 pages" list with decoded en dashes. `myflow_tail3_light_1280.png`, `myflow_mentions_light_360.png` |
| 11 | Mobile tables | **Fixed** | Cells wrap, so the table fits (scrollWidth 326 = clientWidth 326) and nothing is cut. `table_dark_360.png` |
| 12 | Duplicate tag rows | **Fixed** | A single "FILED UNDER #DevOps #Git #GitHub" row with no "Featured". `myflow_tail0_light_1280.png`, `myflow_author_light_360.png` |

Nice-to-haves also done:
- 18 "text" blocks are now labelled bash (MyFlow: bash 16, yaml 2, text 4).
- The prose "Note that I use the GitHub CLI…" is no longer a code block.
- The German "Aus dem Archiv" callout is in amber (`de2013_dark_360.png`).
- 2013 screenshots render at column width (`fluent_img_light_1280.png`).
- The archive uses a date | title grid (`archive_light_1280.png`).
- Talks has an invite link (`conferences_light_1280.png`).

Re-tested interactions:
- The theme toggle flips its `aria-label`, keeps the choice after a reload, and is 40×40.
- Tab order is unchanged and correct, with a visible focus ring on every stop.
- Search works.

## Regressions and new issues

1. **About page: the portrait no longer floats (regression, must-fix).**
   - The prose container is now a CSS grid (`global.css`: `:where(.prose, .prose > [data-pagefind-body]) > * { grid-column: content }`). `float: right` on `.about-photo` (`src/pages/about.astro`) has no effect in a grid.
   - The photo now sits alone on its own row, indented 24 px from the text edge by its `margin-left: var(--space-m)` (x=363 vs 339). The bio starts about 270 px lower: `about_light_1280.png`, `about_dark_360.png`. In round 1 it was floated right beside the text.
   - Fix: wrap the photo and the first paragraphs in a non-grid flow box (the existing `.prose__flow` pattern looks meant for this), or place the photo as a grid item in the right part of the `wide` track. On mobile, drop the left margin so it aligns with the text.
   - No posts use WordPress `alignleft`/`alignright`, so the regression is limited to About.
2. **Zigzag left edge between prose and code (nice-to-have).** Every code block now breaks out to 832 px, including one-line commands. The left edge alternates 339 → 224 → 339 down MyFlow (`myflow_code_light_1280.png`, `fluent_code_light_1280.png`). Consider keeping the code's left edge on the prose line and extending only to the right, or breaking out only blocks wider than the measure.
3. **The live deployment lags the repo** (see above). This is not a design defect, but every fix above is invisible to readers until the build is deployed.
4. Unchanged nice-to-haves:
   - The home "Topics" list is still at the very bottom (`home_light_1280_full.jpg`).
   - Category pages have no count or description (`category_light_360.png`).
   - Mobile nav text is 14 px (the targets are 38 px tall, which is acceptable).
   - Giscus behaviour is unverified.

## New must-fix (keeps a criterion below 8)

1. **About portrait layout** (criterion 5).
   - Where: `src/pages/about.astro` `.about-photo` vs the `.prose` grid in `src/styles/global.css`.
   - Why: a visibly broken layout on a primary nav page.
   - Effect: the bio starts at the top beside the photo again, and with this fixed criterion 5 reaches 8.
2. **Deploy and re-verify on the live preview** (affects every criterion as readers see it). Run `npm run deploy`, then confirm that the live CSS bundle is no longer `C5ZGLmDO` and that the keynote filter shows 11.

## Best evidence, round 2

- `migration/a9/round2-review/about_light_1280.png`: the regression, with the portrait on its own indented row.
- `migration/a9/round2-review/keystrokes_light_360.png`: items 2, 3, 4 and 8 fixed (single meta line, compact header, body above the fold).
- `migration/a9/round2-review/live_stale_keynotes_light_1280.png`: the live preview still serves the old build.

---

# Round 3 (live preview, after e018730)

Verified on the **live** preview, https://writeabout.kaufmannm.workers.dev. It serves `/_astro/BaseLayout.C2jXzZgS.css`, so the deploy is current. Screenshots are in `migration/a9/round3/`.

1. **About portrait: fixed.**
   - At 1280 the photo (224 px wide, x=718) floats right. The bio starts beside it at x=339, with its top aligned at y=364 and its right edge at 942 (`about_light_1280.png`, `about_dark_1280.png`).
   - At 360 the photo (147 px) floats right and the text wraps beside it, with tops aligned (`about_light_360.png`, `about_dark_360.png`).
   - The text column beside the photo on mobile is narrow (about 165 px for the first five lines). A nice-to-have is to stack the photo above the text, or shrink it to about 112 px, below 400 px width.
2. **Deploy spot-checks.** All three hold on the live site:
   - Keynote filter shows 11 talks (`keynotes_light_1280.png`).
   - Eyebrow, `h1`, meta and body all sit at x=339 (`myflow_light_1280.png`).
   - Copy on `$ git commit --amend` puts `git commit --amend` on the clipboard. `pre` is 15.3 px.
3. **Comments section (our part): good.**
   - "Earlier comments (1)" shows a spaced author and date, a quiet read-only note, and a collapsed "Mentioned in 2 pages" list with decoded dashes and a rule on the left (`myflow_comments_light_1280.png`, `myflow_giscus_dark_360.png`).
   - The "Comments" heading and intro follow cleanly.
   - Giscus itself shows "An error occurred: giscus is not installed…". That is expected until the app is installed. The message is cut at the right edge on mobile inside the giscus iframe, which should disappear once giscus works.

## Scores, round 3

| # | Criterion | R1 | R2 | R3 |
|---|-----------|:--:|:--:|:--:|
| 1 | Horizon Problem family | 9 | 9 | **9** |
| 2 | Reading comfort | 7 | 8 | **8** |
| 3 | Code readability | 6 | 9 | **9** |
| 4 | Mobile hierarchy and navigation | 6 | 8 | **8** |
| 5 | Polish and consistency | 5 | 7 | **8** |

**Remaining must-fix: none.** Every criterion is at 8 or above. These nice-to-haves remain open:
- Code blocks break out even when short, so the left edge zigzags.
- The About photo is cramped beside the text on mobile.
- Topics are at the bottom of the home page.
- Category pages have no count or description.
- Re-check the comments section once giscus is installed.
