// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import siteBuild from './src/integrations/site-build.mjs';
import { rehypeDemoteHeadings, rehypeHeadingOrder, rehypeTcoImages, rehypeImages } from './src/lib/rehype-post.mjs';
import { horizonDawn, horizonNight } from './src/styles/shiki-themes.mjs';

export default defineConfig({
  site: 'https://writeabout.net',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    siteBuild(),
    sitemap({
      // The design styleguide is internal (noindex) and must not be in the sitemap.
      filter: (page) => !/^\/(styleguide|search|404)\//.test(new URL(page).pathname),
    }),
  ],
  markdown: {
    rehypePlugins: [rehypeDemoteHeadings, rehypeHeadingOrder, rehypeTcoImages, rehypeImages],
    shikiConfig: {
      // Generated from src/styles/tokens.css; global.css switches between them with light-dark().
      themes: { light: horizonDawn, dark: horizonNight },
      defaultColor: false,
      wrap: false,
    },
  },
});
