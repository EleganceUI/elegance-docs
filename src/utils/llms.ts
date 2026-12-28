import { API_REF, MODIFIER_GROUPS, VIEW_MODIFIERS, getModifiersByGroup } from '../data/api';
import { withBase } from './url';

const categoryBySymbolSlug = new Map<string, string>();
const categoryBySymbolName = new Map<string, string>();
for (const sym of API_REF.symbols) {
  categoryBySymbolSlug.set(sym.slug, sym.category);
  if (!categoryBySymbolName.has(sym.name)) {
    categoryBySymbolName.set(sym.name, sym.category);
  }
}

/** Builds an absolute URL (when Astro.site is configured) or base-prefixed path. */
export function llmsUrl(site: URL | undefined, relPath: string): string {
  const joined = withBase(relPath);
  if (!site) return joined;
  return new URL(joined, site).toString();
}

function unescapeJsString(raw: string): string {
  return raw
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"')
    .replace(/\\n/g, '\n')
    .replace(/\\\\/g, '\\');
}

function extractProp(tag: string, name: string): string | undefined {
  const doubleM = tag.match(new RegExp(`${name}="([^"]*)"`));
  if (doubleM) return doubleM[1];
  const singleM = tag.match(new RegExp(`${name}='([^']*)'`));
  if (singleM) return singleM[1];
  return undefined;
}

