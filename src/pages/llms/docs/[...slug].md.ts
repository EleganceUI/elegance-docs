import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { RENAMED_DOCS } from '../../../data/renamed-docs.mjs';
import { mdxToCleanMarkdown } from '../../../utils/llms';

export const getStaticPaths: GetStaticPaths = async () => {
  const docs = await getCollection('docs');
  const pages = docs.map((entry) => ({
    params: { slug: entry.id },
    props: { entry },
  }));
  // A Markdown file cannot redirect, so the old address serves the guide itself.
  const renamed = Object.entries(RENAMED_DOCS).flatMap(([from, to]) =>
    docs
      .filter((entry) => entry.id === to)
      .map((entry) => ({ params: { slug: from }, props: { entry } })),
  );

  return [...pages, ...renamed];
};

export const GET: APIRoute = async ({ props, site }) => {
  const entry = props.entry as {
    id: string;
    data: { title: string; description: string };
    body?: string;
  };
  const markdown = mdxToCleanMarkdown(
    entry.id,
    entry.data.title,
    entry.data.description,
    entry.body || '',
    site,
  );

  return new Response(markdown, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
