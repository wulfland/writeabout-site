// Shared parser for src/styles/tokens.css, used by the Shiki theme generator (astro.config.mjs)
// and by scripts/check-contrast.mjs. Resolves var() and light-dark() for one mode.
import { readFileSync } from 'node:fs';

export function readTokens(path) {
  return parseTokens(readFileSync(path, 'utf8'));
}

export function parseTokens(source) {
  const body = source.replace(/\/\*[\s\S]*?\*\//g, '');
  const tokens = {};
  for (const m of body.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) tokens[m[1]] = m[2].trim();
  return tokens;
}

function splitArgs(s) {
  const out = [];
  let depth = 0;
  let cur = '';
  for (const ch of s) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      out.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

/** Resolve a token to its literal colour for one mode ('light' | 'dark'). */
export function resolveToken(tokens, name, mode, seen = new Set()) {
  if (seen.has(name)) throw new Error(`cycle at ${name}`);
  seen.add(name);
  const raw = tokens[name];
  if (raw === undefined) throw new Error(`unknown token ${name}`);
  return resolveValue(tokens, raw, mode, seen);
}

function resolveValue(tokens, value, mode, seen) {
  value = value.trim();
  const ld = value.match(/^light-dark\(([\s\S]*)\)$/);
  if (ld) {
    const [l, d] = splitArgs(ld[1]);
    return resolveValue(tokens, mode === 'light' ? l : d, mode, seen);
  }
  const v = value.match(/^var\((--[a-z0-9-]+)\)$/i);
  if (v) return resolveToken(tokens, v[1], mode, new Set(seen));
  return value;
}

export function parseColor(str) {
  str = str.trim();
  let m = str.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (m) {
    let h = m[1];
    if (h.length === 3) h = [...h].map((c) => c + c).join('');
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: 1 };
  }
  m = str.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[/,]\s*([\d.]+%?))?\s*\)$/i);
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: +m[1], g: +m[2], b: +m[3], a };
  }
  throw new Error(`cannot parse colour "${str}"`);
}