function parseObjectArray(block: string): Array<Record<string, string>> {
  const items: Array<Record<string, string>> = [];
  const objRegex = /\{([^{}]*)\}/g;
  for (const m of block.matchAll(objRegex)) {
    const body = m[1];
    const obj: Record<string, string> = {};
    const fieldRegex = /(\w+)\s*:\s*(?:'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)")/g;
    for (const fm of body.matchAll(fieldRegex)) {
      obj[fm[1]] = unescapeJsString(fm[2] ?? fm[3] ?? '');
    }
    if (Object.keys(obj).length > 0) items.push(obj);
  }
  return items;
}

function rewriteRelativeLink(slug: string, rawHref: string, site: URL | undefined): string {
  const [rawPath, hash] = rawHref.split('#');
  if (!rawPath || rawPath.startsWith('http://') || rawPath.startsWith('https://') || rawPath.startsWith('mailto:')) {
    return rawHref;
  }

  const resolved = new URL(rawPath, `https://example.invalid/docs/${slug}/`).pathname.replace(
    /\/$/,
    '',
  );

  if (resolved === '/reference/modifiers') {
    return llmsUrl(site, 'llms/reference/modifiers.md');
  }
  if (resolved === '/reference') {
    if (hash && API_REF.categories.some((c) => c.id === hash)) {
      return llmsUrl(site, `llms/reference/${hash}.md`);
    }
    return llmsUrl(site, 'llms.txt');
  }
  if (resolved.startsWith('/reference/')) {
    const symSlug = resolved.slice('/reference/'.length);
    const cat = categoryBySymbolSlug.get(symSlug);
    if (cat) {
      return llmsUrl(site, `llms/reference/${cat}.md`);
    }
    return llmsUrl(site, 'llms.txt');
  }
  if (resolved.startsWith('/docs/')) {
    const targetSlug = resolved.slice('/docs/'.length);
    return llmsUrl(site, `llms/docs/${targetSlug}.md`);
  }
  if (resolved === '/demos') {
    return llmsUrl(site, 'demos/');
  }
  return rawHref;
}

function convertProseSegment(segment: string, slug: string, site: URL | undefined): string {
  let out = segment;

  // Strip top-level Astro/MDX imports
  out = out.replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '');

  // Convert <LiveDemo ... />
  out = out.replace(/<LiveDemo[\s\S]*?\/>/g, (tag) => {
    const title = extractProp(tag, 'title') || extractProp(tag, 'example') || 'Demo';
    const example = extractProp(tag, 'example');
    const caption = extractProp(tag, 'caption');
    const runCmd = example ? ` (\`cargo run -p eleganceui-examples --example ${example}\`)` : '';
    return `> **Live Example: ${title}**${runCmd}${caption ? `: ${caption}` : ''}`;
  });

  // Convert <Callout type="..." title="...">...</Callout>
  out = out.replace(/<Callout([^>]*)>([\s\S]*?)<\/Callout>/g, (_m, attrs: string, inner: string) => {
    const type = (extractProp(attrs, 'type') || 'note').toUpperCase();
    const title = extractProp(attrs, 'title');
    const header = title ? `**${type}: ${title}**` : `**${type}**`;
    const body = inner
      .trim()
      .replace(/<\/?strong>/g, '**')
      .replace(/<\/?code>/g, '`')
      .split('\n')
      .map((l) => `> ${l.trim()}`)
      .join('\n');
    return `> ${header}\n${body}`;
  });

  // Convert <ParamList heading="..." items={[...]} />
  out = out.replace(/<ParamList([\s\S]*?)\/>/g, (tag) => {
    const heading = extractProp(tag, 'heading') || 'Parameters';
    const items = parseObjectArray(tag);
    if (items.length === 0) return '';
    const hasDefault = items.some((i) => i.defaultVal);
    const lines = [`### ${heading}`, ''];
    if (hasDefault) {
      lines.push('| Option | Type | Default | Description |');
      lines.push('| --- | --- | --- | --- |');
      for (const it of items) {
        const name = (it.name || '').replace(/\|/g, '\\|');
        const type = (it.type || '').replace(/\|/g, '\\|');
        const def = (it.defaultVal || '-').replace(/\|/g, '\\|');
        const desc = (it.description || '').replace(/\|/g, '\\|');
        lines.push(`| \`${name}\` | \`${type}\` | ${def === '-' ? '-' : `\`${def}\``} | ${desc} |`);
      }
    } else {
      lines.push('| Option | Type | Description |');
      lines.push('| --- | --- | --- |');
      for (const it of items) {
        const name = (it.name || '').replace(/\|/g, '\\|');
        const type = (it.type || '').replace(/\|/g, '\\|');
        const desc = (it.description || '').replace(/\|/g, '\\|');
        lines.push(`| \`${name}\` | \`${type}\` | ${desc} |`);
      }
    }
    return lines.join('\n');
  });

  // Convert <TopicList heading="..." items={[...]} />
  out = out.replace(/<TopicList([\s\S]*?)\/>/g, (tag) => {
    const heading = extractProp(tag, 'heading') || 'Related APIs';
    const items = parseObjectArray(tag);
    if (items.length === 0) return '';
    const lines = [`### ${heading}`, ''];
    for (const it of items) {
      const name = it.signature || it.name || '';
      const kind = it.kind ? ` (${it.kind})` : '';
      const summary = it.summary || '';
      let targetUrl = '';
      if (it.href) {
        const cleanHref = it.href.replace(/^\/+|\/+$/g, '');
        if (cleanHref.startsWith('docs/')) {
          targetUrl = llmsUrl(site, `llms/docs/${cleanHref.slice('docs/'.length)}.md`);
        } else if (cleanHref === 'reference/modifiers') {
          targetUrl = llmsUrl(site, 'llms/reference/modifiers.md');
        } else {
          targetUrl = llmsUrl(site, it.href);
        }
      } else if (it.name) {
        const cat = categoryBySymbolName.get(it.name);
        if (cat) {
          targetUrl = llmsUrl(site, `llms/reference/${cat}.md`);
        }
      }
      const label = targetUrl ? `[\`${name}\`](${targetUrl})` : `\`${name}\``;
      lines.push(`- ${label}${kind}: ${summary}`);
    }
    return lines.join('\n');
  });

  // Convert <CardGrid> + <LinkCard ... />
  out = out.replace(/<\/?CardGrid[^>]*>/g, '');
  out = out.replace(/<LinkCard[\s\S]*?\/>/g, (tag) => {
    const title = extractProp(tag, 'title') || 'Guide';
    const desc = extractProp(tag, 'description') || '';
    const href = (extractProp(tag, 'href') || '').replace(/^\/+|\/+$/g, '');
    let url = llmsUrl(site, href);
    if (href.startsWith('docs/')) {
      url = llmsUrl(site, `llms/docs/${href.slice('docs/'.length)}.md`);
    } else if (href === 'reference/modifiers') {
      url = llmsUrl(site, 'llms/reference/modifiers.md');
    } else if (href === 'reference') {
      url = llmsUrl(site, 'llms.txt');
    }
    return `- **[${title}](${url})**: ${desc}`;
  });

  // Rewrite markdown links to point to llms/ markdown endpoints
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, text: string, href: string) => {
    const rewritten = rewriteRelativeLink(slug, href, site);
    return `[${text}](${rewritten})`;
  });

  return out;
}

/** Converts an MDX doc body to clean, LLM-friendly plain Markdown while preserving code blocks verbatim. */
export function mdxToCleanMarkdown(
  slug: string,
  title: string,
  description: string,
  rawBody: string,
  site: URL | undefined,
): string {
  const parts = rawBody.split(/(```[\s\S]*?```)/g);
  const converted = parts
    .map((part) => (part.startsWith('```') ? part : convertProseSegment(part, slug, site)))
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const humanUrl = llmsUrl(site, `docs/${slug}/`);
  return `# ${title}\n\n> ${description}\n>\n> Source: ${humanUrl}\n\n${converted}\n`;
}

