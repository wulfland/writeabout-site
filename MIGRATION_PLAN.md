# writeabout.net: migration from WordPress.com to Astro on Cloudflare Pages

**Created:** 2026-12-15. **Owner:** Michael. **Executor:** a Claude Code orchestrator session (Opus) with subagents.

> **Update 2026-12-15 (setup done):** hosting is a **Cloudflare Worker with static assets** (`writeabout`, Workers Builds
> connected to `wulfland/writeabout-site`, preview builds on), not a Pages project. Wherever this plan says "Pages",
> read "the `writeabout` Worker": `_redirects` and `_headers` work the same in `dist/`; the `?p=ID` redirect and the
> `workers.dev` noindex header live in a Worker entry script (`src/worker.ts`) instead of a Pages Function. Zone
> `writeabout.net` exists in Cloudflare (pending, nameservers `elly`/`glen.ns.cloudflare.com`); M365 records verified
> equal to WordPress.com and set to DNS only. Web Analytics moves to the cutover (needs an active zone).
**Goal:** replace the WordPress.com blog with a fast static site in the Horizon Problem design, keep every
old URL working, drop the sketches, and bring Conferences, Publications and About up to date.

---

## 1. What exists today (analysed 2026-12-15)

| Item | Finding |
|---|---|
| Hosting | WordPress.com (`mkaufmannblog.wordpress.com`), mapped domain `writeabout.net` |
| Registrar | **united-domains GmbH**, expires 2027-08-23. Nameservers point to `ns1-3.wordpress.com` |
| Mail | **Microsoft 365**: MX `writeabout-net.mail.protection.outlook.com`, SPF `include:spf.protection.outlook.com -all`, TXT `MS=ms35817416`, CNAMEs `autodiscover`, `lyncdiscover`, `enterpriseregistration` (probably also `sip`/`_sip._tls` SRV). **Must survive the move unchanged.** |
| Posts | **144** (140 Michael, 4 guest posts by Marius Boden, 2023). 2011–2026, 2011–2014 mostly German |
| URL pattern | All posts `/YYYY/MM/DD/slug/` (trailing slash). Pages `/about/`, `/conferences/`, `/publications/`, `/sketches/` |
| Taxonomy | 36 categories, 245 tags (`/category/x/`, `/tag/x/`) |
| Media | ~494 images, 486 on `mkaufmannblog.wordpress.com/wp-content/uploads/…` (these die when WordPress.com is cancelled) |
| Code | 80 of 144 posts contain code blocks |
| Comments | 368 comments |
| Other | 60 email/WordPress.com followers, RSS at `/feed/`, `?p=ID` links, `wp.me` shortlinks, Google and Bing verification meta tags |
| Conferences page | Last updated Jan 2023, covers 2016–2023 |
| About page | Updated Mar 2026, predates the book launch and the move to Eficode (Nov 2026) |
| Cloudflare | Account has 4 zones (Horizon domains) and Pages project `thehorizonproblem` (GitHub `thehorizonproblem-site`). **No `writeabout.net` zone yet.** |

Content sources already in `~/source/Horizon`:

- Talks: `Doctorate/research/publications/Online_Talks_Teaching.md` (2016–2026, verified), `Doctorate/Publication_List.md` §5 (keynotes and sessions with dates), old `/conferences/` page (2016–2023), `Publish/Targets/Events.md` (2027 submissions; only **accepted** ones go public).
- Publications: `Doctorate/Publication_List.md` §1–4, `Doctorate/research/publications/Books.md`, `Magazines.md`.
- About: `Publish/AuthorCentral_Profile_Bio.md` (EN/DE/ES, live on Amazon), `Publish/Drafts/2026-11-09_linkedin_profile-eficode.md` (current role).
- Post list: `Doctorate/research/publications/writeabout_posts.tsv` (144 rows, a cross-check for completeness).
- Design: `thehorizonproblem-site/src/layouts/BaseLayout.astro` tokens (navy `#11233f`, gold `#b5812c`, cream `#f7f4ed`), `Horizon/Publish/Cover_Art_Guide.md` (dawn horizon, blue-gray with one warm amber accent).

---

## 2. Target architecture (recommended)

