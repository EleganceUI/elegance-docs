# Deploying to the Web

> Compile Elegance apps to WebAssembly with WebGPU and WebGL2 fallback, optimize first-frame font and image bundles, and host static web builds.

Elegance applications are written once. The exact same `App::new().window(...).run()` entry point that opens a native window on Windows, macOS, and Linux compiles to `wasm32-unknown-unknown` and mounts inside a browser `<canvas>` element. On the web, Elegance renders with **WebGPU** when supported and automatically falls back to **WebGL2** on older browsers and GPUs.

## How an Elegance App Runs in the Browser

In a browser tab, `App::run()` mounts your app into the DOM element with `id="app"` (creating it if absent) and hands frame scheduling over to the browser's `requestAnimationFrame` loop. Several platform details adapt automatically without changes to your view code:

- **Color scheme:** The window tracks the browser's `prefers-color-scheme` media query and updates dark/light themes live.
- **Tab title:** Calling `WindowHandle::set_title` or setting a route title updates `document.title`.
- **URL routing:** [`Router`](../navigation/url-routing.md) binds directly to the browser History API (`pushState`, `replaceState`, `popstate`).
- **Accessibility:** Semantic roles, labels, and `LiveRegion` updates synchronize to a lightweight DOM ARIA mirror so browser screen readers work naturally.
- **Files:** `choose_files` and `choose_folders` open the browser's own picker, and `read_file` reads what was chosen or dropped (see [File and Folder Pickers in the Browser](menus-and-desktop-services.md#file-and-folder-pickers-in-the-browser)).
- **Storage:** `storage::kv()` saves to `localStorage`, `storage::session()` to `sessionStorage`, and `storage::database` to IndexedDB (see [Storage, Secrets & Databases](storage.md)).
- **Keyboard conventions:** `KeyboardShortcut::primary(...)` detects Apple browsers at runtime (`Cmd` on macOS/iOS, `Ctrl` everywhere else).
- **Embedded web content:** With the `webview` feature enabled, [`WebView`](webview.md) mounts as a positioned, sandboxed `<iframe>` synced to Elegance layout bounds (subject to browser same-origin rules for JS evaluation, cookies, and web storage).

## Prerequisites

Install the WebAssembly target, the `wasm-bindgen-cli` matching your `Cargo.lock`, and the `cargo-elegance` CLI:

```bash
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.130 --locked
cargo install --git https://github.com/EleganceUI/elegance cargo-elegance
```

> **WARNING: Keep cargo-elegance and wasm-bindgen-cli in sync**
> `cargo elegance web` verifies two versions before building: `cargo-elegance` must match the Elegance version your app depends on (so the generated page loader matches the runtime), and `wasm-bindgen-cli` must match the `wasm-bindgen` crate resolved in `Cargo.lock`. Reinstall either tool if you upgrade Elegance or update `Cargo.lock`.

## Building & Serving with `cargo elegance web`

Run `cargo elegance web` from any Elegance project directory to compile your app for WebGPU and WebGL2, hash and pre-compress assets (`.br` and `.gz`), copy bundled fonts and your static assets, and emit a deployable static folder under `<target>/web/<name>/`:

```bash
# In a single-binary project, no target flags are needed
cargo elegance web --release --serve

# Serve on a custom port, or target a specific binary / example / package
cargo elegance web --release --serve 8080
cargo elegance web -p my-app --bin dashboard --release
cargo elegance web --example demo --no-webgl --serve
```

You do not need a custom `.cargo/config.toml` or custom release profile in your own repository. `cargo elegance web` discovers your project through `cargo metadata`, reads fonts and default light/dark page colors straight from your resolved `elg-ui` dependency, passes the required 8 MiB WebAssembly stack size and size-optimised `web` profile automatically via Cargo `--config`, and defaults to the package's `default-run` or sole binary target.

> **TIP: Workspace contributors: cargo xtask web**
> Inside the Elegance repository itself, `cargo xtask web <example> [--release] [--no-webgl] [--serve [PORT]]` calls the same `cargo-elegance` implementation for `examples/`, `cargo xtask web-perf` measures first-frame marks under throttled network/CPU, and `cargo xtask web-external` verifies standalone out-of-workspace builds.

### Generated Output Layout

Each build produces a self-contained static directory under `<target>/web/<name>/` ready for Cloudflare Pages, Netlify, S3, GitHub Pages, or Caddy:

