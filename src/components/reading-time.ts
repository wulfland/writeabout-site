/**
 * Reading time in whole minutes (minimum 1) for a post body (Markdown or HTML).
 * 230 words per minute for prose; code blocks count at half speed because readers skim them.
 */
export function readingTime(source: string, wordsPerMinute = 230): number {
  const code = [...source.matchAll(/```[\s\S]*?```|<pre[\s\S]*?<\/pre>/g)].map((m) => m[0]).join(' ');
  const prose = source.replace(/```[\s\S]*?```|<pre[\s\S]*?<\/pre>/g, ' ').replace(/<[^>]+>/g, ' ');
  const count = (s: string) => (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;
  return Math.max(1, Math.round((count(prose) + count(code) / 2) / wordsPerMinute));
}
