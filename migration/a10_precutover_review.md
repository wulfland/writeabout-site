# A10: independent pre-cutover review

Reviewer: A10 (Opus 5.5, fresh context; built nothing here). Date: 2026-12-15. The `pai-critical-review` gate denied this repo,
so this is a plain critical review. I changed no file except this one; nothing was committed, deployed or changed in DNS.

Scope: what breaks or is lost when `writeabout.net` moves from WordPress.com to the `writeabout` Worker, measured against
MIGRATION_PLAN.md §5. Evidence: live `dig` against `ns1.wordpress.com` and `elly.ns.cloudflare.com`, the Cloudflare API (read
only), `curl` against the preview and the live WordPress site, and `dist/` built from 1980ece (the deployed commit; Workers
Builds for 1980ece = success).

## Verdict: GO with conditions

Mail is safe and the URL work is solid: 945/945 checks, ?p= 144/144, GUIDs equal to the old feed. **Do not change the
nameservers until B1–B5 below are done.** B1 alone, as the plan reads now, would give a TLS outage of minutes to hours on the
whole site. B2–B5 are each under an hour of work.

## Blocking items (before Michael changes the nameservers)

**B1. The cutover order leaves a TLS gap. Orchestrator.**
- Finding: in the pending zone the apex A records `192.0.78.24/25`, `www` and `*` are all **proxied** (orange). The zone has
  no edge certificate yet (`ssl/certificate_packs` = `[]`, `certificate_status: none`). Universal SSL is only issued once the
  zone is active, which usually takes minutes but can take up to 24 h. Resolvers that already see the Cloudflare NS will get a
  TLS handshake error on `https://writeabout.net` until the certificate exists. Proxying to WordPress would also run in
  SSL mode "full" against a shared Automattic certificate, which is untested.
- Evidence: Cloudflare API `GET /zones/cc92…/dns_records` (proxied: true on A, www, `*`), `certificate_packs` empty.
  The WordPress certificates for `writeabout.net` and `www.writeabout.net` are valid until **2027-02-17**
  (`openssl s_client`).
- Fix: **before** the nameserver change, set the two apex A records, `www` and `*` to **DNS only**. Visitors then keep
  reaching WordPress.com directly, with its valid certificate, while Cloudflare activates. Add the Worker custom domains only
  after `certificate_packs` shows an **active** Universal certificate covering `writeabout.net, *.writeabout.net`. That
  certificate also covers the custom-domain hostnames, so the switch has no gap. The order of the Cloudflare docs advice was
  not confirmed in this session (the docs search returned nothing); the certificate state can be checked through the API.

**B2. Plain http is served without a redirect. Orchestrator.**
- Finding: the zone has `always_use_https: off`, and `src/worker.ts` only upgrades `www`. `http://writeabout.kaufmannm.workers.dev/about/` answers **200 over http**.
  Real traffic arrives on http: `mkaufmannblog.wordpress.com/<post>` redirects to **`http://writeabout.net/<post>`**
  (checked live), and so do old `http://` forum links and the RSS GUIDs. Unless http is redirected, every one of them gets an
  unencrypted page.
- Fix: set `always_use_https = on` (and `min_tls_version = 1.2`) in the zone before custom domains go live. Check afterwards:
  `curl -sI http://writeabout.net/about/` should give 301 to https.

**B3. Feed and URL variants that WordPress answers but the new site 404s. Orchestrator.**
The verifier tested sitemap URLs plus the no-slash variants. It did not test the variants below. All were checked live today:

