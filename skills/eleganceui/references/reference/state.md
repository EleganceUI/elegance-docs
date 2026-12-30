# Elegance API Reference: State & Reactivity

> Fine-grained Copy state handles, two-way bindings, derived computed values, effects, and reactive scopes.
> 32 public symbols.

## after

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::after;` | **Crate:** `elg-reactive`
- **Summary:** Runs action once, seconds from now, at the first timer pass at or after that time.

```rust
pub fn after(seconds: f64, action: impl FnMut() + 'static) -> Timer
```

## BackgroundFuture

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::BackgroundFuture;` | **Crate:** `elg-ui`
- **Summary:** Future returned by TaskContext::background, resolving on the UI thread when background work completes.

```rust
pub struct BackgroundFuture<R> { /* private fields */ }
```

## batch

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::batch;` | **Crate:** `elg-reactive`
- **Summary:** Runs f at once and holds back the effects it schedules until the outermost batch ends, then flushes if that is allowed.

```rust
pub fn batch<R>(f: impl FnOnce() -> R) -> R
```

## Binding

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Binding;` | **Crate:** `elg-reactive`
- **Summary:** A read-write view of a value: a getter and a setter.

```rust
pub struct Binding<T: 'static> { /* private fields */ }
```

**Methods:**
- `pub fn new(getter: impl Fn() -> T + 'static, setter: impl Fn(T) + 'static) -> Self` - A binding made of a getter and a setter.
- `pub fn get(&self) -> T` - Reads through the getter.
- `pub fn set(&self, value: T)` - Writes through the setter. Does nothing once the scope that made the binding has ended.
- `pub fn dispose(self)` - Ends this binding ahead of its scope (or frees one made with `without_scope`).
- `pub fn is_alive(&self) -> bool` - Whether this binding has not been disposed of.
- `pub fn read_only(getter: impl Fn() -> T + 'static) -> Self` - A binding that reads through `getter` and ignores writes.
- `pub fn update(&self, f: impl FnOnce(&mut T))` - Reads, changes in place and writes back: `binding.update(|value| value.push(1))`. The three steps are not atomic.
- `pub fn constant(value: T) -> Self` - A binding that always reads `value` and ignores writes.

## computed

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::computed;` | **Crate:** `elg-reactive`
- **Summary:** A value computed from other state, kept until what it read changes: let doubled = computed(move || count.get() * 2);

```rust
pub fn computed<T: PartialEq + 'static>(
    function: impl Fn() -> T + 'static,
) -> Computed<T>
```

## Computed

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Computed;` | **Crate:** `elg-reactive`
- **Summary:** A value derived from other reactive values.

```rust
pub struct Computed<T: 'static> { /* private fields */ }
```

**Methods:**
- `pub fn dispose(self)` - Ends this computed value ahead of its scope (or frees one made with `without_scope`).
- `pub fn is_alive(&self) -> bool` - Whether this computed value has not been disposed of.
- `pub fn new_always(function: impl Fn() -> T + 'static) -> Self` - A computed value that counts as changed whenever it recomputes, even to an equal value. Use it for types that cannot be compared.
- `pub fn with<R>(&self, f: impl FnOnce(&T) -> R) -> R` - Reads the value through `f`, depending on it. Rethrows what the function panicked with.
- `pub fn peek_with<R>(&self, f: impl FnOnce(&T) -> R) -> R` - Reads the value through `f` without depending on it.
- `pub fn read(&self) -> ReadRef<T>` - The value held by reference, depending on it. Rethrows what the function panicked with. The guard stays valid when the value is computed again.
- `pub fn new(function: impl Fn() -> T + 'static) -> Self` - A computed value of `function`. It counts as changed only when it recomputes to a value that differs from the previous one.
- `pub fn get(&self) -> T` - A copy of the value, depending on it.
- `pub fn peek(&self) -> T` - A copy of the value without depending on it.

