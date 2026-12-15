// Reads the reviewed copy files (migration/copy/*.md) so a text change only touches those files.
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';

export async function readCopy(name: string) {
  const raw = fs.readFileSync(path.resolve('migration/copy', `${name}.md`), 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const data = m ? (parse(m[1]) as Record<string, string>) : {};
  const body = (m ? m[2] : raw).replace(/<!--[\s\S]*?-->/g, '').trim();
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
