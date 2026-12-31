# Introduction

> What Elegance is, how it approaches desktop and web UI in Rust, and where to begin building your first app.

Elegance is a **declarative, reactive, GPU-rendered UI framework** written in pure Rust. You describe what your interface should look like as a tree of views, attach modifiers to style and position them, and bind them directly to reactive state. When state changes, Elegance updates only the properties and regions affected by that change.

Write your application once and compile it natively for **Windows, macOS, and Linux**, or target **WebAssembly** for the browser with WebGPU and optional WebGL2 fallback.

```rust
use eleganceui::prelude::*;

#[component]
fn GreetingCard() -> impl IntoView {
    let name = State::new(String::from("Elegance"));
    let ready = name.map(|value| !value.trim().is_empty());

    elg! {
        VStack(alignment: .leading, spacing: 12) {
            Text("Hello, {name}!").font(.title)
            Text("Edit the field below to see fine-grained updates in action.")
                .font(.caption)
                .foreground_style(.secondary)
            TextField("Your name", name)
            HStack(spacing: 8) {
                Progress(move || if ready.get() { 1.0_f32 } else { 0.0_f32 })
                Button("Clear", move || name.set(String::new()))
                    .style(PlainButtonStyle)
                    .disabled(move || !ready.get())
            }
        }
        .padding(20)
        .background_in(.surface, RoundedRectangle(12))
        .border(.outline, 1.0, shape: RoundedRectangle(12))
    }
}
```

In that short component, typing into the `TextField` updates `name`, which directly refreshes the interpolated `Text`, the `Progress` bar, and the `.disabled(...)` flag on the button. The surrounding `VStack`, border, and background stay untouched in the element tree.

## Why Elegance?

Elegance is built around a few practical decisions aimed at making Rust UI development feel predictable and fast:

- **Fine-grained reactivity without boilerplate:** `State<T>`, `Binding<T>`, `Computed<T>`, and `Signal<T>` are lightweight `Copy` handles backed by a scoped arena. You can capture them in `move ||` closures without `.clone()`, `Rc<RefCell<...>>`, or manual subscription cleanup.
- **No full-tree rebuilds on every interaction:** Views lower once into a persistent element tree. Reactive props subscribe directly to the exact element properties they control, and only control-flow nodes (`if`, `match`, `ForEach`) change tree structure.
- **Pure Rust typography and vector GPU rendering:** Text shaping (`rustybuzz`), font parsing (`ttf-parser`), and multi-channel signed distance fields (`fdsm`) keep text razor-sharp at any DPI scale or zoom level without native C font libraries. Rendering runs through `wgpu` on Direct3D 12, Metal, Vulkan, WebGPU, and WebGL2.
- **Zero idle overhead:** Elegance tracks changed damage rectangles and only renders frames when something moves or updates. An idle window consumes virtually zero CPU and GPU time.
- **Native desktop feel and web reach:** Windows use native menu bars on macOS and Windows, OS file dialogs, notifications, tray icons, clipboard access, and screen-reader accessibility via AccessKit on desktop and DOM ARIA mirrors on the web.

## What Comes in the Box

Elegance ships as a cohesive framework through the single `eleganceui` crate, organized into clear areas you can adopt as your app grows:

### Views, Layouts & Navigation
- **Declarative syntax:** Write concise trees with the [`elg!` macro](../views/elg-dsl.md), reusable [`#[component]` functions](../../views/components/), leading-dot shorthands (`.leading`, `.accent`, `.large_title`), and reactive string interpolation (`"{count} items"`).
- **Layout primitives:** Compose [`VStack`, `HStack`, `ZStack`, `Spacer`, `HFlow`, and `VFlow`](../layout/stacks-and-flows.md), responsive [`VGrid` / `HGrid` and structured `Grid` / `GridRow`](../layout/grids.md), virtualized [`ScrollView` + `LazyVStack`](../layout/scrolling-and-virtualization.md), and custom [`ContainerLayout` / `GeometryReader` / `ViewThatFits`](../layout/adaptive-and-custom-layouts.md).
- **Navigation:** Give pages URLs with the [`Router` and `#[derive(Route)]`](../../navigation/url-routing/), arrange the screen with [`HSplitView` and `VSplitView`](../navigation/split-views.md), and switch between sections with [`TabView` and `TabBar`](../navigation/tabs-and-disclosure.md).

### Controls, Media & Styling
- **Built-in controls:** [Buttons, links, toggles, checkboxes, and `Progress`](../controls/buttons-toggles-and-progress.md), [single-line `TextField` and multi-line `TextArea`](../controls/text-input.md), [sliders, range sliders, steppers, and number inputs](../controls/sliders-and-numbers.md), [pickers, combo boxes, and color pickers](../controls/pickers-and-color.md), [date and date range pickers](../controls/dates.md), [menus and context menus](../controls/menus.md), [virtualized sortable `Table`](../controls/tables.md), and [popovers, sheets, alerts, and tooltips](../controls/overlays-and-modals.md).
- **Visuals & motion:** [Light and dark themes with semantic design tokens](../visuals/themes-and-tokens.md), [per-control `.style(...)` and subtree `.control_style(...)`](../visuals/custom-control-styles.md), [vector shapes, gradients, shadows, backdrop blur, and blend modes](../visuals/shapes-and-effects.md), [implicit and explicit spring animations](../visuals/animations-and-transitions.md), [keyframe timelines and hero transitions](../visuals/keyframes-phases-and-hero.md), plus a [2D `Canvas` and direct `wgpu` integration](../visuals/canvas-and-wgpu.md).
- **Text, icons & media:** Bundled Inter and JetBrains Mono fallback fonts, [Phosphor icons and SVG rendering](../media/icons-and-svg.md), [embedded and remote async images](../media/images-and-async.md), and [audio, video playback, and camera feeds](../media/audio-video-and-camera.md).

