// @ts-check
import { defineConfig } from 'astro/config';

import netlify from '@astrojs/netlify';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { rehypeOptimizeImages } from './src/lib/rehype-optimize-images.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://villaparkfans.com',
  adapter: netlify(),
  // Short link for flyers and Discord.
  redirects: { '/villa-park-rno': '/about#our-rno' },
  integrations: [sitemap({ filter: (page) => !page.includes('/admin/') })],
  vite: {
    plugins: [tailwindcss()]
  },
  markdown: {
    rehypePlugins: [rehypeOptimizeImages]
  }
});