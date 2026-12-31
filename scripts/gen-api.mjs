#!/usr/bin/env node
/**
 * Builds `src/data/api-ref.json` directly from rustdoc JSON files generated for
 * `elegance` (`npm run rust:json`).
 *
 * Extracts every public struct, enum, trait, function, macro, type alias, constant,
 * view modifier extension trait, and `elg!` DSL overload exported to Elegance apps.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const docsRoot = path.resolve(__dirname, '..');
const defaultSibling = fs.existsSync(path.join(docsRoot, '..', 'elegance', 'Cargo.toml'))
  ? path.join(docsRoot, '..', 'elegance')
  : path.join(docsRoot, '..', 'elegance-rewrite');
const eleganceDir = path.resolve(process.env.ELEGANCE_DIR || defaultSibling);
const jsonDir = path.resolve(
  docsRoot,
  process.env.RUST_DOC_JSON_DIR || path.join(eleganceDir, 'target', 'doc'),
);
const outFile = path.join(docsRoot, 'src', 'data', 'api-ref.json');

const CRATE_FILES = [
  'eleganceui',
  'eleganceui_macros',
  'eleganceui_wgpu',
  'elg_ui',
  'elg_reactive',
  'elg_animation',
  'elg_paint',
  'elg_geometry',
  'elg_app',
  'elg_media',
  'elg_platform',
  'elg_core',
  'elg_test',
];

// ── Load all crate rustdoc JSONs ─────────────────────────────────────────────
const crates = new Map();
for (const name of CRATE_FILES) {
  const filePath = path.join(jsonDir, `${name}.json`);
  if (!fs.existsSync(filePath)) {
    console.error(`[gen-api] Missing rustdoc JSON: ${filePath}\nRun: npm run rust:json`);
    process.exit(1);
  }
  const json = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const byPath = new Map();
  for (const [id, entry] of Object.entries(json.paths || {})) {
    if (entry.crate_id === 0 && entry.path?.length) {
      byPath.set(entry.path.join('::'), Number(id));
    }
  }
  crates.set(name, { name, json, byPath });
}

// ── Rust type & signature pretty-printer (rustdoc JSON format 61) ────────────
function genericArgs(args) {
  if (!args) return '';
  if (args.angle_bracketed) {
    const parts = [];
    for (const arg of args.angle_bracketed.args || []) {
      if (arg.lifetime) parts.push(arg.lifetime);
      else if (arg.type) parts.push(printType(arg.type));
      else if (arg.const) parts.push(arg.const.expr ?? '_');
      else if (arg === 'infer') parts.push('_');
    }
    for (const c of args.angle_bracketed.constraints || []) {
      const name = c.name + genericArgs(c.args);
      if (c.binding?.equality) parts.push(`${name} = ${printTerm(c.binding.equality)}`);
      else if (c.binding?.constraint) parts.push(`${name}: ${printBounds(c.binding.constraint)}`);
    }
    return parts.length ? `<${parts.join(', ')}>` : '';
  }
  if (args.parenthesized) {
    const out = args.parenthesized.output ? ` -> ${printType(args.parenthesized.output)}` : '';
    return `(${(args.parenthesized.inputs || []).map(printType).join(', ')})${out}`;
  }
  return '';
}

function printTerm(t) {
  if (!t) return '_';
  return t.type ? printType(t.type) : (t.constant?.expr ?? '_');
}

function printPath(p) {
  if (!p) return '_';
  const seg = (p.path || '').split('::').pop() || p.path;
  return seg + genericArgs(p.args);
}

function printBound(b) {
  if (b.trait_bound) {
    const hrtb = b.trait_bound.generic_params?.length
      ? `for<${b.trait_bound.generic_params.map((g) => g.name).join(', ')}> `
      : '';
    const mod = b.trait_bound.modifier === 'maybe' ? '?' : '';
    return hrtb + mod + printPath(b.trait_bound.trait);
  }
  if (b.outlives) return b.outlives;
  if (b.use) return `use<${b.use.map((u) => u.lifetime ?? u.param ?? u).join(', ')}>`;
  return '_';
}

function printBounds(list) {
  return (list || []).map(printBound).join(' + ');
}

function printType(t) {
  if (t === 'infer' || t == null) return '_';
  if (t.resolved_path) return printPath(t.resolved_path);
  if (t.generic !== undefined) return t.generic;
  if (t.primitive !== undefined) return t.primitive;
  if (t.borrowed_ref) {
    const r = t.borrowed_ref;
    return `&${r.lifetime ? r.lifetime + ' ' : ''}${r.is_mutable ? 'mut ' : ''}${printType(r.type)}`;
  }
  if (t.raw_pointer) {
    return `*${t.raw_pointer.is_mutable ? 'mut' : 'const'} ${printType(t.raw_pointer.type)}`;
  }
  if (t.tuple) {
    if (t.tuple.length === 0) return '()';
    if (t.tuple.length === 1) return `(${printType(t.tuple[0])},)`;
    return `(${t.tuple.map(printType).join(', ')})`;
  }
  if (t.slice) return `[${printType(t.slice)}]`;
  if (t.array) return `[${printType(t.array.type)}; ${t.array.len}]`;
  if (t.impl_trait) return `impl ${printBounds(t.impl_trait)}`;
  if (t.dyn_trait) {
    const traits = (t.dyn_trait.traits || []).map((p) => printPath(p.trait));
    if (t.dyn_trait.lifetime) traits.push(t.dyn_trait.lifetime);
    return `dyn ${traits.join(' + ')}`;
  }
  if (t.qualified_path) {
    const q = t.qualified_path;
    const self = printType(q.self_type);
    const tr = q.trait ? printPath(q.trait) : '';
    return tr ? `<${self} as ${tr}>::${q.name}` : `${self}::${q.name}`;
  }
  if (t.function_pointer) {
    const f = t.function_pointer;
    const out = f.sig.output ? ` -> ${printType(f.sig.output)}` : '';
    return `fn(${(f.sig.inputs || []).map(([, it]) => printType(it)).join(', ')})${out}`;
  }
  if (t.pat) return printType(t.pat.type);
  return '_';
}

function printGenericParams(generics) {
  if (!generics?.params) return '';
  const params = generics.params.filter((p) => !(p.kind?.type && p.kind.type.is_synthetic));
  if (!params.length) return '';
  return `<${params
    .map((p) => {
      if (p.kind.lifetime) {
        return p.kind.lifetime.outlives?.length
          ? `${p.name}: ${p.kind.lifetime.outlives.join(' + ')}`
          : p.name;
      }
      if (p.kind.const) return `const ${p.name}: ${printType(p.kind.const.type)}`;
      const b = p.kind.type.bounds?.length ? `: ${printBounds(p.kind.type.bounds)}` : '';
      const d = p.kind.type.default ? ` = ${printType(p.kind.type.default)}` : '';
      return p.name + b + d;
    })
    .join(', ')}>`;
}

function printWhereClause(generics) {
  if (!generics?.where_predicates?.length) return '';
  const preds = generics.where_predicates
    .map((w) => {
      if (w.bound_predicate) {
        const bp = w.bound_predicate;
        if (!bp.bounds?.length) return null;
        return `${printType(bp.type)}: ${printBounds(bp.bounds)}`;
      }
      if (w.lifetime_predicate) {
        return `${w.lifetime_predicate.lifetime}: ${w.lifetime_predicate.outlives.join(' + ')}`;
      }
      if (w.eq_predicate) {
        return `${printType(w.eq_predicate.lhs)} = ${printTerm(w.eq_predicate.rhs)}`;
      }
      return null;
    })
    .filter(Boolean);
  return preds.length ? `\nwhere\n${preds.map((p) => `    ${p},`).join('\n')}` : '';
}

function printFn(name, fn, visibility = 'pub ') {
  const h = fn.header || {};
  const quals = `${h.is_const ? 'const ' : ''}${h.is_async ? 'async ' : ''}${h.is_unsafe ? 'unsafe ' : ''}`;
  const inputs = fn.sig?.inputs || [];
  const params = [];
  const argStrings = inputs.map(([n, t]) => {
    if (n === 'self') {
      if (t.generic === 'Self') return 'self';
      if (t.borrowed_ref?.type?.generic === 'Self') {
        const r = t.borrowed_ref;
        return `&${r.lifetime ? r.lifetime + ' ' : ''}${r.is_mutable ? 'mut ' : ''}self`;
      }
    }
    const typeStr = printType(t);
    params.push({ name: n, type: typeStr });
    return `${n}: ${typeStr}`;
  });
  const returns = fn.sig?.output ? printType(fn.sig.output) : null;
  const out = returns ? ` -> ${returns}` : '';
  const head = `${visibility}${quals}fn ${name}${printGenericParams(fn.generics)}(`;
  const oneLine = `${head}${argStrings.join(', ')})${out}`;
  const sig =
    oneLine.length <= 88
      ? oneLine
      : `${head}\n${argStrings.map((a) => `    ${a},`).join('\n')}\n)${out}`;
  return {
    signature: sig + printWhereClause(fn.generics),
    params,
    returns,
    hasSelf: inputs.some(([n]) => n === 'self'),
  };
}

function cleanDocs(raw) {
  if (!raw) return '';
  const lines = raw.split('\n');
  const out = [];
  let inFence = false;
  let fenceIsRust = false;
  for (const line of lines) {
    const m = line.match(/^(\s*)(```+|~~~+)(.*)$/);
    if (m && !inFence) {
      inFence = true;
      const info = m[3]
        .trim()
        .split(',')
        .map((s) => s.trim());
      const lang = info.find(
        (s) =>
          s &&
          !['ignore', 'no_run', 'should_panic', 'compile_fail', 'edition2021', 'edition2024'].includes(
            s,
          ),
      );
      fenceIsRust = !lang || lang === 'rust';
      out.push(`${m[1]}${m[2]}${fenceIsRust ? 'rust' : lang}`);
      continue;
    }
    if (inFence) {
      if (line.trim().startsWith('```') || line.trim().startsWith('~~~')) {
        inFence = false;
        out.push(line);
        continue;
      }
      if (fenceIsRust && /^\s*#(\s|$)/.test(line) && !/^\s*#\[/.test(line)) continue;
      out.push(line);
      continue;
    }
    // Strip unresolved rustdoc shortcut link brackets [`Foo`] -> `Foo`
    const cleaned = line
      .replace(/\[(`[^`]+`)\]\([^)]+\)/g, '$1')
      .replace(/\[(`[^`]+`)\](?![(\[:])/g, '$1')
      .replace(/\[([A-Za-z0-9_:]+)\]\((?:crate::|super::|self::)?[A-Za-z0-9_:#]+\)/g, '`$1`');
    out.push(cleaned);
  }
  return out.join('\n').trim();
}

function firstSentence(docs) {
  if (!docs) return '';
  const para = docs.split(/\n\s*\n/)[0].replace(/\n/g, ' ').trim();
  if (!para || para.startsWith('```') || para.startsWith('#') || para.startsWith('|')) return '';
  const m = para.match(/^(?:`[^`]*`|e\.g\.|i\.e\.|[^`])+?[.!?](?=\s|$)/);
  return (m ? m[0] : para).replace(/`/g, '').trim();
}

// ── Collect every public item exposed through `eleganceui` + `eleganceui_wgpu` ──
function resolveTarget(sourceCrateName, id) {
  const c = crates.get(sourceCrateName);
  if (!c) return null;
  const direct = c.json.index[id];
  if (direct) return { crateName: sourceCrateName, item: direct };

  const pathEntry = c.json.paths?.[id];
  if (!pathEntry) return null;
  const ext = c.json.external_crates?.[pathEntry.crate_id];
  if (!ext) return null;
  const targetCrate = crates.get(ext.name);
  if (!targetCrate) return null;
  const fullPath = pathEntry.path.join('::');
  const targetId = targetCrate.byPath.get(fullPath);
  if (targetId !== undefined) {
    const targetItem = targetCrate.json.index[targetId];
    if (targetItem) return { crateName: ext.name, item: targetItem };
  }
  if (pathEntry.kind === 'proc_derive') {
    const seg = pathEntry.path[pathEntry.path.length - 1];
    const match = Object.values(targetCrate.json.index).find(
      (it) => it?.name === seg && it?.inner?.proc_macro?.kind === 'derive',
    );
    if (match) return { crateName: ext.name, item: match };
  }
  return null;
}

const exported = new Map(); // name -> { name, crateName, item, importPath, sourceCrate }

/** Modules whose items keep their own path: the prelude has other types of the names `Key` and `Transaction`. */
const OWN_NAMES = 'eleganceui::storage::';

