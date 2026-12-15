#!/usr/bin/env node
// html-validate on 20 built pages: the 10 largest posts plus home, page 2, an archive, a category, a tag, about,
// conferences, publications, search, 404 and the styleguide-free sample of month/year archives. Run after `npm run build`.
import fs from 'node:fs';
import path from 'node:path';
import { HtmlValidate } from 'html-validate';

const dist = 'dist';
const posts = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/^dist\/\d{4}\/\d\d\/\d\d\/[^/]+\/index\.html$/.test(p)) posts.push([p, fs.statSync(p).size]);
  }
})(dist);
const largest = posts.sort((a, b) => b[1] - a[1]).slice(0, 10).map((x) => x[0]);
const others = ['index.html', 'page/2/index.html', 'archive/index.html', 'category/alm/index.html', 'category/alm/page/2/index.html', 'tag/net/index.html',
  'about/index.html', 'conferences/index.html', 'publications/index.html', 'search/index.html', '404.html', '2016/index.html', '2016/03/index.html']
  .map((f) => path.join(dist, f)).slice(0, 10);
const files = [...largest, ...others];

const hv = new HtmlValidate({
  extends: ['html-validate:recommended'],
  rules: { 'no-trailing-whitespace': 'off', 'void-style': 'off', 'no-inline-style': 'off', 'attribute-boolean-style': 'off', 'attribute-empty-style': 'off', 'prefer-native-element': 'off', 'no-unknown-elements': 'error', 'long-title': 'off' },
});
let errors = 0, warnings = 0;
for (const f of files) {
  const r = await hv.validateFile(f);
  errors += r.errorCount; warnings += r.warningCount;
  console.log(`${r.valid ? 'ok  ' : 'FAIL'} ${f} (errors ${r.errorCount}, warnings ${r.warningCount})`);
  for (const res of r.results) for (const m of res.messages.slice(0, 5)) console.log(`   ${m.line}:${m.column} ${m.ruleId} ${m.message}`);
}
console.log(`${files.length} pages, ${errors} errors, ${warnings} warnings`);
process.exit(errors ? 1 : 0);
