# Elegance Documentation

Documentation, API reference, and interactive WebAssembly demos for [Elegance](https://github.com/EleganceUI/elegance).

**Live site:** [eleganceui.github.io/elegance-docs](https://eleganceui.github.io/elegance-docs/)

## Agent Skill

Install the self-contained [`eleganceui`](skills/eleganceui/SKILL.md) Agent Skill (with the full handbook and API reference bundled under `references/`):

```bash
npx skills add EleganceUI/elegance-docs
```

Regenerate and validate the skill locally after editing guides or `src/data/api-ref.json`:

```bash
npm run gen:skill
```

On pushes to `main`, `.github/workflows/sync-skill.yml` regenerates `skills/eleganceui/` automatically and commits any updates with `[skip ci]`.

## Local Development

```bash
npm install
npm run dev
```

## Building Interactive Demos

Live demos are compiled from the sibling `elegance` repository into `public/demos/<example>/`.

```bash
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.130 --locked

# Build all featured demos from ../elegance
npm run build:demos

# Or build specific examples from a custom checkout path
ELEGANCE_DIR=/path/to/elegance node scripts/build-demos.mjs counter todos
```

## Production Build

```bash
npm run build
npm run preview
```

For subpath deployments such as GitHub Pages, set `DOCS_SITE` and `DOCS_BASE`:

```bash
DOCS_SITE=https://eleganceui.github.io DOCS_BASE=/elegance-docs npm run build
```
