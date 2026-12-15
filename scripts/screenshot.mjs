#!/usr/bin/env node
// Screenshots and layout checks for the design system.
//
//   node scripts/screenshot.mjs                 # builds nothing; serves dist/ with `astro preview`
//   BASE_URL=http://localhost:4321 node scripts/screenshot.mjs   # use a running dev server
//
// Writes into migration/design/:
//   <page>-<mode>-<width>.jpg        full-page screenshots (styleguide, sample-post)
//   <page>-<mode>-<width>-fold.png   first viewport only
//   checks.json                      horizontal-scroll, measure, fonts, CLS, theme toggle,
//                                    reduced-motion and no-JS results
// Exits 1 if any page scrolls horizontally or a functional check fails.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'migration/design');
mkdirSync(outDir, { recursive: true });

const PAGES = [
  { name: 'styleguide', path: '/styleguide/' },
  { name: 'sample-post', path: '/styleguide/sample-post/' },
];
const WIDTHS = [360, 768, 1280, 1920];
const MODES = ['light', 'dark'];

let server;
let base = process.env.BASE_URL;
if (!base) {
  const port = 4329;
  base = `http://localhost:${port}`;
  server = spawn('npx', ['astro', 'preview', '--port', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok, fail) => {
    const t = setTimeout(() => fail(new Error('astro preview did not start')), 30000);
    server.stdout.on('data', (d) => {
      if (String(d).includes(String(port))) {
        clearTimeout(t);
        ok();
      }
    });
  });
}

const browser = await chromium.launch();
const report = { base, generated: new Date().toISOString(), overflow: [], measure: null, fonts: null, cls: [], toggle: null, reducedMotion: null, noJs: null };
let failed = false;

async function settle(page) {
  // Scroll through the page so lazy images load, then return to the top.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle');
}