/** Renders the complete All View Modifiers directory as clean plain Markdown. */
export function renderModifiersMarkdown(site: URL | undefined): string {
  const lines: string[] = [
    '# Elegance UI: All View Modifiers',
    '',
    `> Complete index of all ${VIEW_MODIFIERS.length} chained view modifiers, by family, in \`eleganceui::prelude::*\`.`,
    `> The views of the framework have all of them. A component has the families it derives (\`#[derive(ViewExt)]\` for all), and always has \`Placement\`. Shapes have \`ShapeExt\`.`,
    `> Human UI: ${llmsUrl(site, 'reference/modifiers/')}`,
    '',
  ];

  const groups = MODIFIER_GROUPS.map((g) => ({
    ...g,
    items: getModifiersByGroup(g.id),
  })).filter((g) => g.items.length > 0);

  const other = getModifiersByGroup('other-modifiers');
  if (other.length > 0) {
    groups.push({
      id: 'other-modifiers',
      title: 'Other Modifiers',
      description: 'Additional modifiers.',
      traits: [],
      items: other,
    });
  }

  for (const group of groups) {
    lines.push(`## ${group.title}`);
    lines.push('');
    lines.push(group.description);
    lines.push('');
    for (const mod of group.items) {
      const sigOneLine = mod.signature.replace(/\s+/g, ' ').trim();
      lines.push(`- **\`${mod.displayName}\`** (\`${mod.traitName}\`): ${mod.summary}`);
      lines.push(`  \`${sigOneLine}\``);
    }
    lines.push('');
  }

  return lines.join('\n').trimEnd() + '\n';
}

/** Renders a single API Reference category as compact, structured plain Markdown for LLMs. */
export function renderCategoryMarkdown(categoryId: string, site: URL | undefined): string {
  if (categoryId === 'modifiers') {
    return renderModifiersMarkdown(site);
  }

  const cat = API_REF.categories.find((c) => c.id === categoryId);
  if (!cat) return '# Not Found\n';

  const symbols = API_REF.symbols.filter((s) => s.category === categoryId);
  const lines: string[] = [
    `# Elegance API Reference: ${cat.title}`,
    '',
    `> ${cat.description}`,
    `> ${symbols.length} public symbols. Index: ${llmsUrl(site, 'llms.txt')}`,
    '',
  ];

  for (const sym of symbols) {
    lines.push(`## ${sym.name}`);
    lines.push('');
    lines.push(`- **Kind:** \`${sym.kind}\` | **Import:** \`use ${sym.importPath};\` | **Crate:** \`${sym.crate}\``);
    if (sym.summary) {
      lines.push(`- **Summary:** ${sym.summary}`);
    }
    if (sym.dslOverloads.length > 0) {
      lines.push(`- **\`elg!\` DSL:** ${sym.dslOverloads.map((o) => `\`${o}\``).join(', ')}`);
    }
    lines.push('');
    lines.push('```rust');
    lines.push(sym.declaration);
    lines.push('```');
    lines.push('');

    if (sym.variants.length > 0) {
      lines.push('**Variants:**');
      for (const v of sym.variants) {
        const vDoc = v.docs ? `: ${v.docs.split(/\n\s*\n/)[0].replace(/\s+/g, ' ').trim()}` : '';
        lines.push(`- \`${v.signature}\`${vDoc}`);
      }
      lines.push('');
    }

    if (sym.fields.length > 0 && sym.kind !== 'fn') {
      lines.push('**Fields:**');
      for (const f of sym.fields) {
        const fDoc = f.docs ? `: ${f.docs.split(/\n\s*\n/)[0].replace(/\s+/g, ' ').trim()}` : '';
        lines.push(`- \`${f.name}: ${f.type}\`${fDoc}`);
      }
      lines.push('');
    }

    if (sym.methods.length > 0) {
      lines.push('**Methods:**');
      for (const m of sym.methods) {
        const sig = m.signature.replace(/\s+/g, ' ').trim();
        const mDoc = m.docs ? ` - ${m.docs.split(/\n\s*\n/)[0].replace(/\s+/g, ' ').trim()}` : '';
        lines.push(`- \`${sig}\`${mDoc}`);
      }
      lines.push('');
    }
  }

  return lines.join('\n').trimEnd() + '\n';
}
