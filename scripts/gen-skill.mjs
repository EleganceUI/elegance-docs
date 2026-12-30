#!/usr/bin/env node
/**
 * Generates the self-contained `skills/eleganceui/` Agent Skill from `src/content/docs/`
 * and `src/data/api-ref.json`, following https://agentskills.io/specification.
 *
 * Usage:
 *   node scripts/gen-skill.mjs          # Regenerate skills/eleganceui/
 *   node scripts/gen-skill.mjs --check  # Validate frontmatter, line limits, and relative links
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'src', 'content', 'docs');
const NAV_FILE = path.join(ROOT, 'src', 'data', 'nav.ts');
const API_REF_FILE = path.join(ROOT, 'src', 'data', 'api-ref.json');
const SKILL_NAME = 'eleganceui';
const SKILL_DIR = path.join(ROOT, 'skills', SKILL_NAME);
const REFS_DIR = path.join(SKILL_DIR, 'references');
const DEMOS_URL = 'https://eleganceui.github.io/elegance-docs/demos/';

const MODIFIER_GROUPS = [
  {
    id: 'layout-sizing',
    title: 'Layout, Padding & Frames',
    description: 'Spacing, fixed and flexible frames, aspect ratio, safe areas, and size or position observers.',
    traits: ['LayoutExt'],
  },
  {
    id: 'decoration-effects',
    title: 'Backgrounds, Borders, Blur & Visual Effects',
    description: 'Backgrounds, overlays, borders, masks, backdrop blur, opacity, clipping, shadows, transforms, filters, blend modes, tint, and redaction.',
    traits: ['StyleExt'],
  },
  {
    id: 'typography',
    title: 'Typography & Foreground',
    description: 'Fonts, weights, foreground styles, italics, line spacing, line limits, tracking, underlines, strikethrough, and text effects.',
    traits: ['TextExt'],
  },
  {
    id: 'events-gestures',
    title: 'Events, Gestures, Focus & Drag-and-Drop',
    description: 'Clicks, hover state, pointer and keyboard handlers, gestures, focus scopes and rings, row selection, cursors, window dragging, and OS or in-app drag-and-drop.',
    traits: ['EventExt'],
  },
  {
    id: 'overlays',
    title: 'Overlays, Popovers, Sheets & Menus',
    description: 'Anchored popovers, window-modal sheets, confirmation alerts, tooltips, context menus, and floating panels.',
    traits: ['OverlayExt'],
  },
  {
    id: 'animation',
    title: 'Animation & Matched Geometry',
    description: 'Implicit property animations, layout animations, keyframe timelines, and matched geometry.',
    traits: ['AnimationExt'],
  },
  {
    id: 'styling-env',
    title: 'Control Styling, Themes & Environment',
    description: 'Subtree-wide control styles, themes, color schemes, design tokens, link handlers, and environment values.',
    traits: ['EnvironmentExt'],
  },
  {
    id: 'lifecycle',
    title: 'Lifecycle & Tasks',
    description: 'Mount and unmount callbacks, reactive value observers, and scoped async tasks.',
    traits: ['LifecycleExt'],
  },
  {
    id: 'accessibility',
    title: 'Accessibility',
    description: 'Screen reader labels, values, hints, roles, live regions, and custom actions.',
    traits: ['AccessibilityExt'],
  },
  {
    id: 'custom-modifiers',
    title: 'Custom Modifier Composition',
    description: 'Apply your own ViewModifier types, a ViewModifiers value, inline functions, and low-level modifier protocols.',
    traits: ['ModifierExt'],
  },
  {
    id: 'placement',
    title: 'Placement in the Parent',
    description: 'What a view says to the one it is in: grid cells, split panes, scroll snap targets, layout priority, z-order, identity, and transitions. Every component has these without deriving them.',
    traits: ['Placement'],
  },
  {
    id: 'shapes',
    title: 'Shape Fills & Strokes',
    description: 'Fills, strokes, inset borders, and trimming for shapes such as Rectangle, Circle, and CustomShape.',
    traits: ['ShapeExt'],
  },
];

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function unescapeJsString(raw) {
  return raw
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"')
    .replace(/\\n/g, '\n')
    .replace(/\\\\/g, '\\');
}

function extractProp(tag, name) {
  const doubleM = tag.match(new RegExp(`${name}="([^"]*)"`));
  if (doubleM) return doubleM[1];
  const singleM = tag.match(new RegExp(`${name}='([^']*)'`));
  if (singleM) return singleM[1];
  return undefined;
}

function parseObjectArray(block) {
  const items = [];
  const objRegex = /\{([^{}]*)\}/g;
  for (const m of block.matchAll(objRegex)) {
    const body = m[1];
    const obj = {};
    const fieldRegex = /(\w+)\s*:\s*(?:'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)")/g;
    for (const fm of body.matchAll(fieldRegex)) {
      obj[fm[1]] = unescapeJsString(fm[2] ?? fm[3] ?? '');
    }
    if (Object.keys(obj).length > 0) items.push(obj);
  }
  return items;
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { data: {}, body: raw };
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    let val = kv[2].trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    data[kv[1]] = val;
  }
  return { data, body: match[2] };
}

function parseDocNav() {
  const src = fs.readFileSync(NAV_FILE, 'utf8');
  const start = src.indexOf('export const DOC_NAV');
  const end = src.indexOf('export function flattenNav');
  const block = src.slice(start, end);

  const sections = [];
  const parts = block.split(/^  \{\r?\n    title: '/m).slice(1);
  for (const part of parts) {
    const titleEnd = part.indexOf("',");
    if (titleEnd < 0) continue;
    const sectionTitle = unescapeJsString(part.slice(0, titleEnd));
    const items = [];
    const itemRegex = /^      \{\r?\n        title: '((?:\\.|[^'\\])*)',\r?\n        slug: '([^']+)'/gm;
    for (const im of part.matchAll(itemRegex)) {
      items.push({ title: unescapeJsString(im[1]), slug: im[2] });
    }
    sections.push({ title: sectionTitle, items });
  }
  return sections;
}

function walkMdx(dir, rel = '') {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const relPath = rel ? `${rel}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMdx(full, relPath));
    } else if (entry.name.endsWith('.mdx') || entry.name.endsWith('.md')) {
      results.push({ slug: relPath.replace(/\.(mdx|md)$/, ''), full });
    }
  }
  return results.sort((a, b) => a.slug.localeCompare(b.slug));
}

function firstLineSummary(docs, traitName) {
  if (!docs) return `View modifier from ${traitName}.`;
  const para = docs.split(/\n\s*\n/)[0].replace(/\n/g, ' ').trim();
  if (!para || para.startsWith('```') || para.startsWith('#') || para.startsWith('|')) {
    return `View modifier from ${traitName}.`;
  }
  const m = para.match(/^(?:`[^`]*`|e\.g\.|i\.e\.|[^`])+?[.!?](?=\s|$)/);
  return (m ? m[0] : para).replace(/`/g, '').trim();
}

/** The one method that a family is made of (`add_layout`, `place`): not a modifier to put on a view. */
function isFamilyMethod(name) {
  return name === 'place' || name.startsWith('add_');
}