- `index.html`: Minimal generated loader that matches light/dark background tokens before WebAssembly initializes, probes WebGPU support, falls back to WebGL2, and kicks off parallel font fetching.
- `gpu/` and `webgl/`: Content-hashed `.wasm` binaries and JS glue modules, alongside pre-compressed `.br` (Brotli) and `.gz` (gzip) files.
- `fonts/`: The complete Latin fonts (Inter, its italic, and JetBrains Mono) with content-hashed names.
- `assets/`: Files fetched when they are first needed: the extended Greek/Cyrillic fonts and the Phosphor icon fonts.
- Your own static files (if configured via `assets` and `icon` in `[package.metadata.web]`): copied into the output root alongside `index.html`.
- `manifest.json`: Inventory of every emitted file with raw, gzip, and Brotli byte sizes for bundle tracking.
- `_headers` and `Caddyfile`: Pre-configured `Cache-Control` rules (`public, max-age=31536000, immutable` for the hashed files in `gpu/`, `webgl/`, and `fonts/`; one day for `assets/`; revalidation for `index.html`). The `Caddyfile` also has the SPA fallback that `Router` needs.

## Configuring Page Metadata & Bundle Size

Declare web settings in your package's `Cargo.toml` under `[package.metadata.web]`. In a multi-binary or multi-example package, add `[package.metadata.web.<target>]` to override keys for a specific binary or example:

```toml
[package.metadata.web]
title = "My App"
lang = "en"
base = "/"
assets = "web-assets"
icon = "favicon.svg"
features = ["inspector"]
early-fonts = ["Inter"]
background-light = "#F7F8FA"
background-dark = "#111318"
```

### Key Web Metadata & Feature Options

| Option | Type | Description |
| --- | --- | --- |
| `title / lang` | `String` | Sets the initial HTML document title (defaults to the capitalized target name) and <html lang="..."> attribute (defaults to "en") before WebAssembly boots. |
| `background-light / background-dark` | `Hex color string (#rrggbb or #rrggbbaa)` | Paints the page background immediately via prefers-color-scheme so there is no flash while loading. Defaults to the background tokens of the elg-ui version your app builds against. |
| `base` | `String` | Writes <base href="..."> so the page finds its scripts, fonts, and assets from any route. Set it to "/" (or your subpath, with a trailing slash) for an app that uses path URLs with Router. |
| `assets` | `String (path relative to Cargo.toml)` | Optional directory whose files are copied recursively into the page output root (must not collide with reserved gpu/, webgl/, fonts/, assets/, or generated filenames). |
| `icon` | `String` | Tab icon file. If the path already exists inside your copied assets directory it is linked in place; otherwise cargo-elegance copies the file relative to Cargo.toml into the output root. |
| `features` | `Array of Cargo features` | Explicitly lists eleganceui features compiled into the web binary instead of desktop defaults. |
| `early-fonts` | `Array of font names` | Preloads full font outlines ("Inter", "InterItalic", "JetBrainsMono") in parallel with the .wasm download so text crispens on the very first painted frame. |
| `webgl (Cargo feature)` | `bool` | Enables the WebGL2 fallback backend in addition to WebGPU (omitted when building with --no-webgl). |
| `embedded-icons (Cargo feature)` | `bool` | Embeds icon font files directly into the .wasm binary instead of fetching them on demand over HTTP. |

### Pages with Path Routes

An app that uses [`Router`](../navigation/url-routing.md) with path URLs can be opened at any of its routes, such as `/projects/2`. Two things make that work:

1. **`base` in the page metadata.** The page names its files relative to itself (`./gpu/...`), so without a base a page opened at `/projects/2` would look for them under `/projects/`. Set the root that the app is served from:

   ```toml
   [package.metadata.web]
   title = "My Routed App"
   base = "/"
   early-fonts = ["Inter"]
   ```

2. **A fallback to `index.html`.** The host must answer a route with the page. `cargo elegance web --serve` (and `cargo xtask web --serve`) and the generated `Caddyfile` do this already:
   - A missing file under `gpu/`, `webgl/`, `fonts/`, or `assets/` is always a 404, so a stale script URL never returns HTML.
   - `--serve` answers any other address that a browser navigates to with the page, even one with a dot in it, such as `/files/router.rs`.
   - For requests that do not ask for HTML, `--serve` falls back only where the last part of the path has no dot.

