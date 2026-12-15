#!/usr/bin/env node
// Design re-review screenshots (same set as A9's round 1) plus layout measurements.
// Usage: node scripts/review-shots.mjs [baseUrl=http://localhost:8787] [outDir=migration/a9/round2]
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:8787';
const out = process.argv[3] ?? 'migration/a9/round2';
mkdirSync(out, { recursive: true });
const PAGES = {
  home: '/',
  myflow: '/2021/12/21/myflow-a-successful-git-branching-model-for-devops-teams/',
  new2026: '/2026/03/04/ai-wont-save-your-company-until-these-three-layers-work-together/',
  keystrokes: '/2026/02/24/stop-counting-keystrokes-why-ai-isnt-making-developers-more-productive-yet-and-how-to-fix-your-measurement/',
  de2013: '/2013/08/27/fluent-assertions/',
  table: '/2013/09/20/codegenerierung-aus-modeling-projects-part-2/',
  about: '/about/',
  publications: '/publications/',
  conferences: '/conferences/',
  archive: '/archive/',
  category: '/category/devops/',
  search: '/search/?q=github%20actions',
  notfound: '/this-page-does-not-exist/',
};
const browser = await chromium.launch();
const metrics = {};
for (const scheme of ['light', 'dark']) {
  for (const width of [360, 1280]) {
    const ctx = await browser.newContext({ viewport: { width, height: width === 360 ? 780 : 900 }, deviceScaleFactor: width === 360 ? 2 : 1, colorScheme: scheme });
    const page = await ctx.newPage();
    for (const [name, path] of Object.entries(PAGES)) {
      await page.goto(base + path, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      if (name === 'search') await page.waitForSelector('.pagefind-ui__result', { timeout: 8000 }).catch(() => {});
      const m = await page.evaluate(() => {
        const r = (sel) => document.querySelector(sel)?.getBoundingClientRect();
        const firstP = [...document.querySelectorAll('main p')].find((p) => p.closest('.prose') && p.offsetParent);
        return {
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          h1Left: Math.round(r('h1')?.left ?? -1),
          bodyLeft: Math.round(firstP?.getBoundingClientRect().left ?? -1),
          firstParaTop: Math.round(firstP?.getBoundingClientRect().top ?? -1),
          preWidth: Math.round(r('.prose pre')?.width ?? -1),
          preFont: document.querySelector('.prose pre') ? getComputedStyle(document.querySelector('.prose pre')).fontSize : null,
          firstCardTop: Math.round(r('.post-card')?.top ?? -1),
        };
      });
      metrics[`${name}_${scheme}_${width}`] = m;
      await page.screenshot({ path: `${out}/${name}_${scheme}_${width}.png` });
      if (['home', 'myflow', 'de2013', 'new2026'].includes(name)) {
        await page.screenshot({ path: `${out}/${name}_${scheme}_${width}_full.jpg`, fullPage: true, type: 'jpeg', quality: 70 });
      }
    }
    // Detail crops on the MyFlow post
    await page.goto(base + PAGES.myflow, { waitUntil: 'networkidle' });
    const blocks = page.locator('.prose .code-block');
    const yamlIdx = await page.evaluate(() => [...document.querySelectorAll('.prose .code-block')].findIndex((b) => b.querySelector('pre[data-language=yaml]')));
    for (const [label, idx] of [['code', 0], ['yaml', Math.max(0, yamlIdx)]]) {
      const b = blocks.nth(idx);
      await b.scrollIntoViewIfNeeded();
      await b.screenshot({ path: `${out}/myflow_${label}_${scheme}_${width}.png` });
    }
    const tags = page.locator('.post__tags');
    await tags.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${out}/myflow_tail0_${scheme}_${width}.png` });
    const oc = page.locator('.old-comments');
    if (await oc.count()) {
      await oc.scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${out}/myflow_comments_${scheme}_${width}.png` });
    }
    await page.goto(base + PAGES.table, { waitUntil: 'networkidle' });
    const t = page.locator('.prose table').first();
    if (await t.count()) {
      await t.scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${out}/table_${scheme}_${width}.png` });
    }
    await ctx.close();
  }
}
// Interactions (light, 1280)
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
const page = await ctx.newPage();
await page.goto(base + '/conferences/', { waitUntil: 'networkidle' });
await page.click('[data-filter="keynote"]');
const visibleTalks = await page.evaluate(() => [...document.querySelectorAll('[data-talks-all] .talk')].filter((li) => li.offsetParent).length);
const visibleNonKeynote = await page.evaluate(() => [...document.querySelectorAll('[data-talks-all] .talk')].filter((li) => li.offsetParent && !li.hasAttribute('data-keynote')).length);
await page.screenshot({ path: `${out}/interact_keynotes_light_1280.png` });
await page.goto(base + PAGES.myflow, { waitUntil: 'networkidle' });
const dollar = await page.evaluate(() => [...document.querySelectorAll('.prose .code-block')].findIndex((b) => /^\$ /m.test(b.textContent)));
const btn = page.locator('.prose .code-block').nth(dollar).locator('.code-copy');
await btn.scrollIntoViewIfNeeded();
await btn.click();
await page.waitForTimeout(300);
const clip = await page.evaluate(() => navigator.clipboard.readText());
const source = await page.locator('.prose .code-block').nth(dollar).locator('code').innerText();
await page.screenshot({ path: `${out}/interact_copy_light_1280.png` });
metrics.interactions = { keynoteFilter: { visibleTalks, visibleNonKeynote }, copy: { source: source.slice(0, 80), clipboard: clip.slice(0, 80) } };
await browser.close();
writeFileSync(`${out}/metrics.json`, JSON.stringify(metrics, null, 2) + '\n');
console.log(JSON.stringify(metrics, null, 1));