function loadApiData() {
  const apiRef = JSON.parse(fs.readFileSync(API_REF_FILE, 'utf8'));
  const categoryBySymbolSlug = new Map();
  const categoryBySymbolName = new Map();
  for (const sym of apiRef.symbols) {
    categoryBySymbolSlug.set(sym.slug, sym.category);
    if (!categoryBySymbolName.has(sym.name)) {
      categoryBySymbolName.set(sym.name, sym.category);
    }
  }

  const groupByTrait = new Map();
  for (const g of MODIFIER_GROUPS) {
    for (const t of g.traits) groupByTrait.set(t, g);
  }
  const fallbackGroup = {
    id: 'other-modifiers',
    title: 'Other Modifiers',
    description: 'Additional modifiers.',
    traits: [],
  };

  const viewModifiers = apiRef.symbols
    .filter((sym) => sym.kind === 'trait' && sym.category === 'modifiers')
    .flatMap((sym) => {
      const group = groupByTrait.get(sym.name) ?? fallbackGroup;
      return sym.methods
        .filter((m) => m.hasSelf && !isFamilyMethod(m.name))
        .map((m) => ({
          name: m.name,
          displayName: `.${m.name}()`,
          signature: m.signature,
          summary: firstLineSummary(m.docs, sym.name),
          traitName: sym.name,
          traitSlug: sym.slug,
          groupId: group.id,
          groupTitle: group.title,
        }));
    })
    .sort((a, b) => a.name.localeCompare(b.name) || a.traitName.localeCompare(b.traitName));

  return { apiRef, categoryBySymbolSlug, categoryBySymbolName, viewModifiers };
}

