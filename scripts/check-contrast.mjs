#!/usr/bin/env node
// Proves WCAG 2.1 AA contrast for every text/background pair in src/styles/tokens.css, in the
// light ("dawn") and dark ("night before dawn") modes. Exits 1 on any failure or on any --fg-*,
// --syntax-* or --ui-* token that is not covered by a check (so new tokens cannot slip through).
//
// Usage: node scripts/check-contrast.mjs [--json]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(resolve(root, 'src/styles/tokens.css'), 'utf8');

import { parseTokens, resolveToken, parseColor } from '../src/styles/token-utils.mjs';

const over = (top, bottom) => ({
  r: top.r * top.a + bottom.r * (1 - top.a),
  g: top.g * top.a + bottom.g * (1 - top.a),
  b: top.b * top.a + bottom.b * (1 - top.a),
  a: 1,
});

function luminance({ r, g, b }) {
  const lin = (c) => {
    c /= 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// ---------------------------------------------------------------- pairs
// A background may be a token or a stack "--overlay over --base" (alpha compositing).
const BODY = 4.5; // WCAG 1.4.3 normal text
const LARGE = 3; // WCAG 1.4.3 large text (>= 24px, or >= 18.66px bold)
const UI = 3; // WCAG 1.4.11 non-text contrast

const readingSurfaces = ['--bg-page', '--bg-surface'];
const band = ['--bg-band-top', '--bg-band-bottom', '--bg-band-glow over --bg-band-bottom', '--bg-skyline'];

const pairs = [
  // running text, headings, meta
  ['--fg-text', [...readingSurfaces, '--bg-table-head', '--bg-callout-note', '--bg-callout-tip', '--bg-callout-warn', '--bg-selection'], BODY],
  ['--fg-heading', [...readingSurfaces, '--bg-table-head', '--bg-callout-note', '--bg-callout-tip', '--bg-callout-warn'], BODY],
  ['--fg-muted', [...readingSurfaces, '--bg-code', '--bg-table-head'], BODY],
  ['--fg-link', [...readingSurfaces, '--bg-code', '--bg-callout-note', '--bg-callout-tip', '--bg-callout-warn', '--bg-table-head'], BODY],
  ['--fg-link-hover', [...readingSurfaces, '--bg-callout-note', '--bg-callout-tip', '--bg-callout-warn'], BODY],
  ['--fg-accent', [...readingSurfaces, '--bg-code'], BODY],
  ['--fg-inline-code', ['--bg-inline-code'], BODY],
  // header band (dark in both modes)
  ['--fg-band', band, BODY],
  ['--fg-band-muted', band, BODY],
  ['--fg-band-accent', band, BODY],
  // callouts: the title colour on its own tint
  ['--fg-callout-note', ['--bg-callout-note'], BODY],
  ['--fg-callout-tip', ['--bg-callout-tip'], BODY],
  ['--fg-callout-warn', ['--bg-callout-warn'], BODY],
  // badges and buttons
  ['--fg-badge', ['--bg-badge'], BODY],
  ['--fg-badge-keynote', ['--bg-badge-keynote'], BODY],
  ['--fg-badge-workshop', ['--bg-badge-workshop'], BODY],
  ['--fg-button', ['--bg-button'], BODY],
  // non-text UI (1.4.11)
  ['--ui-focus', [...readingSurfaces, '--bg-code'], UI],
  ['--ui-band-focus', band, UI],
  ['--ui-border-strong', [...readingSurfaces, '--bg-code'], UI],
  ['--ui-band-border', band, UI],
  ['--ui-accent', [...readingSurfaces], UI],
  ['--bg-button', [...readingSurfaces], UI], // the solid button shape itself
  ['--bg-badge-keynote', [...readingSurfaces], UI],
];

// Decorative tokens: no information is carried by their contrast (WCAG 1.4.11 exempts them).
const decorative = {
  '--ui-line': 'hairline dividers; content is never conveyed by the line alone',
  '--ui-horizon': 'the horizon line is a brand ornament',
  '--ui-shadow': 'shadow colour',
  '--ui-shadow-strong': 'scroll-cue shadow on tables (the scrollbar is the functional cue)',
};

// Every syntax token on the code background.
const tokens = parseTokens(css);
for (const name of Object.keys(tokens).filter((n) => n.startsWith('--syntax-'))) {
  pairs.push([name, ['--bg-code'], BODY]);
}

// ---------------------------------------------------------------- run
function resolveBg(spec, mode) {
  const parts = spec.split(/\s+over\s+/);
  let color = parseColor(resolveToken(tokens, parts.at(-1), mode));
  for (let i = parts.length - 2; i >= 0; i--) color = over(parseColor(resolveToken(tokens, parts[i], mode)), color);
  return color;
}

const results = [];
for (const mode of ['light', 'dark']) {
  for (const [fg, bgs, min] of pairs) {
    for (const bg of bgs) {
      const bgColor = resolveBg(bg, mode);
      const fgColor = over(parseColor(resolveToken(tokens, fg, mode)), bgColor);
      const ratio = contrast(fgColor, bgColor);
      results.push({ mode, fg, bg, ratio: Math.round(ratio * 100) / 100, min, pass: ratio >= min });
    }
  }
}

// Coverage: every foreground-like token must be checked or declared decorative.
const checked = new Set(pairs.map(([fg]) => fg));
const uncovered = Object.keys(tokens).filter(
  (n) => /^--(fg|ui|syntax)-/.test(n) && !checked.has(n) && !(n in decorative),
);

const failures = results.filter((r) => !r.pass);
if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ results, uncovered }, null, 2));
} else {
  const pad = (s, n) => String(s).padEnd(n);
  console.log(`${pad('mode', 6)}${pad('foreground', 22)}${pad('background', 44)}${pad('ratio', 8)}min`);
  for (const r of results) {
    console.log(`${pad(r.mode, 6)}${pad(r.fg, 22)}${pad(r.bg, 44)}${pad(r.ratio.toFixed(2), 8)}${r.min}${r.pass ? '' : '  FAIL'}`);
  }
  console.log(`\n${results.length} checks, ${failures.length} failures, ${uncovered.length} uncovered tokens.`);
  for (const [k, why] of Object.entries(decorative)) console.log(`decorative (exempt): ${k} - ${why}`);
}
if (uncovered.length) console.error(`Uncovered foreground/UI tokens: ${uncovered.join(', ')}`);
if (failures.length || uncovered.length) process.exit(1);
