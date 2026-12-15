import { getCollection, type CollectionEntry } from 'astro:content';
import { readingTime } from '../components/reading-time';
import { label } from './labels';
import { categorySlugs, keptTagSlugs, tagRedirects, countBy } from './taxonomy.mjs';

export type Post = CollectionEntry<'posts'>;
export const SITE_URL = 'https://writeabout.net';

let cache: Post[] | undefined;
/** All posts, newest first. */
export async function allPosts(): Promise<Post[]> {
  cache ??= (await getCollection('posts')).sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
  return cache;
}

export const postPath = (p: Post) => `/${p.id}/`;
export const postUrl = (p: Post) => `${SITE_URL}${postPath(p)}`;
export const postYear = (p: Post) => p.id.slice(0, 4);
export const postMinutes = (p: Post) => readingTime(p.body ?? '');
export const catItem = (s: string) => ({ label: label(s), href: `/category/${s}/` });

/** D5 taxonomy: pages exist for all categories and for tags with >= 3 posts; callers show only kept tags. */
export async function taxonomy() {
  const posts = await allPosts();
  const flat = posts.map((p) => ({ id: p.id, categories: p.data.categories, tags: p.data.tags }));
  const kept = new Set(keptTagSlugs(flat));
  return {
    categories: categorySlugs(flat),
    keptTags: [...kept],
    redirects: tagRedirects(flat),
    categoryCounts: countBy(flat, 'categories'),
    tagItem: (t: string) => ({ label: label(t), href: `/tag/${t}/` }),
    keptSet: kept,
  };
}

export function relatedPosts(post: Post, posts: Post[], n = 3): Post[] {
  const generic = new Set(['featured', 'uncategorized', 'development']);
  const cats = new Set(post.data.categories.filter((c) => !generic.has(c)));
  const tags = new Set(post.data.tags.filter((t) => !generic.has(t)));
  return posts
    .filter((p) => p.id !== post.id)
    .map((p) => ({
      p,
      score:
        2 * p.data.tags.filter((t) => tags.has(t)).length + p.data.categories.filter((c) => cats.has(c)).length,
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.p.data.date.getTime() - a.p.data.date.getTime())
    .slice(0, n)
    .map((x) => x.p);
}

export function groupByYear(posts: Post[]): [string, Post[]][] {
  const m = new Map<string, Post[]>();
  for (const p of posts) (m.get(postYear(p)) ?? m.set(postYear(p), []).get(postYear(p))!).push(p);
  return [...m].sort((a, b) => b[0].localeCompare(a[0]));
}

export const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export function paginate<T>(items: T[], size: number): T[][] {
  const pages: T[][] = [];
  for (let i = 0; i < items.length; i += size) pages.push(items.slice(i, i + size));
  return pages.length ? pages : [[]];
}
