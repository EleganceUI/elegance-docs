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
    default:
      return 'Symbol';
  }
}
