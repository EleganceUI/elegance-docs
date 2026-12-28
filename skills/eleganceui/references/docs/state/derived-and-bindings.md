# Derived State & Bindings

> Compute memoized values with Computed<T> and State::map, wire two-way controls with Binding<T>, and pass read-only reactive views with Signal<T>.

A clean reactive UI stores the smallest possible set of source-of-truth `State<T>` values and derives everything else on demand. Storing redundant copies (like keeping both `items: State<Vec<Todo>>` and `remaining_count: State<usize>` in sync by hand) invites bugs whenever one mutation forgets to update the other.

Elegance gives you three focused primitives for sharing and transforming reactive data without duplicating it:

- **`Computed<T>`**: a lazy, memoized value derived from one or more reactive sources.
- **`Binding<T>`**: a two-way read/write handle accepted by interactive controls like `TextField`, `Checkbox`, and `Slider`.
- **`Signal<T>`**: a read-only reactive view that hides whether a value came from a `State<T>`, `Computed<T>`, `Binding<T>`, or closure.

All three are **`Copy`** handles owned by the active `Scope`, so they move cleanly into closures and `elg!` blocks just like `State<T>`.

## Memoized Derivations with `Computed<T>` and `State::map`

When you only need to derive a value from a single `State<T>`, call `.map(...)` directly on the state. The closure receives `&T`, so you never clone the source collection just to compute a summary:

```rust
let todos = State::new(Vec::<Todo>::new());

let remaining = todos.map(|list| list.iter().filter(|t| !t.done).count());
let all_done = todos.map(|list| !list.is_empty() && list.iter().all(|t| t.done));
```

When a derived value combines multiple reactive handles, use `Computed::new` (or the free function `computed`):

```rust
#[component]
fn CheckoutSummary(
    items: State<Vec<LineItem>>,
    discount_pct: State<f32>,
    tax_rate: State<f32>,
) -> impl IntoView {
    let subtotal = items.map(|list| {
        list.iter().map(|item| item.unit_price * item.qty as f32).sum::<f32>()
    });

    let total = Computed::new(move || {
        let discounted = subtotal.get() * (1.0 - discount_pct.get() / 100.0);
        discounted * (1.0 + tax_rate.get())
    });

    elg! {
        VStack(alignment: .leading, spacing: 6) {
            Text("Subtotal: ${subtotal:.2}")
            Text("Total: ${total:.2}").font(.headline)
        }
    }
}
```

### Why `Computed<T>` Beats Recomputing in Every View

`Computed<T>` is both **lazy** and **memoized**:

1. **Lazy evaluation:** If a `Computed<T>` is never read (for example, it sits inside a hidden `if` branch), its closure does not run.
2. **Cached result:** Reading a `Computed<T>` multiple times between writes returns the cached value without re-running the closure.
3. **Equality cut-off:** Because `Computed::new` requires `T: PartialEq`, it compares the newly computed value against the previous cached value. If the result did not change, downstream views and effects are **not** notified.

For example, suppose `is_long_list = todos.map(|list| list.len() > 20)`. Adding a 22nd item re-evaluates `is_long_list`, sees `true == true`, and stops propagation immediately. Nothing observing `is_long_list` wakes up.

If your derived type does not implement `PartialEq`, use `Computed::new_always(move || ...)`, which skips the equality check and notifies dependents whenever an upstream dependency changes.

> **TIP**
> values">
> Just like `State<T>`, `Computed<T>` supports `.read()` (returning `ReadRef<T>`), `.with(|v| ...)`, `.peek()`, and `.peek_with(|v| ...)`. If a `Computed<Vec<FilteredItem>>` produces a filtered list, pass it directly to `ForEach` or inspect it with `.read()` to avoid cloning the vector.

## Two-Way Data Flow with `Binding<T>`

Interactive controls (`TextField`, `TextArea`, `Toggle`, `Checkbox`, `Slider`, `Stepper`, `Picker`, `ColorPicker`, and sheets or popovers) accept `impl IntoBinding<T>`. Whenever a `State<T>` already matches the control's value type, pass the `State<T>` directly and it converts automatically:

```rust
let draft = State::new(String::new());
let auto_save = State::new(true);

elg! {
    VStack(alignment: .leading, spacing: 10) {
        TextField("Project name", draft)
        Toggle("Auto-save changes", auto_save)
    }
}
```

When a control needs to edit a **projection** of your state, such as one field of a struct, one item inside a `Vec<T>`, or a unit-converted value, build a custom `Binding::new(getter, setter)`:

```rust
#[component]
fn TodoRow(id: i64, title: String, todos: State<Vec<Todo>>) -> impl IntoView {
    let done = Binding::new(
        move || todos.read().iter().any(|t| t.id == id && t.done),
        move |checked| {
            if let Some(todo) = todos.write().iter_mut().find(|t| t.id == id) {
                todo.done = checked;
            }
        },
    );

    elg! {
        Checkbox(title, done)
    }
}
```

Here, `TodoRow` does not own a duplicate `State<bool>` that could drift out of sync with `todos`. Toggling the `Checkbox` calls the setter, mutates the matching item inside `todos`, and every subscriber reading `todos` (such as a remaining-count `Computed<usize>`) updates automatically.

### Transforming Values Inside a `Binding<T>`

`Binding::new` is also ideal for presenting a value in one unit while storing it in another, or clamping user input before writing it back:

```rust
// Stored as 0.0..=1.0 internally, edited as 0.0..=100.0 percentage in a Slider:
let opacity = State::new(0.75_f32);

let opacity_percent = Binding::new(
    move || opacity.get() * 100.0,
    move |pct| opacity.set((pct / 100.0).clamp(0.0, 1.0)),
);

elg! {
    Slider(opacity_percent, min: 0.0, max: 100.0)
}
```

### Helper Constructors on `Binding<T>`

- **`state.binding()`**: converts a `State<T>` into a `Binding<T>` explicitly (useful when a reusable component prop has type `Binding<T>`).
- **`Binding::read_only(getter)`**: creates a binding whose reads are reactive and whose writes are ignored, handy for disabled previews or read-only document modes.
- **`Binding::constant(value)`**: wraps a fixed value in a `Binding<T>` for previews, demos, or unit tests.
- **`binding.update(|val| ...)`**: reads the current value, mutates it in your closure, and writes the result back through the setter.

## Read-Only Reactive Props with `Signal<T>` and `Prop<T>`

When designing reusable components, you often want a child to *read* a reactive value without granting it write access to the parent's `State<T>`. Elegance provides two ergonomic ways to express read-only reactivity:

1. **`Prop<T>` (preferred for `#[component]` parameters):** Mark a component parameter as `Prop<T>` and callers can pass a plain literal, a `State<T>`, a `Computed<T>`, a `Binding<T>`, a `Signal<T>`, or a closure. See [Components & In-Place Updates](../views/components.md) for details.
2. **`Signal<T>` (a `Copy` read-only handle):** When you want a lightweight, `Copy`, type-erased read-only handle inside a helper struct, model, or closure, create a `Signal<T>` with `Signal::new(move || ...)` or `Signal::constant(val)`.

```rust
let count = State::new(0_i32);
let is_even = count.map(|n| n % 2 == 0);

// Erase the source (State, Computed, or closure) behind a read-only Signal<String>:
let badge_text = Signal::new(move || {
    if is_even.get() {
        format!("{} (even)", count.get())
    } else {
        format!("{} (odd)", count.get())
    }
});
```

## Choosing the Right Primitive

### Reactive Handle Comparison

| Option | Type | Description |
| --- | --- | --- |
| `State<T>` | `Read + Write (source of truth)` | Owns mutable data in the reactive arena. Use for local component state and shared app models. |
| `Computed<T>` | `Read-only (lazy + memoized)` | Caches a derived value and stops downstream updates when the computed result is equal to the previous one. |
| `Binding<T>` | `Read + Write (projection)` | Pairs a reactive getter and setter. Pass to controls or child components that edit a parent-owned slice of state. |
| `Signal<T>` | `Read-only (type-erased handle)` | Copy handle wrapping any reactive getter without exposing write access. |

> **WARNING**
> closures pure">
> A `Computed<T>` closure may run lazily whenever a subscriber reads it. Do not perform I/O, mutate other `State<T>` handles, or launch timers inside `Computed::new`. Put side effects inside `effect`, `.on_change`, or `.task` instead.

## Next Steps

- Run side effects, debounce user input with timers, and fetch remote data cleanly in [Effects, Timers & Async Tasks](effects-timers-and-tasks.md).
- Share models or services deep down the view tree without prop drilling in [Passing Data with the Environment](environment.md).

### Derived State & Binding APIs

- [`Computed`](../../reference/state.md) (struct): Lazily evaluated, memoized derived reactive value.
- [`Binding`](../../reference/state.md) (struct): Two-way getter/setter handle accepted by interactive controls.
- [`Signal`](../../reference/state.md) (struct): Read-only Copy reactive handle built from a state, computed, binding, or closure.
- [`State`](../../reference/state.md) (struct): Source-of-truth reactive state with .map() and .binding() helpers.
