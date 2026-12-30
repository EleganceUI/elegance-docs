# Headless Testing

> Test components, interactions, animations, clipboard, desktop dialogs, full apps, and optional offscreen pixels without a display using eleganceui::test.

Elegance ships a headless testing toolkit behind the `test-utils` Cargo feature (`eleganceui::test`, backed by the `elg-test` crate). Tests mount real view trees, execute real layout passes, dispatch real pointer and keyboard events, advance deterministic animation clocks, and inspect the real accessibility tree without opening an OS window, needing Xvfb, or requiring a GPU.

## Enabling `test-utils`

Add `test-utils` under `[dev-dependencies]` so release binaries never include test helpers:

```toml
[dev-dependencies]
eleganceui = { git = "https://github.com/EleganceUI/elegance", branch = "main", features = ["test-utils"] }
```

## Testing Components with `TestWindow`

`TestWindow::sized(view, width, height)` mounts any `IntoView`, performs the initial layout pass, and flushes reactive effects. From there, interact with your UI the way a real user does (by visible label, placeholder, accessibility role, pointer coordinates, or keystrokes):

```rust
use eleganceui::prelude::*;
use eleganceui::test::TestWindow;

#[component]
fn TodoComposer() -> impl IntoView {
    let draft = State::new(String::new());
    let items = State::new(Vec::<String>::new());

    elg! {
        VStack(spacing: 10) {
            HStack(spacing: 8) {
                TextField("Add a task...", draft)
                Button("Add", move || {
                    let text = draft.get().trim().to_string();
                    if !text.is_empty() {
                        items.update(|list| list.push(text));
                        draft.set(String::new());
                    }
                })
            }

            ForEach(items, id: |item| item.clone()) { item in
                Text(item.clone())
            }
        }
        .padding(16)
    }
}

#[test]
fn typing_and_clicking_add_appends_a_task() {
    let mut window = TestWindow::sized(elg! { TodoComposer() }, 360.0, 240.0);

    assert!(window.find_by_placeholder("Add a task...").is_some());

    assert!(window.focus_by_label("Add a task..."));
    window.type_text("Write release notes");
    assert!(window.press_by_label("Add"));

    assert_eq!(window.text_labels(), ["Write release notes"]);
}
```

### Querying & Driving Input

`TestWindow` covers every layer of user interaction:

