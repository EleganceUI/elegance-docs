# Elegance Documentation

The documentation website for **Elegance** — a declarative, reactive, GPU-rendered UI framework written in pure Rust.

Built with a custom **Astro + MDX** architecture featuring a spacious dark/light theme, instant client-side search (`Ctrl+K`), and **live WebAssembly-compiled Elegance examples** embedded directly in the guides and interactive demos gallery.

## Local Development

```bash
npm install
npm run dev
```

## Building Interactive WebAssembly Demos

Interactive demos are compiled directly from the sibling `elegance-rewrite` repository using `cargo xtask web <example> --release` and copied into `public/demos/<example>/`.

### Prerequisites

```bash
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.130 --locked
```

### Compile Demos

```bash
# Compiles all featured demos from ../elegance-rewrite
npm run build:demos

# Or point to a custom path / specific examples
ELEGANCE_DIR=/path/to/elegance-rewrite node scripts/build-demos.mjs counter todos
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
