#!/usr/bin/env node
// Validates src/data/talks.yaml. Exits non-zero on any error.
// Usage: node scripts/check-talks.mjs [path/to/talks.yaml]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { parse } from 'yaml';

const here = dirname(fileURLToPath(import.meta.url));
const file = resolve(process.argv[2] ?? resolve(here, '../src/data/talks.yaml'));

const TYPES = ['keynote', 'track-keynote', 'talk', 'workshop', 'panel', 'track-chair', 'meetup'];
const LANGS = ['en', 'de', 'es'];
const CONF = ['verified', 'self-reported', 'inferred'];
const DATE_RE = /^\d{4}(-\d{2}(-\d{2})?)?$/;

const errors = [];
const warnings = [];
let list;
try {
  list = parse(readFileSync(file, 'utf8'));
} catch (err) {
  console.error(`FAIL: cannot read or parse ${file}: ${err.message}`);
  process.exit(1);
}
if (!Array.isArray(list)) {
  console.error('FAIL: talks.yaml must be a YAML list');
  process.exit(1);
}

const nonEmpty = (v) => typeof v === 'string' && v.trim() !== '';
const isUrl = (v) => nonEmpty(v) && /^https?:\/\/\S+$/.test(v);
// Sort key: missing month/day count as 00, so "2023" < "2023-05" < "2023-05-10".
const sortKey = (d) => {
  const p = String(d).split('-');
  while (p.length < 3) p.push('00');
  return p.join('-');
};

const seenKeys = new Map();
const seenIds = new Set();
const byYear = new Map();
const byType = new Map();
const byYearType = new Map();

list.forEach((t, i) => {
  const where = `#${i + 1}${t && t.id ? ` (${t.id})` : ''}`;
  const err = (m) => errors.push(`${where}: ${m}`);
  if (!t || typeof t !== 'object') return err('not a mapping');

  // Required fields
  if (!nonEmpty(t.source)) err('missing source');
  if (typeof t.date !== 'string' || !DATE_RE.test(t.date)) err(`date must be a quoted YYYY, YYYY-MM or YYYY-MM-DD string, got ${JSON.stringify(t.date)}`);
  if (!nonEmpty(t.event)) err('missing event');
  if (!nonEmpty(t.title)) err('missing title');
  if (typeof t.online !== 'boolean') err('online must be true or false');
  if (!TYPES.includes(t.type)) err(`type "${t.type}" not in [${TYPES.join(', ')}]`);
  if (!LANGS.includes(t.language)) err(`language "${t.language}" not in [${LANGS.join(', ')}]`);
  if (!CONF.includes(t.confidence)) err(`confidence "${t.confidence}" not in [${CONF.join(', ')}]`);
  if (t.confidence === 'inferred') err('confidence "inferred" entries belong in migration/talks_open.md, not talks.yaml');

  // Optional fields
  if (t.video != null && !isUrl(t.video)) err('video must be an http(s) URL');
  if (t.slides != null && !isUrl(t.slides)) err('slides must be an http(s) URL');
  if (t.co_speakers != null && !(Array.isArray(t.co_speakers) && t.co_speakers.every(nonEmpty))) err('co_speakers must be a list of names');
  if (t.id != null) {
    if (seenIds.has(t.id)) err(`duplicate id ${t.id}`);
    seenIds.add(t.id);
  }
  if (!t.online && (!nonEmpty(t.city) || !nonEmpty(t.country))) warnings.push(`${where}: on-site entry without city/country (${t.event})`);

  // Duplicates
  const k = [t.event, t.date, t.title].join('|').toLowerCase();
  if (seenKeys.has(k)) err(`duplicate (event, date, title) of ${seenKeys.get(k)}`);
  else seenKeys.set(k, where);

  // Order, newest first
  if (i > 0 && list[i - 1] && typeof list[i - 1].date === 'string' && typeof t.date === 'string') {
    if (sortKey(list[i - 1].date) < sortKey(t.date)) err(`not sorted newest first: ${t.date} follows ${list[i - 1].date}`);
  }

  // Counts
  const year = String(t.date).slice(0, 4);
  byYear.set(year, (byYear.get(year) ?? 0) + 1);
  byType.set(t.type, (byType.get(t.type) ?? 0) + 1);
  const yt = `${year}|${t.type}`;
  byYearType.set(yt, (byYearType.get(yt) ?? 0) + 1);
});

// Report
const years = [...byYear.keys()].sort().reverse();
console.log(`talks.yaml: ${list.length} entries`);
console.log('\nBy year:');
for (const y of years) console.log(`  ${y}: ${byYear.get(y)}`);
console.log('\nBy type:');
for (const ty of TYPES) console.log(`  ${ty}: ${byType.get(ty) ?? 0}`);
console.log('\nBy year and type:');
console.log('  year  ' + TYPES.map((x) => x.padStart(14)).join(''));
for (const y of years) console.log(`  ${y}  ` + TYPES.map((ty) => String(byYearType.get(`${y}|${ty}`) ?? 0).padStart(14)).join(''));

if (warnings.length) {
  console.log(`\n${warnings.length} warning(s):`);
  warnings.forEach((w) => console.log('  warn: ' + w));
}
if (errors.length) {
  console.error(`\nFAIL: ${errors.length} error(s):`);
  errors.forEach((e) => console.error('  ' + e));
  process.exit(1);
}
console.log('\nOK');