- **New repo `writeabout-site`** (`~/source/writeabout-site`, GitHub `writeabout-site`), Astro 6, static output, same stack as
  `thehorizonproblem-site`. Separate repo because the audiences differ (engineers searching for a Git or GitHub fix vs.
  book and keynote buyers) and the Horizon funnel should not carry 144 technical posts.
- **Cloudflare Worker `writeabout`** (static assets + a small entry script), Workers Builds from that repo, custom domains `writeabout.net` and `www.writeabout.net` added at cutover.
- **Shared visual language, not shared code:** the same design tokens and type in both sites, with cross-links
  ("Author of The Horizon Problem" on writeabout.net, "Technical blog" on thehorizonproblem.com).
- **Content as Markdown** in `src/content/posts/YYYY/MM/DD/slug.md` with frontmatter: `title, date, updated, slug,
  wpId, wpGuid, author, lang, categories, tags, excerpt, cover`.
- **URL parity by construction:** `trailingSlash: 'always'`, `build.format: 'directory'`, post routes generated from
  the original date and slug, never re-slugified.
- **Redirects** in `public/_redirects` plus the Worker entry script for `?p=ID` (query strings are not matched by
  `_redirects`) and 307→301 normalisation where asset handling would redirect temporarily.
- **Images** downloaded to `public/wp-content/uploads/…` at the same relative path, so old hotlinks to
  `writeabout.net/wp-content/uploads/...` keep working too.
- **RSS** at `/feed/` (and `/feed/index.xml`) with the **original WordPress GUIDs** so feed readers do not show
  144 "new" posts.
- **Comments:** old comments rendered read-only below each post; new comments via giscus (GitHub Discussions) if D3 = yes.
- **Search:** Pagefind (static, no server) because 144 technical posts are mostly found via search.
- **Analytics:** Cloudflare Web Analytics, plus a weekly 404 report from the Cloudflare GraphQL API.

Alternative (D1 = B): fold writeabout.net into `thehorizonproblem-site` as a second host. Not recommended: one build,
two brands, mixed sitemaps, and every blog fix redeploys the book funnel.

---

## 3. Michael's tasks before the autonomous run (about 60–90 minutes in total)

Do these in order. Put every export into `~/source/writeabout-site/_import/` (the agent adds it to `.gitignore`).

### M1. Answer the decisions (one message, 5 minutes)

