# Effects, Timers & Async Tasks

> Run reactive side effects with effect and untrack, schedule auto-cancelling timers with after and every, observe view lifecycle hooks, and run cancellable background work with .task and .task_id.

Reactive state and `Computed<T>` values describe *what* your UI displays. Eventually, every real app also needs to interact with the outside world: persisting settings when a toggle changes, dismissing a toast notification after a few seconds, polling a device, or loading data from disk or the network without blocking the UI thread.

Elegance ties every effect, timer, and async task to a **scoped lifetime**. When a view unmounts (or when a task's key changes), Elegance cancels pending timers and background work automatically so stale callbacks never write into dead state.

## Reactive Side Effects with `effect` and `untrack`

`effect(move || ...)` runs its closure immediately and tracks every reactive handle read during execution. Whenever any tracked dependency changes, Elegance re-runs the closure on the next reactive flush.

Because effects are owned by the active `Scope`, an effect created inside a `#[component]` stops running the moment that component unmounts:

```rust
#[component]
fn DocumentEditor(title: State<String>) -> impl IntoView {
    let window = Environment::<WindowKey>::new().get();

    effect(move || {
        let current = title.get();
        window.set_title(format!("{current} - Notes"));
    });

    elg! {
        TextField("Document title", title)
    }
}
```

### Reading Without Subscribing: `untrack`

Sometimes an effect needs to read a secondary value for logging, formatting, or comparison without re-running every time that secondary value changes. Wrap the non-tracked read in `untrack(|| ...)` (or use `.peek()` on a single handle):

```rust
effect(move || {
    let selected_id = selected_item.get(); // tracked: re-runs when selection changes
    let filters = untrack(|| active_filters.get()); // not tracked
    record_analytics_selection(selected_id, &filters);
});
```

A helper that is called from both kinds of place can ask `is_tracking()`, which is true while an effect or a computed value is recording what it reads.

### Registering Custom Cleanup with `on_scope_end`

If a component allocates a non-reactive resource (such as a subscription handle or observer registration), call `on_scope_end(move || ...)` inside the component body so cleanup runs automatically when the scope ends.

> **TIP: Prefer .on_change for observing a single value on a view**
> When you want both the previous and new values of a single reactive handle (for instance, to trigger an action only when a selection changes), `.on_change(value, move |old, new| ...)` from `LifecycleExt` is often clearer than a bare `effect`. Add `initial: true` in `elg!` (or use `.on_change_with(..., |o| o.initial(true))`) if you also want the callback to fire once when the view mounts.

## Scoped Timers: `after`, `every`, and `Timer`

Elegance provides two lightweight timers backed by the app's frame and event clock:

- **`after(seconds, action)`**: runs `action` once after `seconds` (`f64`).
- **`every(seconds, action)`**: runs `action` repeatedly every `seconds` (`f64`).

Both return a `Timer` handle (`Copy`-free, cheap handle with `.cancel()` and `.active()`) and register themselves with the active `Scope`. If the owning view unmounts before the timer fires, Elegance cancels it automatically.

Here is a practical debounced search pattern that cancels the previous pending timer whenever the query changes:

```rust
#[component]
fn SearchBar(search_term: State<String>) -> impl IntoView {
    let query = State::new(String::new());
    let pending: std::rc::Rc<std::cell::RefCell<Option<Timer>>> = Default::default();

    elg! {
        TextField("Search packages...", query)
            .on_change(query, move |_old, next| {
                if let Some(prev) = pending.borrow_mut().take() {
                    prev.cancel();
                }

                let next = next.clone();
                let timer = after(0.25, move || search_term.set(next.clone()));
                *pending.borrow_mut() = Some(timer);
            })
    }
}
```

And here is a toast banner that dismisses itself on appear:

```rust
elg! {
    Text("Changes saved")
        .padding(horizontal: 14, vertical: 8)
        .on_appear(move || {
            after(2.5, move || show_toast.set(false));
        })
}
```

## View-Scoped Background & Async Work: `.task` and `.task_id`

Never block the UI thread with file I/O, database queries, image processing, or HTTP requests. Instead, attach `.task(|ctx| ...)` or `.task_id(key, |ctx| ...)` (`LifecycleExt`) directly to the view that displays the data:

- **`.task(move |ctx| ...)`** starts when the view appears and cancels automatically when the view disappears.
- **`.task_id(key, move |ctx| ...)`** watches a reactive `key` (any `State<T>`, `Computed<T>`, or `Prop<T>` implementing `PartialEq`). Whenever `key` changes, Elegance **cancels the in-flight execution** and starts a fresh one for the new key.

This completely eliminates race conditions where a slow response for User A arrives after the user already clicked User B.

### Running Blocking Work Off the UI Thread with `ctx.spawn`

`ctx.spawn(work, then)` runs `work` on a background worker thread (passing a thread-safe `TaskToken`), and delivers the result to `then` back on the UI thread. Because `then` runs on the UI thread, it can capture `State<T>` handles directly. If the task was cancelled before `work` finishes, `then` is dropped without ever running:

```rust
#[component]
fn UserProfile(user_id: State<u64>) -> impl IntoView {
    let profile = State::new(None::<Result<Profile, String>>);

    elg! {
        VStack(alignment: .leading, spacing: 10) {
            match profile.get() {
                None => Progress(),
                Some(Ok(p)) => VStack(alignment: .leading, spacing: 4) {
                    Text(p.display_name).font(.title2)
                    Text(p.bio).foreground_style(.secondary)
                },
                Some(Err(msg)) => Text("Could not load profile: {msg}").foreground_style(.danger),
            }
        }
        .task_id(user_id, move |ctx| {
            let id = user_id.peek();
            profile.set(None);

            ctx.spawn(
                move |token| fetch_profile_blocking(id, &token),
                move |result| profile.set(Some(result)),
            );
        })
    }
}
```

Inside `fetch_profile_blocking`, long-running loops can check `token.is_cancelled()` cooperatively to stop early instead of doing wasted work.

### Composing Multi-Step Async Flows with `ctx.spawn_future` and `ctx.background`

When a workflow has several sequential stages (for example: check cache, fetch metadata, then fetch details), nesting callbacks gets messy. Use `ctx.spawn_future(async move { ... })` to run a local `!Send` future on the UI executor, and `ctx.background(|token| ...).await` to offload individual blocking steps:

```rust
elg! {
    // ReportView derives LifecycleExt
    ReportView(report: report)
        .task_id(report_id, move |ctx| {
            let id = report_id.peek();
            let bg = ctx.clone();

            ctx.spawn_future(async move {
                loading.set(true);

                let raw = bg.background(move |token| load_report_bytes(id, &token)).await;
                if bg.is_cancelled() {
                    return;
                }

                let parsed = bg.background(move |token| parse_report(raw, &token)).await;
                report.set(Some(parsed));
                loading.set(false);
            });
        })
}
```

Because `spawn_future` runs on the UI thread, you can freely read and write `State<T>` between `.await` points. When the view disappears or `report_id` changes, Elegance drops the future automatically at its next suspension point and fires any `ctx.on_cancel(|| ...)` hooks.

### TaskContext Methods

| Option | Type | Description |
| --- | --- | --- |
| `ctx.spawn(work, then)` | `FnOnce(TaskToken) -> R + Send, FnOnce(R)` | Runs blocking work off the UI thread and invokes then on the UI thread unless cancelled. |
| `ctx.spawn_future(future)` | `impl Future<Output = ()> + 'static` | Drives a local async block on the UI thread; dropped automatically on cancellation. |
| `ctx.background(work)` | `FnOnce(TaskToken) -> R + Send -> BackgroundFuture<R>` | Returns a future that runs work off the UI thread and resolves back on the UI thread. |
| `ctx.token()` | `TaskToken` | Returns a Send + Sync cancellation token you can check with token.is_cancelled(). |
| `ctx.handle()` | `TaskHandle` | Returns a UI-thread handle allowing buttons or callbacks to cancel this run manually. |
| `ctx.is_cancelled() / ctx.cancel()` | `bool / ()` | Checks cancellation state or cancels the current execution immediately. |
| `ctx.on_cancel(cleanup)` | `impl FnOnce() + 'static` | Registers a UI-thread cleanup closure that runs when the task is cancelled or the view disappears. |

> **INFO: Desktop threads and WebAssembly**
> On desktop platforms, `ctx.spawn` and `ctx.background` execute on a shared background worker pool. On WebAssembly (`wasm32-unknown-unknown`), where standard OS threads are unavailable, Elegance schedules them asynchronously via the UI task queue. Keep web background steps short or use `elg-net` async fetching when targeting the browser; see [Deploying to the Web](../platform/web-and-wasm.md).

## View Lifecycle Modifiers

Alongside `.task` and `.task_id`, three focused modifiers tie actions to a view's mount lifecycle. The first two are in `LifecycleExt`, and `.id` is in `Placement`:

- **`.on_appear(move || ...)`**: runs once after the view mounts into the element tree.
- **`.on_disappear(move || ...)`**: runs when the view is removed from the tree.
- **`.id(key)`**: resets a view's element identity whenever `key` changes, unmounting the old subtree (cancelling its timers and tasks and clearing local `State<T>`) and mounting a fresh one.

## Next Steps

- Learn how to share services, configuration, and window handles down the tree in [Passing Data with the Environment](environment.md).
- Explore all lifecycle and layout modifiers in [View Modifiers & Chaining](../views/modifiers.md).

### Effects, Timers & Task APIs

- [`effect`](../../reference/state.md) (fn): Runs a closure immediately and re-runs it whenever tracked dependencies change.
- [`untrack`](../../reference/state.md) (fn): Reads reactive handles without registering dependencies in the current effect or computed.
- [`on_scope_end`](../../reference/state.md) (fn): Registers a cleanup closure to run when the active Scope ends.
- [`after`](../../reference/state.md) (fn): Schedules a one-shot scoped timer that cancels automatically on unmount.
- [`every`](../../reference/state.md) (fn): Schedules a repeating scoped timer that cancels automatically on unmount.
- [`Timer`](../../reference/state.md) (struct): Handle to a running timer supporting manual .cancel() and .active() checks.
- [`TaskContext`](../../reference/state.md) (struct): Launches cancellable background work and local futures inside .task and .task_id.
- [`TaskToken`](../../reference/state.md) (struct): Thread-safe cancellation token passed to background task closures.
- [`LifecycleExt`](../../reference/modifiers.md) (trait): Provides .on_appear, .on_disappear, .on_change, .task, and .task_id.
- [`Placement`](../../reference/modifiers.md) (trait): Provides .id, which ties the identity of a view to a key.
