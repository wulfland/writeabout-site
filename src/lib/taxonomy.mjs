// Pure taxonomy helpers shared by the Astro pages, the build integration (redirects) and the Worker data.
// `posts` is an array of { id, categories: string[], tags: string[] }.

export const TAG_PAGE_MIN = 3; // D5: tags with >= 3 posts keep their own page
export const PAGE_SIZE = 10; // home
export const LIST_SIZE = 20; // category and tag pages

export function countBy(posts, key) {
  const m = new Map();
  for (const p of posts) for (const v of new Set(p[key])) if (v) m.set(v, (m.get(v) ?? 0) + 1);
  return m;
}

/** Every category with posts keeps /category/<slug>/. */
export function categorySlugs(posts) {
  return [...countBy(posts, 'categories').keys()].sort();
}

/** Tags with at least TAG_PAGE_MIN posts keep /tag/<slug>/. */
export function keptTagSlugs(posts) {
  return [...countBy(posts, 'tags')].filter(([, n]) => n >= TAG_PAGE_MIN).map(([t]) => t).sort();
}

/**
 * D5: every other tag URL goes to the category its posts share most (tie: first alphabetically).
 * "uncategorized" only wins when it is the only choice. A tag without posts goes to "/".
 */
export function tagRedirects(posts, knownTags = []) {
  const kept = new Set(keptTagSlugs(posts));
  const byTag = new Map();
  for (const p of posts) for (const t of new Set(p.tags)) if (t) (byTag.get(t) ?? byTag.set(t, []).get(t)).push(p);
  const out = new Map();
  for (const t of new Set([...byTag.keys(), ...knownTags])) {
    if (!t || kept.has(t)) continue;
    const ps = byTag.get(t) ?? [];
    const counts = new Map();
    for (const p of ps) for (const c of new Set(p.categories)) counts.set(c, (counts.get(c) ?? 0) + 1);
    let ranked = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    const real = ranked.filter(([c]) => c !== 'uncategorized');
    if (real.length) ranked = real;
    out.set(t, ranked.length ? `/category/${ranked[0][0]}/` : '/');
  }
  return out;
}
