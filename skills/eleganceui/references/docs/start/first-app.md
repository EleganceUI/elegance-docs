# Your First App

> Build a complete reactive Counter application in 25 lines of Rust, interact with it live, and extend it with derived state and progress feedback.

The best way to feel how Elegance fits together is to build a small interactive application and trace what happens on every click. Here is the Counter example compiled to WebAssembly and running live right now:

> **Live Example: Counter** (`cargo run -p eleganceui-examples --example counter`): Click − and + to update the reactive State<i32> handle.

## Complete Source Code

Save the following in `src/main.rs` and run `cargo run`:

```rust
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use eleganceui::prelude::*;

#[component]
fn Counter() -> impl IntoView {
    let mut count = State::new(0);

    elg! {
        VStack(spacing: 16) {
            Text("{count}").font(.large_title)
            HStack(spacing: 8) {
                Button("−", move || count -= 1)
                Button("+", move || count += 1)
            }
        }
        .padding(24)
    }
}

fn main() -> Result<std::process::ExitCode, Error> {
    let app = App::new();

    app.window(WindowDesc::new("Counter").size(360, 280), Counter);
    app.run()
}
```

## Line-by-Line Walkthrough

### 1. Importing the Prelude
`use eleganceui::prelude::*;` brings in everything you need for day-to-day UI code: `App`, `WindowDesc`, the `elg!` and `#[component]` macros, reactive types (`State`, `Binding`, `Computed`, `Signal`), built-in layouts and controls, shapes, and every view modifier trait.

### 2. Declaring a Component
`#[component]` turns `fn Counter() -> impl IntoView` into a zero-sized `Counter` struct that implements Elegance's `Component` trait. When Elegance mounts `Counter` in a window, it runs the function body inside a fresh reactive `Scope`. Any state created inside that body lives for as long as the component stays mounted, and is cleaned up automatically if the component is removed.

### 3. Creating Reactive State
`let mut count = State::new(0);` allocates an `i32` inside the current component scope and returns a `State<i32>` handle.

Two details make `State<T>` pleasant in Rust:

- **`State<T>` is `Copy`.** Both button closures capture `count` with `move ||` without calling `.clone()` or wrapping values in `Rc<RefCell<...>>`.
- **Numeric handles implement `+=` and `-=`.** Marking the local binding `let mut count` lets you write `count += 1` and `count -= 1` directly inside closures (equivalently, `count.update(|n| *n += 1)` or `count.set(count.get() + 1)`).

### 4. Describing the View Tree with `elg!`
Inside `elg! { ... }`, each line describes a view in the tree:

- `VStack(spacing: 16) { ... }` stacks its children vertically with `16` logical points of space between them.
- `Text("{count}").font(.large_title)` uses two conveniences at once:
  - **Reactive string interpolation:** Because `"{count}"` contains a `{...}` placeholder, `elg!` turns it into a reactive string that automatically tracks `count`. Clicking a button re-formats and re-lays out only that `Text` element.
  - **Leading-dot shorthand:** `.font(.large_title)` resolves `.large_title` to `Font::large_title()` using the expected parameter type of `.font(...)`.
- `HStack(spacing: 8) { ... }` places the two buttons side by side. Each `Button(label, action)` accepts a label and a click callback.
- `.padding(24)` wraps the `VStack` with `24` logical points of inset on all four edges.

### 5. Opening a Window and Running the Event Loop
`App::new()` initializes the application, `app.window(WindowDesc::new("Counter").size(360, 280), Counter)` registers a `360 x 280` logical-point window showing `Counter`, and `app.run()` starts the platform event loop and GPU renderer.

> **WARNING: Always call App::run() on the main thread**
> Desktop windowing systems require the event loop to run on the process's main thread. Calling `App::run()` from a worker thread does not panic; it returns an `Err(Error)` with `ErrorKind::Usage`.

## Taking It Further: Goal Progress, Derived State, and Reset

Let's extend the counter into a small goal tracker so you can see how derived values, controls, conditional views, and control styling fit together without changing the architecture of the component:

```rust
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use eleganceui::prelude::*;

const GOAL: i32 = 10;

#[component]
fn GoalCounter() -> impl IntoView {
    let mut count = State::new(0);
    let progress = count.map(|&n| (n.clamp(0, GOAL) as f32) / (GOAL as f32));
    let at_goal = count.map(|&n| n >= GOAL);
    let is_zero = count.map(|&n| n == 0);

    elg! {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                Text("Daily Reps").font(.headline)
                Spacer()
                Text("{count} / {GOAL}")
                    .font(.headline)
                    .monospaced_digits()
                    .foreground_style(move || {
                        if at_goal.get() { ThemeColor::Success } else { ThemeColor::Secondary }
                    })
            }

            Progress(progress)

            if at_goal.get() {
                Text("Goal reached! Keep going or reset for the next round.")
                    .font(.caption)
                    .foreground_style(.success)
            } else {
                Text("Tap + until you hit {GOAL}.")
                    .font(.caption)
                    .foreground_style(.secondary)
            }

            HStack(spacing: 8) {
                Button("−", move || count.update(|n| *n = (*n - 1).max(0)))
                    .disabled(is_zero)
                Button("+", move || count += 1)
                    .style(ProminentButtonStyle)
                Spacer()
                Button("Reset", move || count.set(0))
                    .style(PlainButtonStyle)
                    .disabled(is_zero)
            }
        }
        .padding(24)
    }
}

fn main() -> Result<std::process::ExitCode, Error> {
    let app = App::new();

    app.window(WindowDesc::new("Goal Counter").size(380, 220), GoalCounter);
    app.run()
}
```

Notice four new patterns introduced here:

1. **Derived `Computed<T>` values with `count.map(...)`:** `progress`, `at_goal`, and `is_zero` recompute only when `count` changes, and downstream views only update when the derived result itself changes (for example, `at_goal` only flips once when crossing `10`).
2. **Reactive `Progress(progress)`:** Passing a `Computed<f32>` directly to `Progress(...)` updates the bar smoothly as `count` moves between `0` and `GOAL`.
3. **Conditional `if` inside `elg!`:** Switching between the two status messages mounts only the active branch.
4. **Per-control `.style(...)`:** `.style(ProminentButtonStyle)` highlights the primary `+` button while `.style(PlainButtonStyle)` keeps `Reset` visually subtle. Always place `.style(...)` directly on the concrete control before general view modifiers like `.disabled(...)` or `.padding(...)`.

> **TIP: Inspect your running app with F12 and F7**
> When running natively on desktop, press **F12** to open the live Inspector (pick elements, inspect measured bounds and modifiers, and flash damage rects) or press **F7** to view real-time frame times and render-stage costs.

## Common Early Mistakes

- **Cloning reactive handles needlessly:** `State<T>`, `Computed<T>`, `Binding<T>`, and `Signal<T>` are `Copy`. Pass them directly or capture them in `move ||` closures without `.clone()`.
- **Using leading-dot shorthand inside an `if/else` closure:** Inside `move || if at_goal.get() { ... }`, Rust needs both branches to agree on a concrete type, so write `ThemeColor::Success` and `ThemeColor::Secondary` rather than `.success` and `.secondary`.
- **Chaining `.style(...)` after a general modifier:** General modifiers like `.padding(8)` erase a `Button` into a `View`. Put `Button(...).style(PlainButtonStyle)` first, then chain `.disabled(...)` or `.padding(...)`.

### Key APIs in This Tutorial

- [`App`](../../reference/app-windows.md) (struct): Application entry point that registers windows and runs the main event loop.
- [`WindowDesc`](../../reference/app-windows.md) (struct): Builder for window title, size, minimum size, title bar style, and materials.
- [`#[component]`](../../reference/dsl.md) (macro): Turns a function returning impl IntoView into a reusable Elegance component.
- [`State`](../../reference/state.md) (struct): Copy handle to scoped reactive state that notifies subscribers on mutation.
- [`Button`](../../reference/controls.md) (struct): Interactive button control supporting labels, actions, and concrete ButtonStyle.
- [`Progress`](../../reference/controls.md) (struct): Determinate or indeterminate progress indicator driven by an f32 fraction.

## Where to Go Next

Continue to [How Elegance Works](concepts.md) for a clear mental model of the element tree, scopes, layout passes, and GPU rendering pipeline, or dive straight into [Writing Views with elg!](../views/elg-dsl.md).
