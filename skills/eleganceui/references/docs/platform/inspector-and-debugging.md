# Inspector, Performance & Hot Patching

> Debug live element trees and damage regions with the F12 Inspector, profile frame pacing with the F7 HUD and Puffin, and iterate instantly with hot patching.

Elegance ships diagnostic and rapid-iteration tools right inside the framework so you can inspect layout bugs, verify redraw minimalism, find CPU or GPU bottlenecks, and tweak views without restarting your app.

## Live View Inspector (`F12`)

Press **`F12`** in any running Elegance app (with the default `inspector` Cargo feature enabled) to open the live Inspector window. It subscribes directly to the running window tree rather than polling on a timer:

- **Element Tree & Search:** Browse the full mounted hierarchy, expand containers, and filter elements by type or text label.
- **Crosshair Element Picker:** Click the picker icon, hover over any widget in your app window to preview its bounds, and click to jump straight to that node in the Inspector tree.
- **Box Model & Two-Frame Inspection:** View padding, margins, alignment, proposed constraints, and both the **target frame** (where layout placed the element) and the **drawn frame** (where an active layout animation is currently rendering it).
- **Damage Flash Overlay:** Enable damage flashing in the Inspector toolbar to paint fading rectangles over the exact screen regions repainted each frame. If a blinking cursor or hover state flashes the entire window instead of a tight rectangle, you can spot the stray reactive read immediately.
- **Embedded Performance Tab:** Watch live frame-pacing metrics and display-list counts side-by-side with the tree.

> **TIP: Debugging surprise redraws with Damage Flash**
> Turn on Damage Flash and move your pointer or type in a `TextField`. Ideally only the affected control lights up. When an entire page flashes on every keystroke, check whether a high-level container is calling `state.get()` directly in its body instead of scoping that read inside a narrower child closure or `#[component]`.

## Performance Overlay (`F7` / `Ctrl+F12`)

Press **`F7`** (or **`Ctrl+F12`**) in any window to toggle the on-screen performance HUD, or launch with `ELG_PERF_OVERLAY=1` to show it from the very first frame:

- **Frame Interval Graph:** Live bar chart scaled against your monitor's refresh budget (for example `16.6 ms` at 60 Hz or `8.3 ms` at 120 Hz).
- **Active-Frame Pacing:** Reports average, median, worst, 1% low, 0.1% low, and jitter across **active** frames only, ignoring idle gaps when the UI is resting so event-driven apps show accurate rendering cost.
- **Stage Breakdown:** Separates **UI build** (reactive updates, layout, display list), **render submit**, **GPU draw** (when hardware timestamp queries are available), **present**, and **event-to-show** latency.
- **Scene & Process Counters:** Live counts of mounted elements, display commands, text glyphs, vector paths, offscreen render passes, CPU load, memory usage, and active GPU adapter.

## Diagnostic Environment Variables

Several runtime switches let you isolate frame pacing, GPU, and caching behavior without recompiling:

### Runtime Profiling & Rendering Switches

| Option | Type | Description |
| --- | --- | --- |
| `ELG_PERF_OVERLAY=1` | `env var` | Shows the F7 performance overlay immediately on window startup. |
| `ELG_PROFILE=1` | `env var` | Prints per-second, per-thread timing summaries of internal zones (distinguishing UI thread vs. render thread). |
| `ELG_PROFILE=puffin` | `env var` | Streams live flame-graph spans to puffin_viewer (requires compiling with --features puffin). |
| `ELG_FRAME_CLOCK=legacy` | `env var` | Disables the platform display clock (DwmFlush / CVDisplayLink / Wayland frame callbacks / X11 Present) to compare pacing. |
| `ELG_FRAME_LATENCY=1\|2\|3` | `env var` | Sets how many frames the swapchain may queue ahead (default 2). |
| `ELG_GPU_CHECKPOINTS=1` | `env var` | Waits for the GPU after every submit and logs device-lost diagnostics immediately. |
| `ELG_GLYPH_CACHE / ELG_PIPELINE_CACHE` | `<folder> \| off` | Relocates or disables disk caches for MSDF glyph fields and compiled GPU pipelines (use ELG_PIPELINE_CACHE_LIMIT to tune the 32 MiB cap). |

