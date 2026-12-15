// Site-wide constants used by the layouts and components. A6 may extend, but keep names stable.
export const SITE = {
  name: 'writeabout.net',
  url: 'https://writeabout.net',
  author: 'Michael Kaufmann',
  description:
    'Michael Kaufmann writes about Git, GitHub, DevOps, .NET, Azure and AI in software delivery.',
  locale: 'en',
} as const;

export interface NavItem {
  label: string;
  href: string;
  /** Path prefixes that mark this item as current (aria-current="page"). */
  match?: (path: string) => boolean;
}

export const NAV: NavItem[] = [
  { label: 'Blog', href: '/', match: (p) => p === '/' || /^\/(\d{4}|page|category|tag|archive)\//.test(p) },
  { label: 'Talks', href: '/conferences/' },
  { label: 'Publications', href: '/publications/' },
  { label: 'About', href: '/about/' },
  { label: 'Search', href: '/search/' },
];

export const LINKS = {
  book: { label: 'The Horizon Problem', href: 'https://thehorizonproblem.com' },
  substack: { label: 'Substack', href: 'https://threelayermodel.substack.com' },
  // UNVERIFIED and not used in the footer until Michael confirms the profile URL (gate G1).
  linkedin: { label: 'LinkedIn', href: 'https://www.linkedin.com/in/mikaufmann/' },
  github: { label: 'GitHub', href: 'https://github.com/wulfland' },
  rss: { label: 'RSS', href: '/feed/' },
  // Legal pages live on the book site and cover this blog too (decided by Michael, 2026-12-15).
  privacy: { label: 'Privacy', href: 'https://thehorizonproblem.com/privacy/' },
  legal: { label: 'Legal', href: 'https://thehorizonproblem.com/legal/' },
} as const;
