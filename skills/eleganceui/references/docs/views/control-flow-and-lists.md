# Conditional Views & Lists

> Show and hide views with if, when, and match, manage empty and grouped views, render keyed dynamic lists with ForEach and LazyVStack, and control identity with .id().

Real applications constantly switch between loading states, error banners, empty views, and growing collections of data. Elegance provides dedicated structural views that keep updates localized, clean up scopes automatically, and integrate directly with animations and transitions.

## Conditional Views with `if` and `else`

Inside `elg!`, write standard `if`, `else if`, and `else` expressions directly inside any container block:

```rust
use eleganceui::prelude::*;

#[component]
fn ConnectionBanner(connected: State<bool>, reconnecting: State<bool>) -> impl IntoView {
    elg! {
        VStack(alignment: .leading, spacing: 8) {
            if connected.get() {
                Label("Connected", "check-circle")
                    .foreground_style(.success)
            } else if reconnecting.get() {
                HStack(spacing: 8) {
                    Progress()
                    Text("Reconnecting...")
                        .foreground_style(.secondary)
                }
            } else {
                Label("Offline", "warning")
                    .foreground_style(.danger)
            }
        }
    }
}
```

How `if` behaves at runtime:

- **Reactive condition:** `elg!` wraps the condition in a closure (`move || -> bool { ... }`), so reading `connected.get()` automatically subscribes to `connected`.
- **Fresh scope per branch:** When the condition flips, the outgoing branch's `Scope` ends (cleaning up its local state, effects, and timers) and the incoming branch mounts fresh.
- **No phantom spacing in stacks:** An `if` without an `else` mounts an empty view when false, and stacks flatten empty conditional branches so they take zero layout space and add no extra gap between neighbors.
- **One view per branch:** Each branch holds a single root view; wrap multiple views in a stack (`VStack`, `HStack`, or `ZStack`).

Outside `elg!`, use `If::new(condition, then_view).otherwise(else_view)` or the helper function `If(condition, then_view, else_view)`.

## Keeping State Alive While Hidden: `when`

Because `if` unmounts its inactive branch, any local state inside that branch (such as unsaved input in a form tab or scroll offset in a panel) resets every time the condition toggles.

When you want to hide a view visually and remove it from layout **without destroying its state**, use `when(condition, view)`:

```rust
#[component]
fn InspectorToggle() -> impl IntoView {
    let show_notes = State::new(false);

    elg! {
        VStack(alignment: .leading, spacing: 10) {
            Toggle("Show scratchpad", show_notes)
            // Scratchpad stays mounted while hidden so typed notes are preserved.
            { when(show_notes, elg! { Scratchpad() }) }
        }
    }
}
```

While `show_notes` is `false`, `when` measures as zero size, skips painting, skips hit-testing, and hides the subtree from accessibility, yet keeps the child mounted and its `State<T>` intact.

## Switching Across Variants with `match`

For multi-state workflows (loading, empty, ready, error) or enum-driven panels, use `match` directly inside `elg!`:

```rust
#[derive(Clone, PartialEq)]
enum LoadState {
    Loading,
    Ready(String),
    Failed(String),
}

#[component]
fn StatusPanel(state: State<LoadState>) -> impl IntoView {
    elg! {
        VStack(alignment: .leading, spacing: 12) {
            match state.get() {
                LoadState::Loading => HStack(spacing: 8) {
                    Progress()
                    Text("Loading profile...").foreground_style(.secondary)
                },
                LoadState::Ready(summary) => Text(summary),
                LoadState::Failed(message) => {
                    VStack(alignment: .leading, spacing: 6) {
                        Text("Could not load profile").font(.headline)
                        Text(message).foreground_style(.danger)
                    }
                }
            }
        }
    }
}
```

The matched expression must produce a value implementing `Clone + PartialEq + 'static`. Whenever the value changes, Elegance tears down the previous arm's scope and mounts the matching arm. Pattern guards (`Some(n) if n > 0 => ...`) work just like regular Rust `match` arms.

> **WARNING: Modifiers cannot follow if or match directly**
> Writing `if ready.get() { Text("Done") }.padding(8)` is a syntax error in `elg!`. Put the modifier inside each branch, or wrap the conditional in a Rust block: `{ elg! { if ready.get() { Text("Done") } } }.padding(8)`.

## Empty Views and Programmatic Groups

When a branch or helper function needs to return "nothing" or assemble a dynamic vector of views:

- **`EmptyView()` or `()`:** Both produce an empty view that takes no space and inserts no spacing in stacks.
- **`Option<V>`:** Any `Option<V>` where `V: IntoView` implements `IntoView` (`Some(v)` mounts `v`; `None` mounts empty).
- **`Group::of(children: Vec<View>)`:** Useful in plain Rust functions when you have a `Vec<View>` and want to return them as a single `View` arranged vertically without building a `VStack` explicitly.

```rust
fn optional_subtitle(subtitle: Option<String>) -> impl IntoView {
    subtitle.map(|text| elg! { Text(text).font(.caption).foreground_style(.secondary) })
}
```

## Keyed Dynamic Lists with `ForEach`

Use `ForEach` to render collections that grow, shrink, reorder, or update over time:

```rust
#[derive(Clone, PartialEq)]
struct Task {
    id: u64,
    title: String,
    done: bool,
}

#[component]
fn TaskList(tasks: State<Vec<Task>>) -> impl IntoView {
    elg! {
        VStack(alignment: .leading, spacing: 6) {
            ForEach(tasks, id: |task| task.id) { task in
                TaskRow(id: task.id, title: task.title.clone(), tasks: tasks)
                    .transition(Transition::opacity())
            }
        }
    }
}
```

`ForEach` accepts any `IntoItems` source (`Vec<T>`, `State<Vec<T>>`, `Computed<Vec<T>>`, `Binding<Vec<T>>`, or `Prop<Vec<T>>`) where `T: Clone + PartialEq + 'static`. The `id:` closure must return a key implementing `IntoItemKey` (any integer type, `String`, `&str`, or `ItemKey`).

### Why Stable Keys Matter

Elegance tracks each row by its key across list updates:

- **Unchanged key, equal value:** The row is left completely untouched.
- **Unchanged key, changed value:** Elegance rebuilds the row view and tries an **in-place update** (preserving component `State<T>`, focus, and animations).
- **Inserted or removed key:** Only the added or removed rows mount or unmount. Inside `with_animation(...)`, they fade in and out, or use their own `.transition(...)`, and the rows after them glide into place.

Always key items by a stable identifier (`task.id`, database primary key, UUID string), never by the item's vector index. Using indices causes wrong rows to inherit state and transitions whenever an item is inserted or removed in the middle of the list.

### High-Frequency Item Updates with `ForEach::signals`

If list items update very frequently (for example, live telemetry rows or download progress bars) and you want each row to mount **once** and receive a reactive `Signal<T>` handle for its item instead of running the row builder on every update, use `ForEach::signals`:

```rust
let rows = ForEach::signals(
    downloads,
    |item| item.id,
    |item: Signal<Download>| {
        elg! {
            HStack(spacing: 12) {
                Text("{item.filename}")
                Spacer()
                Progress(move || item.get().fraction)
                    .frame(width: 120)
            }
        }
    },
);
```

Each row mounts once when its key first appears, its `Signal<Download>` updates in place whenever that item changes in `downloads`, and the signal is automatically disposed when the key leaves the list.

## Choosing Between `VStack` and `LazyVStack`

Both `VStack` and `LazyVStack` work with `ForEach`, and each shines in different situations:

- **Use `VStack { ForEach(...) }` for short to medium lists (dozens of items):** A regular `VStack` mounts every item.
- **Use `ScrollView { LazyVStack { ForEach(...) } }` for long lists (hundreds or thousands of items):** `LazyVStack` (and `LazyHStack`) virtualizes the list, mounting only the items near the visible viewport as you scroll.

Rows come and go the same way in both: change the list inside `with_animation(...)`, and a row that leaves stays until its `.transition(...)` has played out.

```rust
elg! {
    ScrollView {
        LazyVStack(spacing: 4, alignment: .leading) {
            ForEach(messages, id: |msg| msg.id) { msg in
                MessageRow(message: msg.clone())
            }
        }
    }
}
```

Note that inside `elg!`, a `LazyVStack` or `LazyHStack` block must contain a single `ForEach` node.

> **TIP: Keep the ForEach container mounted for final-row exit transitions**
> If you wrap `ScrollView { VStack { ForEach(...) } }` inside `if !todos.read().is_empty()`, deleting the last item immediately unmounts the entire `VStack` before the final row can fade out. Keep the `VStack` mounted and show the empty-state message above or beside it with a separate `if todos.read().is_empty() { ... }` instead.

## Resetting View Identity Explicitly with `.id(...)`

Sometimes you want the exact opposite of in-place reuse: when a user switches from Document A to Document B, you want the editor view to tear down its local undo buffer, reset focus, and optionally play a cross-fade transition. Attach `.id(key)` to bind a view's identity to any `ObservedValue`:

```rust
elg! {
    DocumentEditor(doc_id: selected_id.get())
        .id(selected_id)
        .transition(Transition::opacity())
}
```

While `selected_id` stays the same, `DocumentEditor` updates in place. The moment `selected_id` changes, Elegance ends the old scope, runs any exit transition (when inside `with_animation(...)`), and mounts a brand-new `DocumentEditor` instance.

### Control Flow & List APIs

- [`ForEach`](../../reference/layout.md) (struct): Keyed dynamic list with in-place reconciliation and ForEach::signals support.
- [`If`](../../reference/layout.md) (struct): Reactive conditional view that unmounts its inactive branch.
- [`when`](../../reference/state.md) (fn): Hides a view from layout and painting while keeping it mounted and stateful.
- [`EmptyView`](../../reference/layout.md) (struct): View that renders nothing and occupies zero layout space.
- [`Group`](../../reference/layout.md) (struct): Groups a Vec<View> into a single vertically laid out View via Group::of.
- [`LazyVStack`](../../reference/layout.md) (struct): Virtualized vertical stack backed by a ForEach for large scrollable lists.
- [`IntoItemKey`](../../reference/dsl.md) (trait): Conversion trait for integer and string ForEach keys.
- [`Transition`](../../reference/animation.md) (struct): Mount and unmount animation effects (opacity, scale, slide, combined).

## Where to Go Next

Continue to [View Modifiers & Chaining](modifiers.md) to learn how modifier ordering shapes layout and visuals, and how to build your own reusable modifiers.
