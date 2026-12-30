---
name: eleganceui
description: Build, style, navigate, and test cross-platform Rust desktop and WebAssembly UI applications with the Elegance framework (`eleganceui`). Use when creating or editing Rust code that uses `eleganceui`, the `elg!` macro, `#[component]`, `#[derive(Route)]`, `State`/`Binding`/`Computed` reactivity, `#[derive(ViewExt)]` and view modifiers, `Tokens`/`Theme`, `eleganceui-wgpu`, or headless `elg-test` (`TestWindow`, `AppHarness`) tests—even if the user only mentions "Elegance UI" or "Rust native UI with elg!". Do NOT use for other Rust UI frameworks (egui, iced, gpui, dioxus, leptos, slint) or for modifying Elegance internal workspace crates.
license: MPL-2.0
metadata:
  author: EleganceUI
  version: "1.0"
---

# Elegance UI (`eleganceui`)

Elegance is a declarative, fine-grained reactive, GPU-rendered UI framework for Rust (`edition = "2024"`, Rust `1.96+`) targeting Windows (DX12), macOS (Metal), Linux (Vulkan), and WebAssembly (WebGPU with WebGL fallback). The full documentation handbook and API reference are bundled under `references/` so this skill works offline without external lookups.

## Key Facts

- Import everything via `use eleganceui::prelude::*;` (`elg!`, `#[component]`, `#[derive(Route)]`, `#[derive(DotValues)]`, `asset!`, all views, controls, state handles, and the ten families of view modifiers: `LayoutExt`, `StyleExt`, `TextExt`, `EventExt`, `OverlayExt`, `AnimationExt`, `EnvironmentExt`, `LifecycleExt`, `AccessibilityExt`, `ModifierExt`).
- Built-in views have every modifier. A component has only the ones it derives: write `#[derive(ViewExt)]` under `#[component]` (or on a struct implementing `Component`) for all of them, or name families, as in `#[derive(LayoutExt, EventExt)]`. `Placement` (`.id`, `.transition`, `.grid_cell_columns`, `.layout_priority`, `.pane_size`, `.z_index`) is on every component without a derive.
- A helper function whose callers put modifiers on its result returns `View` (end it with `.into_view()`), not `impl IntoView`.
- A component takes a trailing `{ ... }` block with a `children: Children` prop, and a struct with a `children: Children` field and `#[derive(ChildrenExt)]`.
- To write a struct implementing `Component` as `Name(...)` in `elg!`, put `#[component(constructor)]` on its inherent `impl` with `pub fn new() -> Self`; its public methods are the named arguments. Without `constructor`, on an `impl` or a trait, the attribute only makes leading-dot shorthands work in the methods.
- `App::run()` must run on the main thread; calling it off the main thread returns `Error::Usage`.
- Reactive handles (`State<T>`, `Binding<T>`, `Computed<T>`, `Signal<T>`) are scoped `Copy` handles—never `.clone()` them or wrap them in `Rc<RefCell<_>>`.
- `State` is not `Send`; run background work with `.task` / `.task_id` (`ctx.spawn`), never `std::thread::spawn` capturing `State`.
- Per-control styling uses inherent `.style(...)` (`Button("Save", f).style(BorderedButtonStyle)`); subtree defaults use `.control_style(...)` (`EnvironmentExt`).
- `.frame(width: .., height: ..)` takes points, `.fill`, `.hug`, `.ideal`, or `.fraction(0.5)`. `min_width`, `max_width`, `min_height`, and `max_height` only limit and fill nothing: write `.frame(width: .fill, max_width: 600)`, and `.frame(height: .hug, max_height: 280)` for a `ScrollView` as high as its content. There is no `.infinity`, `fixed_size`, or `relative_frame`.
- A menu opens near any view: `Button("File", move || open.toggle()).menu(open, || elg! { Menu { MenuItem("New", || {}) } })`. There is no `MenuButton`.
- A sticky header is `.pinned(.top)` on the header of a `Section`, or `pinned_headers(|key| ..)` of a lazy stack. `ScrollView(anchor: .bottom)` follows a log, and `VStack(separators: Separator()) { .. }` puts lines between the rows.
- A transition of your own says how the view looks while it is away: `.transition(opacity: 0, scale: 0.9, blur: 4)`.
- A callback prop of a `#[component]` is `on_remove: impl Fn()`; callers pass any closure. Do not wrap it in a type of your own.
- Read environment values with `Environment::<K>::new().get()` (e.g. `RouterKey`, `AppKey`, `ClipboardKey`); there is no `use_environment` function.
- The URL-path `Router` is the only navigation system. Go to pages with `Link("Tasks", to: route)` or `Navigator` (`nav.push(route)`, `nav.back()`), arrange the screen with `HSplitView` / `VSplitView`, and switch sections with `TabView` or `TabBar`. Keep a tab, filter, or search in the URL with `nav.query_binding::<T>("key")`; an enum gets there with `#[derive(RouteParam)]`. Use `Router::local("/")` for steps inside a sheet.
- Inside `elg!`, `Image(arg)` dispatches on Rust type via `IntoImage`: `&str`/`String` = icon (`Image::system`), a closure or a `State<String>` = icon whose name follows state (`Image(move || if open.get() { "caret-down" } else { "caret-right" })`), `asset!("...")` = embedded asset, `&Path`/`PathBuf` = file (`Image::file`), `Arc<[u8]>`/`Vec<u8>` = encoded bytes. Use `async_image` / `async_image_with` for HTTP URLs.
- Constructors like `Link::to(..)` and `Progress::indeterminate()` are Rust expressions inside `elg!`—wrap them in `{ ... }` rather than element syntax. The progress indicator type is `Progress`, not `ProgressView`.
- App-defined design tokens must start with `app.` (non-`app.` custom tokens panic).
- Read files that were dropped or chosen with `eleganceui::files::read_file(&path)`, and list a chosen folder with `read_folder(&path)`, so desktop and WebAssembly behave identically. `choose_files` and `choose_folders` work in the browser too when called from a click, tap, or key press; `choose_save_file` does not.
- File functions are in `eleganceui::files`; notifications, badge, progress, tray icon, and `open_url` are in `eleganceui::platform`.
- Save settings with `eleganceui::storage::kv()`, after the app got its id with `app.id("com.example.notes")`. Tokens and passwords go to `storage::secure()` (async), never to `kv()`, and records to `storage::database` (Cargo feature `database`). Import `Transaction` and `Key` of `storage::database` by name: the prelude has other types with these names.
- Rich text and live input formatting both use `Text`: nest flowing `Text`/`Link` children and inline views inside `Text { ... }`, or call `.format(|text: &TextFormat| ...)` (`text.style(range, |t| ...)` / `text.replace(range, view)`) on `Text`, `TextField`, and `TextArea`. There is no `StyledText`, `TextRun`, `TextSpan`, `RunStyle`, or `.styler(...)`.
- Embedded web content is opt-in behind the `webview` feature (`WebView`, `WebViewHandle`, `WebStorageHandle`, `WebViewCookie`, `WebViewProfile`, JS <-> Rust IPC via `window.elegance`, custom protocols, and headless `FakeWebViewHost` testing).
- Build and serve any standalone Elegance app for WebAssembly with `cargo elegance web [--release] [--serve [PORT]]`, configured via `[package.metadata.web]` (`title`, `lang`, `base`, `assets`, `icon`, `features`, `early-fonts`, `background-light`, `background-dark`).
- Verify UI behavior headlessly with `eleganceui::test::TestWindow` (`features = ["test-utils"]`); advance animations with `TestClock::advance` (`settle` does not move the clock).

