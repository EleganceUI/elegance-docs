#!/usr/bin/env node
/**
 * Builds interactive Elegance WebAssembly demos using `cargo xtask web`
 * from the sibling `elegance` repository and copies the static
 * bundles into `public/demos/<example>/`.
 *
 * Usage:
 *   node scripts/build-demos.mjs                  # builds all default demos
 *   node scripts/build-demos.mjs counter todos    # builds specific demos
 *   ELEGANCE_DIR=/path/to/elegance node scripts/build-demos.mjs
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const docsRoot = path.resolve(__dirname, '..');
const defaultSibling = fs.existsSync(path.join(docsRoot, '..', 'elegance', 'Cargo.toml'))
  ? path.join(docsRoot, '..', 'elegance')
  : path.join(docsRoot, '..', 'elegance-rewrite');
const eleganceDir = path.resolve(process.env.ELEGANCE_DIR || defaultSibling);
const outRoot = path.join(docsRoot, 'public', 'demos');

export const DEFAULT_DEMOS = [
  'counter',
  'todos',
  'core-elements',
  'effects-gallery',
  'animation',
  'popover',
  'grids',
];

const SKIP_FILES = new Set(['Caddyfile', '_headers']);
const SKIP_EXTS = new Set(['.gz', '.br']);

function copyDemoDir(srcDir, dstDir) {
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    if (entry.isDirectory()) {
      copyDemoDir(srcPath, dstPath);
      continue;
    }
    if (SKIP_FILES.has(entry.name) || SKIP_EXTS.has(path.extname(entry.name))) {
      continue;
    }
    fs.copyFileSync(srcPath, dstPath);
  }
}

function main() {
  if (!fs.existsSync(path.join(eleganceDir, 'Cargo.toml'))) {
    console.error(
      `[build-demos] Could not find Elegance repository at ${eleganceDir}.\n` +
        `Set ELEGANCE_DIR=/path/to/elegance and retry.`,
    );
    process.exit(1);
  }

  const cliArgs = process.argv.slice(2).filter((a) => !a.startsWith('-'));
  const demos = cliArgs.length > 0 ? cliArgs : DEFAULT_DEMOS;
  const noWebgl = process.argv.includes('--no-webgl');

  fs.mkdirSync(outRoot, { recursive: true });

  const built = [];
  for (const name of demos) {
    console.log(`\n[build-demos] Compiling "${name}" for WebAssembly (release)...`);
    const xtaskArgs = ['xtask', 'web', name, '--release'];
    if (noWebgl) xtaskArgs.push('--no-webgl');

    execFileSync('cargo', xtaskArgs, {
      cwd: eleganceDir,
      stdio: 'inherit',
    });

    const builtDir = path.join(eleganceDir, 'target', 'web', name);
    const targetDir = path.join(outRoot, name);

    if (!fs.existsSync(path.join(builtDir, 'index.html'))) {
      throw new Error(`Expected ${builtDir}/index.html after cargo xtask web ${name}`);
    }

    fs.rmSync(targetDir, { recursive: true, force: true });
    copyDemoDir(builtDir, targetDir);
    built.push(name);
    console.log(`[build-demos] Copied ${name} -> public/demos/${name}/`);
  }

  const manifestPath = path.join(outRoot, 'manifest.json');
  const existing = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    : { demos: [] };
  const merged = Array.from(new Set([...(existing.demos || []), ...built])).sort();
  fs.writeFileSync(
    manifestPath,
    JSON.stringify({ builtAt: new Date().toISOString(), demos: merged }, null, 2) + '\n',
  );
  console.log(`\n[build-demos] Done. Available demos: ${merged.join(', ')}`);
}

main();
