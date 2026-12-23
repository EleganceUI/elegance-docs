import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { DEMOS, getPageMeta } from '../data/nav';
import { API_REF } from '../data/api';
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
      .slice(0, 900);

    return {
      title: entry.data.title,
      description: entry.data.description,
      section,
      url: withBase(`docs/${entry.id}/`),
      body: plainBody,
    };
  });

  const apiEntries = API_REF.symbols.map((sym) => ({
    title: sym.name,
    description: sym.summary || `${sym.kind} in ${sym.crate}`,
    section: sym.kind,
    url: withBase(`reference/${sym.slug}/`),
    body: `${sym.name} ${sym.importPath} ${sym.methods.map((m) => m.name).join(' ')} ${sym.variants.map((v) => v.name).join(' ')}`.slice(
      0,
      400,
    ),
  }));

  const demoEntries = DEMOS.map((demo) => ({
    title: `${demo.title} (Demo)`,
    description: demo.tagline,
    section: 'Demo',
    url: withBase('demos/'),
    body: `${demo.description} ${demo.tags.join(' ')}`,
  }));

  return new Response(JSON.stringify([...docEntries, ...demoEntries, ...apiEntries]), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
