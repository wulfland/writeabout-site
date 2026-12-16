# Migration status

| Step | Owner (model) | State | Last result | Open defects |
|---|---|---|---|---|
| M1–M5 Michael setup | Michael | done 2026-12-15 | Decisions D1–D7, zone pending, Worker `writeabout` connected, authorization given | Web Analytics moved to cutover; wpcom stats/followers not pulled yet |
| A5 DNS reconciliation | orchestrator | done 2026-12-15 | 15/15 records equal to ns1.wordpress.com; 6 M365 CNAMEs set DNS only | At cutover: replace A/www, delete `*` wildcard; no DKIM/DMARC exist today |
| Phase 0 bootstrap | orchestrator (Opus) | done 2026-12-15 | Skeleton live on writeabout.kaufmannm.workers.dev (build 8c828a0 success); reference snapshot 144 posts + 4 pages; urls.csv 800 rows | critical flags empty until stats are pulled (wpcom-mcp not signed in) |
| A1 Content pipeline | Sonnet | done 2026-12-15 | 7/7 pass (verified by orchestrator); 144 posts, min similarity 0.990; 368 comments; 800 uploads, 107 MB after sips | 9 handout PDFs (254 MB) need hosting decision; 149 images without alt (A8) |
| A2 Design system | Opus | done 2026-12-15 | 8/8 pass; contrast 168 checks exit 0; fonts 133 KiB; CLS 0.0001 | LinkedIn URL unverified in site.ts; title vs body column alignment and mobile meta wrap for A9 |
| A3 Talks data | Sonnet | done, awaiting G1 | 6/6 pass (check re-run by orchestrator; no 2027 submissions leaked); 111 entries 2016–2026 | 35 open items in talks_open.md |
| A4 About + Publications | Opus | done, awaiting G1 | 5/5 criteria pass; About 304 words; 17 questions in G1_review.md | covers and book links missing (Q5, Q6) |
| A6 Site build | Sonnet | done 2026-12-15 | 5/5 pass; 945/945 URL checks re-run by orchestrator; 359 pages; JS 2.1 KB | 5 posts with literal <tags> worked around in build (fix at source); [G1] placeholders visible on /publications/; giscus app not installed |
| A7 Verifier | Haiku | done 2026-12-15 | A–C pass (800/800, 144/144, ?p= 144/144); D: 6 broken internal links; E: mkaufmannblog in comments | Fixes: feed guids now http://writeabout.net/?p=ID like the old feed (orchestrator); styleguide tags (orchestrator); mentions, comment author, comment-page links → A8. 82 broken external links (report only) |
| A8 Perf + a11y | Sonnet | done 2026-12-15 | 6/6 pass; Lighthouse 100/100/100/100 on 6 pages (local); axe 0; 144/144 no overflow at 360 px; 145 alt texts | Dead alm-days logo (2016/03/11); 5 hotlinked GitHub screenshots |
| A9 Design review | Opus | done 2026-12-15 (3 rounds) | Final scores 9/8/9/8/8, no must-fix left | nice-to-have: short code blocks widen, home Topics position, category counts; recheck comments after giscus install |
| A10 Pre-cutover review | Opus | done 2026-12-15 | GO with conditions; B1 (web records DNS only) done; B2 (Always HTTPS, TLS 1.2) done with Michael's OK; B3/B4/B5 orchestrator part done by A6b (994/994) | B5: Michael answers G1 Q1/Q7/Q8/Q12 and installs giscus |

## Notes
- 2026-12-15: Workers Builds deploy step failed twice with API code 10013 (unknown error) for 9d9d135 and a9f94af; the build itself passed and a local `wrangler deploy --dry-run` passed. The next build (390f3cd) deployed fine. Check deploy outcomes via the builds API, not page content.
- 2026-12-15: preview verified: 945/945 URL checks against https://writeabout.kaufmannm.workers.dev (e018730).
- 2026-12-15: footer links Privacy and Legal to thehorizonproblem.com/privacy/ and /legal/ (Michael's decision). Cross-link to writeabout.net committed in thehorizonproblem-site (5465934), not pushed.
- 2026-12-16: CUTOVER. Nameservers switched at united-domains (registry after ~5 min), zone active 17:12 UTC, Universal SSL active, test mails both directions OK (Michael). WordPress web records removed (saved in migration/rollback_dns.md), Worker custom domains writeabout.net + www added, verify-urls 994/994 on https://writeabout.net, Web Analytics on (auto-install). Phase 6 watch starts; WordPress.com untouched until 2027-01-15.