| URL (example) | WordPress | New | Fix (`public/_redirects` unless noted) |
|---|---|---|---|
| `/feed` (no slash) | 301 `/feed/` | **404** | `/feed /feed/ 301` (feed readers often store this form) |
| `/rss` | 301 `/feed/` | 404 | `/rss /feed/ 301` |
| `/category/git/feed/`, `/tag/git/feed/` | 200 | **404** | `/category/:c/feed/ /feed/ 301`, `/tag/:t/feed/ /feed/ 301` |
| `/<post>/feed/` (comment feed) | 200 | 404 | `/:y/:m/:d/:slug/feed/ /feed/ 301` |
| `/sitemap.xml` (the WordPress sitemap, likely the one in Search Console) | 200 | **404** | `/sitemap.xml /sitemap-index.xml 301` |
| `/<post>/comment-page-1/`, `/embed/`, `/trackback/` | 200/301 | 404 | `/:y/:m/:d/:slug/comment-page-:n/ /:y/:m/:d/:slug/ 301` (the same for `embed`, `trackback`) |
| `/author/mkaufmannblog/` | 200 | 404 | `/author/* /about/ 301` |
| `/sketches` (no slash) | 301 | 404 | `/sketches / 301` |
| `/favicon.ico` | 301 to wp.com | 404 | add a `public/favicon.ico` (only `favicon.svg` exists) |
| `/wp-admin/` | 302 | 301 `/` | OK |
| `/xmlrpc.php`, `/wp-json/` | 405/404 | 404 | OK |

Re-run `verify-urls.mjs` with these rows added.

**B4. Truncated, old and mixed-case slugs. Orchestrator.**
- Finding: WordPress resolves slug variants that forum links contain. `/2020/12/03/gitvent/` (a prefix or old slug) gives
  301 to `gitvent-a-git-tip-every-day`, and `/2020/12/03/Gitvent-A-Git-Tip-Every-Day/` gives 200. The new site returns 404
  for both. The import came from the REST API with no WXR, so old slugs (`_wp_old_slug`) are unknown, and the critical set
  (the `critical` column in `urls.csv`) is **empty** because the stats and referrers were never pulled. Nobody can say how much
  forum traffic depends on these variants.
- Fix: in `src/worker.ts`, when the asset answers 404 on a path `/YYYY/MM/DD/<x>/…`, (1) lowercase the path and retry;
  (2) otherwise use the post on that date whose slug starts with `<x>`, or the only post on that date, and send a 301.
  The `p` map, or a small date→slug map from the build, has the data. Add three variant rows per post to the verifier.

**B5. Visible unfinished content. Michael (G1) and orchestrator.**
- Finding: `/publications/` shows **`[G1]` three times** (the year of "Secure Software Supply Chains…", and the year and
  issue of "Trickbetrüger 3"). Every post page embeds giscus, but **the giscus app is not installed**. The giscus API answers
  `{"error":"giscus is not installed on this repository"}`, so all 144 posts show an error box in the comments section.
  Overall criterion 5 ("About and Publications approved by Michael at G1") is not met: 17 questions in `G1_review.md` are
  open. Q1 (title) and Q12 (whose award "GitHub Partner of the Year") are factual claims on `/about/` and in the author box
  on every post.
- Fix: Michael installs the giscus app on `wulfland/writeabout-site` (1 minute) and answers at least Q1, Q7, Q8 and Q12.
  Until he answers, the orchestrator renders `[G1]` cells as empty or "n.d." (never the literal placeholder). The orchestrator
  could hide giscus instead of waiting for the install. `talks_open.md` is fine for the cutover: its open items are
  kept out of `talks.yaml`.

## Not blocking, but schedule them (risk, then mitigation)

1. **Rollback takes longer than "just the nameservers".** The `.net` parent caches NS records for **172800 s (48 h)**, so
   after a revert some resolvers keep asking Cloudflare for up to two days. Fast rollback (minutes, TTL 300): inside
   Cloudflare, remove the Worker custom domains and recreate A `192.0.78.24/25` plus `www` CNAME as **DNS only**. Slow
   rollback: NS back to `ns1-3.wordpress.com`. Before reverting, check that `dig @ns1.wordpress.com writeabout.net MX` still
   answers (WordPress.com could in theory drop the records once the NS have left). Keep the Cloudflare zone and its mail
   records for at least 48 h after any revert. **Do not enable DNSSEC** in Cloudflare during the 30-day rollback window. Today
   there is no DS at `.net` (checked), which is right; a DS left at the registrar after a revert would break the whole domain,
   mail included.
