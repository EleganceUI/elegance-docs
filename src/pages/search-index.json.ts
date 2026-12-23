import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { DEMOS, DOC_NAV, getPageMeta } from '../data/nav';
import { withBase } from '../utils/url';

export const GET: APIRoute = async () => {
  const docs = await getCollection('docs');

  const docEntries = docs.map((entry) => {
    const { section } = getPageMeta(entry.id);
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

  const symbolEntries = DOC_NAV.flatMap((group) =>
    group.items.flatMap((item) =>
      (item.symbols || []).map((sym) => ({
        title: sym.name,
        description: `${sym.kind} documented in ${item.title}`,
        section: sym.kind,
        url: withBase(`docs/${item.slug}/${sym.anchor ? `#${sym.anchor}` : ''}`),
        body: `${sym.name} ${sym.kind} ${item.title} ${group.title}`,
      })),
    ),
  );

  const demoEntries = DEMOS.map((demo) => ({
    title: `${demo.title} (Demo)`,
    description: demo.tagline,
    section: 'Demo',
    url: withBase('demos/'),
    body: `${demo.description} ${demo.tags.join(' ')}`,
  }));

  return new Response(JSON.stringify([...docEntries, ...symbolEntries, ...demoEntries]), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
