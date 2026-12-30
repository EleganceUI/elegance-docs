# Elegance API Reference: App & Windows

> Application lifecycle, window descriptors, error handling, and platform detection.
> 20 public symbols.

## App

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::App;` | **Crate:** `eleganceui`
- **Summary:** An app, whose windows show views.

```rust
pub struct App(/* private */);
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn window(&self, desc: WindowDesc, view: impl IntoView) -> &Self` - Adds a window that shows `view`, which is opened when the app runs.
- `pub fn window_fn<V: IntoView>( &self, desc: WindowDesc, root: impl Fn() -> V + Copy + 'static, ) -> &Self` - Adds a window that shows what `root` makes, which is a function of the app: it is called when the window is made, and again when the code is patched while the app runs, in a build with the `hotreload` feature that `dx serve --hot-patch` runs. What the views kept is made again by the new code, and what the app keeps outside them stays. `root` must be the name of a function: patches reach the code of a function that is named, and not that of a closure that holds something.

## AppCode

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::AppCode;` | **Crate:** `elg-core`
- **Summary:** Which kind of app code was running when an error escaped it.

```rust
pub enum AppCode {
    Body,
    Effect,
    EventHandler,
    Task,
    Timer,
    LifecycleAction,
    Layout,
    Drawing,
    Callback,
}
```

**Variants:**
- `Body`: A view body.
- `Effect`: An effect.
- `EventHandler`: An event handler.
- `Task`: A task posted to the UI thread.
- `Timer`: A timer action.
- `LifecycleAction`: An `on_appear` or `on_disappear` action.
- `Layout`: Layout code.
- `Drawing`: Drawing code.
- `Callback`: A callback the app gave Elegance to call: on the UI thread, when a window's frame has been presented, or from a foreign thread.

**Methods:**
- `pub fn describe(self) -> &'static str` - A short phrase naming the code, used in log lines.

## AppError

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AppError;` | **Crate:** `elg-app`
- **Summary:** An error or panic that escaped app code while the app was running.

```rust
pub struct AppError { /* private fields */ }
```

**Methods:**
- `pub fn kind(&self) -> Option<ErrorKind>` - The kind of the error, when it is one of Elegance's own; `None` for any other panic.
- `pub fn message(&self) -> &str`
- `pub fn code(&self) -> AppCode` - The kind of app code it escaped.
- `pub fn panicked(&self) -> bool` - Whether it is a panic that is not one of Elegance's own errors.

## AppHandle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AppHandle;` | **Crate:** `elg-app`
- **Summary:** Handle to a running App.

```rust
pub struct AppHandle { /* private fields */ }
```

**Methods:**
- `pub fn quit(&self)` - Asks the app to quit after the event it is handling, which it does unless its `on_close_request` says otherwise. Callable from any thread: it is carried to the UI thread as a task of the run, so it ends the run it is made in and no later one.
- `pub fn supports_multiple_windows(&self) -> bool` - Whether the active platform supports hosting more than one top-level window at a time (`true` on desktop backends, `false` on single-canvas platforms such as Web).
- `pub fn monitors(&self) -> Vec<MonitorInfo>` - Information about all connected display monitors reported by the active platform.
- `pub fn open_window( &self, desc: WindowDesc, content: impl WindowContent + 'static, ) -> Result<WindowHandle, Error>` - Queues a new top-level window to open on the next turn of the run loop and returns its `WindowHandle` immediately.
- `pub fn open_view( &self, desc: WindowDesc, view: impl IntoView, ) -> Result<WindowHandle, Error>` - Convenience wrapper around `open_window` that hosts a declarative view inside a `ViewContent`.
- `pub fn open_view_fn<V: IntoView>( &self, desc: WindowDesc, root: impl Fn() -> V + Copy + 'static, ) -> Result<WindowHandle, Error>` - Convenience wrapper around `open_window` for a hot-patchable root view closure, matching `eleganceui::App::window_fn`.

## AppKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AppKey;` | **Crate:** `elg-app`
- **Summary:** Environment key carrying the running app's AppHandle for views that need to open secondary windows, check multi-window capability, or quit the app.

```rust
pub struct AppKey;
```

## CloseAnswer

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::CloseAnswer;` | **Crate:** `elg-app`
- **Summary:** What an app answers when it is asked whether a window may close, or whether it may quit.

```rust
pub enum CloseAnswer {
    Proceed,
    Stay,
}
```

**Variants:**
- `Proceed`: It goes on now.
- `Stay`: Nothing happens, unless `CloseRequest::proceed` is called later, as after the user was asked.

## CloseRequest

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::CloseRequest;` | **Crate:** `elg-app`
- **Summary:** A window that is about to close, or the app that is about to quit, for the handler of App::on_close_request.

```rust
pub struct CloseRequest { /* private fields */ }
```

**Methods:**
- `pub fn window(&self) -> Option<&WindowHandle>` - The window that would close, or `None` when the whole app would quit.
- `pub fn ends_app(&self) -> bool` - Whether the app would be over: it would quit, or the window is its last one.
- `pub fn proceed(&self)` - Closes the window or quits after all, without asking again. It does nothing once the window is gone or the app is not running.

## Error

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Error;` | **Crate:** `elg-core`
- **Summary:** An error that Elegance reports to the app.

```rust
pub struct Error { /* private fields */ }
```

**Methods:**
- `pub fn new(kind: ErrorKind, message: impl Into<String>) -> Self` - Creates an error of the given kind.
- `pub fn resource(message: impl Into<String>) -> Self` - Creates a `ErrorKind::Resource` error.
- `pub fn gpu(message: impl Into<String>) -> Self` - Creates a `ErrorKind::Gpu` error.
- `pub fn platform(message: impl Into<String>) -> Self` - Creates a `ErrorKind::Platform` error.
- `pub fn usage(message: impl Into<String>) -> Self` - Creates a `ErrorKind::Usage` error.
- `pub fn kind(&self) -> ErrorKind` - The category of the error.
- `pub fn message(&self) -> &str` - The human-readable message.

## ErrorAction

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::ErrorAction;` | **Crate:** `elg-core`
- **Summary:** What the app asks for after an error was reported to its error handler.

```rust
pub enum ErrorAction {
    Resume,
    Quit,
}
```

**Variants:**
- `Resume`: Keep running.
- `Quit`: End the run.

## ErrorKind

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::ErrorKind;` | **Crate:** `elg-core`
- **Summary:** The category of an Error.

```rust
pub enum ErrorKind {
    Resource,
    Gpu,
    Platform,
    Usage,
}
```

**Variants:**
- `Resource`: A font, image or file could not be loaded.
- `Gpu`: The GPU or its driver failed.
- `Platform`: The operating system refused or failed an operation.
- `Usage`: The API was used wrongly, for example an effect created with no owner.

## Os

- **Kind:** `enum` | **Import:** `use eleganceui::Os;` | **Crate:** `elg-core`
- **Summary:** An operating system, as far as the framework tells them apart.

```rust
pub enum Os {
    Windows,
    MacOs,
    Linux,
}
```

**Variants:**
- `Windows`
- `MacOs`
- `Linux`: Linux, and the other systems that follow the XDG layout.

**Methods:**
- `pub fn current() -> Self` - The system this was built for.

## post_to_ui_thread

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::post_to_ui_thread;` | **Crate:** `elg-core`
- **Summary:** Runs task on the UI thread, after the tasks posted before it.

```rust
pub fn post_to_ui_thread(task: impl FnOnce() + Send + 'static)
```

## request_attention

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::request_attention;` | **Crate:** `elg-app`
- **Summary:** Asks for the person's attention while the app is in the background: the Dock icon bounces (once, or until the app is active when critical), or the taskbar button flashes.

```rust
pub fn request_attention(critical: bool)
```

## system_accent_color

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::system_accent_color;` | **Crate:** `elg-app`
- **Summary:** The accent colour of the system: the colour the user chose in its settings for the highlights of controls, None where the system has none or does not say (and until its answer has come, which is soon after the app starts).

```rust
pub fn system_accent_color() -> Option<Color>
```

## TitleBar

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::TitleBar;` | **Crate:** `elg-platform`
- **Summary:** What the frame of a window is.

```rust
pub enum TitleBar {
    System,
    Hidden,
    Integrated,
}
```

**Variants:**
- `System`: The window system's own title bar and frame.
- `Hidden`: No frame and no title bar: the app draws what it wants, and says which of its views drag the window and where its edges are. On macOS the window keeps its edges and its shadow, and loses its title and its buttons.
- `Integrated`: The content goes under the title bar and the controls of the system stay over it, as the traffic lights do on macOS. There the app says which of its views drag the window, as with `Hidden`: the title bar does not, or a press on a button in it would. Where there is no such thing it is the same as `System`.

## version

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::version;` | **Crate:** `eleganceui`
- **Summary:** The version of the library, as major.minor.patch.

```rust
pub fn version() -> &'static str
```

## ViewContent

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ViewContent;` | **Crate:** `elg-app`
- **Summary:** Shows a view in a window: it is mounted when the first frame is built, and a frame is made of it each time the window needs one, and when anything it shows changes.

```rust
pub struct ViewContent { /* private fields */ }
```

**Methods:**
- `pub fn new(view: View) -> Self` - Content that shows `view` in the environment of a window.
- `pub fn from_fn<V: IntoView>(root: impl Fn() -> V + Copy + 'static) -> Self` - Content that shows what `root` makes, a function of the app that is called each time the view is made, and that is patched while the app runs when it is built with the `hotreload` feature and run by `dx serve --hot-patch`: the view is then made again by the new code, in the same window, and a badge says how the build went. `root` is called through the patches of `subsecond`, which only a function that is named (not a closure that holds something) is. What the app keeps outside the views stays, and what the views kept is made again.
- `pub fn transparent(self) -> Self` - The same content, with no background drawn: where the view does not draw, the window is see-through, as a popup's is around its panel.
- `pub fn menu_navigation(self) -> Self` - The same content, in which the arrow keys, Home and End move focus among the views that take it, as in a menu.
- `pub fn starts_at_first(self) -> Self` - The same content, in which the first view that takes focus has it from the start, as in a menu that was opened with the keys.
- `pub fn with_environment(self, environment: EnvironmentValues) -> Self` - The same content in `environment` instead of the default one.

## WindowDesc

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::WindowDesc;` | **Crate:** `elg-app`
- **Summary:** How a window is asked for.

```rust
pub struct WindowDesc {
    pub title: String,
    pub width: i32,
    pub height: i32,
    pub resizable: bool,
    pub min_size: Option<Size>,
    pub max_size: Option<Size>,
    pub position: Option<(i32, i32)>,
    pub fullscreen: bool,
    pub title_bar: TitleBar,
    pub transparent: bool,
    pub material: WindowMaterial,
    pub background: Option<Color>,
    pub opacity: f32,
    pub system_controls_position: Option<Point>,
}
```

**Fields:**
- `title: String`
- `width: i32`
- `height: i32`
- `resizable: bool`
- `min_size: Option<Size>`
- `max_size: Option<Size>`
- `position: Option<(i32, i32)>`: Initial outer-frame position of the window in platform coordinates, when supported by the windowing system (ignored on Wayland and Web). None lets the system place the window.
- `fullscreen: bool`: Whether to ask once, as the window is made, for it to be fullscreen.
- `title_bar: TitleBar`
- `transparent: bool`: Whether what is behind the window shows through where the content is clear. Where the system cannot, the window is opaque.
- `material: WindowMaterial`: What the system draws behind the content of a window that shows through, where it can.
- `background: Option<Color>`: The colour of the window where no view draws, instead of the theme's background, or of nothing where the window shows through.
- `opacity: f32`: How opaque the whole window is, from 0 to 1: the content and the background are drawn faded, so that what is behind the window shows through. A window with less than 1 is made see-through; where the window system composes no alpha, it is drawn over black instead. A value that is not a number counts as 1, and one outside 0 to 1 is brought into it.
- `system_controls_position: Option<Point>`: With [`TitleBar::Integrated`]: where the controls that the window system draws over the content go, as the first one's top left corner in points from the top left corner of the content (the others follow it). None: where the system puts them. Only macOS draws its controls over the content, so only macOS uses it.

**Methods:**
- `pub fn new(title: impl Into<String>) -> Self`
- `pub fn system_controls_position(self, x: f32, y: f32) -> Self` - Where the controls that the window system draws over the content go, with [`TitleBar::Integrated`]: the first one's top left corner, in points from the top left corner of the content.
- `pub fn opacity(self, opacity: f32) -> Self` - How opaque the whole window is, from 0 to 1.
- `pub fn background(self, color: Color) -> Self` - The colour of the window where no view draws.
- `pub fn size(self, width: i32, height: i32) -> Self`
- `pub fn resizable(self, resizable: bool) -> Self`
- `pub fn title_bar(self, title_bar: impl Into<TitleBar>) -> Self` - What the frame of the window is: with `Hidden` the app draws it, and makes its own controls.
- `pub fn transparent(self, transparent: bool) -> Self` - Lets what is behind the window show through where the content is clear.
- `pub fn material(self, material: impl Into<WindowMaterial>) -> Self` - What the system draws behind the content of a window that shows through.
- `pub fn min_size(self, width: f32, height: f32) -> Self` - The smallest the user can make the window.
- `pub fn max_size(self, width: f32, height: f32) -> Self` - The largest the user can make the window; `f32::INFINITY` is no limit on that axis, as is what is not a number. One below the `min_size` is that.
- `pub fn position(self, x: i32, y: i32) -> Self` - Sets the initial outer-frame position of the window in platform coordinates, as `WindowHandle::position` says where one is (ignored on Wayland and Web).
- `pub fn fullscreen(self, fullscreen: bool) -> Self` - Asks, once, as the window is made, for it to be fullscreen. Nothing else is done for it: `WindowHandle::is_fullscreen` is false until the platform says the window is.

## WindowHandle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::WindowHandle;` | **Crate:** `elg-app`
- **Summary:** A window an app can act on.

```rust
pub struct WindowHandle { /* private fields */ }
```

**Methods:**
- `pub fn none() -> Self` - A handle to no window, on which everything does nothing.
- `pub fn is_none(&self) -> bool`
- `pub fn set_title(&self, title: impl Into<String>)` - Sets the title of the window: the name in its title bar, in the list of windows and, on the web, in the tab of the page. A window is made with the title of its `WindowDesc`.
- `pub fn request_frame(&self)` - Asks for the window to be drawn again.
- `pub fn close(&self)` - Closes the window, as the user does: `App::on_close_request` is asked first. The app quits when its last window closes.
- `pub fn is_open(&self) -> bool` - Whether the window is currently open (including while queued to open on the next turn). False for a handle to no window or a window that has closed. Effects and computed values that read it run again when the window closes.
- `pub fn focus(&self)` - Brings the window to the front and requests keyboard focus, unminimizing it first where supported. On Wayland (and other systems that restrict focus stealing) this may be ignored.
- `pub fn on_close(&self, callback: impl FnOnce() + 'static)` - Registers a callback invoked once on the UI thread when this window closes. Does nothing for a handle to no window or a window that has already closed.
- `pub fn is_fullscreen(&self) -> bool` - Whether the window is fullscreen, as the platform last reported, whoever changed it: this app, the user or the system. False until the platform reports that it is, so also for a window made fullscreen by its description, and for a handle to no window or to a window that has closed. Effects and computed values that read it run again when it changes.
- `pub fn system_controls_frame(&self) -> Rect` - Where the controls that the window system draws over the content of the window are, in points from its top left corner, for views to leave room for them: with `TitleBar::Integrated` on macOS the traffic lights, where the window was asked to have them or where the system puts them. Empty where the system draws none over the content (with its own title bar they are the title bar's, and elsewhere an integrated title bar has the app's own, see `WindowControls`), and while the window is fullscreen. A read that effects and computed values depend on: it is looked at again each turn of the app.
- `pub fn is_maximized(&self) -> bool` - Whether the window is maximized, as the platform reports it. False for a handle to no window or to one that has closed. Effects and computed values that read it run again when it changes.
- `pub fn is_active(&self) -> bool` - Whether the window has the keyboard focus: it is the one of the app that is in front. A tracked read, like `is_maximized`.
- `pub fn is_dragging_files(&self) -> bool` - Whether files from outside the app are currently being dragged over this window. False for a handle to no window or a window that has closed. Effects and computed values that read it run again when files enter, leave, are cancelled, or are dropped.
- `pub fn title_bar(&self) -> TitleBar` - What the frame of the window is, as the window was asked for.
- `pub fn current_monitor(&self) -> Option<MonitorInfo>` - Information about the display monitor this window is currently on, if known.
- `pub fn position(&self) -> Option<(i32, i32)>` - Where the top left corner of the frame of the window is on the desktop, for `WindowDesc::position` to open a window there again: in the units of the window system (points on macOS, pixels elsewhere), which are to be given back as they are. While the window is maximized or fullscreen it is where the window is then, and while it is minimized where it was.
- `pub fn enter_fullscreen(&self)` - Asks for the window to be fullscreen: the whole of the display it is on, without the decorations of a window and without changing the display's mode. It does not wait, and does not fail when the platform refuses: `is_fullscreen` says how it went. It is passed to the platform whatever that says, so a refused request can be made again.
- `pub fn leave_fullscreen(&self)` - Asks for the window to leave fullscreen. The size and the position it has then are the platform's to give.
- `pub fn toggle_fullscreen(&self)` - Asks for the opposite of the request that is still waiting for an answer, or if there is none of what `is_fullscreen` says.
- `pub fn minimize(&self)` - Asks for the window to be minimized, as the button of its title bar does. Where the window system has no such thing nothing happens.
- `pub fn toggle_maximized(&self)` - Asks for the window to be maximized, or to be as it was if it is: what the zoom button of a title bar does.
- `pub fn start_text_input(&self, secure: bool)` - Starts text input in the window: the text the user types, and what the input method is composing, come as `InputEvent::TextCommit` and `InputEvent::TextComposition`. `secure`: what is typed is not to be learned by the system, as for a password. Does nothing for a window that has closed.
- `pub fn stop_text_input(&self)` - Stops what `start_text_input` started.
- `pub fn set_text_input_area(&self, area: Rect, cursor: f32)` - Says where text is being put, as a rectangle in points of the window's content and where the cursor is across it, for the system to show what it has for the input next to it.
- `pub fn set_clipboard_text(&self, text: &str)` - Puts `text` on the system clipboard. Does nothing for a window that has closed; if the platform cannot, a warning is logged.
- `pub fn clipboard_text(&self) -> Option<String>` - The text on the system clipboard. None for a window that has closed, where there is no clipboard or no text on it, or when the platform cannot read it, which logs a warning.
- `pub fn set_clipboard_html(&self, html: &str, alt_text: Option<&str>)` - Puts `html` on the system clipboard, optionally alongside a plain-text fallback `alt_text`. Does nothing for a window that has closed; logs a warning if unsupported or if writing fails.
- `pub fn clipboard_html(&self) -> Option<String>` - The HTML fragment on the system clipboard, if any.
- `pub fn set_clipboard_image(&self, image: &ClipboardImage)` - Puts an RGBA `image` on the system clipboard. Does nothing for a window that has closed; logs a warning if unsupported or if writing fails.
- `pub fn clipboard_image(&self) -> Option<ClipboardImage>` - The RGBA image on the system clipboard, if any.
- `pub fn set_clipboard_files(&self, paths: &[PathBuf])` - Puts a list of file `paths` on the system clipboard. Does nothing for a window that has closed; logs a warning if unsupported or if writing fails.
- `pub fn clipboard_files(&self) -> Option<Vec<PathBuf>>` - The list of file paths on the system clipboard, if any.
- `pub fn clear_clipboard(&self)` - Clears the system clipboard. Does nothing for a window that has closed.
- `pub fn on_presented(&self, callback: impl FnOnce(bool) + 'static)` - Asks to be told whether the window's frame was presented: `callback` is called once, on the UI thread, between events and never inside this call, with true if it was and false if the window was hidden or minimized or closed before the result was known. The frame it is about is the one the asking turn posts, or the next one when the turn leaves changes for a frame, or else the last one drawn.

## WindowMaterial

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::WindowMaterial;` | **Crate:** `elg-platform`
- **Summary:** What a window system draws behind a window that is see-through.

```rust
pub enum WindowMaterial {
    None,
    Sidebar,
    UnderWindow,
    Mica,
    Acrylic,
}
```

**Variants:**
- `None`
- `Sidebar`
- `UnderWindow`
- `Mica`
- `Acrylic`
