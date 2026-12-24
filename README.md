# Elegance Documentation

Documentation, API reference, and interactive WebAssembly demos for [Elegance](https://github.com/EleganceUI/elegance).

**Live site:** [eleganceui.github.io/elegance-docs](https://eleganceui.github.io/elegance-docs/)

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