2. **Workers request quota.** `run_worker_first: ["/*", …]` sends every HTML request through the Worker. On the Free plan
   (the plan could not be read; the subscriptions API returned 403) that is 100,000 requests a day per account. Once that is
   exceeded, custom-domain requests fail with a Cloudflare error page. Assets under `/wp-content`, `/_astro` and similar stay
   free. A blog of this size, bots included, is very likely far below that, but no traffic data was pulled. Watch Workers
   analytics in the first week. If needed, the $5 Workers Paid plan fixes it (a spending decision for Michael). Deploy
   failures are a safe failure mode: the last good version stays live (a9f94af and 9d9d135 failed; 1980ece is deployed).
   Check builds with `GET /builds/workers/<tag>/builds` after each push.
3. **Subscribers and stats are lost on WordPress.com.** The 60 email/Reader followers get no new posts after the move.
   `_import/subscribers.csv` and the stats CSVs do not exist (status.md: "wpcom stats/followers not pulled"). Michael must
   export both **before** WordPress.com is cancelled (D4: Kit import). He may want one short "the blog moved" post on
   WordPress.com before the switch.
4. **157 media files (73 MB) not copied.** They sit in `_import/media` but are not in `dist/`: 148 images plus the 9 PDFs,
   which redirect. They are only WordPress attachment metadata, not referenced in any post body, so posts are not affected.
   Image-search hits and external hotlinks to `writeabout.net/wp-content/uploads/2016/09/image.png` (200 today) will 404.
   Cheap fix: copy them too.
5. **Feed now carries 20 items instead of 10.** The GUIDs match the old feed exactly (all 10 old items, one GUID each,
   `http://writeabout.net/?p=ID`). Items 11–20 were in the old feed in the past, so only a reader with pruned history could
   show them again. Acceptable.
6. **Search and query forms.** `/?s=git` shows the home page (WordPress showed results). A Worker rule `?s=` →
   `/search/?q=` would keep old search links useful. `/?tag=`, `/?cat=` and `/?m=` show home too (WordPress redirected
   `?tag` and `?m`). Low traffic.
7. **Evidence gaps for §5.** `migration/dns_diff.md` and `scripts/dns-parity.sh` (A5 criteria) do not exist. I repeated the
   parity check by hand: MX, both TXT, autodiscover, lyncdiscover, sip, msoid, enterpriseregistration, enterpriseenrollment,
   `_sip._tls` and `_sipfederationtls._tcp` are identical and DNS only. Criterion 10:
   `thehorizonproblem-site/README.md` line 12 still says "Do not change writeabout.net"; the cross-link is not done.
   Criteria 7, 8 and 11 can only be shown after the cutover.
8. **Wildcard removal side effect** (good): today `*` makes `_dmarc` and `selector1/2._domainkey` CNAME to the apex and
   return the SPF TXT. After the removal they return NXDOMAIN, which is correct. M365 DKIM and DMARC are not set up at all.
   That does not change with the move, but it is worth doing later (Michael, M365 admin).
9. **Duplicate host.** After the move, `mkaufmannblog.wordpress.com` keeps redirecting to `http://writeabout.net/...`
   (that is good, once B2 is in place). Set WordPress.com to private only after 30 days, as the plan says.
10. **Verification and SEO: OK.** The Google (`9vgTeNMH…`) and Bing (`383AF3FF…`) meta tags match the old site. There is no
    DNS TXT verification to keep. Canonicals use `https://writeabout.net/…`. `noindex` appears only on 404, search and the
    styleguide; `X-Robots-Tag` is set only for `*.workers.dev` hostnames (worker.ts `finish`), so it does not leak.
    German posts have `lang="de"` on `<html>`. No hreflang is needed (no translations). The sitemap has 355 URLs and no
    styleguide, search or 404 pages.
