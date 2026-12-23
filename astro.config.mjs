import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

const site = process.env.DOCS_SITE || 'https://eleganceui.github.io';
const base = process.env.DOCS_BASE || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  integrations: [mdx()],
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light-default',
        dark: 'github-dark-default',
      },
      wrap: false,
    },
  },
});