function collectModule(crateName, moduleId, importPrefix, seen = new Set()) {
  const key = `${crateName}:${moduleId}`;
  if (seen.has(key)) return;
  seen.add(key);

  const c = crates.get(crateName);
  if (!c) return;
  const mod = c.json.index[moduleId];
  if (!mod?.inner?.module) return;

  for (const childId of mod.inner.module.items || []) {
    const child = c.json.index[childId];
    if (!child) continue;
    const kind = Object.keys(child.inner)[0];

    if (kind === 'use') {
      const u = child.inner.use;
      if (!u.id) continue;
      if (u.is_glob) {
        const resolved = resolveTarget(crateName, u.id);
        if (resolved && Object.keys(resolved.item.inner)[0] === 'module') {
          collectModule(resolved.crateName, resolved.item.id, importPrefix, seen);
        }
        continue;
      }
      const alias = u.name;
      if (!alias || alias === '_' || alias.startsWith('__')) continue;
      const resolved = resolveTarget(crateName, u.id);
      if (!resolved) continue;
      const rKind = Object.keys(resolved.item.inner)[0];
      if (rKind === 'module') continue;
      registerExport(alias, resolved.crateName, resolved.item, `${importPrefix}::${alias}`);
    } else if (
      ['struct', 'enum', 'trait', 'function', 'macro', 'proc_macro', 'type_alias'].includes(kind)
    ) {
      if (!child.name || child.name.startsWith('__')) continue;
      registerExport(child.name, crateName, child, `${importPrefix}::${child.name}`);
    } else if (kind === 'module' && importPrefix === 'eleganceui::storage') {
      collectModule(crateName, childId, `${importPrefix}::${child.name}`, seen);
    }
  }
}