- **Accessibility queries:** `find_by_label("Save")`, `find_all_by_label(...)`, `find_by_role(AccessRole::Button)`, `find(AccessRole::Checkbox, "Auto-save")`, `find_by_placeholder(...)`, `text_labels()`, `focused_node()`, and `accessibility_tree()`.
- **High-level actions:** `press_by_label("Save")` (invokes the accessibility press action), `click_by_label("Save")` (clicks the element's drawn center), `focus_by_label(...)`, and `set_value_by_label(...)`.
- **Low-level pointer & keyboard:** `click(x, y)`, `double_click(x, y)`, `right_click(x, y)`, `drag((x0, y0), (x1, y1), steps)`, `scroll(x, y, dx, dy)`, `move_to(x, y)`, `press_key(Key::Enter)`, `press_key_with(Key::Tab, Modifiers { shift: true, ..Default::default() })`, and `type_text("hello")`.
- **Viewport & layout:** `resize(width, height)`, `set_scale(2.0)`, and `step()` to advance one frame.

### Essential TestWindow Methods

| Option | Type | Description |
| --- | --- | --- |
| `TestWindow::sized(view, w, h) / with_options(view, opts)` | `impl IntoView, f32, f32` | Mounts a view into a headless window with optional scale, theme environment, FakeClipboard, or FakeDesktop. |
| `press_by_label(label) / click_by_label(label)` | `&str -> bool` | Activates a matching control via accessibility press or a pointer click at its rendered center. |
| `type_text(text) / press_key(key)` | `&str / Key -> Frame` | Dispatches text or key input to the currently focused element and returns the resulting Frame. |
| `advance(seconds) / set_time(seconds)` | `f64 -> Frame` | Moves the deterministic frame clock and runs a frame, to assert states during and after an animation. |
| `settle(max_frames)` | `usize -> Frame` | Runs frames until no effect, lifecycle action, or change is waiting. It does not move the clock, so it does not finish an animation. |
| `render_pixels(&GpuContext)` | `&GpuContext -> Result<Pixels, Error>` | Renders the current frame offscreen to an RGBA8 Pixels buffer for visual assertions. |

## Deterministic Animations with `TestClock`

Never call `std::thread::sleep` in UI tests. `TestWindow` drives Elegance's frame clock deterministically so animation tests execute in microseconds and never flake:

```rust
let mut window = TestWindow::sized(elg! { ExpandableCard() }, 400.0, 260.0);

assert!(window.press_by_label("Expand"));

let mid = window.advance(0.15);
assert!(mid.animating);

let end = window.advance(1.0);
assert!(!end.animating);
```

When writing unit tests for `Animated` values or reactive timers outside a `TestWindow`, construct `let clock = TestClock::start();` (or `TestClock::at(1.0)`), move time with `clock.advance(0.25)`, and let `TestClock`'s `Drop` implementation reset the thread-local clock back to `0.0` automatically.

A clock also says which day it is, for views that show or limit [dates](../controls/dates.md). Until it is dropped, `Date::today()` is that day:

```rust
let clock = TestClock::start();

clock.set_today("2026-12-30".parse().unwrap());
```

## Faking Clipboard & Desktop Services (`FakeClipboard`, `FakeDesktop`)

Every `TestWindow` attaches an in-memory `FakeClipboard` by default (accessed via `window.clipboard()`). To test views that open file pickers, emit notifications, or set badges without touching the real OS, attach a `FakeDesktop` through `TestWindowOptions::desktop`:

```rust
use eleganceui::prelude::*;
use eleganceui::test::{FakeClipboard, FakeDesktop, TestWindow, TestWindowOptions};
use std::rc::Rc;

#[test]
fn export_button_opens_save_dialog_and_notifies() {
    let clipboard = Rc::new(FakeClipboard::with_text("initial"));
    let desktop = FakeDesktop::new();
    desktop.queue_dialog_response(["/tmp/report.md"]);

    let mut window = TestWindow::with_options(
        elg! { ExportToolbar() },
        TestWindowOptions::new()
            .size(320.0, 120.0)
            .clipboard(clipboard.clone())
            .desktop(desktop.clone()),
    );

    assert!(window.press_by_label("Export Report"));
    window.step();

    assert_eq!(desktop.dialog_requests().len(), 1);
    assert_eq!(desktop.notifications().len(), 1);
    assert_eq!(clipboard.text().as_deref(), Some("/tmp/report.md"));
}
```

`FakeDesktop` also lets you inspect `badges()`, `progress()`, `opened_urls()`, `opened_paths()`, `revealed_paths()`, and `tray_configs()`, or simulate tray menu clicks with `trigger_tray_event(id, event)`.

### Faking What an App Saves (`FakeStorage`)

Every `TestWindow` and `AppHarness` also has a `FakeStorage`, so views that use `eleganceui::storage` save to memory and never to your own data. Pass one to `TestWindowOptions::storage` to share it between two windows, and call `set_error(Some("the disk is full"))` on it to see how your UI handles a failure. [Testing What You Save](storage.md#testing-what-you-save) has an example.

## Faking Embedded WebViews (`FakeWebViewHost`, `FakeWebView`)

When both `test-utils` and `webview` features are enabled, every `TestWindow` installs an in-memory `FakeWebViewHost` automatically (accessible via `window.webview_host()` and `window.webview()`, or injectable through `TestWindowOptions::new().webview_host(host)`). Use `FakeWebView` to assert loaded URLs, cookies, `localStorage`/`sessionStorage` snapshots, posted messages, and `eval_js` scripts, or drive `simulate_load_event`, `simulate_message`, `simulate_navigate`, and `simulate_custom_protocol` without launching a native browser engine. See [Testing WebViews Headlessly](webview.md#testing-webviews-headlessly) for a complete example.

## Full App Integration Tests (`AppHarness` & `FakePlatform`)

When you need to test behaviors owned by `App` rather than a single view, such as multi-window creation, `App::on_close_request` guards, native menu bar actions, or app-level `Keymap` dispatch, use `AppHarness` (backed by `FakePlatform` and an offscreen backend). For driving raw `FakePlatform` inputs or asserting frame submission counts per window, `eleganceui::test` also provides `pointer_moved_event(x, y)`, `pointer_button_event(pressed, x, y)`, `images_in(&shown, window)`, and `held_in(&shown, window)`. Its `app` is the `App` of the `elg-app` crate, whose windows take a `ViewContent`, so add `elg-app` to your `[dev-dependencies]` next to `eleganceui`:

```rust
use elg_app::ViewContent;
use eleganceui::prelude::*;
use eleganceui::test::{have_gpu, one_at_a_time, AppHarness};
use std::{cell::Cell, rc::Rc};

#[component]
fn EditorView() -> impl IntoView {
    let app = Environment::<AppKey>::new().get();

    elg! {
        // Quits as soon as it is shown, as "Quit" in a menu would.
        Text("Unsaved draft").on_appear(move || {
            if let Some(app) = &app {
                app.quit();
            }
        })
    }
}

#[test]
fn quitting_waits_for_the_answer_about_unsaved_work() -> Result<(), Error> {
    if !have_gpu() {
        return Ok(());
    }

    let _serial = one_at_a_time();
    let mut harness = AppHarness::new();
    let asked = Rc::new(Cell::new(0));

    let count = asked.clone();
    harness.app.on_close_request(move |request| {
        count.set(count.get() + 1);

        // Stay for now, and go on once the "dialog" was answered.
        let request = request.clone();
        after(0.05, move || request.proceed());
        CloseAnswer::Stay
    });
    harness.app.window(
        WindowDesc::new("Editor").size(400, 300),
        ViewContent::new(EditorView.into_view()),
    );

    harness.run()?;

    assert_eq!(asked.get(), 1);
    Ok(())
}
```

> **WARNING: Serialize full AppHarness tests in the same process**
> Only one `App` run loop and one global UI task queue can be active per process at a time. Acquire `let _guard = eleganceui::test::one_at_a_time();` at the start of any test that runs `AppHarness` (or calls `FakeDesktop::install()`) so parallel Cargo test threads take turns cleanly.

## Optional Offscreen Pixel Tests (`render_pixels`)

Most behavioral tests stay fast and dependency-free on the CPU. When you also want to verify shaders, gradients, clipping, or custom `Canvas` drawing pixel-by-pixel, request a `GpuContext` and call `window.render_pixels(&ctx)`:

```rust
use eleganceui::prelude::*;
use eleganceui::test::{gpu_context, have_gpu, TestWindow};

#[test]
fn accent_badge_renders_expected_color() -> Result<(), eleganceui::Error> {
    if !have_gpu() {
        return Ok(());
    }

    let ctx = gpu_context(Default::default())?;
    let mut window = TestWindow::sized(elg! { AccentBadge() }, 120.0, 60.0);
    let pixels = window.render_pixels(&ctx)?;

    let center = pixels.at(60, 30).expect("pixel inside bounds");
    assert!(center[3] == 255, "center pixel should be opaque");
    Ok(())
}
```

By default, `have_gpu()` returns `false` on machines without a graphics adapter so tests skip cleanly. Set `ELG_GPU_REQUIRED=1` in GPU-equipped CI jobs to turn missing adapters into an explicit test failure. For lower-level GPU renderer tests outside `TestWindow`, use `render_scene(&ctx, &scene, Some(&bundled_fonts()))` to rasterize a display-list `Scene` directly with the bundled Inter and JetBrains Mono fonts (`bundled_fonts()`).

## Next Steps

- Inspect live element trees, damage regions, and frame budgets interactively in [Inspector, Performance & Hot Patching](inspector-and-debugging.md).
- Make sure your custom views expose labels and roles that `TestWindow` can query in [Accessibility & Live Regions](../input/accessibility-and-live-regions.md).

### Headless Testing APIs

- [`TestWindow`](../../reference/testing.md) (struct): Headless window driver for layout, input, focus, accessibility, animation, and pixel tests.
- [`TestWindowOptions`](../../reference/testing.md) (struct): Configures TestWindow size, scale, environment, FakeClipboard, FakeDesktop, and FakeStorage.
- [`TestClock`](../../reference/testing.md) (struct): RAII deterministic frame-clock controller that resets time on Drop.
- [`FakeClipboard`](../../reference/testing.md) (struct): In-memory clipboard double recording reads and writes.
- [`FakeDesktop`](../../reference/testing.md) (struct): In-memory mock backend for file dialogs, notifications, badges, progress, and tray icons.
- [`FakeStorage`](../../reference/testing.md) (struct): In-memory settings, secrets, cookies, and databases.
- [`FakeWebViewHost`](../../reference/testing.md) (struct): In-memory WebView host backend installed by TestWindow when the webview feature is enabled.
- [`FakeWebView`](../../reference/testing.md) (struct): Inspectable and controllable handle to a headless WebView instance in tests.
- [`FakePlatform`](../../reference/testing.md) (struct): Headless platform backend powering AppHarness.
- [`AppHarness`](../../reference/testing.md) (struct): Full App integration test runner without a display server.
- [`Pixels`](../../reference/testing.md) (struct): RGBA8 offscreen frame buffer returned by TestWindow::render_pixels.