function relativeSkillLink(fromFile, targetFile) {
  return toPosix(path.relative(path.dirname(fromFile), targetFile));
}

function makeLinkRewriter(fromFile, slug, apiData, validDocSlugs) {
  const { apiRef, categoryBySymbolSlug } = apiData;
  const skillMd = path.join(SKILL_DIR, 'SKILL.md');

  return function rewriteHref(rawHref) {
    const [rawPath, hash] = rawHref.split('#');
    if (
      !rawPath ||
      rawPath.startsWith('http://') ||
      rawPath.startsWith('https://') ||
      rawPath.startsWith('mailto:')
    ) {
      return rawHref;
    }

    const resolved = new URL(rawPath, `https://example.invalid/docs/${slug}/`).pathname.replace(
      /\/$/,
      '',
    );

    if (resolved === '/reference/modifiers') {
      return relativeSkillLink(fromFile, path.join(REFS_DIR, 'reference', 'modifiers.md'));
    }
    if (resolved === '/reference') {
      if (hash && apiRef.categories.some((c) => c.id === hash)) {
        return relativeSkillLink(fromFile, path.join(REFS_DIR, 'reference', `${hash}.md`));
      }
      return relativeSkillLink(fromFile, skillMd);
    }
    if (resolved.startsWith('/reference/')) {
      const symSlug = resolved.slice('/reference/'.length);
      const cat = categoryBySymbolSlug.get(symSlug);
      if (cat) {
        return relativeSkillLink(fromFile, path.join(REFS_DIR, 'reference', `${cat}.md`));
      }
      return relativeSkillLink(fromFile, skillMd);
    }
    if (resolved.startsWith('/docs/')) {
      const targetSlug = resolved.slice('/docs/'.length);
      if (validDocSlugs.has(targetSlug)) {
        const target = path.join(REFS_DIR, 'docs', `${targetSlug}.md`);
        const rel = relativeSkillLink(fromFile, target);
        return hash ? `${rel}#${hash}` : rel;
      }
    }
    if (resolved === '/demos') {
      return DEMOS_URL;
    }
    return rawHref;
  };
}

function convertProseSegment(segment, fromFile, slug, apiData, validDocSlugs) {
  const rewriteHref = makeLinkRewriter(fromFile, slug, apiData, validDocSlugs);
  const { categoryBySymbolName } = apiData;
  const skillMd = path.join(SKILL_DIR, 'SKILL.md');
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
  out = out.replace(/<Callout([^>]*)>([\s\S]*?)<\/Callout>/g, (_m, attrs, inner) => {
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
          const targetSlug = cleanHref.slice('docs/'.length);
          if (validDocSlugs.has(targetSlug)) {
            targetUrl = relativeSkillLink(fromFile, path.join(REFS_DIR, 'docs', `${targetSlug}.md`));
          }
        } else if (cleanHref === 'reference/modifiers') {
          targetUrl = relativeSkillLink(fromFile, path.join(REFS_DIR, 'reference', 'modifiers.md'));
        } else if (cleanHref === 'demos') {
          targetUrl = DEMOS_URL;
        }
      } else if (it.name) {
        const cat = categoryBySymbolName.get(it.name);
        if (cat) {
          targetUrl = relativeSkillLink(fromFile, path.join(REFS_DIR, 'reference', `${cat}.md`));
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
    let url = '';
    if (href.startsWith('docs/')) {
      const targetSlug = href.slice('docs/'.length);
      if (validDocSlugs.has(targetSlug)) {
        url = relativeSkillLink(fromFile, path.join(REFS_DIR, 'docs', `${targetSlug}.md`));
      }
    } else if (href === 'reference/modifiers') {
      url = relativeSkillLink(fromFile, path.join(REFS_DIR, 'reference', 'modifiers.md'));
    } else if (href === 'reference') {
      url = relativeSkillLink(fromFile, skillMd);
    } else if (href === 'demos') {
      url = DEMOS_URL;
    }
    return url ? `- **[${title}](${url})**: ${desc}` : `- **${title}**: ${desc}`;
  });

  // Rewrite markdown links to skill-local relative paths
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, text, href) => {
    return `[${text}](${rewriteHref(href)})`;
  });

  return out;
}

