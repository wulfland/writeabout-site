import fs from 'node:fs';
import path from 'node:path';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import type { Loader } from 'astro/loaders';
import { z } from 'astro/zod';

// Posts: src/content/posts/YYYY/MM/DD/<slug>.md. Entry id is the path without extension ("2011/11/21/<slug>"),
// which equals the old WordPress URL path.
const posts = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/posts',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date(),
    slug: z.string(),
    wpId: z.number().int(),
    wpGuid: z.string(),
    author: z.string(),
    lang: z.enum(['en', 'de']),
    categories: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    excerpt: z.string().max(200),
    cover: z.string().optional(),
  }),
});

// Comments: one JSON file per post (src/content/comments/<wpId>.json, an array of comments).
// Entry id is the wpId; data is { comments: [...] }, sorted by id. `parent` is 0 for top-level comments.
const commentSchema = z.object({
  id: z.number().int(),
  parent: z.number().int(),
  author: z.string(),
  date: z.string(),
  html: z.string(),
});

const commentsLoader = (): Loader => ({
  name: 'wp-comments',
  load: async ({ store, parseData, generateDigest, watcher }) => {
    const dir = path.resolve('./src/content/comments');
    const load = async () => {
      store.clear();
      if (!fs.existsSync(dir)) return;
      for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
        const raw = fs.readFileSync(path.join(dir, f), 'utf8');
        const id = f.replace(/\.json$/, '');
        const data = await parseData({ id, data: { comments: JSON.parse(raw) } });
        store.set({ id, data, digest: generateDigest(raw) });
      }
    };
    await load();
    watcher?.add(dir);
    watcher?.on('change', (p: string) => { if (p.startsWith(dir)) void load(); });
  },
});

const comments = defineCollection({
  loader: commentsLoader(),
  schema: z.object({ comments: z.array(commentSchema) }),
});

export const collections = { posts, comments };