function registerExport(name, crateName, item, importPath) {
  if (name.startsWith('__')) return;
  const attrs = item.attrs || [];
  if (attrs.some((a) => typeof a === 'string' && a.includes('doc(hidden)'))) return;
  if (item.deprecation) return;
  const kind = Object.keys(item.inner)[0];

  if (exported.has(name) && importPath.startsWith(OWN_NAMES)) {
    exported.set(importPath, { name, crateName, item, importPath });
    return;
  }

  // Skip uppercase constructor wrapper functions (`Text()`, `Rectangle()`) when the struct of the same name exists.
  const existing = exported.get(name);
  if (existing) {
    const existingKind = Object.keys(existing.item.inner)[0];
    if (existingKind !== 'function' && kind === 'function') return;
    if (existingKind === 'function' && kind !== 'function') {
      // Replace constructor fn with the real struct/enum
      exported.set(name, { name, crateName, item, importPath });
    }
    // A family of modifiers is a trait and a derive of the same name (`LayoutExt`): the trait has the modifiers.
    if (existingKind === 'proc_macro' && kind === 'trait') {
      exported.set(name, { name, crateName, item, importPath });
    }
    return;
  }
  exported.set(name, { name, crateName, item, importPath });
}

/** The modules of `eleganceui` that an app names, besides the prelude. */
const NAMED_MODULES = new Set(['files', 'platform', 'storage', 'test']);

// 1. Collect `eleganceui::prelude`
const elgCrate = crates.get('eleganceui');
const elgRoot = elgCrate.json.index[elgCrate.json.root];
for (const id of elgRoot.inner.module.items || []) {
  const it = elgCrate.json.index[id];
  if (!it) continue;
  const k = Object.keys(it.inner)[0];
  if (k === 'module' && it.name === 'prelude') {
    collectModule('eleganceui', id, 'eleganceui::prelude');
  } else if (k === 'module' && NAMED_MODULES.has(it.name)) {
    collectModule('eleganceui', id, `eleganceui::${it.name}`);
  } else if (k === 'macro' && it.name === 'asset') {
    registerExport('asset', 'eleganceui', it, 'eleganceui::asset!');
  }
}
// Also collect `eleganceui::prelude` root re-exports (version, macros, etc.)
collectModule('eleganceui', elgCrate.json.root, 'eleganceui');

// 2. Collect `eleganceui_wgpu` root public items
const wgpuCrate = crates.get('eleganceui_wgpu');
collectModule('eleganceui_wgpu', wgpuCrate.json.root, 'eleganceui_wgpu');