## Quickstart

```toml
[dependencies]
eleganceui = { git = "https://github.com/EleganceUI/elegance", branch = "main" }

[dev-dependencies]
eleganceui = { git = "https://github.com/EleganceUI/elegance", branch = "main", features = ["test-utils"] }
```

## Bundled Documentation (`references/docs/`)

Load only the specific guide(s) relevant to the current task:

- **Getting Started:** [Introduction](references/docs/start/introduction.md) · [Installation & Project Setup](references/docs/start/installation.md) · [Your First App](references/docs/start/first-app.md) · [How Elegance Works](references/docs/start/concepts.md)
- **Views & the elg! DSL:** [Writing Views with elg!](references/docs/views/elg-dsl.md) · [Components & In-Place Updates](references/docs/views/components.md) · [Conditional Views & Lists](references/docs/views/control-flow-and-lists.md) · [View Modifiers & Chaining](references/docs/views/modifiers.md) · [Custom Builders & Dot Shorthands](references/docs/views/custom-dsl-builders.md)
- **State & Data Flow:** [Managing Local State](references/docs/state/local-state.md) · [Derived State & Bindings](references/docs/state/derived-and-bindings.md) · [Effects, Timers & Async Tasks](references/docs/state/effects-timers-and-tasks.md) · [Passing Data with the Environment](references/docs/state/environment.md)
- **Layout & Containers:** [Understanding the Layout System](references/docs/layout/layout-system.md) · [Stacks, Spacers & Flows](references/docs/layout/stacks-and-flows.md) · [Adaptive & Structured Grids](references/docs/layout/grids.md) · [Scrolling, Virtualization & Snapping](references/docs/layout/scrolling-and-virtualization.md) · [Adaptive & Custom Layouts](references/docs/layout/adaptive-and-custom-layouts.md)
- **Navigation & Routing:** [Choosing a Navigation Pattern](references/docs/navigation/choosing-navigation.md) · [URL-Path Routing](references/docs/navigation/url-routing.md) · [Split Views & Sidebars](references/docs/navigation/split-views.md) · [Tabs & Disclosure Groups](references/docs/navigation/tabs-and-disclosure.md)
- **Controls & Forms:** [Buttons, Links, Toggles & Progress](references/docs/controls/buttons-toggles-and-progress.md) · [Text Input & Rich Editing](references/docs/controls/text-input.md) · [Sliders, Steppers & Number Input](references/docs/controls/sliders-and-numbers.md) · [Pickers, ComboBox & ColorPicker](references/docs/controls/pickers-and-color.md) · [Dates & Calendars](references/docs/controls/dates.md) · [Menus & Context Menus](references/docs/controls/menus.md) · [Virtualized Data Tables](references/docs/controls/tables.md) · [Popovers, Sheets, Alerts & Tooltips](references/docs/controls/overlays-and-modals.md)
- **Text, Images & Media:** [Typography & Fonts](references/docs/media/typography-and-fonts.md) · [Icons & Vector SVGs](references/docs/media/icons-and-svg.md) · [Raster & Remote Images](references/docs/media/images-and-async.md) · [Audio, Video & Camera](references/docs/media/audio-video-and-camera.md)
- **Styling, Graphics & Animation:** [Themes, Colors & Design Tokens](references/docs/visuals/themes-and-tokens.md) · [Custom Control Styles](references/docs/visuals/custom-control-styles.md) · [Shapes, Gradients & Visual Effects](references/docs/visuals/shapes-and-effects.md) · [Implicit & Explicit Animations](references/docs/visuals/animations-and-transitions.md) · [Keyframes, Phases & Hero Transitions](references/docs/visuals/keyframes-phases-and-hero.md) · [2D Canvas & Direct wgpu](references/docs/visuals/canvas-and-wgpu.md)
- **Input, Focus & Accessibility:** [Pointer Events & Gestures](references/docs/input/pointer-and-gestures.md) · [Keyboard, Shortcuts & Keymaps](references/docs/input/keyboard-and-keymaps.md) · [Focus Management & Clipboard](references/docs/input/focus-and-clipboard.md) · [Drag-and-Drop](references/docs/input/drag-and-drop.md) · [Accessibility & Live Regions](references/docs/input/accessibility-and-live-regions.md)
- **Platform, Testing & Tooling:** [Windows, Title Bars & Multi-Window Apps](references/docs/platform/windows-and-multi-window.md) · [Menu Bars & Desktop Services](references/docs/platform/menus-and-desktop-services.md) · [Storage, Secrets & Databases](references/docs/platform/storage.md) · [Embedded WebView](references/docs/platform/webview.md) · [Deploying to the Web](references/docs/platform/web-and-wasm.md) · [Headless Testing](references/docs/platform/headless-testing.md) · [Inspector, Performance & Hot Patching](references/docs/platform/inspector-and-debugging.md)