function mdxToSkillMarkdown(fromFile, slug, title, description, rawBody, apiData, validDocSlugs) {
  const parts = rawBody.split(/(```[\s\S]*?```)/g);
  const converted = parts
    .map((part) =>
      part.startsWith('```')
        ? part
        : convertProseSegment(part, fromFile, slug, apiData, validDocSlugs),
    )
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return `# ${title}\n\n> ${description}\n\n${converted}\n`;
}

function renderModifiersMarkdown(viewModifiers) {
  const lines = [
    '# Elegance UI: All View Modifiers',
    '',
    `> Complete index of all ${viewModifiers.length} chained view modifiers in \`eleganceui::prelude::*\`, by family.`,
    '> Built-in views have every family. A component has the families it derives (`#[derive(ViewExt)]` for all of them), and always `Placement`.',
    '',
  ];

  const groups = MODIFIER_GROUPS.map((g) => ({
    ...g,
    items: viewModifiers.filter((m) => m.groupId === g.id),
  })).filter((g) => g.items.length > 0);

  const other = viewModifiers.filter((m) => m.groupId === 'other-modifiers');
  if (other.length > 0) {
    groups.push({
      id: 'other-modifiers',
      title: 'Other Modifiers',
      description: 'Additional modifiers.',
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

function renderCategoryMarkdown(cat, apiRef, viewModifiers) {
  if (cat.id === 'modifiers') {
    return renderModifiersMarkdown(viewModifiers);
  }

  const symbols = apiRef.symbols.filter((s) => s.category === cat.id);
  const lines = [
    `# Elegance API Reference: ${cat.title}`,
    '',
    `> ${cat.description}`,
    `> ${symbols.length} public symbols.`,
    '',
  ];

  for (const sym of symbols) {
    lines.push(`## ${sym.name}`);
    lines.push('');
    lines.push(
      `- **Kind:** \`${sym.kind}\` | **Import:** \`use ${sym.importPath};\` | **Crate:** \`${sym.crate}\``,
    );
    if (sym.summary) lines.push(`- **Summary:** ${sym.summary}`);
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

function renderSkillMd(sections, docMetaBySlug, apiRef, viewModifiers) {
  const lines = [
    '---',
    `name: ${SKILL_NAME}`,
    'description: Build, style, navigate, and test cross-platform Rust desktop and WebAssembly UI applications with the Elegance framework (`eleganceui`). Use when creating or editing Rust code that uses `eleganceui`, the `elg!` macro, `#[component]`, `#[derive(Route)]`, `State`/`Binding`/`Computed` reactivity, `#[derive(ViewExt)]` and view modifiers, `Tokens`/`Theme`, `eleganceui-wgpu`, or headless `elg-test` (`TestWindow`, `AppHarness`) tests—even if the user only mentions "Elegance UI" or "Rust native UI with elg!". Do NOT use for other Rust UI frameworks (egui, iced, gpui, dioxus, leptos, slint) or for modifying Elegance internal workspace crates.',
    'license: MPL-2.0',
    'metadata:',
    '  author: EleganceUI',
    '  version: "1.0"',
    '---',
    '',
    '# Elegance UI (`eleganceui`)',
    '',
    'Elegance is a declarative, fine-grained reactive, GPU-rendered UI framework for Rust (`edition = "2024"`, Rust `1.96+`) targeting Windows (DX12), macOS (Metal), Linux (Vulkan), and WebAssembly (WebGPU with WebGL fallback). The full documentation handbook and API reference are bundled under `references/` so this skill works offline without external lookups.',
    '',
    '## Key Facts',
    '',
    '- Import everything via `use eleganceui::prelude::*;` (`elg!`, `#[component]`, `#[derive(Route)]`, `#[derive(DotValues)]`, `asset!`, all views, controls, state handles, and the ten families of view modifiers: `LayoutExt`, `StyleExt`, `TextExt`, `EventExt`, `OverlayExt`, `AnimationExt`, `EnvironmentExt`, `LifecycleExt`, `AccessibilityExt`, `ModifierExt`).',
    '- Built-in views have every modifier. A component has only the ones it derives: write `#[derive(ViewExt)]` under `#[component]` (or on a struct implementing `Component`) for all of them, or name families, as in `#[derive(LayoutExt, EventExt)]`. `Placement` (`.id`, `.transition`, `.grid_cell_columns`, `.layout_priority`, `.pane_size`, `.z_index`) is on every component without a derive.',
    '- A helper function whose callers put modifiers on its result returns `View` (end it with `.into_view()`), not `impl IntoView`.',
    '- A component takes a trailing `{ ... }` block with a `children: Children` prop, and a struct with a `children: Children` field and `#[derive(ChildrenExt)]`.',
    '- To write a struct implementing `Component` as `Name(...)` in `elg!`, put `#[component(constructor)]` on its inherent `impl` with `pub fn new() -> Self`; its public methods are the named arguments. Without `constructor`, on an `impl` or a trait, the attribute only makes leading-dot shorthands work in the methods.',
    '- `App::run()` must run on the main thread; calling it off the main thread returns `Error::Usage`.',
    '- Reactive handles (`State<T>`, `Binding<T>`, `Computed<T>`, `Signal<T>`) are scoped `Copy` handles—never `.clone()` them or wrap them in `Rc<RefCell<_>>`.',
    '- `State` is not `Send`; run background work with `.task` / `.task_id` (`ctx.spawn`), never `std::thread::spawn` capturing `State`.',
    '- Per-control styling uses inherent `.style(...)` (`Button("Save", f).style(BorderedButtonStyle)`); subtree defaults use `.control_style(...)` (`EnvironmentExt`).',
    '- `.frame(width: .., height: ..)` takes points, `.fill`, `.hug`, `.ideal`, or `.fraction(0.5)`. `min_width`, `max_width`, `min_height`, and `max_height` only limit and fill nothing: write `.frame(width: .fill, max_width: 600)`, and `.frame(height: .hug, max_height: 280)` for a `ScrollView` as high as its content. There is no `.infinity`, `fixed_size`, or `relative_frame`.',
    '- A menu opens near any view: `Button("File", move || open.toggle()).menu(open, || elg! { Menu { MenuItem("New", || {}) } })`. There is no `MenuButton`.',
    '- A sticky header is `.pinned(.top)` on the header of a `Section`, or `pinned_headers(|key| ..)` of a lazy stack. `ScrollView(anchor: .bottom)` follows a log, and `VStack(separators: Separator()) { .. }` puts lines between the rows.',
    '- A transition of your own says how the view looks while it is away: `.transition(opacity: 0, scale: 0.9, blur: 4)`.',
    '- A callback prop of a `#[component]` is `on_remove: impl Fn()`; callers pass any closure. Do not wrap it in a type of your own.',
    '- Read environment values with `Environment::<K>::new().get()` (e.g. `RouterKey`, `AppKey`, `ClipboardKey`); there is no `use_environment` function.',
    '- The URL-path `Router` is the only navigation system. Go to pages with `Link("Tasks", to: route)` or `Navigator` (`nav.push(route)`, `nav.back()`), arrange the screen with `HSplitView` / `VSplitView`, and switch sections with `TabView` or `TabBar`. Keep a tab, filter, or search in the URL with `nav.query_binding::<T>("key")`; an enum gets there with `#[derive(RouteParam)]`. Use `Router::local("/")` for steps inside a sheet.',
    '- Inside `elg!`, `Image(arg)` dispatches on Rust type via `IntoImage`: `&str`/`String` = icon (`Image::system`), a closure or a `State<String>` = icon whose name follows state (`Image(move || if open.get() { "caret-down" } else { "caret-right" })`), `asset!("...")` = embedded asset, `&Path`/`PathBuf` = file (`Image::file`), `Arc<[u8]>`/`Vec<u8>` = encoded bytes. Use `async_image` / `async_image_with` for HTTP URLs.',
    '- Constructors like `Link::to(..)` and `Progress::indeterminate()` are Rust expressions inside `elg!`—wrap them in `{ ... }` rather than element syntax. The progress indicator type is `Progress`, not `ProgressView`.',
    '- App-defined design tokens must start with `app.` (non-`app.` custom tokens panic).',
    '- Read files that were dropped or chosen with `eleganceui::files::read_file(&path)`, and list a chosen folder with `read_folder(&path)`, so desktop and WebAssembly behave identically. `choose_files` and `choose_folders` work in the browser too when called from a click, tap, or key press; `choose_save_file` does not.',
    '- File functions are in `eleganceui::files`; notifications, badge, progress, tray icon, and `open_url` are in `eleganceui::platform`.',
    '- Save settings with `eleganceui::storage::kv()`, after the app got its id with `app.id("com.example.notes")`. Tokens and passwords go to `storage::secure()` (async), never to `kv()`, and records to `storage::database` (Cargo feature `database`). Import `Transaction` and `Key` of `storage::database` by name: the prelude has other types with these names.',
    '- Rich text and live input formatting both use `Text`: nest flowing `Text`/`Link` children and inline views inside `Text { ... }`, or call `.format(|text: &TextFormat| ...)` (`text.style(range, |t| ...)` / `text.replace(range, view)`) on `Text`, `TextField`, and `TextArea`. There is no `StyledText`, `TextRun`, `TextSpan`, `RunStyle`, or `.styler(...)`.',
    '- Embedded web content is opt-in behind the `webview` feature (`WebView`, `WebViewHandle`, `WebStorageHandle`, `WebViewCookie`, `WebViewProfile`, JS <-> Rust IPC via `window.elegance`, custom protocols, and headless `FakeWebViewHost` testing).',
    '- Build and serve any standalone Elegance app for WebAssembly with `cargo elegance web [--release] [--serve [PORT]]`, configured via `[package.metadata.web]` (`title`, `lang`, `base`, `assets`, `icon`, `features`, `early-fonts`, `background-light`, `background-dark`).',
    '- Verify UI behavior headlessly with `eleganceui::test::TestWindow` (`features = ["test-utils"]`); advance animations with `TestClock::advance` (`settle` does not move the clock).',
    '',
    '## Quickstart',
    '',
    '```toml',
    '[dependencies]',
    'eleganceui = { git = "https://github.com/EleganceUI/elegance", branch = "main" }',
    '',
    '[dev-dependencies]',
    'eleganceui = { git = "https://github.com/EleganceUI/elegance", branch = "main", features = ["test-utils"] }',
    '```',
    '',
    '## Bundled Documentation (`references/docs/`)',
    '',
    'Load only the specific guide(s) relevant to the current task:',
    '',
  ];

  for (const section of sections) {
    const links = section.items
      .filter((item) => docMetaBySlug.has(item.slug))
      .map((item) => `[${item.title}](references/docs/${item.slug}.md)`);
    if (links.length > 0) {
      lines.push(`- **${section.title}:** ${links.join(' · ')}`);
    }
  }

  lines.push('');
  lines.push('## Bundled API Reference (`references/reference/`)');
  lines.push('');
  lines.push(
    `- **[All View Modifiers (${viewModifiers.length} modifiers)](references/reference/modifiers.md):** Signatures of every modifier in \`eleganceui::prelude::*\`, by family.`,
  );

  for (const cat of apiRef.categories) {
    if (cat.id === 'modifiers') continue;
    const count = apiRef.byCategory[cat.id]?.length ?? 0;
    lines.push(
      `- **[${cat.title} (${count})](references/reference/${cat.id}.md):** ${cat.description}`,
    );
  }

  lines.push('');
  return lines.join('\n');
}

function generate() {
  const apiData = loadApiData();
  const sections = parseDocNav();
  const mdxFiles = walkMdx(DOCS_DIR);
  const validDocSlugs = new Set(mdxFiles.map((f) => f.slug));
  const docMetaBySlug = new Map();

  // Clean and rebuild skills/eleganceui/references/ deterministically
  fs.rmSync(REFS_DIR, { recursive: true, force: true });
  fs.mkdirSync(path.join(REFS_DIR, 'docs'), { recursive: true });
  fs.mkdirSync(path.join(REFS_DIR, 'reference'), { recursive: true });

  // 1. Convert all MDX docs to self-contained Markdown files
  for (const file of mdxFiles) {
    const raw = fs.readFileSync(file.full, 'utf8').replace(/\r\n/g, '\n');
    const { data, body } = parseFrontmatter(raw);
    const title = data.title || file.slug;
    const description = data.description || '';
    docMetaBySlug.set(file.slug, { title, description });

    const outFile = path.join(REFS_DIR, 'docs', `${file.slug}.md`);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    const md = mdxToSkillMarkdown(
      outFile,
      file.slug,
      title,
      description,
      body,
      apiData,
      validDocSlugs,
    );
    fs.writeFileSync(outFile, md, 'utf8');
  }

  // 2. Render all API Reference categories + All View Modifiers
  for (const cat of apiData.apiRef.categories) {
    const outFile = path.join(REFS_DIR, 'reference', `${cat.id}.md`);
    const md = renderCategoryMarkdown(cat, apiData.apiRef, apiData.viewModifiers);
    fs.writeFileSync(outFile, md, 'utf8');
  }

  // 3. Render SKILL.md
  const skillMd = renderSkillMd(sections, docMetaBySlug, apiData.apiRef, apiData.viewModifiers);
  fs.writeFileSync(path.join(SKILL_DIR, 'SKILL.md'), skillMd, 'utf8');

  console.log(
    `Generated skills/${SKILL_NAME}/ (${mdxFiles.length} docs, ${apiData.apiRef.categories.length} API reference files, ${skillMd.split('\n').length} lines in SKILL.md)`,
  );
}

function check() {
  const skillFile = path.join(SKILL_DIR, 'SKILL.md');
  if (!fs.existsSync(skillFile)) {
    throw new Error(`Missing ${skillFile}`);
  }
  const raw = fs.readFileSync(skillFile, 'utf8');
  const { data } = parseFrontmatter(raw);

  if (!data.name || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(data.name) || data.name.length > 64) {
    throw new Error(`Invalid frontmatter name: ${data.name}`);
  }
  if (data.name !== path.basename(SKILL_DIR)) {
    throw new Error(`Frontmatter name "${data.name}" does not match folder "${path.basename(SKILL_DIR)}"`);
  }
  if (!data.description || data.description.length < 10 || data.description.length > 1024) {
    throw new Error(`Invalid description length: ${data.description?.length ?? 0}`);
  }
  const lineCount = raw.split(/\r?\n/).length;
  if (lineCount > 500) {
    throw new Error(`SKILL.md exceeds 500-line recommendation (${lineCount} lines)`);
  }

  const allMd = [];
  function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.name.endsWith('.md')) allMd.push(full);
    }
  }
  walk(SKILL_DIR);

  let broken = 0;
  for (const file of allMd) {
    const content = fs.readFileSync(file, 'utf8');
    // Strip fenced code blocks before scanning links
    const prose = content.replace(/```[\s\S]*?```/g, '');
    for (const m of prose.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      const href = m[1].split('#')[0].trim();
      if (
        !href ||
        href.startsWith('http://') ||
        href.startsWith('https://') ||
        href.startsWith('mailto:') ||
        href.includes('::')
      ) {
        continue;
      }
      const target = path.resolve(path.dirname(file), href);
      const relToSkill = path.relative(SKILL_DIR, target);
      if (relToSkill.startsWith('..') || path.isAbsolute(relToSkill)) {
        console.error(`Escaping link in ${toPosix(path.relative(ROOT, file))}: ${m[1]}`);
        broken++;
      } else if (!fs.existsSync(target)) {
        console.error(`Broken link in ${toPosix(path.relative(ROOT, file))}: ${m[1]}`);
        broken++;
      }
    }
  }

  if (broken > 0) {
    throw new Error(`Found ${broken} broken or escaping relative links in skills/${SKILL_NAME}/`);
  }

  // Ensure every generated reference file is linked from SKILL.md (zero orphans)
  const linkedFromSkill = new Set();
  for (const m of raw.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    const href = m[1].split('#')[0].trim();
    if (!href.startsWith('http://') && !href.startsWith('https://')) {
      linkedFromSkill.add(path.resolve(SKILL_DIR, href));
    }
  }
  const orphans = allMd.filter((f) => f !== skillFile && !linkedFromSkill.has(f));
  if (orphans.length > 0) {
    throw new Error(
      `Orphan reference files not linked in SKILL.md (${orphans.length}): ${orphans
        .slice(0, 5)
        .map((f) => toPosix(path.relative(SKILL_DIR, f)))
        .join(', ')}`,
    );
  }

  console.log(
    `[OK] skills/${SKILL_NAME}/ valid: SKILL.md=${lineCount} lines, desc=${data.description.length}/1024 chars, ${allMd.length} files, 0 broken links`,
  );
}

if (process.argv.includes('--check')) {
  check();
} else {
  generate();
  check();
}
