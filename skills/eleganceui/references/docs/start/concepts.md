# How Elegance Works

> Understand the architecture of Elegance from declarative views and reactive props to scopes, in-place updates, layout frames, and damage-tracked GPU rendering.

You do not need to memorize internals to write great Elegance apps, but knowing how the framework moves data from state to pixels makes every API predictable. Whenever you wonder why a component kept its focus, why a moving button stayed clickable, or where a background task gets cancelled, the answer comes straight from the core ideas on this page.

## 1. Views Are Descriptions; Elements Are Persistent

When your code evaluates `elg! { VStack { Text("Hi") } }`, it builds a lightweight, immutable **`View`** tree (`impl IntoView`). A `View` is just a blueprint; it allocates no GPU resources and holds no layout rectangles.

When Elegance mounts a `View` into a window, it **lowers** each view node into a persistent **element** stored in the window's element arena. After mounting:

- **Property updates bypass tree diffing:** When `count` changes in `Text("{count}")`, Elegance does not re-run the parent component or rebuild the `VStack`. The reactive subscription tied to that `Text` element runs, updates the string in place, and marks only that element dirty for layout and paint.
- **Structural updates stay localized:** Only dynamic control-flow views (`if`, `match`, `ForEach`, `.id(...)`) add, remove, or reorder elements when their condition, variant, or list changes.

This split gives you the ergonomics of declarative view trees with the runtime efficiency of direct retained-mode updates.

## 2. Static or Reactive Everywhere with `Prop<T>` and `IntoProp<T>`

Almost every view builder and modifier in Elegance accepts `impl IntoProp<T>` instead of a bare `T`. A `Prop<T>` enum can represent three kinds of values:

- `Prop::Value(T)` for a **static value** (zero reactive overhead, no effect created).
- `Prop::Reactive(Rc<dyn Fn() -> T>)` for a **reactive computation** driven by state.
- `Prop::FromEnvironment(Rc<dyn Fn(&EnvironmentValues) -> T>)` for a value that depends on both state and the **active environment** (such as theme colors or dark mode).

Because `IntoProp<T>` is implemented for plain values, reactive handles (`State<T>`, `Computed<T>`, `Binding<T>`, `Signal<T>`), closures, and interpolated strings, all four calls below target the exact same `.opacity(...)` or `.background(...)` API:

```rust
use eleganceui::prelude::*;

#[component]
fn PropForms(hovered: State<bool>, dimmed: Computed<bool>) -> impl IntoView {
    elg! {
        VStack(spacing: 8) {
            // 1. Static value: applied once on mount, no subscription created
            Text("Static").opacity(0.8)

            // 2. Reactive handle: subscribes automatically
            Text("Disabled when dimmed").disabled(dimmed)

            // 3. Closure: re-evaluates whenever `hovered` changes
            Text("Interactive").opacity(move || if hovered.get() { 1.0 } else { 0.65 })

            // 4. Environment-aware prop: responds to both state and theme changes
            Text("Theme-aware")
                .padding(8)
                .background(Prop::from_environment(move |env| {
                    let base = env.color(ThemeColor::Accent);
                    ShapeStyle::Color(if hovered.get() { base } else { base.with_opacity(0.2) })
                }))
        }
    }
}
```

When you write your own components, accepting `Prop<T>` parameters lets callers pass static literals, `State<T>` handles, closures, or interpolated strings seamlessly.

## 3. Passing Context Down the Tree with `Environment`

For cross-cutting values like the active theme, accent tint, density preference, or a shared app service, threading props through every intermediate component gets noisy. Elegance provides a typed `Environment` that flows down any subtree and updates reactively when overridden:

```rust
use eleganceui::prelude::*;

struct CompactMode;

impl EnvironmentKey for CompactMode {
    type Value = bool;
    const NAME: &'static str = "myapp.compact_mode";

    fn default_value(_: &EnvironmentValues) -> bool {
        false
    }
}

#[component]
#[derive(EnvironmentExt)]
fn DensityAwareLabel(text: String) -> impl IntoView {
    let compact = Environment::<CompactMode>::new().get();
    let pad = if compact { 6.0 } else { 14.0 };

    elg! {
        Text(text).padding(pad)
    }
}

// Override for any subtree:
// elg! { DensityAwareLabel(text: "Details").environment::<CompactMode>(true) }
```