**Decided by Michael on 2026-12-15:** D1 = A (separate repo `wulfland/writeabout-site`); D2 = yes, as a follow-up
after cutover; D3 = (a) archive + giscus; D4 = import into Kit (tag `writeabout-blog`) **and** point readers to
Substack (subscribe block links Substack; the Kit import is Michael's action); D5 = categories + tags with 3+ posts,
smaller tags 301 to their closest category; D6 = German posts unchanged with `lang="de"`; D7 = public repo.

| # | Decision | Recommendation |
|---|---|---|
| D1 | A: separate repo and Pages project; B: inside `thehorizonproblem-site` | **A** |
| D2 | Redesign `thehorizonproblem-site` with the new design system as well? (Phase 7, after cutover) | Yes, as a follow-up, not blocking |
| D3 | Comments: (a) archive old comments read-only + giscus for new ones, (b) archive only, (c) drop | **(a)** |
| D4 | The 60 followers: import into Kit (new tag `writeabout-blog`) or drop | Import into Kit |
| D5 | Category and tag archives: keep as pages (`/category/x/`, `/tag/x/`) or 301 to filtered blog index | Keep categories as pages, 301 tags with < 3 posts to the closest category |
| D6 | German posts 2011–2014: keep as they are (with `lang="de"`) or also translate | Keep as they are |
| D7 | Repo visibility: public or private | Public (giscus needs a public repo) |

### M2. WordPress.com exports (15 minutes)

`wpcom-mcp` is configured at user scope. Sign in once via `/mcp` before the run. In Phase 0 the orchestrator
checks which of the items below the connector can fetch (stats, followers, posts, comments) and pulls those itself;
anything it cannot fetch stays a manual export. The WXR file stays manual in any case, because it is the only
complete source of raw content, GUIDs and comments.

1. **Content:** WordPress.com → Tools → Export → *Export all* → unzip the WXR `.xml` into `_import/wxr/`. This
   contains raw content, comments, GUIDs and post IDs; the public API does not give all of that.
2. **Media:** Tools → Export → *Export media library* → unzip into `_import/media/`. (The agent can also fetch images
   over HTTP; the export is the fallback for any that fail.)
3. **Followers:** Subscribers → export CSV → `_import/subscribers.csv` (only if D4 = import).
4. **Traffic:** Stats → *Posts & pages* → period *All time* and *Last 12 months* → download CSV → `_import/stats/`.
   Also Stats → *Referrers*, last 12 months (to see which forum threads send traffic).
5. **Search Console** (if the property exists): Performance → Pages → last 16 months → export →
   `_import/stats/gsc_pages.csv`. If it does not exist, add `writeabout.net` as a property now (DNS TXT), so we have
   data before and after the cutover.

The traffic files define the **critical URL set** (top 50 by views plus every URL with forum referrers). These get
the strictest checks.

### M3. DNS inventory (10 minutes)

1. united-domains: confirm you can change nameservers for `writeabout.net` (no lock, 2FA works).
2. WordPress.com → Upgrades → Domains → `writeabout.net` → DNS records → screenshot or copy every record into
   `_import/dns_records.txt`. The agent can only probe names it guesses; your list is the source of truth for mail.
3. Microsoft 365 admin → Settings → Domains → `writeabout.net` → DNS records → save the expected list the same way.

### M4. GitHub and Cloudflare setup (15 minutes)

1. Create the repo: `! gh repo create writeabout-site --public --clone=false` (or private, see D7).
2. Cloudflare dashboard → *Add a domain* → `writeabout.net` → Free plan → **do not change the nameservers yet**.
   Cloudflare imports a guess of the records; the agent reconciles them against `_import/dns_records.txt`.
3. Cloudflare → Workers & Pages → Create → Pages → *Connect to Git* → `writeabout-site`, production branch `main`,
   framework Astro, build `npm run build`, output `dist`, env `NODE_VERSION=22.12.0`. A failing first build is fine.
4. Cloudflare → Web Analytics → add site `writeabout.net` → paste the token into `_import/tokens.txt`.
5. If D3 = (a): enable Discussions in the repo and install the giscus app on it (github.com/apps/giscus).
6. Check that the Cloudflare connector in Claude Code can edit DNS for the new zone (the agent tests with a harmless
   TXT record `_claude-test` and deletes it). If it refuses, grant *Zone → DNS → Edit* for `writeabout.net`.

### M5. Authorization for the run (paste into the kickoff message)

> For this migration I authorize, until the cutover gate: create and edit files in `~/source/writeabout-site`, commit
> and push to `main` of `writeabout-site`, let Cloudflare Pages build previews and production on `writeabout.pages.dev`,
> create, change and delete DNS records in the Cloudflare zone `writeabout.net` (not active yet), and edit
> `thehorizonproblem-site` only for the cross-link and the README line about writeabout.net (commit, no push without
> asking). Not authorized: changing nameservers, cancelling WordPress.com, mail to anyone, posts, spending.

### M6. Two gates during the run (you are pinged, nothing else blocks)

- **G1 Content review (about 20 minutes):** approve the About text, the Publications list and the talks list.
  The agent continues with everything else while it waits.
- **G2 Cutover (about 15 minutes):** look at the preview, then change the nameservers at united-domains to the two
  Cloudflare nameservers. The agent watches propagation and runs the post-cutover checks.

---

## 4. Execution plan and subagents

The orchestrator is the main Claude Code session on **Opus**. It owns the plan, merges results, runs the gates and
never delegates the final acceptance. Subagents get a narrow brief, the files to read and the acceptance criteria
below; they report back in the stated format. Model choice: **Haiku** for mechanical, checkable bulk work;
**Sonnet** for code and data transformation; **Opus** for design, voice and independent review.

```
Phase 0  Bootstrap (orchestrator)
Phase 1  ┬─ A1 Content pipeline (Sonnet)          ┐
         ├─ A2 Design system (Opus)               │ parallel
         ├─ A3 Talks data (Sonnet)                │
         ├─ A4 About + Publications copy (Opus)   │ → G1 (Michael, non-blocking)
         └─ A5 DNS reconciliation (Sonnet)        ┘
Phase 2  A6 Site build: templates, routes, redirects, feed, search, comments (Sonnet)
Phase 3  ┬─ A7 URL parity + link + image verifier (Haiku)  ┐ parallel, loop back to A1/A6 until green
         ├─ A8 Performance + accessibility audit (Sonnet)  │
         └─ A9 Design review (Opus, fresh context)         ┘
Phase 4  A10 Independent pre-cutover review (Opus, fresh context)  → G2 (Michael: nameservers)
Phase 5  Cutover checks (orchestrator + A7 re-run against production)
Phase 6  14-day watch (scheduled, Haiku): 404 report, Search Console, mail
Phase 7  Optional: port the design system to thehorizonproblem-site (D2)
```

### Phase 0: Bootstrap (orchestrator)

- Clone `writeabout-site`, scaffold Astro 6 (`@astrojs/sitemap`, `@astrojs/rss`, Pagefind, Shiki), set
  `site: 'https://writeabout.net'`, `trailingSlash: 'always'`, `build.format: 'directory'`.
- Move this plan into the repo as `MIGRATION_PLAN.md`; create `AGENTS.md` with the conventions below and
  `migration/status.md` (one line per agent: state, last result, open defects).
- Freeze the **reference snapshot**: crawl the live WordPress site once (sitemap, every post, page, category, tag,
  `/feed/`) into `migration/reference/` (HTML + extracted text + list of image URLs). All parity checks compare
  against this snapshot, not against the live site, which disappears at cutover.
- Build `migration/urls.csv`: every old URL with type (post/page/category/tag/feed/attachment), expected new
  behaviour (200 or 301 target) and a `critical` flag from the M2 traffic files.

**Done when:** `npm run build` passes on an empty site, the first push builds on `writeabout.pages.dev`, the
reference snapshot holds 144 posts + 4 pages, and `urls.csv` has a row for every URL in the old sitemaps.

### A1: Content pipeline (Sonnet)

Brief: write `scripts/import-wxr.mjs` that turns the WXR export into Markdown files, downloads images, and writes the
comment archive. Idempotent: re-running it gives the same output byte for byte.

- WXR → Markdown with turndown + GFM; WordPress shortcodes (`[code]`, `[sourcecode lang=]`, `[caption]`, `[gist]`,
  `[youtube]`, `[embed]`) mapped to Markdown or small Astro components; language of each code block kept.
- Frontmatter from WXR: `wpId`, `wpGuid`, date, modified, author (Marius Boden posts keep his byline), categories,
  tags, excerpt, `lang` (detect `de` for German posts).
- Images: rewrite every `mkaufmannblog.wordpress.com/wp-content/uploads/…` and `i*.wp.com` URL to
  `/wp-content/uploads/…`; download originals (strip `?w=` resize params); fall back to `_import/media/`.
  Keep the 6 `user-images.githubusercontent.com` images remote but log them.
- Twitter/X embeds that WordPress rendered as share buttons: drop; real embedded tweets: keep as a blockquote with a link.
- Comments (if D3 ≠ c): approved comments only, to `src/content/comments/<wpId>.json` (author name, date, text;
  **no email addresses, no IPs**).
- Skip pages `/sketches/`; export `/about/`, `/conferences/`, `/publications/` only as reference for A3/A4.

**Acceptance criteria**
1. Exactly 144 post files; set of `(date, slug)` equals the reference snapshot and `writeabout_posts.tsv`.
2. For every post, normalised body text similarity to the reference ≥ 0.97 (difflib ratio on whitespace-collapsed
   text without navigation); any post below that is listed with a reason.
3. Code blocks per post equal to the reference; no code block contains HTML entities such as `&lt;` or `&amp;`
   that were not in the original.
4. Zero references to `wordpress.com` or `wp.com` in `src/content/**` (except a logged allow-list).
5. Every referenced image exists under `public/wp-content/uploads/` with size > 0 and a valid image header.
6. Running the script twice gives no git diff.
7. Report: counts, the posts below threshold, images that failed, shortcodes it did not recognise.

### A2: Design system (Opus)

Brief: create the visual design for writeabout.net that clearly belongs to the Horizon Problem world but works as a
technical blog. Read `thehorizonproblem-site/src/layouts/BaseLayout.astro` and `Horizon/Publish/Cover_Art_Guide.md`,
and look at the live thehorizonproblem.com.

Direction: dawn over a city skyline. A calm, dark blue-gray header band with a thin warm amber horizon line as the
signature element; cream reading surface; navy ink; gold only for accents and links on hover. Long-form reading first:
68–72 character measure, generous line height, a serif for headings (consistent with the book), a highly legible
sans for body, a monospace with ligatures off for code. Dark mode is "night before dawn" (blue-gray, amber accent),
not inverted. Code highlighting with a Shiki theme derived from the same palette in both modes.

Deliverables: `src/styles/tokens.css` (colour, type scale, spacing, radius, shadow; light and dark), `global.css`,
layouts `BaseLayout`, `PostLayout`, `PageLayout`, components `Header`, `Footer`, `PostCard`, `TagList`, `CodeBlock`
styling, `Callout`, `AuthorBox` (with the book cross-link), `TalkList`, `HorizonLine`. A `/styleguide/` page (not in
the sitemap, `noindex`) shows every token and component.

**Acceptance criteria**
1. Every text/background pair in both modes meets WCAG 2.1 AA (4.5:1 body, 3:1 large text and UI); the script
   `scripts/check-contrast.mjs` proves it from `tokens.css`.
2. Fonts self-hosted, at most 2 families + 1 mono, `font-display: swap`, total font weight ≤ 150 KB.
3. No layout shift from fonts or images (explicit image dimensions; CLS ≤ 0.02 in A8).
4. Styleguide renders without horizontal scroll at 360, 768, 1280 and 1920 px in both modes.
5. Respects `prefers-color-scheme` and `prefers-reduced-motion`; a manual toggle stores the choice.
6. Uses the Horizon tokens (navy, gold, cream) as the base; any new colour is justified in a comment.
7. Screenshots of the styleguide and a sample long post with code, in both modes at 360 and 1280 px, saved in
   `migration/design/` for A9 and for Michael.

### A3: Talks data (Sonnet)

Brief: build `src/data/talks.yaml`, the single source for `/conferences/` (same URL; the page title becomes
"Talks & Conferences"). Sources, in order of trust: `Publication_List.md` §5, `Online_Talks_Teaching.md`, the
`MVP_Activities.md` inferences, the reference snapshot of the old `/conferences/` page, `Publish/Targets/Events.md`.

Schema per entry: `date` (ISO, or year-month when the day is unknown), `event`, `city`, `country`, `online`,
`type` (keynote, track keynote, talk, workshop, panel, track chair), `title`, `language`, `video`, `slides`,
`source` (file and line), `confidence` (verified, self-reported, inferred).

- Upcoming section: only entries with an acceptance in `Events.md`. Submissions in evaluation are **never** public.
- Entries marked OPEN, CONFIRM or inferred go to `migration/talks_open.md` for G1 and stay out of the page until
  Michael confirms.
- Keynotes are highlighted; videos linked (YouTube IDs are in the sources).

**Acceptance criteria**
1. Every entry has a `source`; a script fails the build if one is missing.
2. Coverage: every talk in the old `/conferences/` page (2016–2023) and every keynote and dated session in
   `Publication_List.md` §5 is present, or listed in `talks_open.md` with a reason.
3. No duplicate (same event, date and title).
4. No entry with status "submitted" or "in evaluation" from `Events.md` appears.
5. Dates sort newest first; the page groups by year; keynotes are filterable.
6. Report: counts by year and type, list of open items for G1.

### A4: About and Publications copy (Opus, then the `humanizer` skill)

Brief: write `/about/` and `/publications/` (same URLs). Facts only from `AuthorCentral_Profile_Bio.md`,
`2026-11-09_linkedin_profile-eficode.md`, `Publication_List.md`, `Books.md`, `Magazines.md`. Voice: Michael's,
first or third person as the current About page, plain, no superlatives. Read `Publish/Marketing_Plan.md` only for
the current role and the latest book facts.

- About: current role at Eficode (exact title from the Eficode draft), the arc from engineer to Managing Director of
  Xebia Germany / founder of Xpirit Germany, Microsoft MVP and Regional Director, the Three-Layer Transformation Model,
  five books with The Horizon Problem first (EN/DE/ES, audiobook), languages, a photo (`Publish/Me_1024x1024.jpg`),
  links: thehorizonproblem.com, Substack, LinkedIn, GitHub, Sessionize, speaking inquiries via thehorizonproblem.com/speaking.
- Publications: books (with covers and links), magazine articles, online articles, newsletters; old 2021 list
  merged, nothing invented.
- Short author box text for the post footer (2 sentences + book link).

**Acceptance criteria**
1. Every factual claim maps to a source line (kept as HTML comments or in `migration/about_sources.md`).
2. No present-tense claim about Xebia, Xpirit or any role that ended; no "currently writing" about the book.
3. Book count, titles and languages match `Books.md` and `AuthorCentral_Profile_Bio.md`.
4. Passes the `humanizer` check (no AI tells, no em-dash chains); ≤ 350 words for About main text.
5. Ready for G1: one file `migration/G1_review.md` with About, Publications and the open talk items side by side.

### A5: DNS reconciliation (Sonnet, Cloudflare MCP)

Brief: make the `writeabout.net` zone in Cloudflare an exact copy of today's records for everything except the web
records, before any nameserver change.

- Compare Cloudflare's imported records with `_import/dns_records.txt`, the M365 expected list and live `dig`
  answers from `ns1.wordpress.com` (MX, TXT, CNAME, SRV for `@`, `www`, `autodiscover`, `lyncdiscover`,
  `enterpriseregistration`, `enterpriseenrollment`, `sip`, `_sip._tls`, `_sipfederationtls._tcp`, `selector1/2._domainkey`).
- Mail records **DNS only** (grey cloud). Web: `writeabout.net` and `www` as Pages custom domains (proxied).
- Add the Pages custom domains to project `writeabout` (they validate after the switch).
- Write `migration/dns_diff.md`: old vs. new, record by record.

**Acceptance criteria**
1. For every non-web record, `dig @<cloudflare-ns> name type` equals `dig @ns1.wordpress.com name type` (script
   `scripts/dns-parity.sh`, all lines OK).
2. MX, SPF, `MS=` TXT, autodiscover present and unproxied.
3. No record changed in the live WordPress.com DNS (read-only there).

### Phase 2 / A6: Site build (Sonnet)

Brief: put A1 content into A2 layouts and implement every route in `urls.csv`.

- Routes: `/`, `/YYYY/MM/DD/slug/`, `/page/N/`, `/category/x/`, `/tag/x/` (per D5), `/YYYY/`, `/YYYY/MM/`
  (archive pages or 301 to `/archive/#YYYY`), `/about/`, `/conferences/`, `/publications/`, `/archive/`, `/search/`.
- `_redirects`: `/sketches/` → `/` (301); `/YYYY/MM/DD/slug/amp/` → post; `/feed/rss2/`, `/comments/feed/`,
  `/?feed=rss2` style variants → `/feed/`; `/wp-login.php`, `/wp-admin/*` → `/` (or 404); attachment pages
  (`/YYYY/MM/DD/slug/image-name/`) → parent post; tags merged under D5.
- `src/worker.ts` (with `assets.run_worker_first` limited to the routes that need it): `?p=ID` and `?page_id=ID` → 301 to the post (map built from `wpId`); `www` → apex; `X-Robots-Tag: noindex` on `*.workers.dev`.
- Post page: title, date, updated date, reading time, `lang`, categories, tags, author box, previous/next, related
  posts (same category), comment archive, giscus (D3), "This post is from YYYY" note for posts older than 5 years.
- SEO: canonical = old URL exactly, meta description from excerpt, OG/Twitter image (generated per post with the
  horizon line), JSON-LD `BlogPosting` and `Person`, sitemap, `robots.txt`, Google and Bing verification kept.
- `/feed/` RSS 2.0 with the 20 newest posts, full content, original `wpGuid` as `<guid isPermaLink="false">`.
- Pagefind search; Cloudflare Web Analytics token from `_import/tokens.txt`.
- Custom 404 with search and the newest posts.

**Acceptance criteria**
1. `npm run build` passes with zero warnings about missing content or images.
2. Every row of `urls.csv` behaves as specified against `wrangler dev` (A7 verifies).
3. HTML validates (no errors from `html-validate` on a sample of 20 pages incl. the 10 largest posts).
4. RSS validates (W3C feed validator rules via a local check), GUIDs equal the WordPress GUIDs.
5. JS shipped on a post page ≤ 30 KB gzipped excluding giscus and search, which load on interaction or visibility.

### Phase 3 / A7: Verifier (Haiku), run after every A1/A6 change

Brief: run `scripts/verify.mjs` against the preview URL (or `wrangler dev`), compare with
`migration/reference/` and `urls.csv`, and write `migration/verify_report.md`. Do not fix anything; report.

Checks: status code and redirect target for every `urls.csv` row (follow at most one hop); title and text
similarity for posts; image presence; internal link check over the whole build (`lychee` or a crawler); external
links checked but only reported; canonical tag equals the URL; no `wordpress.com` references in `dist/`.

**Acceptance criteria (the migration gate for URLs)**
1. 144/144 posts return 200 at the exact old URL; the same URL without trailing slash gives one 301 to it.
2. Critical set (top 50 + forum referrers): 100 % pass, **no exceptions accepted**.
3. All old sitemap URLs: 200, or one 301 to a page that returns 200. Zero 404.
4. `?p=ID` for all 144 IDs: one 301 to the right post.
5. Zero broken internal links, zero missing images.
6. Report is machine-readable (`verify_report.json`) and lists failures first.

### Phase 3 / A8: Performance and accessibility (Sonnet; skills `cloudflare:web-perf`, `design:accessibility-review`)

**Acceptance criteria** (mobile Lighthouse on home, `/conferences/`, `/about/` and the 3 longest posts with code):
Performance ≥ 95, Accessibility = 100, Best Practices ≥ 95, SEO = 100; LCP ≤ 1.8 s, CLS ≤ 0.02, INP ≤ 100 ms (lab);
keyboard navigation and visible focus everywhere; skip link; code blocks scroll horizontally without breaking the
page at 360 px; images have alt text (WordPress alt or a generated one, logged).

### Phase 3 / A9: Design review (Opus, fresh context, no access to A2's reasoning)

Brief: review the screenshots in `migration/design/` and the preview URL against this rubric, score 1–10 each,
and list concrete fixes: (1) recognisably the Horizon Problem family, (2) reading comfort for long technical posts,
(3) code readability in both modes, (4) hierarchy and navigation on mobile, (5) polish and consistency (spacing,
alignment, states).

**Acceptance criteria:** every criterion ≥ 8; anything below goes back to A2 with the fix list; at most 3 rounds,
then the orchestrator decides and notes it for Michael.

### Phase 4 / A10: Independent pre-cutover review (Opus, fresh context; skill `pai-critical-review`)

Brief: given this plan, `status.md`, `verify_report.json`, the A8 results and `dns_diff.md`, try to find what would
break at cutover: mail, verification, feeds, high-traffic URLs, analytics, rollback. Return go / no-go with reasons.

### Phase 5: Cutover (G2, Michael + orchestrator)

1. Orchestrator posts the go-live checklist: preview URL, verify report all green, DNS parity all OK, rollback steps.
2. Michael changes the nameservers at united-domains to the two Cloudflare nameservers.
3. Orchestrator polls `dig NS` until Cloudflare answers, then Cloudflare zone status `active`; adds `writeabout.net` and
   `www.writeabout.net` as Worker custom domains (replacing the WordPress A/CNAME records, removing the `*` wildcard
   CNAME), TLS certificate issued, Web Analytics enabled.
4. A7 runs against `https://writeabout.net` (production). Michael sends himself one test mail to an
   `@writeabout.net` address and one from it.
5. Submit `sitemap-index.xml` in Search Console and Bing.
6. **Rollback:** nameservers back to `ns1-3.wordpress.com` at united-domains. WordPress.com stays untouched for 30 days.

### Phase 6: 14-day watch (scheduled job, Haiku, read-only + report)

Daily for 14 days: Cloudflare GraphQL `httpRequestsAdaptiveGroups` for `writeabout.net` with status 404, top paths;
any path with ≥ 5 hits goes to a fix list (the orchestrator adds a redirect). Weekly: Search Console coverage and
clicks vs. the 4 weeks before. Mail Michael a short summary only if something needs him (within the scheduled job's
allowed actions once registered; otherwise just a file in the repo).

After 30 clean days: Michael sets the WordPress.com site to private and cancels the plan (his decision, not the agent's).

### Phase 7 (optional, D2): Horizon site refresh

Port `tokens.css` and the shared components to `thehorizonproblem-site`, keep its content, verify the same A8 bars,
no URL changes. Separate approval before pushing.

---

## 5. Overall acceptance criteria (definition of done)

1. **URLs:** 144/144 posts at their old URLs; all old sitemap URLs, `?p=ID` and feed URLs resolve with ≤ 1 redirect;
   critical set 100 %; zero 404 on known URLs in production.
2. **Content fidelity:** text similarity ≥ 0.97 per post (exceptions explained), code blocks intact, 100 % images
   self-hosted, guest authors credited, comments archived per D3, no personal data of commenters beyond name.
3. **Dropped:** `/sketches/` is gone and redirects to `/`; no sketch images in the build.
4. **Conferences:** `/conferences/` covers 2016–2026 from sources, no unconfirmed or "submitted" entries,
   every entry traceable; upcoming section only with accepted talks.
5. **About and Publications:** approved by Michael at G1; current role correct; facts traceable.
6. **Design:** A9 scores all ≥ 8; light and dark mode; WCAG AA contrast proven by script.
7. **Quality:** Lighthouse bars in A8 met on the 6 sample pages in production.
8. **Mail and verification:** MX/SPF/autodiscover answers identical before and after; test mail in both directions
   works; Google and Bing verification still valid.
9. **Feed:** `/feed/` valid, GUIDs unchanged, no duplicate items in a reader that subscribed before.
10. **Operations:** repo has `AGENTS.md`, `README.md` (how to write a new post, build, deploy), import scripts,
    verify script; `thehorizonproblem-site/README.md` no longer says writeabout.net is out of scope and both sites
    cross-link.
11. **14 days after cutover:** 404s below 1 % of requests, no critical URL in the 404 list, Search Console clicks
    within normal variance of the 4 weeks before.

## 6. Conventions for every agent (goes into `writeabout-site/AGENTS.md`)

- Read only the files named in your brief. Do not read or write other repositories.
- Never commit `_import/`, tokens, subscriber lists or commenter emails.
- Commit small, one concern per commit, message `area: what changed`. The orchestrator pushes.
- Report format: *Result* (pass/fail per acceptance criterion), *Changed files*, *Open defects*, *Questions for Michael*
  (only if truly blocking; otherwise make the conservative choice and note it).
- When a criterion cannot be met, say so with the evidence; do not lower the bar.

## 7. Risks

| Risk | Mitigation |
|---|---|
| Mail outage at nameserver switch | A5 parity script before G2; mail records unproxied; test mail right after; rollback = old nameservers |
| Forum links with odd variants (no slash, `amp`, `?replytocom=`, `#comment-`) | Middleware normalises; A7 tests variants for the critical set; Phase 6 404 watch |
| Images vanish when WordPress.com is cancelled | Downloaded in A1 before cutover; WordPress.com kept 30 days |
| Duplicate content (`mkaufmannblog.wordpress.com` still public) | Set WordPress.com site to private after 30 days; canonical tags point to writeabout.net |
| Feed readers flooded | Original GUIDs in RSS |
| Talks page shows something not yet public | `Events.md` submissions excluded by rule and by build check |
| WXR conversion quality on 2011-era posts | Similarity threshold per post, manual list for the rest |

## Handouts (decided 2026-12-15)

The 9 conference handout PDFs (254 MB, up to 49 MB each; Workers serves at most 25 MiB per asset) live as assets of the
GitHub release `handouts` in `wulfland/writeabout-site` (created 2026-12-15 with Michael's OK). `public/_redirects`
sends each old `/wp-content/uploads/…pdf` URL with a 301 to its release asset. Post links keep the old URL.
