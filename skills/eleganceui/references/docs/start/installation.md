# Installation & Project Setup

> Add Elegance to your Cargo project, configure platform prerequisites and feature flags, structure your app, and run the workspace examples.

Setting up an Elegance project takes a standard Rust toolchain and a single dependency on the `eleganceui` facade crate. No external C UI toolkits, code generators, or separate build tools are required for desktop builds.

## Prerequisites

- **Rust toolchain:** Install recent stable Rust via `rustup`.
- **GPU backend:** Any driver supporting **Direct3D 12** (Windows), **Metal** (macOS), or **Vulkan** (Linux). Software adapters (WARP on Windows, llvmpipe on Linux) also work for virtual machines and headless CI.
- **Linux fast linking (recommended):** Installing `lld` speeds up incremental debug builds substantially.
- **Windows static DXC (optional):** Only needed if you enable the opt-in `dxc` feature, which requires the Visual Studio 2022 C++ ATL component.

## Creating a New Elegance Project

Create a standard binary crate and add `eleganceui` to your `Cargo.toml`:

```bash
cargo new my-elegance-app
cd my-elegance-app
```

```toml
[package]
name = "my-elegance-app"
version = "0.1.0"
edition = "2024"

[dependencies]
eleganceui = { git = "https://github.com/EleganceUI/elegance", branch = "main" }
```

Replace `src/main.rs` with a minimal window:

```rust
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use eleganceui::prelude::*;

#[component]
fn Root() -> impl IntoView {
    elg! {
        VStack(spacing: 8) {
            Text("Welcome to Elegance").font(.title)
            Text("Your GPU-rendered Rust UI is ready.")
                .foreground_style(.secondary)
        }
        .padding(24)
    }
}

fn main() -> Result<std::process::ExitCode, Error> {
    let app = App::new();

    app.window(WindowDesc::new("My App").size(480, 320), Root);
    app.run()
}
```

Run it with `cargo run`.

> **INFO: Why windows_subsystem = windows?**
> The `#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]` attribute hides the background console window in Windows release builds while keeping console output visible during `cargo run` debug sessions. On macOS, Linux, and WebAssembly it has no effect.

## Organizing a Growing App

As your app grows beyond one screen, a clean module layout keeps components easy to navigate and recompile:

```text
my-elegance-app/
├── Cargo.toml
├── assets/
│   └── images/
│       └── logo.png          # Loaded via asset!("images/logo.png")
└── src/
    ├── main.rs               # App::new(), WindowDesc, menu bar, run()
    ├── root.rs               # Top-level Root component and app state
    └── components/
        ├── mod.rs            # Re-exports reusable components
        ├── sidebar.rs        # Feature-specific #[component] modules
        └── status_badge.rs
```

The `asset!("path")` macro embeds files from `<crate>/assets/<path>` directly into your binary as an `ImageSource` at compile time. Because the path resolves relative to `CARGO_MANIFEST_DIR`, embedded assets work identically whether you launch the app from Cargo, a bundle, or another working directory, and missing files become compile-time errors.

## Crate Feature Flags

The `eleganceui` facade enables desktop-friendly defaults (`inspector` and `image-formats`). You can tailor what gets compiled in `Cargo.toml`, especially when building compact release or WebAssembly binaries:

| Feature | Default | What it enables |
| --- | --- | --- |
| `inspector` | Yes | Live `F12` DevTools inspector and `F7` frame-time overlay. Disable for smaller release binaries. |
| `image-formats` | Yes | JPEG, GIF, WebP, BMP, TIFF, and ICO decoders on top of built-in PNG. For smaller binaries, set `default-features = false` and pick individual `image-jpeg`, `image-gif`, `image-webp`, `image-bmp`, `image-tiff`, or `image-ico` features. |
| `webgl` | No | WebGL2 fallback backend on `wasm32-unknown-unknown` when a browser lacks WebGPU. |
| `database` | No | [`storage::database`](../platform/storage.md#databases): SQLite on desktop, which is compiled in and needs a C compiler, and IndexedDB on the web. |
| `hotreload` | No | Live runtime hot patching with `dx serve --hot-patch --features hotreload` (debug builds). |
| `puffin` | No | Streams frame profiling spans to `puffin_viewer` when `ELG_PROFILE=puffin` is set on desktop. |
| `embedded-icons` | No | Embeds Phosphor icon fonts into WebAssembly binaries instead of fetching them on demand (desktop always embeds them). |
| `phosphor-extra` | No | Bundles thin, light, and duotone Phosphor icon weights beyond the default regular/bold/fill weights. |
| `dxc` | No | Statically links DXC on Windows for app-side `wgpu` shaders (requires VS 2022 C++ ATL). |
| `patched-wgpu-hal` | No | Opts into the repository's patched `wgpu-hal` swapchain retirement and DX12 shader cache hooks. |
| `webview` | No | Enables embedded `WebView`, `WebViewHandle`, JS IPC, cookies, web storage, and custom protocols. |
| `test-utils` | No | Re-exports `eleganceui::test` (`elg-test`) for displayless headless tests (`TestWindow`, `AppHarness`). |

For a minimal release configuration that only decodes PNG and JPEG images and omits the inspector:

```toml
[dependencies]
eleganceui = { git = "https://github.com/EleganceUI/elegance", branch = "main", default-features = false, features = ["image-jpeg"] }

[dev-dependencies]
eleganceui = { git = "https://github.com/EleganceUI/elegance", branch = "main", features = ["test-utils"] }
```

## Platform Notes

- **Windows:** Renders with Direct3D 12, displays native per-window menu bars, and integrates with Windows UI Automation via AccessKit.
- **macOS:** Renders with Metal, integrates with the system screen menu bar (merging standard app menus unless `App::standard_menus(false)` is called), and supports VoiceOver via AccessKit.
- **Linux (X11 and Wayland):** Renders with Vulkan and exposes AT-SPI accessibility via AccessKit. Floating popups use native popup windows where the desktop supports them (Wayland `xdg_popup` and composited X11) and automatically fall back to the in-window floating layer elsewhere.
- **Web (`wasm32-unknown-unknown`):** Uses WebGPU with optional `webgl` fallback, mirrors accessibility to DOM ARIA live regions, and integrates with the browser History API for `Router`.

> **WARNING: Panic behavior differs between desktop and web**
> Elegance desktop builds use `panic = "unwind"` so panics inside app callbacks can be caught cleanly at the framework boundary. WebAssembly does not support unwinding, so a panic aborts the page. Validate untrusted input (files, network payloads, clipboard data) instead of calling `.unwrap()`.

## Running the Workspace Examples

The Elegance repository includes over twenty runnable examples covering layouts, controls, effects, animations, multi-window apps, drag-and-drop, and direct `wgpu` interop. Clone the repository and launch any example with Cargo:

```bash
git clone https://github.com/EleganceUI/elegance
cd elegance

# Minimal reactive counter
cargo run -p eleganceui-examples --example counter

# Task list with TextField, keyed ForEach, transitions, and popovers
cargo run -p eleganceui-examples --example todos

# Function and struct components, custom dot values, and custom modifiers
cargo run -p eleganceui-examples --example components

# Controls showcase: TabView, Table, ColorPicker, RangeSlider, HFlow, Sheets, Alerts
cargo run -p eleganceui-examples --example core-elements

# Backdrop blur materials, blend modes, shadows, gradients, and masks
cargo run -p eleganceui-examples --example effects-gallery

# Implicit curves, springs, and multi-track keyframe timelines
cargo run -p eleganceui-examples --example animation

# Adaptive VGrid and structured Grid / GridRow layouts
cargo run -p eleganceui-examples --example grids

# Embedded WebView browser with toolbar navigation and JS <-> Rust IPC
cargo run -p eleganceui-examples --example webview --features webview
```

> **TIP: Running your app or an example in the browser**
> Add the `wasm32-unknown-unknown` target (`rustup target add wasm32-unknown-unknown`), install the matching `wasm-bindgen-cli` and `cargo-elegance` (`cargo install --git https://github.com/EleganceUI/elegance cargo-elegance`), and run `cargo elegance web --release --serve` inside any Elegance project—or `cargo xtask web counter --release --serve` inside the Elegance workspace. See [Deploying to the Web](../platform/web-and-wasm.md) for the complete bundling guide.

## Next Steps

  - **[Your First App](first-app.md)**: Walk through the Counter app line by line and extend it with a progress bar and reset action.
  - **[How Elegance Works](concepts.md)**: Learn the architecture behind views, reactive props, scopes, layout frames, and GPU rendering.