// 3. Extract `ElgNew` & `ChildrenExt` DSL overloads from `eleganceui.json`
const dslOverloads = new Map(); // typeName -> string[]
for (const item of Object.values(elgCrate.json.index)) {
  if (!item.inner?.impl) continue;
  const imp = item.inner.impl;
  const traitName = imp.trait?.path?.split('::').pop();
  if (traitName !== 'ElgNew' && traitName !== 'ChildrenExt') continue;
  const targetType = printType(imp.for).replace(/<.*>$/, '');
  if (!targetType || targetType.startsWith('_')) continue;

  const list = dslOverloads.get(targetType) || [];
  if (traitName === 'ElgNew') {
    const tupleArg = imp.trait.args?.angle_bracketed?.args?.[0]?.type;
    const fnId = imp.items?.find((mid) => elgCrate.json.index[mid]?.name === 'elg_new');
    const fnItem = fnId ? elgCrate.json.index[fnId] : null;
    const whereMap = new Map();
    for (const gp of imp.generics?.params || []) {
      if (gp.kind?.type?.bounds?.length) {
        whereMap.set(gp.name, printBounds(gp.kind.type.bounds));
      }
    }
    for (const wp of imp.generics?.where_predicates || []) {
      if (wp.bound_predicate?.bounds?.length) {
        whereMap.set(printType(wp.bound_predicate.type), printBounds(wp.bound_predicate.bounds));
      }
    }
    let argDesc = '()';
    if (tupleArg?.tuple) {
      const types = tupleArg.tuple.map((t) => {
        const ts = printType(t);
        const bound = whereMap.get(ts);
        return bound ? `impl ${bound}` : ts;
      });
      argDesc = `(${types.join(', ')})`;
    }
    let line = `${targetType}${argDesc}`;
    if (fnItem?.docs) {
      const summary = firstSentence(cleanDocs(fnItem.docs));
      if (summary) line += ` — ${summary}`;
    }
    if (!list.includes(line)) list.push(line);
  } else if (traitName === 'ChildrenExt') {
    const line = `${targetType} { children... }`;
    if (!list.includes(line)) list.push(line);
  }
  dslOverloads.set(targetType, list);
}

// What a `ForEach` makes depends on its items, so it has a method of its own and no `ElgNew`.
dslOverloads.set('ForEach', ['ForEach(impl IntoItems)']);

// ── Categorize every public symbol cleanly for developers ────────────────────
const CATEGORIES = [
  {
    id: 'controls',
    title: 'Controls & Inputs',
    description: 'Interactive buttons, text fields, sliders, pickers, tabs, tables, menus, and progress indicators.',
  },
  {
    id: 'layout',
    title: 'Layout, Navigation & Routing',
    description: 'Stacks, wrapping flows, grids, scroll views, lazy containers, split views, and URL-path routing.',
  },
  {
    id: 'modifiers',
    title: 'View Modifiers',
    description: 'The ten families of modifiers that components derive, plus Placement and ShapeExt: .padding(), .frame(), .background(), .on_appear(), .popover(), .control_style(), .animation(), and more.',
  },
  {
    id: 'state',
    title: 'State & Reactivity',
    description: 'Fine-grained Copy state handles, two-way bindings, derived computed values, effects, and reactive scopes.',
  },
  {
    id: 'dsl',
    title: 'Macros & View Core',
    description: 'The elg! macro, #[component], asset!, View, IntoView, Prop, and custom ViewModifier protocols.',
  },
  {
    id: 'animation',
    title: 'Animation & Transitions',
    description: 'Frame clock curves, spring physics, explicit animation transactions, and mount/unmount transitions.',
  },
  {
    id: 'paint-shapes',
    title: 'Shapes, Paint & Geometry',
    description: 'Vector shapes, colors, gradients, blend modes, points, rectangles, alignments, and transforms.',
  },
  {
    id: 'text-media',
    title: 'Text, Fonts & Media',
    description: 'Typography, icons, images, audio playback/recording, video players, cameras, and live video feeds.',
  },
  {
    id: 'styles-tokens',
    title: 'Styles & Design Tokens',
    description: 'Semantic theme tokens, environment values, and customizable control style protocols.',
  },
  {
    id: 'events-a11y',
    title: 'Events, Focus & Accessibility',
    description: 'Pointer, keyboard, drag-and-drop, gesture events, focus management, and AccessKit accessibility specs.',
  },
  {
    id: 'app-windows',
    title: 'App & Windows',
    description: 'Application lifecycle, window descriptors, error handling, and platform detection.',
  },
  {
    id: 'desktop',
    title: 'Files & Platform Services',
    description: 'File and folder pickers and reading what was chosen, notifications, tray icons, taskbar/dock badges, and opening URLs.',
  },
  {
    id: 'storage',
    title: 'Storage',
    description: 'Settings, session values, secrets, cookies, and databases that an app saves under its id.',
  },
  {
    id: 'webview',
    title: 'Embedded WebView',
    description: 'Declarative WebView, reactive WebViewHandle controller, JS/Rust IPC, custom protocols, cookies, and web storage behind the webview feature.',
  },
  {
    id: 'testing',
    title: 'Testing Utilities',
    description: 'Headless TestWindow, TestClock, FakeClipboard, FakeDesktop, FakeStorage, FakeWebViewHost, and AppHarness behind the test-utils feature.',
  },
  {
    id: 'wgpu',
    title: 'Direct wgpu Integration',
    description: 'Zero-copy shared GPU textures between custom wgpu render threads and Elegance views.',
  },
  {
    id: 'internals',
    title: 'Tree & Extension Internals',
    description: 'Low-level element tree, display list, popup host, and inspection APIs for custom elements and backends.',
  },
];

