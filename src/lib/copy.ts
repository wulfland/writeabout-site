// Reads the reviewed copy files (migration/copy/*.md) so a text change only touches those files.
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';

/**
 * Review markers such as "[G1]" or "[G1 Q3: ...]" are for the reviewer and never render. Table cells that only held a
 * marker become empty; rows and lines left with nothing are dropped.
 */
export function stripReviewMarkers(text: string): string {
  return text
    .split('\n')
    .map((line) => {
      const had = /\[(?:G\d+|TODO|OPEN|CONFIRM)\b[^\]]*\](?!\()/.test(line);
      if (!had) return line;
      const clean = line.replace(/\[(?:G\d+|TODO|OPEN|CONFIRM)\b[^\]]*\](?!\()/g, '').replace(/ {2,}/g, ' ');
      if (/^\s*\|/.test(line)) return clean.replace(/[|\s]/g, '') === '' ? null : clean;
      return clean.trim() === '' ? null : clean;
    })
    .filter((l): l is string => l !== null)
    .join('\n');
}

export async function readCopy(name: string) {
  const raw = fs.readFileSync(path.resolve('migration/copy', `${name}.md`), 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const data = m ? (parse(m[1]) as Record<string, string>) : {};
  const body = stripReviewMarkers((m ? m[2] : raw).replace(/<!--[\s\S]*?-->/g, '')).trim();
  const proc = await createMarkdownProcessor({ syntaxHighlight: false });
  const { code } = await proc.render(body);
  return { data, body, html: code };
}

/** author-box.md: plain-text bio plus the trailing "[text](href)" link. */
export async function readAuthorBox() {
  const { body } = await readCopy('author-box');
  const paras = body.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  const strip = (s: string) => s.replace(/\*([^*]+)\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  const link = paras.map((p) => p.match(/^\[([^\]]+)\]\(([^)]+)\)$/)).find(Boolean);
  const bio = paras.filter((p) => !/^\[[^\]]+\]\([^)]+\)$/.test(p)).map(strip).join(' ');
  return { bio, bookHref: link?.[2] ?? 'https://thehorizonproblem.com/book' };
}