## effect

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::effect;` | **Crate:** `elg-reactive`
- **Summary:** Starts an effect owned by the current scope: it runs now, and again after a flush whenever something it read changed.

```rust
pub fn effect(f: impl FnMut() + 'static)
```

## every

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::every;` | **Crate:** `elg-reactive`
- **Summary:** Runs action every seconds.

```rust
pub fn every(seconds: f64, action: impl FnMut() + 'static) -> Timer
```

## is_tracking

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::is_tracking;` | **Crate:** `elg-reactive`
- **Summary:** Whether what is read now is tracked: an effect, a computed value or a Tracker is running, and this is not in untrack.

```rust
pub fn is_tracking() -> bool
```

## ItemKey

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::ItemKey;` | **Crate:** `elg-ui`
- **Summary:** What names an item among the others: a number or a text.

```rust
pub enum ItemKey {
    Number(i64),
    Text(String),
}
```

**Variants:**
- `Number(i64)`
- `Text(String)`

## KeptStates

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::KeptStates;` | **Crate:** `elg-reactive`
- **Summary:** The states of a body that runs again, such as that of a view: what State::new makes while run runs the body is kept here, and the next run gets each state back where it makes one at the same place in the source, of the same type and as many states of that type into the run.

```rust
pub struct KeptStates { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self` - No states yet. They end with this, and with its clones.
- `pub fn run<R>(&self, body: impl FnOnce() -> R) -> R` - Runs `body`, whose states are kept here: those it makes where the last run made them are given back. Those the last run made and this one does not are ended once it is over, if it ends well.

## ObservedValue

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::ObservedValue;` | **Crate:** `elg-ui`
- **Summary:** A value or reactive source whose changes can be observed by LifecycleExt::on_change, LifecycleExt::task_id, and Placement::id.

```rust
pub trait ObservedValue
```

**Methods:**
- `fn into_observed_prop(self) -> Prop<Self::Value>`

## on_scope_end

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::on_scope_end;` | **Crate:** `elg-reactive`
- **Summary:** Registers cleanup with the current scope, if there is one.

```rust
pub fn on_scope_end(cleanup: impl FnOnce() + 'static) -> bool
```

## OnChangeOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::OnChangeOptions;` | **Crate:** `elg-ui`
- **Summary:** Options for LifecycleExt::on_change_with.

```rust
pub struct OnChangeOptions {
    pub initial: bool,
}
```

**Fields:**
- `initial: bool`: When true, runs the action once on mount with `(initial, initial)`.

**Methods:**
- `pub fn initial(self, initial: bool) -> Self` - Runs the action once on mount with the initial value as both `old` and `new`.

## ReadRef

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ReadRef;` | **Crate:** `elg-reactive`
- **Summary:** A value held by reference, from State::read or Computed::read.

```rust
pub struct ReadRef<T: 'static> { /* private fields */ }
```

## Scope

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Scope;` | **Crate:** `elg-reactive`
- **Summary:** The owner of effects, timers and cleanup actions.

```rust
pub struct Scope { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self` - An empty scope.
- `pub fn enter(&self) -> ScopeGuard` - Makes this the current scope: effects and timers created while the guard lives belong to it.
- `pub fn run<R>(&self, f: impl FnOnce() -> R) -> R` - Runs `f` with this scope current.
- `pub fn on_end(&self, cleanup: impl FnOnce() + 'static)` - Adds an action to run when the scope ends, before the actions added earlier.

## ScopeGuard

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ScopeGuard;` | **Crate:** `elg-reactive`

```rust
pub struct ScopeGuard { /* private fields */ }
```

## ScopeRef

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ScopeRef;` | **Crate:** `elg-reactive`
- **Summary:** Makes a scope current until dropped.

```rust
pub struct ScopeRef { /* private fields */ }
```

**Methods:**
- `pub fn run<R>(&self, f: impl FnOnce() -> R) -> Option<R>` - Runs `f` with the scope current, if it is still there; none when it has ended.

## Signal

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Signal;` | **Crate:** `elg-reactive`
- **Summary:** A read-only view of a value, made from a state, binding, computed value or closure.

```rust
pub struct Signal<T: 'static> { /* private fields */ }
```

**Methods:**
- `pub fn new(getter: impl Fn() -> T + 'static) -> Self` - A signal that calls `getter` on every read.
- `pub fn dispose(self)` - Ends this signal ahead of its scope (or frees one made with `without_scope`).
- `pub fn is_alive(&self) -> bool` - Whether this signal has not been disposed of.
- `pub fn get(&self) -> T` - Reads the value.
- `pub fn constant(value: T) -> Self` - A signal that always reads `value`.

## State

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::State;` | **Crate:** `elg-reactive`
- **Summary:** A reactive value.

```rust
pub struct State<T: 'static> { /* private fields */ }
```

**Methods:**
- `pub fn binding(&self) -> Binding<T>` - A binding that reads this state (depending on it) and writes it with `State::set`.
- `pub fn new(value: T) -> Self` - A new state holding `value`; or, while a body whose states are kept runs again (a view's, see `KeptStates`), the state it made here before, which keeps its value.
- `pub fn dispose(self)` - Ends the state now instead of when its scope ends. It and every copy of it are stale after this: reads are a usage error and writes do nothing. For a state made with `without_scope`, which no scope ends.
- `pub fn is_alive(&self) -> bool` - Whether the state is still there: its scope has not ended and it was not disposed.
- `pub fn read(&self) -> ReadRef<T>` - The value held by reference, depending on it: `todos.read().is_empty()`, `*count.read()`. Drop the guard before writing the state.
- `pub fn write(&self) -> WriteRef<T>` - The value held for changing: `*count.write() += 1`, `todos.write().push(todo)`. What read the state is told it changed when the guard is dropped, whether or not the value differs. A write while the value is held by `read` or `with` is a usage error, and so is one through a state that is not there any more.
- `pub fn map<R: PartialEq + 'static>(&self, f: impl Fn(&T) -> R + 'static) -> Computed<R>` - A value derived from this state, computed again when it changes: `.disabled(draft.map(String::is_empty))`.
- `pub fn with<R>(&self, f: impl FnOnce(&T) -> R) -> R` - Reads the value through `f`, depending on it.
- `pub fn peek_with<R>(&self, f: impl FnOnce(&T) -> R) -> R` - Reads the value through `f` without depending on it.
- `pub fn update(&self, f: impl FnOnce(&mut T))` - Changes the value in place. Always counts as a change, even if `f` changes nothing. If `f` panics the change is not announced.
- `pub fn set_unconditional(&self, value: T)` - Replaces the value and counts it as a change whether or not it differs. For types that cannot be compared; see `set` otherwise.
- `pub fn get(&self) -> T` - A copy of the value, depending on it.
- `pub fn peek(&self) -> T` - A copy of the value without depending on it.
- `pub fn toggle(&self)` - Flips a `bool`, or anything with `!`.
- `pub fn set(&self, value: T)` - Replaces the value. Counts as a change only when the new value differs from the old one.

## TaskContext

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TaskContext;` | **Crate:** `elg-ui`
- **Summary:** Context handed to a .task or .task_id closure when the task starts on the UI thread.

```rust
pub struct TaskContext { /* private fields */ }
```

**Methods:**
- `pub fn token(&self) -> TaskToken` - A `Send + Sync` cancellation token for passing to background work.
- `pub fn handle(&self) -> TaskHandle` - A UI-thread handle that can cancel this task execution from callbacks or child views.
- `pub fn is_cancelled(&self) -> bool` - Whether this task execution has already been cancelled.
- `pub fn cancel(&self)` - Cancels this task execution immediately.
- `pub fn on_cancel(&self, cleanup: impl FnOnce() + 'static)` - Registers a UI-thread cleanup callback that runs when this task is cancelled (on disappear, key change, or `Self::cancel`). Runs immediately if already cancelled.
- `pub fn spawn<R: Send + 'static>( &self, work: impl FnOnce(TaskToken) -> R + Send + 'static, then: impl FnOnce(R) + 'static, )` - Runs `work` off the UI thread (on a shared worker pool on desktop, or asynchronously via the UI task queue on platforms without threads such as WebAssembly) and delivers its result to `then` on the UI thread if this task has not been cancelled.
- `pub fn spawn_future(&self, future: impl Future<Output = ()> + 'static)` - Spawns a `!Send` future on the UI thread driven through Elegance's UI task queue.
- `pub fn background<R: Send + 'static>( &self, work: impl FnOnce(TaskToken) -> R + Send + 'static, ) -> BackgroundFuture<R>` - Starts `work` on the background worker pool (or UI task queue on WebAssembly) and returns a future that resolves with its output on the UI thread.

## TaskHandle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TaskHandle;` | **Crate:** `elg-ui`
- **Summary:** A UI-thread handle to one execution of a view task, allowing manual cancellation or inspection.

```rust
pub struct TaskHandle { /* private fields */ }
```

**Methods:**
- `pub fn cancel(&self)` - Cancels this task execution immediately: marks its token cancelled, runs registered `on_cancel` hooks, drops pending completions and local futures, and ends its reactive scope.
- `pub fn is_cancelled(&self) -> bool` - Whether this task execution has been cancelled.
- `pub fn token(&self) -> TaskToken` - Returns a `Send + Sync` cancellation token for passing into background closures.

## TaskToken

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TaskToken;` | **Crate:** `elg-ui`
- **Summary:** A thread-safe cancellation token shared with background work started by a view task.

```rust
pub struct TaskToken { /* private fields */ }
```

**Methods:**
- `pub fn is_cancelled(&self) -> bool` - Whether the task has been cancelled (manually, by a key change, or because the view disappeared).
- `pub fn cancel(&self)` - Marks the token cancelled. Cooperative background code checks `Self::is_cancelled` to stop early.

## Timer

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Timer;` | **Crate:** `elg-reactive`
- **Summary:** A handle to a started timer.

```rust
pub struct Timer { /* private fields */ }
```

**Methods:**
- `pub fn cancel(&self)` - Stops the timer. Does nothing if it already stopped.
- `pub fn active(&self) -> bool` - Whether the timer can still run.

## tracker

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::tracker;` | **Crate:** `elg-reactive`
- **Summary:** Starts a tracker owned by the current scope, which calls changed after something it read changed.

```rust
pub fn tracker(changed: impl FnMut() + 'static) -> Tracker
```

## Tracker

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Tracker;` | **Crate:** `elg-reactive`
- **Summary:** A place to read state in, on demand: what Tracker::track reads is what the tracker depends on, and once any of it changes, the tracker tells that, once, and depends on nothing until it is asked to track again.

```rust
pub struct Tracker { /* private fields */ }
```

**Methods:**
- `pub fn track<R>(&self, f: impl FnOnce() -> R) -> R` - Runs `f` and returns what it returns, and depends on what it reads, instead of on what it read the last time.
- `pub fn track_also<R>(&self, f: impl FnOnce() -> R) -> R` - Runs `f` and returns what it returns, and depends on what it reads as well as on what it read before: for what is worked out in several steps that are all kept.

## Transaction

- **Kind:** `type` | **Import:** `use eleganceui::prelude::Transaction;` | **Crate:** `elg-reactive`
- **Summary:** An opaque token that effects scheduled inside a transaction carry, such as an animation.

```rust
pub type Transaction = Rc<dyn Any>;
```

## untrack

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::untrack;` | **Crate:** `elg-reactive`
- **Summary:** Runs f without making the running effect or computed value depend on what f reads.

```rust
pub fn untrack<R>(f: impl FnOnce() -> R) -> R
```

## Watch

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Watch;` | **Crate:** `elg-ui`
- **Summary:** A value that a function gives.

```rust
pub struct Watch<F>(pub F);
```

## when

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::when;` | **Crate:** `elg-ui`
- **Summary:** content while shown is true, and nothing while it is not.

```rust
pub fn when(shown: impl IntoProp<bool>, content: impl IntoView) -> View
```

## without_scope

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::without_scope;` | **Crate:** `elg-reactive`
- **Summary:** Runs f with no scope current: what it makes with State::new and the like belongs to no view, and lasts until it is disposed of or the thread ends.

```rust
pub fn without_scope<R>(f: impl FnOnce() -> R) -> R
```

## WriteRef

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::WriteRef;` | **Crate:** `elg-reactive`
- **Summary:** A value of a state held for changing, from State::write: what read the state is told it changed when the guard is dropped, whether or not the value differs.

```rust
pub struct WriteRef<T: 'static> { /* private fields */ }
```
