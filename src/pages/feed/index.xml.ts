import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { render } from 'astro:content';
import * as cheerio from 'cheerio';
import { allPosts, postUrl, SITE_URL } from '../../lib/blog';
import { SITE } from '../../components/site';

const absolutize = (html: string) => {
  const $ = cheerio.load(html, null, false);
  $('script, style').remove();
  $('[src], [href], [srcset]').each((_, el) => {
    for (const attr of ['src', 'href']) {
      const v = $(el).attr(attr);
      if (v?.startsWith('/') && !v.startsWith('//')) $(el).attr(attr, SITE_URL + v);
    }
    const ss = $(el).attr('srcset');
    if (ss) $(el).attr('srcset', ss.replace(/(^|,\s*)\/(?!\/)/g, `$1${SITE_URL}/`));
  });
  $('[style]').removeAttr('style');
  return $.html();
};

export async function GET(context: APIContext) {
  const posts = (await allPosts()).slice(0, 20);
  const container = await AstroContainer.create();
  const items = [];
  for (const post of posts) {
    const { Content } = await render(post);
    const html = absolutize(await container.renderToString(Content));
    items.push({
      title: post.data.title,
      link: postUrl(post),
      pubDate: post.data.date,
      description: post.data.excerpt,
      content: html,
      categories: post.data.categories,
      author: SITE.author,
      // Exactly the guid the old WordPress feed used (http://, ?p=<wpId>), so subscribed readers see no duplicates.
      customData: `<guid isPermaLink="false">http://writeabout.net/?p=${post.data.wpId}</guid>`,
    });
  }
  return rss({
    title: SITE.name,
    description: SITE.description,
    site: SITE_URL,
    items,
    xmlns: { content: 'http://purl.org/rss/1.0/modules/content/', atom: 'http://www.w3.org/2005/Atom', dc: 'http://purl.org/dc/elements/1.1/' },
    customData: `<language>en</language><atom:link href="${SITE_URL}/feed/" rel="self" type="application/rss+xml"/>`,
    trailingSlash: true,
  });
}
