import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://drpilit.github.io',
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith('/author/') && !page.endsWith('/author'),
    }),
  ],
});
