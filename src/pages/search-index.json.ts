import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { DEMOS, getPrevNext } from '../data/nav';
import { withBase } from '../utils/url';

export const GET: APIRoute = async () => {
  const docs = await getCollection('docs');

  const docEntries = docs.map((entry) => {
    const { section } = getPrevNext(entry.id);
    const plainBody = (entry.body || '')
      .replace(/^import\s+.*$/gm, '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/[#*_`>\[\]()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 1200);

    return {
      title: entry.data.title,
      description: entry.data.description,
      section,
      url: withBase(`docs/${entry.id}/`),
      body: plainBody,
    };
  });

  const demoEntries = DEMOS.map((demo) => ({
    title: `${demo.title} (Live Demo)`,
    description: demo.tagline,
    section: 'Live Demos',
    url: withBase('demos/'),
    body: `${demo.description} ${demo.tags.join(' ')}`,
  }));

  return new Response(JSON.stringify([...docEntries, ...demoEntries]), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