const CONTROL_NAMES = new Set([
  'Button', 'Link', 'Toggle', 'Checkbox', 'Slider', 'RangeSlider', 'Stepper', 'NumberInput',
  'TextField', 'TextArea', 'Picker', 'ComboBox', 'ColorPicker', 'DisclosureGroup', 'TabView',
  'Tab', 'TabBar', 'TabItem', 'TabPlacement', 'Table', 'TableColumn', 'TableSort', 'SortOrder',
  'Progress', 'ProgressView', 'Menu', 'MenuItem', 'MenuOptions', 'Submenu', 'Label',
  'AlertAction', 'AlertOptions', 'SheetOptions', 'PopoverOptions', 'TooltipOptions',
  'WindowControls', 'MenuBar', 'MenuBarItem', 'MenuBarPlacement', 'MenuBarView', 'MenuRole',
  'MenuSource', 'MenuRequest', 'MenuItemShown', 'RangeThumb', 'SelectionController',
  'NumberInputConfiguration', 'RowConfiguration', 'menu_bar_view', 'find_menu_item',
  'resolve_menus', 'Date', 'Weekday', 'ParseDateError', 'DateValue', 'DateRange', 'DateBounds',
  'DateBinding', 'DateRangeBinding', 'IntoDateBinding', 'IntoDateBounds', 'IntoDateRangeBinding',
  'NumberBinding', 'NumberRange', 'NumberRangeBinding', 'IntoNumberBinding', 'IntoNumberRangeBinding',
]);

const LAYOUT_NAMES = new Set([
  'VStack', 'HStack', 'ZStack', 'HFlow', 'VFlow', 'Grid', 'GridRow', 'VGrid', 'HGrid',
  'GridItem', 'GridItemSize', 'ScrollView', 'ScrollAxes', 'LazyVStack', 'LazyHStack',
  'LazyVGrid', 'LazyHGrid', 'HSplitView',
  'VSplitView', 'Spacer', 'Separator', 'ForEach', 'If', 'Match', 'EmptyView', 'Cached',
  'ContainerLayout', 'CachedLayout', 'LayoutProposal', 'PinnedOptions',
  'Router', 'Slot', 'Navigator', 'Routable', 'UrlPath', 'HistoryBackend', 'HistoryMode',
  'IntoQueryValues', 'MemoryHistory', 'RouteError', 'NavigationDirection', 'NavigateAnswer', 'NavigateRequest',
  'RouteParam', 'RouteRestParam', 'UntypedRoute', 'GuardHandle',
  'GeometryReader', 'GeometryProxy', 'ViewThatFits', 'Group', 'Section',
  'CoordinateSpace', 'FrameOptions', 'Length', 'PaneSizeOptions', 'PaddingOptions', 'AspectRatioOptions',
  'ContainerRelativeFrameOptions', 'FloatingLayer', 'FloatingOptions',
  'FloatingAlignment', 'FloatingBoundary', 'FloatingDismiss', 'FloatingEdge', 'FloatingOverflow',
  'FloatingPlacement', 'FloatingSide', 'place_floating', 'aligned_position', 'aligned_position_in',
  'grid_tracks_length', 'resolve_grid_tracks', 'DEFAULT_STACK_SPACING', 'MAX_PATH_SEGMENTS',
  'MAX_QUERY_PARAMS', 'MAX_URL_LENGTH',
]);

const STATE_NAMES = new Set([
  'TaskContext', 'TaskHandle', 'TaskToken', 'BackgroundFuture', 'OnChangeOptions',
  'Watch', 'when', 'ObservedValue', 'ItemKey',
]);

const ANIMATION_NAMES = new Set([
  'TimelineView', 'TimelineContext', 'PhaseAnimator', 'Namespace', 'NamespaceId',
  'MatchedGeometryOptions', 'MatchedGeometryProperties', 'AnimationValue',
  'keyframe_tracks_from_views', 'RING_PERIOD', 'RING_SWEEP',
]);

const TEXT_MEDIA_NAMES = new Set([
  'Text', 'Font', 'FontWeight', 'FontStyle', 'Fonts', 'Image', 'ImageSource', 'ImageRenderingMode',
  'ImageCacheOptions', 'clear_image_cache', 'set_image_cache', 'TextAlignment', 'TextDecorationOptions', 'LineLimit',
  'LineHeight', 'TruncationMode', 'Weight', 'TextFormat', 'TextEdit',
  'TextInputState', 'TextSelection', 'Svg', 'SvgDocument', 'SvgSource', 'Icon', 'icon', 'IconFont',
  'IconFontDownloads', 'IconNames', 'IconSetOptions', 'IconVariant', 'register_font_data',
  'register_font_file', 'register_font_url', 'register_emoji_font_data', 'register_emoji_font_file',
  'register_icon_fonts', 'register_icon_set', 'set_default_icon_set', 'CameraView', 'VideoView',
  'VideoControls', 'VideoFeedView', 'AsyncImageOptions', 'AsyncImagePhase', 'async_image',
  'async_image_with',
]);

const PAINT_SHAPE_NAMES = new Set([
  'Rectangle', 'RoundedRectangle', 'Circle', 'Capsule', 'PathShape', 'PathShapeOptions',
  'CustomShape', 'Canvas', 'canvas', 'Shape', 'ShapeExt', 'GraphicsContext', 'CornerRadii',
  'CornerRadiusOptions', 'IntoRadii', 'IntoShape', 'IntoMask', 'ViewMask', 'FillLayer', 'FillMask',
  'BackdropOptions', 'BlurOptions', 'BorderOptions', 'OutlineOptions', 'ShadowOptions',
  'StrokeOptions', 'StrokePaintOrder', 'TextShadowOptions', 'AnchorOptions', 'ColorFilter',
  'DecorationModifier', 'DecorationOptions', 'DecorationPlacement', 'EffectModifier', 'Effects',
]);

