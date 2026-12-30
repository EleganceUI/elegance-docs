# Windows, Title Bars & Multi-Window Apps

> Configure WindowDesc, integrated title bars and backdrop materials, spawn secondary windows with AppHandle, inspect monitors, and confirm unsaved changes before closing.

Every Elegance application starts by configuring one or more windows on `App` and calling `app.run()`. On desktop operating systems, Elegance also lets you customize window chrome with integrated title bars and native backdrop materials, spawn additional top-level windows dynamically at runtime, inspect connected displays, and intercept close or quit requests before losing unsaved user work.

## Configuring Windows with `WindowDesc`

`WindowDesc` describes a window's initial title, geometry, resize rules, title bar style, transparency, and backdrop material:

```rust
use eleganceui::prelude::*;

fn main() -> Result<std::process::ExitCode, Error> {
    let app = App::new();

    app.window(
        WindowDesc::new("Studio")
            .size(1120, 740)
            .min_size(680.0, 440.0)
            .title_bar(TitleBar::Integrated)
            .material(WindowMaterial::Mica),
        StudioRoot,
    );

    app.run()
}
```

Elegance renders the window's first frame offscreen before showing it to the user so new windows never flash white or blank on startup.

### WindowDesc Builder Methods

| Option | Type | Description |
| --- | --- | --- |
| `.size(width, height)` | `i32, i32` | Sets the initial logical inner window size in points. |
| `.min_size(width, height)` | `f32, f32` | Prevents the user from resizing the window smaller than these logical dimensions. |
| `.max_size(width, height)` | `f32, f32` | Prevents the user from resizing the window larger than these logical dimensions. f32::INFINITY is no limit on that axis. |
| `.position(x, y)` | `i32, i32` | Requests an initial screen position in logical coordinates. |
| `.resizable(bool) / .fullscreen(bool)` | `bool` | Controls whether the window can be resized or opens directly in fullscreen. |
| `.title_bar(style)` | `TitleBar` | Selects System (default OS chrome), Integrated (content extends into title bar), or Hidden (borderless). |
| `.material(mat)` | `WindowMaterial` | Applies native OS backdrop translucency: None, Sidebar, UnderWindow, Mica, or Acrylic. |
| `.transparent(bool) / .opacity(f32) / .background(Color)` | `bool / f32 / Color` | Configures see-through windows, whole-window opacity, and initial window clear color. |
| `.system_controls_position(x, y)` | `f32, f32` | Adjusts the traffic-light button origin on macOS when using TitleBar::Integrated. |

## Integrated Title Bars & Custom Header Chrome

When you choose `TitleBar::Integrated`, your view content extends to the very top of the window so toolbars, tabs, or search bars can live inside the title bar area. Three helpers keep the window feeling native across macOS, Windows, and Linux:

1. **`.window_drag_area(true)`** marks empty header regions so dragging them moves the window and double-clicking maximizes/restores it (interactive controls like buttons and text fields inside the strip keep receiving clicks normally).
2. **`WindowControls`** renders minimize, maximize, and close caption buttons on platforms where integrated title bars do not paint native buttons automatically, while respecting `WindowControlsStyle::Automatic`, `Caption`, or `TrafficLights`.
3. **`WindowRef::system_controls_frame()`** says where the system draws its own buttons over your content, so you can leave room for them. That is the traffic lights on macOS. The `Rect` is empty where the system draws none, and in fullscreen, where macOS hides them. It is a tracked read, so a header that uses it moves by itself.

```rust
use eleganceui::Os;
use eleganceui::prelude::*;

#[component]
fn IntegratedHeader(title: String) -> impl IntoView {
    let window = Environment::<WindowKey>::new().get();

    // The macOS traffic lights are at the start of the header, where there are any.
    let insets = move || {
        let controls = window.system_controls_frame();

        EdgeInsets {
            leading: controls.x + controls.width + 12.0,
            trailing: 12.0,
            top: 8.0,
            bottom: 8.0,
        }
    };

    elg! {
        HStack(spacing: 12) {
            Text(title).font(.headline)
            Spacer()

            if Os::current() != Os::MacOs {
                WindowControls()
            }
        }
        .padding_insets(insets)
        .frame(width: .fill, min_height: 40)
        .window_drag_area(true)
    }
}
```

### Native Backdrop Materials (`WindowMaterial`)

Use `WindowMaterial` to let desktop wallpaper and windows behind your app softly show through sidebars or tool surfaces:

- **`WindowMaterial::Mica` / `WindowMaterial::Acrylic`:** Native Windows 11/10 backdrop surfaces.
- **`WindowMaterial::Sidebar` / `WindowMaterial::UnderWindow`:** Native macOS visual effect materials.
- **`WindowMaterial::None`:** Solid window surface (default).

Unsupported materials on a given platform fall back gracefully to your window's theme background without failing to open the window.

## Spawning Secondary Windows (`AppHandle`)

To open additional windows dynamically at runtime (such as a detached inspector, preferences window, or second document), read `AppHandle` from the view environment via `Environment::<AppKey>::new().get()` (`Option<AppHandle>`). Always check `app.supports_multiple_windows()` first so your UI degrades cleanly on single-canvas targets such as WebAssembly:

```rust
use eleganceui::prelude::*;

#[component]
fn WindowLauncher() -> impl IntoView {
    let app = Environment::<AppKey>::new().get();

    elg! {
        HStack(spacing: 8) {
            Button("New Document Window", move || {
                let Some(app) = &app else { return };
                if !app.supports_multiple_windows() {
                    return;
                }

                let desc = WindowDesc::new("Untitled Document")
                    .size(860, 620)
                    .min_size(480.0, 360.0);

                if let Ok(handle) = app.open_view(desc, DocumentWindow) {
                    handle.set_title("Untitled Document (Draft)");
                    handle.focus();
                }
            })
        }
    }
}
```

`AppHandle` exposes three window creation methods:

- **`open_view(desc, view)`:** Hosts any `IntoView` inside a new window.
- **`open_view_fn(desc, root_fn)`:** Hosts a hot-patchable root function (matching `App::window_fn`).
- **`open_window(desc, content)`:** Hosts a custom `WindowContent` implementation.

All three must be called on the UI thread and return `Result<WindowHandle, Error>`. `AppHandle` itself is `Clone + Send + Sync`, so `app.quit()` can be called safely from any thread.

### Controlling Active Windows & Inspecting Monitors

Inside any view, you can control the window that currently hosts that view by reading `WindowRef` from `Environment::<WindowKey>::new().get()`. It offers `set_title(...)`, `minimize()`, `toggle_maximized()`, `focus()`, `close()`, `is_active()`, `is_fullscreen()`, `is_maximized()`, and `system_controls_frame()`.

To position windows thoughtfully across multi-monitor setups, query `app.monitors()` (returning `Vec<MonitorInfo>` with each display's `bounds`, `work_area`, `scale_factor`, `refresh_rate_millihertz`, and `is_primary` flag) or `window_handle.current_monitor()`. To bounce the Dock icon or flash the taskbar button when background work finishes, call `request_attention(critical)`.

> **WARNING: App::run() must run on the main thread**
> Desktop windowing systems require the event loop to run on the process's main thread. Calling `app.run()` from a worker thread returns an `Error` with `ErrorKind::Usage` rather than panicking.

## Confirming Unsaved Changes (`App::on_close_request`)

Register `app.on_close_request(...)` to intercept every attempt to close a window or quit the application: clicking the close button, calling `window.close()` or `app.quit()`, choosing Quit from the menu bar, or receiving a macOS Dock Quit / logout event.

Return `CloseAnswer::Proceed` to allow the close immediately. Return `CloseAnswer::Stay` to pause closing while you prompt the user, save a clone of the `CloseRequest`, and call `request.proceed()` once the user confirms:

```rust
use eleganceui::prelude::*;

fn wire_close_guard(
    app: &App,
    has_unsaved: State<bool>,
    pending_close: State<Option<CloseRequest>>,
    show_confirm_alert: State<bool>,
) {
    app.on_close_request(move |request| {
        if !has_unsaved.get() {
            return CloseAnswer::Proceed;
        }

        // `request.window()` is Some(&WindowHandle) for one window, or None for app-wide quit.
        // `request.ends_app()` is true when quitting or closing the last open window.
        *pending_close.write() = Some(request.clone());
        show_confirm_alert.set(true);

        CloseAnswer::Stay
    });
}
```

When the user clicks "Discard & Close" in your confirmation alert, call `if let Some(req) = pending_close.write().take() { req.proceed(); }`. `CloseRequest` belongs to the UI thread and is not `Send`: if you save on a worker thread first, keep the request in UI state and call `req.proceed()` from the code that receives the result on the UI thread.

> **NOTE: macOS Dock Quit and logout behavior**
> When macOS asks to terminate the app from the Dock or during system logout, returning `CloseAnswer::Proceed` tears down all windows cleanly and lets AppKit terminate the process directly (so code after `app.run()` is not executed). Perform any mandatory cleanup inside your `on_close_request` handler before returning `CloseAnswer::Proceed`.

## Next Steps

- Add native application menus, file pickers, notifications, and tray icons in [Menu Bars & Desktop Services](menus-and-desktop-services.md).
- Handle custom URL schemes and deep links across multiple windows in [URL-Path Routing](../navigation/url-routing.md).

### Window & Multi-Window APIs

- [`App`](../../reference/app-windows.md) (struct): Application builder managing windows, close guards, menu bars, keymaps, and the run loop.
- [`AppHandle`](../../reference/app-windows.md) (struct): Runtime handle from AppKey for opening secondary windows, querying monitors, and quitting.
- [`WindowDesc`](../../reference/app-windows.md) (struct): Describes window title, size, smallest and largest size, title bar style, transparency, and backdrop material.
- [`TitleBar`](../../reference/app-windows.md) (enum): Chooses System, Integrated, or Hidden window title bar chrome.
- [`WindowMaterial`](../../reference/app-windows.md) (enum): Selects native OS backdrop translucency (None, Sidebar, UnderWindow, Mica, Acrylic).
- [`WindowControls`](../../reference/controls.md) (struct): Renders caption or traffic-light window controls inside integrated title bars.
- [`WindowHandle`](../../reference/app-windows.md) (struct): Controls a spawned window title, focus, fullscreen state, and lifecycle.
- [`CloseRequest`](../../reference/app-windows.md) (struct): Represents a pending window close or app quit that can be deferred and resumed with .proceed().