### Platform Integration & Developer Experience
- **Desktop & web services:** [Multi-window apps and custom title bars](../platform/windows-and-multi-window.md), [native menu bars, file dialogs, notifications, and tray icons](../platform/menus-and-desktop-services.md), [saved settings, secrets, and databases](../platform/storage.md), and [WebAssembly deployment](../platform/web-and-wasm.md).
- **Testing & debugging:** Displayless [headless tests with `TestWindow` and `AppHarness`](../platform/headless-testing.md), live **hot patching** via `dx serve --hot-patch`, an interactive **`F12` Inspector** (element picking, box model, and damage-rect flashing), and an **`F7` performance overlay** showing frame timings and stage costs.

> **TIP: Try live WebAssembly demos right in these docs**
> Throughout the handbook you will see interactive **wasm · wgpu** demo frames. Every demo is a real Rust example from the Elegance repository compiled to WebAssembly and running live on your browser's GPU.

## One Codebase Across Desktop and Web

Elegance apps do not fork their UI code per target. The same `App::new()` bootstrap, `WindowDesc`, `elg!` components, themes, and routing compile directly to native binaries and WebAssembly bundles:

- **Automatic system appearance:** Windows follow the operating system or browser color scheme automatically, resolving semantic `ThemeColor` values (`.background`, `.surface`, `.primary`, `.secondary`, `.accent`) and design tokens for light and dark mode without extra wiring.
- **Adaptive platform conventions:** `MenuBar` attaches to the native screen menu bar on macOS, per-window menu bars on Windows, and an in-window bar elsewhere. Floating popovers and menus use native OS popup windows where supported and fall back to the in-window floating layer otherwise.
- **Bundled typography:** Inter (upright and italic) and JetBrains Mono are bundled as reliable fallback fonts, while desktop apps also use your system font through `Font::platform` and WebAssembly pages stream outlines on demand so initial downloads stay small.

## Built for Fast Iteration and Testing

Elegance ships with first-party tools for inspecting, profiling, and testing your UI from day one:

- **Live Inspector (`F12`):** Click any element in a running desktop app to inspect its view hierarchy, measured bounds, padding, environment values, and flash live damage rectangles.
- **Performance Overlay (`F7`):** Track frame times, low percentiles, and per-stage layout/render timings in real time.
- **Hot Patching:** Build with `--features hotreload` and run `dx serve --hot-patch` to patch Rust UI code into a running window without restarting.
- **Headless Unit & Integration Tests:** Enable the `test-utils` feature to mount components in `TestWindow`, drive clicks and keyboard events, advance `TestClock`, and assert labels or rendered pixels without opening an OS display:

```rust
use eleganceui::prelude::*;
use eleganceui::test::TestWindow;

let mut window = TestWindow::sized(elg! { GreetingCard() }, 360.0, 220.0);

assert!(window.text_labels().iter().any(|text| text == "Hello, Elegance!"));
assert!(window.press_by_label("Clear"));
assert!(window.text_labels().iter().any(|text| text == "Hello, !"));
```

## How to Read This Handbook

If you are new to Elegance, follow the **Getting Started** track in order:

1. **[Installation & Project Setup](installation.md)** walks through Cargo setup, crate feature flags, platform notes, and running the workspace examples.
2. **[Your First App](first-app.md)** builds a reactive Counter from scratch, lets you interact with it live, and extends it with derived state, a `Progress` bar, and reset controls.
3. **[How Elegance Works](concepts.md)** explains the core architecture (views vs. elements, `Prop<T>`, `Environment`, scopes, in-place updates, layout frames, and damage-tracked GPU rendering).

After Getting Started, pick the track that matches what you are building next:

- **Building interfaces:** [Views & the elg! DSL](../views/elg-dsl.md) and [Layout & Containers](../layout/layout-system.md)
- **Managing application state:** [State & Data Flow](../state/local-state.md) and [Navigation & Routing](../navigation/choosing-navigation.md)
- **Adding polish & interactivity:** [Controls & Forms](../controls/buttons-toggles-and-progress.md), [Styling, Graphics & Animation](../visuals/themes-and-tokens.md), and [Input, Focus & Accessibility](../input/pointer-and-gestures.md)
- **Shipping everywhere:** [Platform, Testing & Tooling](../platform/windows-and-multi-window.md), or browse the complete [API Reference](../../../SKILL.md) and [View Modifiers Reference](../../reference/modifiers.md)

> **INFO: Prefer learning by reading working code?**
> Every demo in the [Interactive Demos Gallery](https://eleganceui.github.io/elegance-docs/demos/) links back to its companion guide and runs straight from the `eleganceui-examples` package in the workspace.

## Where to Go Next

  - **[Installation & Project Setup](installation.md)**: Add eleganceui to Cargo.toml, pick optional features, and run the built-in examples.
  - **[Your First App](first-app.md)**: Build an interactive Counter in 25 lines of Rust and experiment with the live WebAssembly build.
  - **[Writing Views with elg!](../views/elg-dsl.md)**: Learn named arguments, trailing blocks, dot shorthands, and reactive string interpolation.
  - **[Interactive Demos Gallery](https://eleganceui.github.io/elegance-docs/demos/)**: Launch all compiled Rust examples: todos, controls, tables, GPU effects, animations, and grids.
