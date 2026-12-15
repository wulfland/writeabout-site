# Migration status

| Step | Owner (model) | State | Last result | Open defects |
|---|---|---|---|---|
| M1–M5 Michael setup | Michael | done 2026-12-15 | Decisions D1–D7, zone pending, Worker `writeabout` connected, authorization given | Web Analytics moved to cutover; wpcom stats/followers not pulled yet |
| A5 DNS reconciliation | orchestrator | done 2026-12-15 | 15/15 records equal to ns1.wordpress.com; 6 M365 CNAMEs set DNS only | At cutover: replace A/www, delete `*` wildcard; no DKIM/DMARC exist today |
| Phase 0 bootstrap | orchestrator (Opus) | in progress | Astro + wrangler skeleton builds | |
| A1 Content pipeline | Sonnet | todo | | |
| A2 Design system | Opus | todo | | |
| A3 Talks data | Sonnet | todo | | |
| A4 About + Publications | Opus | todo | | |
| A6 Site build | Sonnet | todo | | |
| A7 Verifier | Haiku | todo | | |
| A8 Perf + a11y | Sonnet | todo | | |
| A9 Design review | Opus | todo | | |
| A10 Pre-cutover review | Opus | todo | | |