## Flame-Graph Profiling with Puffin

When the F7 stage breakdown shows time spent inside UI build or display-list construction, compile with the `puffin` feature to inspect frame-by-frame flame graphs in real time:

```bash
# Install the viewer once
cargo install puffin_viewer

# Run your app in release mode with Puffin spans enabled
ELG_PROFILE=puffin cargo run --release --features puffin
```

Launch `puffin_viewer` in a second terminal to inspect layout passes, text shaping, MSDF glyph generation, and GPU command encoding down to the microsecond.

## Hot Patching with `dx` (`hotreload` Feature)

Rather than restarting your app and losing application state on every UI tweak, Elegance supports live binary hot patching powered by `subsecond` and `dioxus-cli` (`dx`).

### Step 1: Register Your Root with `App::window_fn`

Hot patching replaces compiled function bodies at runtime, so pass a named root function to `App::window_fn` (instead of a state-capturing closure in `App::window`):

```rust
use eleganceui::prelude::*;
use std::process::ExitCode;

fn root() -> impl IntoView {
    elg! {
        VStack(spacing: 8) {
            Text("Hello, hot patch").font(.title)
            Text("Edit this text, save the file, and watch the window update.")
                .foreground_style(.secondary)
        }
        .padding(24)
    }
}

fn main() -> Result<ExitCode, Error> {
    let app = App::new();
    app.window_fn(WindowDesc::new("Hot Patch Demo").size(440, 180), root);
    app.run()
}
```

### Step 2: Run Under `dx serve --hot-patch`

Install `dioxus-cli` and launch your binary with the `hotreload` feature enabled:

```bash
cargo install dioxus-cli --version =0.7.12
dx serve --hot-patch --package eleganceui-examples --example hotpatch --features hotreload
```

When you edit a view function and save, `dx` recompiles only the changed function and patches the running process in about a second. Elegance rebuilds the window's view tree with the updated function while preserving app state held outside the views.

> **NOTE: What hot patching does and does not reload**
> Hot patching updates Rust view and layout functions rapidly in debug builds. Embedded binary assets created with `asset!("...")` are compiled into static bytes and require a normal rebuild when modified. Always pass a named function (`fn root() -> impl IntoView`) to `App::window_fn` or `AppHandle::open_view_fn` so patches can locate the symbol.

## Disabling Dev Tools in Shipping Releases

You can disable the `F12` Inspector or `F7` overlay at runtime before calling `app.run()` so those function keys remain completely available to your app's own `Keymap`:

```rust
let app = App::new();
app.window(WindowDesc::new("Production App").size(1024, 680), MainView);
app.inspector(false).perf_overlay(false);
app.run()?;
```

To omit the Inspector code from your release binary entirely for smaller executables, disable default features in `Cargo.toml` (`default-features = false`) and opt into only the features your app requires (for example `features = ["image-formats"]`).

> **WARNING: Configure inspector() and perf_overlay() before app.run()**
> Calling `app.inspector(...)` or `app.perf_overlay(...)` after the app has already started triggers a usage error. Set both flags during startup before `app.run()`.

## Next Steps

- Catch layout and interaction regressions automatically in CI with [Headless Testing](headless-testing.md).
- Measure web startup marks and bundle sizes in [Deploying to the Web](web-and-wasm.md).

### Debugging & App Configuration APIs

- [`App`](../../reference/app-windows.md) (struct): Provides .window_fn(...) for hot patching plus .inspector(bool) and .perf_overlay(bool).
- [`AppHandle`](../../reference/app-windows.md) (struct): Provides .open_view_fn(...) for hot-patchable secondary windows.
- [`WindowDesc`](../../reference/app-windows.md) (struct): Defines window dimensions and chrome for both normal and hot-patched roots.