const EVENTS_A11Y_NAMES = new Set([
  'LiveRegion', 'ClipboardBackend', 'ClipboardHandle', 'Key', 'match_shortcut', 'shortcut_text',
  'standard_shortcut', 'LongPressOptions', 'Selection', 'SelectionOptions', 'SelectionSlot',
  'access_id', 'build_accessibility_tree', 'element_of_access_id', 'perform_access_request',
  'DispatchGuard', 'edit_key', 'default_format', 'default_parse', 'Handler',
]);

const WEBVIEW_NAMES = new Set([
  'WebView', 'WebViewHandle', 'WebStorageHandle', 'WebViewSource', 'IntoWebViewSource',
  'WebViewProfile', 'AutoplayPolicy', 'WebViewCookie', 'CookieSameSite', 'WebStorageKind',
  'WebViewDataKinds', 'WebViewRequest', 'WebViewResponse', 'NavigationDecision',
  'NavigationDecisionRequest', 'NewWindowDecision', 'NewWindowRequest', 'DownloadDecision',
  'DownloadRequest', 'WebViewLoadEvent', 'WebViewError', 'MAX_IPC_BYTES',
  'MAX_CUSTOM_PROTOCOL_RESPONSE_BYTES', 'MAX_URL_BYTES', 'MAX_PROFILE_NAME_BYTES',
  'MAX_COOKIE_FIELD_BYTES', 'MAX_CUSTOM_HEADERS',
]);

const INTERNAL_NAMES = new Set([
  'WebViewBackend', 'WebViewInstance', 'WebViewBounds', 'WebViewCallbacks', 'WebViewConfig',
  'WebViewHostKey', 'WebViewId', 'UnavailableWebViewBackend', 'CookiesCallback',
  'EvalResultCallback', 'CustomProtocolHandler', 'StorageEntriesCallback', 'StorageGetCallback',
  'StorageKeysCallback',
  'Tree', 'TreeRef', 'WeakTreeRef', 'ElementId', 'ElementKind', 'LowerContext', 'ViewNode',
  'Mount', 'Frame', 'Change', 'BoxMetrics', 'DisplayList', 'Inspection', 'InspectedTree',
  'InspectRow', 'InspectBadges', 'Inlay', 'DETAIL_LIMIT', 'detail_of', 'build_frame',
  'cached_container', 'container', 'WindowHost', 'WindowRef', 'PopupHost', 'PopupMotion',
  'PopupRequest', 'OpenedFrom', 'OpenUrlHandler', 'OpenInNewWindowHandler', 'window_layer',
  // Reactive, animation, layout, and accessibility runtime plumbing
  'begin_transaction', 'end_transaction', 'current_transaction', 'open_transaction', 'take_flush_transaction',
  'current_update', 'end_update', 'current_scope_ref', 'has_scope', 'start_effect',
  'flush_effects', 'has_scheduled_effects', 'set_effects_waker', 'DeferEffects',
  'clear_lifecycle_actions', 'has_lifecycle_actions', 'queue_lifecycle_action',
  'run_lifecycle_actions', 'run_due_timers', 'next_timer_due', 'cancel_all_timers',
  'current_animation', 'enclosing_animation', 'layout_animation', 'LayoutAnimationScope', 'take_flush_animation',
  'frame_time', 'set_frame_time', 'keyframe_tracks_from_views',
  'access_id', 'build_accessibility_tree', 'element_of_access_id', 'perform_access_request',
  'AccessNode', 'AccessTarget', 'AccessTree', 'DispatchGuard',
  'place_floating', 'aligned_position', 'aligned_position_in', 'grid_tracks_length',
  'resolve_grid_tracks', 'resolve_menus', 'menu_bar_view', 'find_menu_item',
  'default_format', 'default_parse', 'edit_key', 'linear_to_srgb', 'linear_premultiplied_to_srgb',
]);

const DSL_NAMES = new Set([
  'elg', 'component', 'asset', 'DotValues', 'Route', 'View', 'IntoView', 'Prop',
  'IntoProp', 'ViewModifier', 'ViewModifiers', 'ModifierFn', 'BasicView', 'Children', 'ChildrenExt', 'Component', 'IntoLabel', 'IntoItemKey', 'IntoBinding',
  'IntoImage', 'Number',
]);

/** What `eleganceui::files` and `eleganceui::platform` have. The prelude has most of it too. */
const FILES_AND_PLATFORM_NAMES = new Set([
  'choose_files', 'choose_folders', 'choose_save_file', 'read_file', 'read_folder', 'FileFilter',
  'FolderEntry', 'OpenFilesOptions', 'SaveFileOptions', 'ChooseFolderOptions', 'notify', 'Notification',
  'set_badge', 'set_progress', 'ProgressState', 'TrayIcon', 'TrayIconOptions', 'TrayMenuItem', 'open_url',
  'open_path', 'reveal_in_file_manager',
]);

const APP_NAMES = new Set([
  'App', 'AppHandle', 'WindowDesc', 'WindowHandle', 'TitleBar', 'WindowMaterial',
  'AppError', 'ViewContent', 'request_attention', 'system_accent_color', 'version',
  'post_to_ui_thread', 'Os', 'Error', 'ErrorKind', 'ErrorAction', 'AppCode',
]);

