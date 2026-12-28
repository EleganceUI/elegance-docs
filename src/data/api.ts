import rawApi from './api-ref.json';
import type { SymbolKind } from '../components/SymbolBadge.astro';

export interface ApiParam {
  name: string;
  type: string;
}

export interface ApiMethod {
  name: string;
  signature: string;
  params: ApiParam[];
  returns: string | null;
  hasSelf: boolean;
  docs: string;
}

export interface ApiField {
  name: string;
  type: string;
  docs: string;
}

export interface ApiVariant {
  name: string;
  signature: string;
  docs: string;
}

export interface ApiSymbol {
  name: string;
  slug: string;
  kind: SymbolKind;
  category: string;
  crate: string;
  importPath: string;
  summary: string;
  docs: string;
  declaration: string;
  dslOverloads: string[];
  fields: ApiField[];
  variants: ApiVariant[];
  methods: ApiMethod[];
  traits: string[];
}

export interface ApiCategory {
  id: string;
  title: string;
  description: string;
}

export interface ApiCategorySummaryItem {
  name: string;
  slug: string;
  kind: SymbolKind;
  summary: string;
  methodCount: number;
}

export interface ApiRefData {
  generatedAt: string;
  symbolCount: number;
  categories: ApiCategory[];
  byCategory: Record<string, ApiCategorySummaryItem[]>;
  symbols: ApiSymbol[];
}

export const API_REF = rawApi as unknown as ApiRefData;

const slugByName = new Map<string, string>();
for (const sym of API_REF.symbols) {
  if (!slugByName.has(sym.name)) {
    slugByName.set(sym.name, sym.slug);
  }
}

export function getSymbolSlug(name: string): string | undefined {
  return slugByName.get(name);
}

export function getCategory(id: string): ApiCategory | undefined {
  return API_REF.categories.find((c) => c.id === id);
}

export function kindDisplayName(kind: SymbolKind): string {
  switch (kind) {
    case 'struct':
      return 'Structure';
    case 'enum':
      return 'Enumeration';
    case 'trait':
      return 'Trait';
    case 'fn':
      return 'Function';
    case 'macro':
      return 'Macro';
    case 'type':
      return 'Type Alias';
    case 'constant':
      return 'Constant';
    default:
      return 'Symbol';
  }
}

export interface ApiModifierGroup {
  id: string;
  title: string;
  description: string;
  traits: string[];
}

export interface ApiModifierEntry {
  name: string;
  displayName: string;
  signature: string;
  summary: string;
  traitName: string;
  traitSlug: string;
  groupId: string;
  groupTitle: string;
}

export const MODIFIER_GROUPS: ApiModifierGroup[] = [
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

const groupByTrait = new Map<string, ApiModifierGroup>();
for (const group of MODIFIER_GROUPS) {
  for (const t of group.traits) {
    groupByTrait.set(t, group);
  }
}

const fallbackModifierGroup: ApiModifierGroup = {
  id: 'other-modifiers',
  title: 'Other Modifiers',
  description: 'Additional modifiers.',
  traits: [],
};

function firstLineSummary(docs: string, traitName: string): string {
  if (!docs) return `View modifier from ${traitName}.`;
  const para = docs.split(/\n\s*\n/)[0].replace(/\n/g, ' ').trim();
  if (!para || para.startsWith('```') || para.startsWith('#') || para.startsWith('|')) {
    return `View modifier from ${traitName}.`;
  }
  const m = para.match(/^(?:`[^`]*`|e\.g\.|i\.e\.|[^`])+?[.!?](?=\s|$)/);
  return (m ? m[0] : para).replace(/`/g, '').trim();
}

/** The one method that a family is made of (`add_layout`, `place`): not a modifier to put on a view. */
function isFamilyMethod(name: string): boolean {
  return name === 'place' || name.startsWith('add_');
}

export const VIEW_MODIFIERS: ApiModifierEntry[] = API_REF.symbols
  .filter((sym) => sym.kind === 'trait' && sym.category === 'modifiers')
  .flatMap((sym) => {
    const group = groupByTrait.get(sym.name) ?? fallbackModifierGroup;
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

export function getModifiersByGroup(groupId: string): ApiModifierEntry[] {
  return VIEW_MODIFIERS.filter((m) => m.groupId === groupId);
}

export function isViewLikeSymbol(sym: ApiSymbol): boolean {
  if (sym.name === 'View' || sym.name === 'IntoView') return true;
  if (sym.traits.includes('View') || sym.traits.includes('IntoView')) return true;
  return false;
}
