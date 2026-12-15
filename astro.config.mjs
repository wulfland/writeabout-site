// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { horizonDawn, horizonNight } from './src/styles/shiki-themes.mjs';

export default defineConfig({
  site: 'https://writeabout.net',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      // The design styleguide is internal (noindex) and must not be in the sitemap.
      filter: (page) => !new URL(page).pathname.startsWith('/styleguide/'),
    }),
  ],
  markdown: {
    shikiConfig: {
      // Generated from src/styles/tokens.css; global.css switches between them with light-dark().
      themes: { light: horizonDawn, dark: horizonNight },
      defaultColor: false,
      wrap: false,
    },
  },
});