function categorize(name, crateName, kind, importPath) {
  if (crateName === 'elg_test' || importPath.startsWith('eleganceui::test::')) {
    return 'testing';
  }
  if (crateName === 'eleganceui_wgpu' || name === 'GpuImageView' || name.startsWith('GpuImage')) {
    return 'wgpu';
  }
  if (importPath.startsWith('eleganceui::storage::')) {
    return 'storage';
  }
  if (WEBVIEW_NAMES.has(name)) {
    return 'webview';
  }
  if (FILES_AND_PLATFORM_NAMES.has(name)) {
    return 'desktop';
  }
  // The dates that a date picker edits, which are of the core crate.
  if (crateName === 'elg_core' && CONTROL_NAMES.has(name)) return 'controls';
  if (APP_NAMES.has(name) || crateName === 'elg_app' || crateName === 'elg_core') {
    return 'app-windows';
  }
  if (name === 'ChildrenExt') return 'dsl';
  if (kind === 'trait' && (name.endsWith('Ext') || name === 'Placement')) return 'modifiers';
  if (INTERNAL_NAMES.has(name)) return 'internals';
  if (crateName === 'elg_reactive' || STATE_NAMES.has(name)) return 'state';
  if (crateName === 'elg_animation' || ANIMATION_NAMES.has(name)) return 'animation';
  if (EVENTS_A11Y_NAMES.has(name) || crateName === 'elg_platform' || name.includes('Event') || name.includes('Access') || name.includes('Focus') || name.includes('Pointer') || name.includes('Key') || name.includes('Gesture') || name.includes('Drag') || name.includes('Drop') || name.includes('Hover') || name.includes('Click') || name.startsWith('Press')) {
    if (!name.endsWith('Key')) return 'events-a11y';
  }
  if (crateName === 'elg_media' || TEXT_MEDIA_NAMES.has(name)) {
    return 'text-media';
  }
  if (crateName === 'elg_paint' || crateName === 'elg_geometry' || PAINT_SHAPE_NAMES.has(name)) {
    return 'paint-shapes';
  }
  if (DSL_NAMES.has(name) || crateName === 'eleganceui_macros') return 'dsl';
  if (CONTROL_NAMES.has(name)) return 'controls';
  if (LAYOUT_NAMES.has(name)) return 'layout';
  if (name.includes('Style') || name.includes('Theme') || name.includes('Token') || name.includes('Environment') || name.endsWith('Key')) {
    return 'styles-tokens';
  }
  if (name.includes('Alert') || name.includes('Sheet') || name.includes('Popover') || name.includes('Tooltip') || name.includes('Menu') || name.includes('Tab') || name.includes('Table') || name.includes('Slider') || name.includes('Picker') || name.includes('Button') || name.includes('Stepper') || name.includes('ComboBox') || name.includes('ColorPicker') || name.includes('Disclosure') || name.includes('TextField') || name.includes('TextArea') || name.includes('Checkbox') || name.includes('Toggle') || name.includes('Link') || name.includes('Progress')) {
    return 'controls';
  }
  if (name.includes('Grid') || name.includes('Stack') || name.includes('Flow') || name.includes('Scroll') || name.includes('Split') || name.includes('Layout') || name.includes('Navigation') || name.includes('Route')) {
    return 'layout';
  }
  return 'internals';
}

// ── Build full detailed records for every exported symbol ────────────────────
const SKIP_TRAITS = new Set([
  'Any', 'Borrow', 'BorrowMut', 'From', 'Into', 'TryFrom', 'TryInto', 'ToOwned',
  'Freeze', 'Send', 'Sync', 'Unpin', 'RefUnwindSafe', 'UnwindSafe', 'StructuralPartialEq',
]);

/**
 * The value of a constant, as Rust writes it. Rustdoc gives `_` for one that is computed (`64 * 1024`), and beside it
 * the result with its type (`65_536usize`).
 */
function printConstValue({ expr, value }) {
  if (expr !== '_' || !value) return expr;

  return value.replace(/[iu](8|16|32|64|128|size)$/, '');
}

