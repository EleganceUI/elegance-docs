# Managing Local State

> Store mutable reactive values with Copy State<T> handles, read and mutate collections efficiently, batch related writes, and understand scoped state lifetimes.

Elegance tracks reactive dependencies at the level of individual reads. When you update a `State<T>`, Elegance does not rebuild your component function or diff a virtual tree. Instead, it notifies only the specific text nodes, modifiers, `Computed<T>` values, effects, or `if` and `ForEach` branches that actually read that handle.

## Live Demo: Reactive Todos

Try adding items, checking them off, and deleting them below. The input field, task list, remaining count, and empty-state popover are all driven by local `State<T>` handles inside a single root component.

> **Live Example: Reactive Todos** (`cargo run -p eleganceui-examples --example todos`): Local State<Vec<Todo>> and State<String> handles drive the input field, keyed ForEach list, derived remaining counter, and empty-state popover.

## Why `State<T>` Is `Copy`

In Rust UI code, event handlers and closures are everywhere: a button click, a keyboard shortcut, a hover handler, and a reactive text interpolation may all need access to the same piece of state. Wrapping values in `Rc<RefCell<T>>` and cloning handles before every closure quickly turns view code into boilerplate.

Elegance avoids that friction by storing the underlying value in a thread-local reactive arena owned by the active `Scope`. The `State<T>` value you hold is a tiny, `Copy` handle pointing into that arena. You can capture it in as many `move ||` closures as you like without calling `.clone()`:

```rust
#[component]
fn Counter() -> impl IntoView {
    let mut count = State::new(0_i32);
    let step = State::new(1_i32);

    elg! {
        VStack(alignment: .leading, spacing: 12) {
            Text("Count: {count}").font(.title)

            HStack(spacing: 8) {
                Button("Decrement", move || count -= step.get())
                Button("Increment", move || count += step.get())
                Button("Reset", move || count.set(0))
            }
        }
        .padding(20)
    }
}
```

Notice that `count` and `step` are moved into all three button closures and interpolated into `Text("Count: {count}")`. Because `State<T>` implements `Copy`, every closure gets its own copy of the lightweight handle pointing at the same stored value.

## Reading State: `.get()`, `.read()`, `.with()`, and `.peek()`

Choosing the right read method keeps both performance and reactivity predictable:

- **`.get()`** clones and returns `T` (requires `T: Clone`) and subscribes the current reactive context (an `effect`, `Computed<T>`, or reactive view property). Great for numbers, booleans, enums, and small strings.
- **`.read()`** returns a `ReadRef<T>` guard that dereferences to `&T` without cloning, while still subscribing the current reactive context. Prefer `.read()` for `Vec<T>`, `HashMap`, or larger structs when you only need to inspect a field or length.
- **`.with(|val| ...)`** borrows `&T` for the duration of a closure, tracks the dependency, and returns the closure's result. Handy when you want a borrowed check without keeping a `ReadRef<T>` guard in scope.
- **`.peek()`** and **`.peek_with(|val| ...)`** read the current value **without** subscribing. Use these inside event handlers or effects when you need the latest value at that moment but do not want future changes to re-trigger the current computation.

```rust
let todos = State::new(Vec::<Todo>::new());

// Reactive check without cloning the whole Vec:
let is_empty = move || todos.read().is_empty();

// Tracked single-field extraction:
let first_title = move || {
    todos.with(|list| list.first().map(|t| t.title.clone()).unwrap_or_default())
};
```

> **WARNING**
> before mutating the same State<T>">
> `State::read()` holds a shared borrow of the underlying slot until the `ReadRef<T>` is dropped. Calling `.set()` or `.write()` on the same `State<T>` while a `ReadRef<T>` is still alive triggers a borrow conflict. Scope your reads tightly, or use `.get()` / `.with(...)` before writing.

## Mutating State: `.set()`, `.write()`, `.update()`, and Helpers

How you write to a `State<T>` determines whether subscribers are notified and whether you avoid unnecessary clones:

```rust
let mut count = State::new(0_i32);
let enabled = State::new(false);
let todos = State::new(Vec::<Todo>::new());

// Replace a value (skips notification if T: PartialEq and value is unchanged):
let reset = move || count.set(0);

// Ergonomic shortcuts for bool and numeric states:
let flip = move || enabled.toggle();
let bump = move || count += 1;

// Mutate a collection in place without cloning the Vec:
let add_todo = move || {
    todos.write().push(Todo {
        id: next_id(),
        title: "Write docs".into(),
        done: false,
    });
};

// Closure-based in-place mutation:
let clear_done = move || {
    todos.update(|list| list.retain(|t| !t.done));
};
```

### Key State<T> Methods