Try it in your own app with `cargo elegance web --serve`, or try the workspace [`router` example](https://github.com/EleganceUI/elegance/blob/main/examples/router.rs):

```bash
cargo xtask web router --serve
# then open http://localhost:8080/projects/2
```

If your host cannot rewrite addresses, use `.hash_mode()` on `Router` instead. Routes then live after the `#`, and neither step is needed.

### How Elegance Keeps Web Bundles Small & Fast

Three architectural choices keep web startup snappy even on slow connections:

1. **Metrics-only initial fonts:** Desktop binaries embed full Inter and JetBrains Mono variable fonts. On WebAssembly, the `.wasm` binary embeds only lightweight font metrics (character maps, advances, and shaping tables) without heavy glyph outlines. Text layout finishes accurately on frame one while the full outlines stream in parallel over HTTP. Extended scripts (Greek, Cyrillic, and beyond) download only if your UI renders a character from them.
2. **Glyph cache between visits:** The multi-channel distance fields (MSDF) of the glyphs a page has drawn are kept in the browser's Cache Storage, so a repeat visit does not make them again. Browsers offer Cache Storage only to secure pages (HTTPS or `localhost`).
3. **Selective image decoders:** PNG decoding is always available. For web builds, opt into only the extra decoders your app displays (`image-jpeg`, `image-webp`, `image-gif`, `image-bmp`, `image-tiff`, `image-ico`) with `default-features = false` rather than pulling every decoder into the `.wasm` binary.

## Writing Web-Safe Application Code

Check WebAssembly compilation continuously whenever you add new crates or platform logic:

```bash
cargo xtask wasm-check
cargo clippy --target wasm32-unknown-unknown -p elg-platform -p elg-app -- -D warnings
```

Keep these four browser differences in mind when writing cross-platform Rust views:

1. **No panic unwinding:** Unlike desktop builds (`panic = "unwind"`), `wasm32` aborts the entire app on an uncaught panic. Validate untrusted inputs, network payloads, and index lookups gracefully instead of unwrapping.
2. **Single-window environment:** Always guard secondary window creation with `app.supports_multiple_windows()` (which returns `false` on the web) and fall back to a sheet, tab, or route when `false`.
3. **Virtual file handles:** Never pass dropped or picker-selected paths directly to `std::fs::read`. Use `eleganceui::files::read_file(path)`, and `read_folder(path)` for a chosen folder, so the same code works on desktop filesystems and browser file handles. Open the pickers from a click, tap, or key press, and do not rely on `choose_save_file`, which is not supported on the web.
4. **No blocking OS threads or `std::time::Instant`:** Avoid `std::thread::spawn` or `std::time::Instant::now()` in shared view code. Use Elegance's reactive timers (`after`), `.task(...)`, and `elg-net` HTTP helpers so everything compiles cleanly for both desktop and WebAssembly.

> **TIP: Serving locally with Caddy**
> The generated `Caddyfile` inside `target/web/<name>/` configures Brotli-first pre-compressed asset delivery, immutable caching for hashed bundles, and SPA history fallback out of the box. Run `caddy run --config Caddyfile` inside the output directory to test production headers locally.

## Deploying to Static Hosts

Because `target/web/<name>/` is purely static, deploying it to Cloudflare Pages, Netlify, GitHub Pages, or an object store requires only uploading the directory contents:

- **Cloudflare Pages & Netlify:** Both platforms automatically honor the emitted `_headers` file so hashed `.wasm`, script, and font files are cached for a year while `index.html` always revalidates on new releases. `_headers` has no rewrite rules: for path routes, add the host's own fallback to `/index.html`.
- **Custom Nginx / Caddy / CDN hosts:** Preserve `application/wasm` MIME types on `.wasm` files, serve `.br` or `.gz` sidecar files when `Accept-Encoding` allows them, and rewrite unknown app routes to `/index.html` when using [`Router`](../navigation/url-routing.md) with path URLs (see [Pages with Path Routes](#pages-with-path-routes)).
- **Testing without a desktop GPU:** To verify your web build in CI or on a headless Linux box, serve `target/web/<name>/` and drive headless Chromium over its remote debugging port to assert against the page's `data-elegance` status attribute or capture screenshots.

## Next Steps

- Wire browser URL history and deep links in [URL-Path Routing](../navigation/url-routing.md).
- Test your app logic deterministically without opening a browser in [Headless Testing](headless-testing.md).

### Cross-Platform Web & App APIs

- [`App`](../../reference/app-windows.md) (struct): Same entry point for native desktop windows and browser canvas mounts.
- [`AppHandle`](../../reference/app-windows.md) (struct): Check supports_multiple_windows() before opening secondary windows.
- [`choose_files`](../../reference/desktop.md) (fn): Opens the system file dialog, or the browser's picker on the web.
- [`read_file`](../../reference/desktop.md) (fn): Reads bytes from picker-selected or dropped files across desktop and WebAssembly.
- [`Router`](../../reference/layout.md) (struct): Integrates automatically with the browser History API on wasm32.