function extractSymbol(entry) {
  const { name, crateName, item, importPath } = entry;
  const c = crates.get(crateName);
  const idx = c.json.index;
  const rawKind = Object.keys(item.inner)[0];
  const kind =
    rawKind === 'proc_macro' || rawKind === 'macro'
      ? 'macro'
      : rawKind === 'function'
        ? 'fn'
        : rawKind === 'type_alias'
          ? 'type'
          : rawKind;

  const docs = cleanDocs(item.docs);
  const summary = firstSentence(docs);
  const category = categorize(name, crateName, kind, importPath);

  let declaration = '';
  const fields = [];
  const variants = [];
  const methods = [];
  const implTraits = new Set();

  if (rawKind === 'struct') {
    const s = item.inner.struct;
    const gen = printGenericParams(s.generics);
    const wc = printWhereClause(s.generics);
    if (s.kind?.plain) {
      const fIds = s.kind.plain.fields || [];
      for (const fid of fIds) {
        const f = idx[fid];
        if (!f || f.visibility !== 'public') continue;
        fields.push({
          name: f.name,
          type: printType(f.inner.struct_field),
          docs: cleanDocs(f.docs),
        });
      }
      if (fields.length > 0 && !s.kind.plain.has_stripped_fields) {
        declaration = `pub struct ${name}${gen} {\n${fields.map((f) => `    pub ${f.name}: ${f.type},`).join('\n')}\n}${wc}`;
      } else if (fields.length > 0) {
        declaration = `pub struct ${name}${gen} {\n${fields.map((f) => `    pub ${f.name}: ${f.type},`).join('\n')}\n    /* private fields */\n}${wc}`;
      } else {
        declaration = `pub struct ${name}${gen} { /* private fields */ }${wc}`;
      }
    } else if (s.kind?.tuple) {
      const elems = (s.kind.tuple || []).map((fid) => {
        if (fid == null) return '/* private */';
        const f = idx[fid];
        return f ? `pub ${printType(f.inner.struct_field)}` : '_';
      });
      declaration = `pub struct ${name}${gen}(${elems.join(', ')});${wc}`;
    } else {
      declaration = `pub struct ${name}${gen};${wc}`;
    }

    extractImpls(s.impls || [], idx, methods, implTraits);
  } else if (rawKind === 'enum') {
    const e = item.inner.enum;
    const gen = printGenericParams(e.generics);
    const wc = printWhereClause(e.generics);
    for (const vid of e.variants || []) {
      const v = idx[vid];
      if (!v || !v.inner?.variant) continue;
      const vk = v.inner.variant.kind;
      let vsig = v.name;
      if (vk?.tuple) {
        const elems = vk.tuple.map((fid) => {
          const f = idx[fid];
          return f ? printType(f.inner.struct_field) : '_';
        });
        vsig = `${v.name}(${elems.join(', ')})`;
      } else if (vk?.struct) {
        const vfields = (vk.struct.fields || [])
          .map((fid) => idx[fid])
          .filter(Boolean)
          .map((f) => `${f.name}: ${printType(f.inner.struct_field)}`);
        vsig = `${v.name} { ${vfields.join(', ')} }`;
      }
      variants.push({
        name: v.name,
        signature: vsig,
        docs: cleanDocs(v.docs),
      });
    }
    declaration = `pub enum ${name}${gen} {\n${variants.map((v) => `    ${v.signature},`).join('\n')}\n}${wc}`;
    extractImpls(e.impls || [], idx, methods, implTraits);
  } else if (rawKind === 'trait') {
    const t = item.inner.trait;
    const gen = printGenericParams(t.generics);
    const b = t.bounds?.length ? `: ${printBounds(t.bounds)}` : '';
    const wc = printWhereClause(t.generics);
    declaration = `pub trait ${name}${gen}${b}${wc}`;
    for (const mid of t.items || []) {
      const m = idx[mid];
      if (!m || !m.inner?.function) continue;
      if (m.name?.startsWith('__')) continue;
      const printed = printFn(m.name, m.inner.function, '');
      methods.push({
        name: m.name,
        ...printed,
        docs: cleanDocs(m.docs),
      });
    }
  } else if (rawKind === 'function') {
    const printed = printFn(name, item.inner.function, 'pub ');
    declaration = printed.signature;
    for (const p of printed.params) {
      fields.push({ name: p.name, type: p.type, docs: '' });
    }
  } else if (rawKind === 'macro') {
    declaration = item.inner.macro || `macro_rules! ${name} { ... }`;
  } else if (rawKind === 'proc_macro') {
    const pm = item.inner.proc_macro;
    if (pm.kind === 'attr') declaration = `#[${name}]`;
    else if (pm.kind === 'derive') declaration = `#[derive(${name})]`;
    else declaration = `${name}!(...)`;
  } else if (rawKind === 'type_alias') {
    const ta = item.inner.type_alias;
    declaration = `pub type ${name}${printGenericParams(ta.generics)} = ${printType(ta.type)};${printWhereClause(ta.generics)}`;
  } else if (rawKind === 'constant') {
    const constant = item.inner.constant;
    declaration = `pub const ${name}: ${printType(constant.type)} = ${printConstValue(constant.const)};`;
  }

  if (!declaration) {
    throw new Error(`[gen-api] ${importPath} is a ${rawKind}, which has no declaration here yet`);
  }

  return {
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    kind,
    category,
    crate: crateName.replace(/_/g, '-'),
    importPath,
    summary,
    docs,
    declaration,
    dslOverloads: dslOverloads.get(name) || [],
    fields,
    variants,
    methods,
    traits: Array.from(implTraits).sort(),
  };
}

function extractImpls(implIds, idx, methods, implTraits) {
  const seenMethods = new Set();
  for (const impId of implIds) {
    const impItem = idx[impId];
    const imp = impItem?.inner?.impl;
    if (!imp || imp.is_synthetic || imp.blanket_impl) continue;

    if (imp.trait) {
      const tName = imp.trait.path?.split('::').pop();
      if (tName && !SKIP_TRAITS.has(tName) && !tName.startsWith('__')) {
        implTraits.add(tName);
      }
      continue;
    }

    // Inherent impl block -> extract public methods
    for (const mid of imp.items || []) {
      const m = idx[mid];
      if (!m || !m.inner?.function) continue;
      if (m.visibility !== 'public' || m.name?.startsWith('__')) continue;
      if (seenMethods.has(m.name)) continue;
      seenMethods.add(m.name);
      const printed = printFn(m.name, m.inner.function, 'pub ');
      methods.push({
        name: m.name,
        ...printed,
        docs: cleanDocs(m.docs),
      });
    }
  }
}

const symbols = [];
const usedSlugs = new Set();

for (const entry of exported.values()) {
  const sym = extractSymbol(entry);
  if (usedSlugs.has(sym.slug)) {
    sym.slug = `${sym.slug}-${sym.kind}`;
  }
  usedSlugs.add(sym.slug);
  symbols.push(sym);
}

symbols.sort((a, b) => a.name.localeCompare(b.name));

const byCategory = {};
for (const cat of CATEGORIES) {
  byCategory[cat.id] = symbols
    .filter((s) => s.category === cat.id)
    .map((s) => ({
      name: s.name,
      slug: s.slug,
      kind: s.kind,
      summary: s.summary,
      methodCount: s.methods.length,
    }));
}

const output = {
  generatedAt: new Date().toISOString(),
  symbolCount: symbols.length,
  categories: CATEGORIES.filter((c) => (byCategory[c.id]?.length || 0) > 0),
  byCategory,
  symbols,
};

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(output, null, 2) + '\n');

console.log(`[gen-api] Wrote ${symbols.length} public symbols across ${output.categories.length} categories to src/data/api-ref.json`);
for (const cat of output.categories) {
  console.log(`  - ${cat.title}: ${byCategory[cat.id].length}`);
}