| Option | Type | Description |
| --- | --- | --- |
| `State::new(value)` | `T -> State<T>` | Allocates reactive state owned by the active Scope and returns a Copy handle. |
| `.get()` | `T (where T: Clone)` | Clones the current value and registers a reactive dependency in the active tracking context. |
| `.read() / .with(f)` | `ReadRef<T> / R` | Borrows &T without cloning and subscribes to future changes. |
| `.peek() / .peek_with(f)` | `T / R` | Reads the value without registering a reactive dependency. |
| `.set(value)` | `T (where T: PartialEq)` | Replaces the value and notifies subscribers only when the new value differs from the old one. |
| `.set_unconditional(value)` | `T` | Replaces the value and notifies subscribers even if T does not implement PartialEq or equals the old value. |
| `.write() / .update(f)` | `WriteRef<T> / FnOnce(&mut T)` | Mutates the stored value in place and notifies subscribers when the guard drops or the closure returns. |
| `.toggle()` | `State<bool>` | Flips a boolean state between true and false and notifies subscribers. |
| `.map(f)` | `Fn(&T) -> R -> Computed<R>` | Creates a memoized Computed<R> derived from this state. |
| `.binding()` | `Binding<T>` | Creates an explicit two-way Binding<T> backed by this state. |

Notice the subtle difference between `.set()` and `.write()`: `.set(new_val)` checks `PartialEq` and avoids waking subscribers if nothing changed, while `.write()` and `.update()` always notify subscribers when the mutation finishes because they cannot assume what changed inside `&mut T`.

## Coalescing Multiple Writes with `batch`

When a single user action updates several related `State<T>` handles, downstream effects might otherwise react to half-updated intermediate states. Wrapping related writes in `batch(|| ...)` defers effect execution until the outermost `batch` block finishes, so every observer sees one consistent snapshot:

```rust
let save_form = move || {
    batch(move || {
        status.set(SaveStatus::Saved);
        dirty.set(false);
        last_saved_title.set(draft_title.peek());
    });
};
```

Batches nest safely: if a helper function called inside `batch` also uses `batch`, effects flush once when the outermost batch returns. Note that Elegance automatically defers effects during event dispatch and layout passes as well, while explicit `batch` guarantees atomicity whenever you mutate state inside timers, async task callbacks, or tests.

## State Lifetimes, Scopes, and `without_scope`

Every `State::new` call attaches its storage to the currently active reactive `Scope`. When you call `State::new` inside a `#[component]` body, a `ForEach` row, an `if` branch, or a popover builder, Elegance owns that state in the view's scope and disposes it automatically when the view unmounts.

During [in-place component updates](../views/components.md), Elegance preserves your local `State::new` values automatically by matching each call to its source location. That means updating a `ForEach` row's props keeps its internal hover or edit state alive without flickering or losing focus.

> **WARNING: Avoid calling State::new inside click handlers**
> Create `State<T>` handles while building your view, not inside button callbacks or pointer handlers. An event handler does not run inside your component's mount scope, so state created there cannot be tied cleanly to the view's lifetime.

Occasionally you need reactive state that outlives any individual view, such as an application-wide image cache or a model owned by a non-view struct. Allocate it with `without_scope` and release it in `Drop` with `.dispose()`:

```rust
struct SessionStore {
    current_user: State<Option<User>>,
}

impl SessionStore {
    fn new() -> Self {
        let current_user = without_scope(|| State::new(None));
        Self { current_user }
    }
}

impl Drop for SessionStore {
    fn drop(&mut self) {
        self.current_user.dispose();
    }
}
```

If code ever holds a handle whose scope has already ended, `state.is_alive()` returns `false`, writes are safely ignored, and reads fail cleanly instead of causing undefined behavior.

## Next Steps

- Learn how to derive cached values and build two-way control projections in [Derived State & Bindings](derived-and-bindings.md).
- React to state changes with side effects, timers, and cancellable background work in [Effects, Timers & Async Tasks](effects-timers-and-tasks.md).

### Local State APIs

- [`State`](../../reference/state.md) (struct): Scoped Copy handle to mutable reactive state.
- [`ReadRef`](../../reference/state.md) (struct): Borrowed read guard returned by State::read and Computed::read.
- [`WriteRef`](../../reference/state.md) (struct): Mutable guard returned by State::write that notifies subscribers on drop.
- [`batch`](../../reference/state.md) (fn): Holds back scheduled effects until the outermost batch completes.
- [`Scope`](../../reference/state.md) (struct): Lifetime owner for reactive State, Computed, effects, and timers.
- [`without_scope`](../../reference/state.md) (fn): Allocates reactive handles outside any view scope for manual disposal.