11. **Mail: OK.** All M365 records are identical on both name servers and **DNS only**. MX TTL 3600 on WordPress, automatic
    (300) on Cloudflare. During propagation both name servers give the same mail answers, so mail has no exposure window.

## Cutover runbook (orchestrator unless marked Michael)

0. **Preconditions**: B1–B5 done and deployed (Workers Builds outcome = success for that commit). `verify-urls.mjs` against
   the preview is all green, including the new B3/B4 rows. Michael is reachable for 2 h.
1. **Make the web records DNS only** in the pending zone: A `@` ×2, CNAME `www`, CNAME `*`. Set `always_use_https=on`
   and `min_tls_version=1.2`.
   Check: `dig +short @elly.ns.cloudflare.com writeabout.net A` gives `192.0.78.24/25` (no Cloudflare IPs). The API shows
   proxied=false.
2. **Mail baseline**: save `dig +short @ns1.wordpress.com` and `@elly…` answers for MX, TXT, `autodiscover`, `lyncdiscover`,
   `sip`, `msoid`, `enterpriseregistration`, `enterpriseenrollment`, `_sip._tls` SRV and `_sipfederationtls._tcp` SRV.
   Check: identical.
3. **Michael**: united-domains → NS = `elly.ns.cloudflare.com`, `glen.ns.cloudflare.com`. Check that no DNSSEC/DS is set
   there.
   Check: `dig +short @a.gtld-servers.net writeabout.net NS` shows Cloudflare (minutes). Trigger
   `PUT /zones/<id>/activation_check`, then poll until `status=active`.
   Rollback trigger: the registrar refuses, or `.net` still shows WordPress after 2 h → stop, nothing is broken.
4. **After activation**: `curl -sI https://writeabout.net/` → 200 from `server: nginx` (still WordPress, valid certificate).
   **Michael**: send one test mail to and one from an `@writeabout.net` address. Check Outlook autodiscover and Teams sign-in.
   Rollback trigger: any mail failure → compare `dig` with step 2; if it differs, revert the NS (Michael).
5. **Wait for the edge certificate**: poll `GET /zones/<id>/ssl/certificate_packs` until the Universal pack is `active` for
   `writeabout.net` and `*.writeabout.net`. Do not continue before that.
6. **Switch the web traffic**: delete the A `@` ×2, the `www` CNAME and the `*` CNAME. Add Worker custom domains
   `writeabout.net` and `www.writeabout.net` to `writeabout` right away (do the apex first, then www, back to back).
   Check: `curl -sI https://writeabout.net/` → no `x-robots-tag`, a Cloudflare server header, 200.
   `curl -sI https://www.writeabout.net/x/` → 301 to the apex. `curl -sI http://writeabout.net/about/` → 301 https.
   `curl -sI 'https://writeabout.net/?p=2709'` → 301 to the post. `/feed/` → `application/rss+xml`.
   Rollback trigger: TLS error, a 5xx, or `x-robots-tag: noindex` on the real domain → fast rollback (remove the custom
   domains and recreate A/CNAME DNS only, as in risk 1).
7. **Full verification**: `node scripts/verify-urls.mjs https://writeabout.net` (945 rows plus the new ones) and the link check.
   Rollback trigger: any critical post 404 that cannot be fixed within the hour.
8. **Enable Web Analytics** for `writeabout.net` (automatic injection on the proxied hostname) and confirm the beacon in the
   page or the dashboard.
9. **Michael**: Search Console and Bing, submit `https://writeabout.net/sitemap-index.xml` and keep the old `/sitemap.xml`
   (it now redirects). URL inspection on 3 top posts.
10. **Watch**: 404 top paths daily (Phase 6), Workers request count (risk 2), mail. Do not touch WordPress.com for 30 days,
    and before cancelling, export the subscribers and stats (risk 3).
