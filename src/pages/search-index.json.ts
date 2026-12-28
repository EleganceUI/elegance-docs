import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { DEMOS, getPageMeta } from '../data/nav';
import { API_REF, VIEW_MODIFIERS } from '../data/api';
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

  const modifierDirectoryEntry = {
    title: 'All View Modifiers',
    description: `Searchable directory of all ${VIEW_MODIFIERS.length} view modifiers (.padding, .frame, .on_appear, .background, .popover, .style, and more) in every family.`,
    section: 'reference',
    url: withBase('reference/modifiers/'),
    body: 'view modifiers families extension traits derive on_appear padding frame background popover sheet alert style accessibility animation',
  };

  const modifierEntries = VIEW_MODIFIERS.map((mod) => ({
    title: mod.displayName,
    description: mod.summary,
    section: `modifier · ${mod.traitName}`,
    url: withBase(`reference/${mod.traitSlug}/#method-${mod.name}`),
    body: `${mod.name} .${mod.name} ${mod.traitName} ${mod.groupTitle} ${mod.signature}`.slice(0, 320),
  }));

  const demoEntries = DEMOS.map((demo) => ({
    title: `${demo.title} (Demo)`,
    description: demo.tagline,
    section: 'Demo',
    url: withBase('demos/'),
    body: `${demo.description} ${demo.tags.join(' ')}`,
  }));

  return new Response(
    JSON.stringify([...docEntries, modifierDirectoryEntry, ...demoEntries, ...modifierEntries, ...apiEntries]),
    {
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    },
  );
};