## Bundled API Reference (`references/reference/`)

- **[All View Modifiers (237 modifiers)](references/reference/modifiers.md):** Signatures of every modifier in `eleganceui::prelude::*`, by family.
- **[Controls & Inputs (89)](references/reference/controls.md):** Interactive buttons, text fields, sliders, pickers, tabs, tables, menus, and progress indicators.
- **[Layout, Navigation & Routing (89)](references/reference/layout.md):** Stacks, wrapping flows, grids, scroll views, lazy containers, split views, and URL-path routing.
- **[State & Reactivity (32)](references/reference/state.md):** Fine-grained Copy state handles, two-way bindings, derived computed values, effects, and reactive scopes.
- **[Macros & View Core (20)](references/reference/dsl.md):** The elg! macro, #[component], asset!, View, IntoView, Prop, and custom ViewModifier protocols.
- **[Animation & Transitions (42)](references/reference/animation.md):** Frame clock curves, spring physics, explicit animation transactions, and mount/unmount transitions.
- **[Shapes, Paint & Geometry (76)](references/reference/paint-shapes.md):** Vector shapes, colors, gradients, blend modes, points, rectangles, alignments, and transforms.
- **[Text, Fonts & Media (70)](references/reference/text-media.md):** Typography, icons, images, audio playback/recording, video players, cameras, and live video feeds.
- **[Styles & Design Tokens (182)](references/reference/styles-tokens.md):** Semantic theme tokens, environment values, and customizable control style protocols.
- **[Events, Focus & Accessibility (89)](references/reference/events-a11y.md):** Pointer, keyboard, drag-and-drop, gesture events, focus management, and AccessKit accessibility specs.
- **[App & Windows (21)](references/reference/app-windows.md):** Application lifecycle, window descriptors, error handling, and platform detection.
- **[Files & Platform Services (21)](references/reference/desktop.md):** File and folder pickers and reading what was chosen, notifications, tray icons, taskbar/dock badges, and opening URLs.
- **[Storage (31)](references/reference/storage.md):** Settings, session values, secrets, cookies, and databases that an app saves under its id.
- **[Embedded WebView (27)](references/reference/webview.md):** Declarative WebView, reactive WebViewHandle controller, JS/Rust IPC, custom protocols, cookies, and web storage behind the webview feature.
- **[Testing Utilities (34)](references/reference/testing.md):** Headless TestWindow, TestClock, FakeClipboard, FakeDesktop, FakeStorage, FakeWebViewHost, and AppHarness behind the test-utils feature.
- **[Direct wgpu Integration (9)](references/reference/wgpu.md):** Zero-copy shared GPU textures between custom wgpu render threads and Elegance views.
- **[Tree & Extension Internals (108)](references/reference/internals.md):** Low-level element tree, display list, popup host, and inspection APIs for custom elements and backends.
