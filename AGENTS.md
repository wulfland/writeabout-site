# writeabout.net: agent instructions

Astro 6 static site for `writeabout.net` (Michael Kaufmann's technical blog), served by the Cloudflare Worker
`writeabout` (static assets, Workers Builds from `main`; preview builds for branches). The migration from
WordPress.com is described in `MIGRATION_PLAN.md`; live progress in `migration/status.md`.

## Commands

Node 22 is required. On Michael's Mac the default `node` is 18; prefix commands with
`PATH=/opt/homebrew/opt/node@22/bin:$PATH`.

```sh
npm install
npm run dev        # Astro dev server
npm run build      # static build into dist/
npm run preview    # build + wrangler dev (Worker + assets, closest to production)
```

## Conventions for every agent

- Read only the files named in your brief. Do not read or write other repositories, except read-only sources in
  `~/source/Horizon` that the brief names.
- `_import/` holds the WordPress export, tokens and private data. Never commit it, never copy commenter emails,
  subscriber data or tokens into tracked files.
- Old URLs are sacred: posts live at `/YYYY/MM/DD/slug/` exactly as on WordPress; never re-slugify.
- Commit small, one concern per commit, message `area: what changed`. Only the orchestrator pushes.
- Report format: *Result* (pass/fail per acceptance criterion), *Changed files*, *Open defects*, *Questions for
  Michael* (only if truly blocking; otherwise make the conservative choice and note it).
- When a criterion cannot be met, say so with the evidence; do not lower the bar.
- Commits, pushes, deploys and DNS changes beyond `MIGRATION_PLAN.md` §M5 need Michael. Never touch nameservers,
  WordPress.com, Kit, or send mail.
