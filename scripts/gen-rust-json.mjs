#!/usr/bin/env node
/**
 * Generates rustdoc JSON for all public Elegance crates using a nightly Rust toolchain.
 * Output lands in `<ELEGANCE_DIR>/target/doc/*.json`, consumed by `scripts/gen-api.mjs`.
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
const toolchain = process.env.RUST_TOOLCHAIN || 'nightly-2026-10-30';

const CRATES = [
  'eleganceui',
  'eleganceui-macros',
  'eleganceui-wgpu',
  'elg-ui',
  'elg-reactive',
  'elg-animation',
  'elg-paint',
  'elg-geometry',
  'elg-app',
  'elg-media',
  'elg-platform',
  'elg-core',
  'elg-test',
];

if (!fs.existsSync(path.join(eleganceDir, 'Cargo.toml'))) {
  console.error(`[gen-rust-json] Could not find Elegance repository at ${eleganceDir}`);
  process.exit(1);
}

const args = [`+${toolchain}`, 'doc', '--no-deps', '--features', 'eleganceui/test-utils,eleganceui/database,eleganceui/webview'];
for (const c of CRATES) {
  args.push('-p', c);
}

console.log(`[gen-rust-json] Running cargo ${args.join(' ')}`);
execFileSync('cargo', args, {
  cwd: eleganceDir,
  stdio: 'inherit',
  env: {
    ...process.env,
    RUSTDOCFLAGS: '-Z unstable-options --output-format json',
  },
});