A component has the modifiers it derives, so `#[derive(EnvironmentExt)]` is what lets callers write `.environment::<K>(...)` on `DensityAwareLabel`. Use `#[derive(ViewExt)]` to allow every modifier (see [Modifiers on Your Components](../views/components.md#modifiers-on-your-components)).

Components read values with `Environment::<K>::new().get()` (see [Passing Data with the Environment](../state/environment.md) for reactive environment bindings and built-in system keys).

## 4. Scopes, Ownership, and Automatic Cleanup

Every mounted `#[component]`, `if` branch, `match` arm, `ForEach` item, and open popup executes inside a reactive **`Scope`**.

Any reactive resource created while a scope is active belongs to that scope:

- `State<T>` and `Computed<T>` handles
- `effect(...)` observers
- `after(...)` / `every(...)` timers
- `.task(...)` and `.task_id(...)` view-scoped background work

When a view unmounts (for example, an `if` flips from `true` to `false`, a row is removed from `ForEach`, or a popover closes), Elegance **ends the scope first** and then removes its elements. Ending the scope immediately stops all effects, cancels timers and tasks, and disposes state slots in a single deterministic pass.

Two rules of thumb follow from this model:

- **Tracked vs. untracked reads:** Calling `.get()`, `.read()`, or `.with(...)` inside an `effect`, `Computed`, or reactive prop registers a dependency automatically. When you want to read a value without subscribing (such as inside a logger or an event handler), use `.peek()`, `.peek_with(...)`, or `untrack(|| ...)`.
- **Stale handles are safe:** If a detached closure ever holds a `State<T>` whose scope already ended, writes are safely ignored and `.is_alive()` reports `false`.

## 5. In-Place Component Reconciliation

What happens when a list item changes under the same key in `ForEach`, or a parent rebuilds a child component with new props?

Rather than tearing down the child and losing keyboard focus, hover state, or running animations, Elegance reconciles components in two steps:

1. **Prop equality check (`Component::same_as`):** `#[component]` automatically compares every prop whose type implements `PartialEq`. If all props are equal, Elegance skips updating that component and its entire subtree.
2. **In-place body update (`KeptStates`):** If a prop changed, Elegance re-runs the component's body while keeping its existing `State::new(...)` slots alive (matched by source location). Existing elements stay in the arena and simply rebind their updated props; only elements whose kind actually changed are replaced.

> **INFO: Deferred effects keep frames consistent**
> While events are dispatching or a layout pass is running, reactive effects and element removals are deferred until the pass completes. That guarantees layout always observes a consistent tree and event handlers never mutate the tree out from under hit-testing.

## 6. Single-Pass Layout and Two Frames (Target vs. Drawn)

Elegance uses a single-pass, constraint-based layout protocol with no multi-pass DOM reflows:

1. A parent proposes an available size (`ProposedSize`, where width and height can each be exact, unspecified, or infinite) to each child.
2. Each child measures itself and returns the concrete `Size` it wants.
3. The parent places each child at a coordinate inside its own bounds.

To make layout animations feel natural without breaking interaction, every element tracks **two rectangles**:

- **Target frame:** Where the layout pass placed the element.
- **Drawn frame:** Where the element currently appears on screen while a layout animation interpolates from its previous rectangle to its target rectangle.

Layout always computes against **target frames** so new changes compose cleanly while animations are still in flight. Painting and pointer hit-testing always use **drawn frames**, which means a button or slider gliding across the window stays clickable right where your cursor sees it.

Similarly, when a view with `.transition(...)` leaves an `if`, `ForEach`, or popup inside `with_animation(...)`, its elements remain attached as exiting children until the exit animation completes. Layout skips exiting children so neighbors slide smoothly into their final positions, while painting keeps drawing the exiting view until it finishes fading or sliding away.

## 7. Damage-Tracked GPU Rendering

When a frame becomes dirty, Elegance walks the element tree to emit a compact vector **display list** (rounded rectangles, vector paths, gradients, MSDF glyph runs, images, shadows, clips, and backdrop blur regions), computes changed **damage rectangles**, and submits batched GPU draw calls through `wgpu`:

- **Resolution independence:** Vector geometry, icons, and distance-field text stay crisp at any HiDPI scale factor, rotation, or zoom level.
- **Zero idle cost:** If no input arrives and no animations are running, Elegance does not schedule frames or wake the GPU.
- **Cross-platform consistency:** The same display list renderer targets Direct3D 12 on Windows, Metal on macOS, Vulkan on Linux, and WebGPU or WebGL2 in browsers.

### Tracing One Click From Input to Pixels

Putting all of these pieces together, here is the exact sequence that runs when a user clicks `+` in a counter app:

1. **Hit-testing:** The window receives an OS pointer release and hit-tests the element tree using each element's **drawn frame**.
2. **Event dispatch:** The `Button` handler fires `move || count += 1`. While the handler runs, downstream reactive effects are queued rather than executed mid-dispatch.
3. **Reactive flush:** Once dispatch finishes, the queued effect tied to `Text("{count}")` runs, formats the new string, and marks that `Text` element dirty for layout and paint.
4. **Layout pass:** The window runs a single top-down/bottom-up pass (`ProposedSize` -> `Size` -> placement) over only the affected branch, updating target frames (and advancing any active layout animations).
5. **Display list and damage:** Elegance builds the updated display list, compares dirty damage rectangles against the previous frame, and submits batched GPU commands to `wgpu`.
6. **Return to idle:** With no active animations remaining, the event loop goes back to sleep with zero CPU or GPU polling.

## 8. Threading, Errors, and Panics

Elegance keeps UI state single-threaded on the main thread so reactive handles stay `Copy`, lock-free, and fast:

- **Background work:** Offload heavy computation or blocking I/O with `.task(|ctx| ctx.spawn(work, then))`: `work` runs on a worker thread and `then` gets its result on the UI thread, where it may write `State`. Reactive handles are not `Send`, so a thread of your own can only hand plain data to `post_to_ui_thread(move || ...)`.
- **Typed errors:** Fallible framework calls return `Result<T, Error>`, categorized by `ErrorKind`: `Resource` (missing files or decoders), `Gpu` (adapter or surface failure), `Platform` (OS service error), and `Usage` (API misuse, such as calling `App::run()` off the main thread).
- **App-code panic boundary:** On desktop builds, panics inside component bodies or event callbacks are caught at the boundary and reported through the app error handler rather than taking down the whole window loop silently. On WebAssembly, unwinding is unavailable so panics abort the module.

### Core Architecture APIs

- [`View`](../../reference/dsl.md) (struct): Immutable, type-erased view description returned by modifiers and components.
- [`IntoView`](../../reference/dsl.md) (trait): Implemented by every layout, control, shape, component, (), and Option<V>.
- [`Prop`](../../reference/dsl.md) (enum): Property value that can be static, reactive, or environment-dependent.
- [`IntoProp`](../../reference/dsl.md) (trait): Converts literals, State, Computed, Binding, Signal, or closures into Prop<T>.
- [`Environment`](../../reference/styles-tokens.md) (struct): Typed handle for reading values passed down the view tree via EnvironmentKey.
- [`Scope`](../../reference/state.md) (struct): Lifetime owner for reactive state, effects, timers, and cleanup hooks.
- [`post_to_ui_thread`](../../reference/app-windows.md) (fn): Schedules a Send closure to run safely on the main UI thread.
- [`Error`](../../reference/app-windows.md) (struct): Structured framework error returned by fallible operations.
- [`ErrorKind`](../../reference/app-windows.md) (enum): Categorizes errors into Resource, Gpu, Platform, and Usage.

## Where to Go Next

Now that you know how the runtime works, move on to [Writing Views with elg!](../views/elg-dsl.md) to master the view DSL, or explore [Managing Local State](../state/local-state.md) to go deeper into reactive data flow.
