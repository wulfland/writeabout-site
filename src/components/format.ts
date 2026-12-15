/** Date helpers shared by PostLayout, PostCard and TalkList. Dates render in UTC to stay stable across build machines. */
export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function formatDate(d: Date, lang: string = 'en'): string {
  return d.toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** Accepts "YYYY", "YYYY-MM" or "YYYY-MM-DD" and formats only the precision that is known. */
export function formatPartialDate(value: string | Date): { iso: string; label: string } {
  if (value instanceof Date) return { iso: isoDate(value), label: formatDate(value) };
  const [y, m, d] = value.split('-').map(Number);
  if (d) return { iso: value, label: formatDate(new Date(Date.UTC(y, m - 1, d))) };
  if (m)
    return {
      iso: value,
      label: new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }),
    };
  return { iso: String(y), label: String(y) };
}
