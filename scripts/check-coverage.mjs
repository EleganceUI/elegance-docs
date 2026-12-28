#!/usr/bin/env node
/**
 * Audits documentation guide coverage against `src/data/api-ref.json`.
 * Reports which view modifiers (methods of the families, `Placement` and `ShapeExt`), top-level functions, and public symbols
 * in non-internal categories are not yet mentioned in `src/content/docs/`.
 *
 * Usage:
 *   node scripts/check-coverage.mjs             # Print coverage report
 *   node scripts/check-coverage.mjs --strict    # Fail if any modifier or app fn is unmentioned
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'src', 'content', 'docs');
const API_REF_FILE = path.join(ROOT, 'src', 'data', 'api-ref.json');

function walkMdx(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkMdx(full));
    else if (entry.name.endsWith('.mdx') || entry.name.endsWith('.md')) out.push(full);
  }
  return out;
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** The one method that a family is made of (`add_layout`, `place`): not a modifier to put on a view. */
function isFamilyMethod(name) {
  return name === 'place' || name.startsWith('add_');
}

const api = JSON.parse(fs.readFileSync(API_REF_FILE, 'utf8'));
const mdxFiles = walkMdx(DOCS_DIR);
const allDocsText = mdxFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');

const byCat = new Map();
for (const sym of api.symbols) {
  if (sym.category === 'internals') continue;
  const re = new RegExp(`\\b${escapeRegExp(sym.name)}\\b`);
  const mentioned = re.test(allDocsText);
  if (!byCat.has(sym.category)) {
    byCat.set(sym.category, { total: 0, mentioned: 0, missing: [] });
  }
  const bucket = byCat.get(sym.category);
  bucket.total++;
  if (mentioned) bucket.mentioned++;
  else bucket.missing.push(sym.name);
}

let symTotal = 0;
let symMentioned = 0;
console.log(`Audited ${mdxFiles.length} guide files against ${api.symbols.length} symbols\n`);
console.log('=== Public Non-Internal Symbols by Category ===');
for (const [cat, info] of byCat) {
  symTotal += info.total;
  symMentioned += info.mentioned;
  const pct = Math.round((info.mentioned / info.total) * 100);
  console.log(
    `  ${cat.padEnd(16)} ${String(info.mentioned).padStart(3)}/${String(info.total).padEnd(3)} (${String(pct).padStart(3)}%)`,
  );
}
console.log(`  TOTAL            ${symMentioned}/${symTotal} (${Math.round((symMentioned / symTotal) * 100)}%)\n`);

let modTotal = 0;
let modMentioned = 0;
const missingMods = [];
for (const sym of api.symbols) {
  if (sym.category !== 'modifiers') continue;
  for (const m of sym.methods || []) {
    if (isFamilyMethod(m.name)) continue;
    modTotal++;
    const re = new RegExp(`\\.${escapeRegExp(m.name)}\\b`);
    if (re.test(allDocsText)) modMentioned++;
    else missingMods.push(`${sym.name}::.${m.name}`);
  }
}

console.log(
  `=== View Modifier Methods: ${modMentioned}/${modTotal} (${Math.round((modMentioned / modTotal) * 100)}%) ===`,
);
if (missingMods.length > 0) {
  console.log(`  Missing (${missingMods.length}): ${missingMods.join(', ')}`);
} else {
  console.log('  All view modifier methods are documented in guides!');
}

const nonInternalFns = api.symbols.filter((s) => s.kind === 'fn' && s.category !== 'internals');
const missingFns = nonInternalFns
  .filter((s) => !new RegExp(`\\b${escapeRegExp(s.name)}\\b`).test(allDocsText))
  .map((s) => `${s.name} [${s.category}]`);

console.log(
  `\n=== App-Facing Top-Level Functions: ${nonInternalFns.length - missingFns.length}/${nonInternalFns.length} (${Math.round(((nonInternalFns.length - missingFns.length) / Math.max(1, nonInternalFns.length)) * 100)}%) ===`,
);
if (missingFns.length > 0) {
  console.log(`  Missing (${missingFns.length}): ${missingFns.join(', ')}`);
} else {
  console.log('  All app-facing top-level functions are documented in guides!');
}

if (process.argv.includes('--strict') && (missingMods.length > 0 || missingFns.length > 0)) {
  process.exit(1);
}
