# Migration status

| Step | Owner (model) | State | Last result | Open defects |
|---|---|---|---|---|
| M1–M5 Michael setup | Michael | done 2026-12-15 | Decisions D1–D7, zone pending, Worker `writeabout` connected, authorization given | Web Analytics moved to cutover; wpcom stats/followers not pulled yet |
| A5 DNS reconciliation | orchestrator | done 2026-12-15 | 15/15 records equal to ns1.wordpress.com; 6 M365 CNAMEs set DNS only | At cutover: replace A/www, delete `*` wildcard; no DKIM/DMARC exist today |
| Phase 0 bootstrap | orchestrator (Opus) | done 2026-12-15 | Skeleton live on writeabout.kaufmannm.workers.dev (build 8c828a0 success); reference snapshot 144 posts + 4 pages; urls.csv 800 rows | critical flags empty until stats are pulled (wpcom-mcp not signed in) |
| A1 Content pipeline | Sonnet | done 2026-12-15 | 7/7 pass (verified by orchestrator); 144 posts, min similarity 0.990; 368 comments; 800 uploads, 107 MB after sips | 9 handout PDFs (254 MB) need hosting decision; 149 images without alt (A8) |
| A2 Design system | Opus | running | | |
| A3 Talks data | Sonnet | done, awaiting G1 | 6/6 pass (check re-run by orchestrator; no 2027 submissions leaked); 111 entries 2016–2026 | 35 open items in talks_open.md |
| A4 About + Publications | Opus | done, awaiting G1 | 5/5 criteria pass; About 304 words; 17 questions in G1_review.md | covers and book links missing (Q5, Q6) |
| A6 Site build | Sonnet | todo | | |
| A7 Verifier | Haiku | todo | | |
| A8 Perf + a11y | Sonnet | todo | | |
| A9 Design review | Opus | todo | | |
| A10 Pre-cutover review | Opus | todo | | |