try {
  for (const mode of MODES) {
    for (const width of WIDTHS) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: mode, deviceScaleFactor: 1 });
      await context.addInitScript(() => {
        window.__cls = 0;
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
        }).observe({ type: 'layout-shift', buffered: true });
      });
      const page = await context.newPage();
      for (const p of PAGES) {
        await page.goto(base + p.path, { waitUntil: 'load' });
        const cls = await page.evaluate(() => window.__cls);
        await settle(page);
        const dims = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          bodyScrollWidth: document.body.scrollWidth,
        }));
        const overflow = dims.scrollWidth > dims.clientWidth || dims.bodyScrollWidth > dims.clientWidth;
        if (overflow) failed = true;
        report.overflow.push({ page: p.name, mode, width, ...dims, pass: !overflow });
        report.cls.push({ page: p.name, mode, width, cls: Math.round(cls * 10000) / 10000 });
        const file = `${p.name}-${mode}-${width}`;
        await page.screenshot({ path: resolve(outDir, `${file}-fold.png`) });
        await page.screenshot({ path: resolve(outDir, `${file}.jpg`), fullPage: true, type: "jpeg", quality: 80 });
        console.log(`${overflow ? 'OVERFLOW' : 'ok      '} ${file} scrollWidth=${dims.scrollWidth} client=${dims.clientWidth} cls=${cls.toFixed(4)}`);
      }
      await context.close();
    }
  }

  // Characters per line of body text in the sample post at 1280 px.
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    await page.goto(base + '/styleguide/sample-post/', { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    report.measure = await page.evaluate(() => {
      const paras = [...document.querySelectorAll('.post__body > p')].filter((p) => p.textContent.length > 400);
      const counts = [];
      for (const p of paras) {
        const text = p.textContent;
        const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
        const lines = new Map();
        let node;
        while ((node = walker.nextNode())) {
          for (let i = 0; i < node.length; i++) {
            const r = document.createRange();
            r.setStart(node, i);
            r.setEnd(node, i + 1);
            const rect = r.getClientRects()[0];
            if (!rect) continue;
            // Inline code shifts glyph boxes by a pixel or two; bucket by line box.
            const lh = parseFloat(getComputedStyle(p).lineHeight);
            const key = Math.round((rect.top + rect.height / 2 - p.getBoundingClientRect().top) / lh);
            lines.set(key, (lines.get(key) ?? 0) + 1);
          }
        }
        const full = [...lines.values()].slice(0, -1); // the last line of a paragraph is short
        counts.push(...full);
        void text;
      }
      counts.sort((a, b) => a - b);
      const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
      return { lines: counts.length, mean: Math.round(mean * 10) / 10, median: counts[Math.floor(counts.length / 2)], min: counts[0], max: counts.at(-1) };
    });
    report.fonts = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight} ${f.style}`);
    });
    console.log('measure', report.measure);
    console.log('fonts loaded', report.fonts);
    await context.close();
  }

  // Theme toggle: OS says light, user picks dark, reload keeps dark; then back to light.
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'light' });
    const page = await context.newPage();
    await page.goto(base + '/styleguide/', { waitUntil: 'load' });
    const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const before = await bg();
    await page.click('[data-theme-toggle]');
    const afterClick = await bg();
    await page.reload({ waitUntil: 'load' });
    const afterReload = await bg();
    const stored = await page.evaluate(() => localStorage.getItem('theme'));
    const attr = await page.evaluate(() => document.documentElement.dataset.theme);
    const label = await page.getAttribute('[data-theme-toggle]', 'aria-label');
    await page.click('[data-theme-toggle]');
    await page.reload({ waitUntil: 'load' });
    const backToLight = await bg();
    report.toggle = { before, afterClick, afterReload, stored, attr, label, backToLight, pass: before !== afterClick && afterClick === afterReload && stored === 'dark' && backToLight === before };
    if (!report.toggle.pass) failed = true;
    console.log('toggle', report.toggle);
    await context.close();
  }

  // OS dark preference without a stored choice.
  {
    const context = await browser.newContext({ colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto(base + '/styleguide/', { waitUntil: 'load' });
    report.prefersDark = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await context.close();
  }

  // Reduced motion: transitions collapse and smooth scrolling is off.
  {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(base + '/styleguide/', { waitUntil: 'load' });
    report.reducedMotion = await page.evaluate(() => ({
      scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
      cardTransition: getComputedStyle(document.querySelector('.post-card')).transitionDuration,
    }));
    const ok = report.reducedMotion.scrollBehavior === 'auto' && report.reducedMotion.cardTransition.split(',').every((d) => parseFloat(d) < 0.001);
    report.reducedMotion.pass = ok;
    if (!ok) failed = true;
    console.log('reduced motion', report.reducedMotion);
    await context.close();
  }

  // No JavaScript: code blocks still render and scroll, no copy buttons, toggle hidden.
  {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
    const page = await context.newPage();
    await page.goto(base + '/styleguide/sample-post/', { waitUntil: 'load' });
    report.noJs = await page.evaluate(() => ({
      pre: document.querySelectorAll('.prose pre').length,
      copyButtons: document.querySelectorAll('.code-copy').length,
      toggleVisibility: getComputedStyle(document.querySelector('.theme-toggle')).visibility,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      preScrolls: [...document.querySelectorAll('.prose pre')].some((p) => p.scrollWidth > p.clientWidth),
    }));
    report.noJs.pass = report.noJs.pre > 0 && report.noJs.copyButtons === 0 && !report.noJs.overflow;
    if (!report.noJs.pass) failed = true;
    await page.screenshot({ path: resolve(outDir, 'sample-post-nojs-360-fold.png') });
    console.log('no-js', report.noJs);
    await context.close();
  }

  // Copy button with JS.
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const page = await context.newPage();
    await page.goto(base + '/styleguide/sample-post/', { waitUntil: 'load' });
    const btn = page.locator('.code-copy').first();
    await btn.scrollIntoViewIfNeeded();
    await btn.click();
    await page.waitForFunction(() => document.querySelector('.code-copy')?.textContent.includes('Copied'), null, { timeout: 3000 }).catch(() => {});
    report.copy = {
      buttons: await page.locator('.code-copy').count(),
      label: await btn.innerText(),
      clipboard: (await page.evaluate(() => navigator.clipboard.readText())).slice(0, 60),
    };
    report.copy.pass = report.copy.buttons > 0 && report.copy.label.includes('Copied') && report.copy.clipboard.startsWith('git switch');
    if (!report.copy.pass) failed = true;
    await page.screenshot({ path: resolve(outDir, 'sample-post-copy-1280.png'), clip: await page.locator('.code-block').first().boundingBox() });
    console.log('copy', report.copy);
    await context.close();
  }
} finally {
  await browser.close();
  server?.kill();
  writeFileSync(resolve(outDir, 'checks.json'), JSON.stringify(report, null, 2) + '\n');
}
console.log(failed ? 'FAILED' : 'All screenshot checks passed.');
process.exit(failed ? 1 : 0);
