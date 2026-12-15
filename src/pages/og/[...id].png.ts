import type { APIContext } from 'astro';
import { allPosts } from '../../lib/blog';
import { ogImage } from '../../lib/og';

export async function getStaticPaths() {
  const posts = await allPosts();
  return [
    { params: { id: 'default' }, props: { title: 'Notes on Git, GitHub and delivering software', kicker: 'writeabout.net' } },
    ...posts.map((p) => ({ params: { id: p.id }, props: { title: p.data.title, kicker: p.data.categories[0]?.toUpperCase() ?? 'writeabout.net' } })),
  ];
}

export async function GET({ props }: APIContext) {
  const png = await ogImage(props.title, props.kicker);
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}
