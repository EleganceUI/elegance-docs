import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { RENAMED_DOCS } from './src/data/renamed-docs.mjs';

const site = process.env.DOCS_SITE || 'https://eleganceui.github.io';
const base = process.env.DOCS_BASE || '/';

// Astro does not put the base in front of where a redirect leads.
const redirects = Object.fromEntries(
  Object.entries(RENAMED_DOCS).map(([from, to]) => [
    `/docs/${from}`,
    `${base.replace(/\/$/, '')}/docs/${to}/`,
  ]),
);

export default defineConfig({
  site,
  base,
  redirects,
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
