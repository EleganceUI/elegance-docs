# Elegance API Reference: Testing Utilities

> Headless TestWindow, TestClock, FakeClipboard, FakeDesktop, FakeStorage, FakeWebViewHost, and AppHarness behind the test-utils feature.
> 34 public symbols.

## AppHarness

- **Kind:** `struct` | **Import:** `use eleganceui::test::AppHarness;` | **Crate:** `elg-test`
- **Summary:** An App wired to a FakePlatform and an OffscreenBackend for headless integration testing without a display server.

```rust
pub struct AppHarness {
    pub app: App,
    pub control: Rc<Control>,
    pub shown: Shown,
    pub storage: Arc<FakeStorage>,
    /* private fields */
}
```

**Fields:**
- `app: App`
- `control: Rc<Control>`
- `shown: Shown`
- `storage: Arc<FakeStorage>`: What the app saves to, under the id that the test gives it with `App::id`.

**Methods:**
- `pub fn new() -> Self` - Creates an app harness using `GpuOptions::from_env()`.
- `pub fn with_options(options: GpuOptions) -> Self` - Creates an app harness with custom GPU options.
- `pub fn inline_renderer(&mut self)` - Makes the offscreen backend draw on the thread that runs the app, as the web does.
- `pub fn run(&mut self) -> Result<ExitCode, Error>` - Runs the app to completion on the fake platform and offscreen backend.
- `pub fn run_on_loop( &mut self, drive: impl FnOnce(&mut dyn Host) -> Result<ExitCode, Error> + 'static, ) -> Result<ExitCode, Error>` - Runs the app under a custom loop driver `drive`, as a window system loop does.
- `pub fn run_on(&mut self, backend: Box<dyn Backend>) -> Result<ExitCode, Error>` - Runs on a custom graphics `backend` instead of the default offscreen one.
- `pub fn images(&self, window: u32) -> u64` - How many images were shown in `window`.

## bundled_fonts

- **Kind:** `fn` | **Import:** `use eleganceui::test::bundled_fonts;` | **Crate:** `elg-test`
- **Summary:** Returns a cached Fonts containing the bundled Inter, JetBrains Mono, and built-in icon fonts.

```rust
pub fn bundled_fonts() -> Fonts
```

## Control

- **Kind:** `struct` | **Import:** `use eleganceui::test::Control;` | **Crate:** `elg-test`
- **Summary:** Shared between FakePlatform (owned by the app) and the test that scripts it.

```rust
pub struct Control {
    pub destroyed: RefCell<Vec<WindowId>>,
    pub created: RefCell<Vec<(WindowId, String)>>,
    pub descs: RefCell<Vec<WindowDesc>>,
    pub waits: Cell<u64>,
    pub initial_dark_mode: Cell<Option<bool>>,
    pub initial_reduced_motion: Cell<bool>,
    pub initial_text_scale: Cell<f32>,
    pub initial_safe_area_insets: Cell<SafeAreaInsets>,
    pub initial_system_controls: Cell<Rect>,
    pub initial_refresh_millihertz: Cell<Option<u32>>,
    pub initial_frame_clock: Cell<bool>,
    pub initial_hands_first_frame_over: Cell<bool>,
    pub initial_hands_all_over: Cell<bool>,
    pub initial_cannot_hide: Cell<bool>,
    pub accent: Cell<Option<Color>>,
    pub accent_asked: Cell<u32>,
    pub accent_later: Cell<bool>,
    pub window_limit: Cell<Option<usize>>,
    pub clipboard: Rc<FakeClipboard>,
    pub monitors: RefCell<Vec<MonitorInfo>>,
    pub initial_monitor: RefCell<Option<MonitorInfo>>,
    pub popups_supported: Cell<bool>,
    pub single_window: Cell<bool>,
    pub shows_menus: Cell<bool>,
    pub menus: RefCell<Vec<(WindowId, Vec<MenuEntry>)>>,
    pub hosted: Cell<bool>,
    pub popup_windows: RefCell<Vec<(WindowId, PopupSpec)>>,
    pub popup_frames: RefCell<Vec<(WindowId, PopupFrame)>>,
    pub may_quit: RefCell<Option<QuitQuery>>,
    pub access: RefCell<Vec<(WindowId, AccessSnapshot)>>,
    /* private fields */
}
```

**Fields:**
- `destroyed: RefCell<Vec<WindowId>>`
- `created: RefCell<Vec<(WindowId, String)>>`: The windows that were made, with their titles, in order. Popups are not here.
- `descs: RefCell<Vec<WindowDesc>>`: What each of those windows was asked for, in the same order.
- `waits: Cell<u64>`
- `initial_dark_mode: Cell<Option<bool>>`: What a window made from now on reports of the system's colour scheme.
- `initial_reduced_motion: Cell<bool>`: What a window made from now on reports of reduced motion.
- `initial_text_scale: Cell<f32>`: What a window made from now on reports of dynamic text scale (0.0 defaults to 1.0).
- `initial_safe_area_insets: Cell<SafeAreaInsets>`: What a window made from now on reports of safe-area insets.
- `initial_system_controls: Cell<Rect>`: Where a window made from now on reports the controls that the system draws over its content.
- `initial_refresh_millihertz: Cell<Option<u32>>`: How often the screen of a window made from now on refreshes, thousandths of a hertz; none for the fake screen's own, which is very fast.
- `initial_frame_clock: Cell<bool>`: Whether a window made from now on has a clock of the window system's own: it is told of its ticks only when a test sends `Event::FrameDue`.
- `initial_hands_first_frame_over: Cell<bool>`: Whether a window made from now on has its first frame held for the thread of the window to present as it is shown.
- `initial_hands_all_over: Cell<bool>`: Whether a window made from now on hands every frame over to the thread of the window (Wayland behaviour).
- `initial_cannot_hide: Cell<bool>`: Whether the window system has no way to hide a window made from now on (Wayland behaviour).
- `accent: Cell<Option<Color>>`: The accent colour that the fake system has, and how many times the app asked for it.
- `accent_asked: Cell<u32>`
- `accent_later: Cell<bool>`: Whether the fake system answers later, from another thread, as one that has to wait does.
- `window_limit: Cell<Option<usize>>`: How many windows can be made before making one fails.
- `clipboard: Rc<FakeClipboard>`: The in-memory clipboard exposed to the app by `FakePlatform::clipboard`.
- `monitors: RefCell<Vec<MonitorInfo>>`: Connected monitors reported by `FakePlatform::monitors`.
- `initial_monitor: RefCell<Option<MonitorInfo>>`: Initial monitor assigned to newly created fake windows.
- `popups_supported: Cell<bool>`: Whether the platform can make popups of windows.
- `single_window: Cell<bool>`: Whether the fake platform behaves as a single-window backend (like Web).
- `shows_menus: Cell<bool>`: Whether the fake system shows the app's menus itself, and what it was given for each window, in order.
- `menus: RefCell<Vec<(WindowId, Vec<MenuEntry>)>>`
- `hosted: Cell<bool>`: Whether the host runs the turns, so that the platform cannot wait for events.
- `popup_windows: RefCell<Vec<(WindowId, PopupSpec)>>`: The popups that were made, with the window that each is a popup of.
- `popup_frames: RefCell<Vec<(WindowId, PopupFrame)>>`: Where popups were put, in order: `(x, y, width, height)` in the points of the parent.
- `may_quit: RefCell<Option<QuitQuery>>`: What the fake system asks before it ends the program.
- `access: RefCell<Vec<(WindowId, AccessSnapshot)>>`: The trees that screen readers were given, in order.

**Methods:**
- `pub fn send(&self, event: Event)` - Tells the app something happened.
- `pub fn sender(&self) -> impl Fn(Event) + Send + 'static` - A way to tell the app something from another thread.
- `pub fn set_dark_mode(&self, window: WindowId, dark: bool)` - Makes the system dark or light for a window, and tells the app.
- `pub fn set_reduced_motion(&self, window: WindowId, reduced: bool)` - Changes the system reduced-motion setting for a window, and tells the app.
- `pub fn set_text_scale(&self, window: WindowId, scale: f32)` - Changes the system dynamic text scale for a window, and tells the app.
- `pub fn set_safe_area_insets(&self, window: WindowId, insets: SafeAreaInsets)` - Changes the physical safe-area insets for a window, and tells the app.
- `pub fn resize(&self, window: WindowId, pixel_size: (u32, u32))` - Makes a window another size, and tells the app.
- `pub fn move_window(&self, window: WindowId, position: (i32, i32))` - Moves a window on the fake desktop, as the person would; the window system tells the app nothing of it.
- `pub fn place_window(&self, window: WindowId, position: Option<(i32, i32)>)` - Like `move_window`, where `None` is a place that the window system does not report.
- `pub fn try_log(&self, window: WindowId) -> Option<Rc<WindowLog>>` - Returns the `WindowLog` for `window`, if it was created.
- `pub fn log(&self, window: WindowId) -> Rc<WindowLog>` - Returns the `WindowLog` for `window`.

## Counting

- **Kind:** `struct` | **Import:** `use eleganceui::test::Counting;` | **Crate:** `elg-test`
- **Summary:** Test WindowContent that draws a moving bar and records every frame it is asked for.

```rust
pub struct Counting {
    pub seen: Rc<Seen>,
    pub on_build: OnBuild,
    pub on_input: Option<OnInput>,
}
```

**Fields:**
- `seen: Rc<Seen>`
- `on_build: OnBuild`
- `on_input: Option<OnInput>`

**Methods:**
- `pub fn new( seen: Rc<Seen>, on_build: impl FnMut(usize, &FrameRequest) -> bool + 'static, ) -> Self` - Creates counting content that logs frames into `seen` and invokes `on_build` each frame.
- `pub fn with_input( self, on_input: impl FnMut(&WindowHandle, &InputEvent) -> bool + 'static, ) -> Self` - Attaches an input callback to this counting content.

## DEFAULT_HEIGHT

- **Kind:** `constant` | **Import:** `use eleganceui::test::DEFAULT_HEIGHT;` | **Crate:** `elg-test`
- **Summary:** Default logical window height used by TestWindow::new.

```rust
pub const DEFAULT_HEIGHT: f32 = 600.0;
```

## DEFAULT_WIDTH

- **Kind:** `constant` | **Import:** `use eleganceui::test::DEFAULT_WIDTH;` | **Crate:** `elg-test`
- **Summary:** Default logical window width used by TestWindow::new.

```rust
pub const DEFAULT_WIDTH: f32 = 800.0;
```

## DesktopSession

- **Kind:** `struct` | **Import:** `use eleganceui::test::DesktopSession;` | **Crate:** `elg-test`
- **Summary:** Keeps a FakeDesktop active on the current thread so views can invoke desktop services without running a full App.

```rust
pub struct DesktopSession { /* private fields */ }
```

**Methods:**
- `pub fn new(desktop: Arc<FakeDesktop>) -> Self` - Begins a desktop session backed by `desktop` on the current thread.
- `pub fn desktop(&self) -> &Arc<FakeDesktop>` - The installed fake desktop backend.
- `pub fn drain(&self)` - Delivers any queued dialog, notification, or tray callbacks posted to the UI task queue, then flushes reactive effects.

## FakeClipboard

- **Kind:** `struct` | **Import:** `use eleganceui::test::FakeClipboard;` | **Crate:** `elg-test`
- **Summary:** An in-memory clipboard that never touches the operating system clipboard.

```rust
pub struct FakeClipboard { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self` - Creates an empty in-memory clipboard.
- `pub fn with_text(text: impl Into<String>) -> Self` - Creates a clipboard pre-populated with plain text.
- `pub fn text(&self) -> Option<String>` - The plain text currently on the clipboard.
- `pub fn set_text(&self, text: impl Into<String>)` - Seeds the clipboard with plain text without adding to `written`.
- `pub fn written(&self) -> Vec<String>` - Plain-text values written by views or windows, in order.
- `pub fn clear_written(&self)` - Clears the recorded write history while leaving the current clipboard contents intact.
- `pub fn html(&self) -> Option<String>` - The HTML fragment currently on the clipboard.
- `pub fn set_html(&self, html: impl Into<String>, alt_text: Option<&str>)` - Seeds the clipboard with an HTML fragment and optional plain-text fallback.
- `pub fn image(&self) -> Option<ClipboardImage>` - The RGBA image currently on the clipboard.
- `pub fn set_image(&self, image: ClipboardImage)` - Seeds the clipboard with an RGBA image.
- `pub fn files(&self) -> Option<Vec<PathBuf>>` - The file paths currently on the clipboard.
- `pub fn set_files(&self, paths: Vec<PathBuf>)` - Seeds the clipboard with file paths.
- `pub fn clear(&self)` - Clears all formats currently on the clipboard.
- `pub fn set_fails(&self, fails: bool)` - When `true`, `Clipboard` operations return a platform error instead of reading or writing.
- `pub fn fails(&self) -> bool` - Whether `Clipboard` operations are currently configured to fail.

## FakeDesktop

- **Kind:** `struct` | **Import:** `use eleganceui::test::FakeDesktop;` | **Crate:** `elg-test`
- **Summary:** An in-memory DesktopBackend that records requests and replies with canned answers.

```rust
pub struct FakeDesktop { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Arc<Self>` - Creates a fake desktop whose dialogs cancel (return no paths) until configured.
- `pub fn install(self: &Arc<Self>) -> DesktopSession` - Installs this backend as the active desktop session on the current thread until the returned `DesktopSession` guard is dropped.
- `pub fn queue_dialog_response(&self, paths: impl IntoIterator<Item = impl Into<PathBuf>>)` - Enqueues the paths that the next file, save, or folder dialog will return.
- `pub fn set_default_dialog_response( &self, paths: impl IntoIterator<Item = impl Into<PathBuf>>, )` - Sets the fallback paths returned by dialogs when no queued response or custom handler is present. Defaults to an empty list (cancelled).
- `pub fn set_dialog_handler( &self, handler: impl Fn(&DialogRequest) -> Vec<PathBuf> + Send + Sync + 'static, )` - Installs a custom responder called for every dialog request after any queued responses are exhausted.
- `pub fn set_notification_outcome(&self, outcome: NotificationOutcome)` - Sets the outcome delivered to clickable notifications.
- `pub fn set_launcher_error(&self, message: Option<String>)` - Makes `open_url`, `open_path`, and `reveal_in_file_manager` return a platform error with `message`, or succeed again when `None`.
- `pub fn dialog_requests(&self) -> Vec<DialogRequest>` - Dialog requests received, in order.
- `pub fn notifications(&self) -> Vec<NotificationRequest>` - Notifications received, in order.
- `pub fn badges(&self) -> Vec<Option<String>>` - App badge texts set, in order.
- `pub fn progress(&self) -> Vec<(Option<f64>, ProgressState)>` - App progress updates set, in order.
- `pub fn opened_urls(&self) -> Vec<String>` - URLs passed to `open_url`, in order.
- `pub fn opened_paths(&self) -> Vec<PathBuf>` - Paths passed to `open_path`, in order.
- `pub fn revealed_paths(&self) -> Vec<PathBuf>` - Paths passed to `reveal_in_file_manager`, in order.
- `pub fn tray_configs(&self) -> Vec<(TrayId, TrayConfig)>` - Tray icons created, in order.
- `pub fn removed_trays(&self) -> Vec<TrayId>` - Tray icon ids removed, in order.
- `pub fn end_session_count(&self) -> u32` - How many times `DesktopBackend::end_session` was called.
- `pub fn trigger_tray_event(&self, id: TrayId, event: TrayEvent) -> bool` - Delivers a simulated tray menu event to a live tray icon. Returns `false` if `id` is not currently registered.

## FakeHistoryAction

- **Kind:** `enum` | **Import:** `use eleganceui::test::FakeHistoryAction;` | **Crate:** `elg-test`
- **Summary:** Imperative session history action recorded by FakeWebView.

```rust
pub enum FakeHistoryAction {
    GoBack,
    GoForward,
    Reload,
    Stop,
}
```

**Variants:**
- `GoBack`
- `GoForward`
- `Reload`
- `Stop`

## FakePlatform

- **Kind:** `struct` | **Import:** `use eleganceui::test::FakePlatform;` | **Crate:** `elg-test`
- **Summary:** A displayless Platform controlled through Control.

```rust
pub struct FakePlatform { /* private fields */ }
```

**Methods:**
- `pub fn new(shown: Shown) -> (Self, Rc<Control>)` - Creates a fake platform paired with its `Control` handle.

## FakeStorage

- **Kind:** `struct` | **Import:** `use eleganceui::test::FakeStorage;` | **Crate:** `elg-test`
- **Summary:** A StorageBackend that keeps the values in memory.

```rust
pub struct FakeStorage { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Arc<Self>` - A storage that has no values.
- `pub fn install(self: &Arc<Self>) -> StorageSession` - Makes this the storage of the current thread, under the id `com.example.test`, until what this returns is dropped.
- `pub fn set_error(&self, message: Option<&str>)` - Makes every use of the storage fail with `message`, as one that is full or blocked does, or work again with `None`.
- `pub fn set_secret_error(&self, error: Option<SecretError>)` - Makes every use of the secure storage alone fail with `error`, as a keychain that is locked does, or work again with `None`.
- `pub fn set_database_error(&self, error: Option<DatabaseError>)` - Makes every use of the databases alone fail with `error`, those that are open included, or work again with `None`.
- `pub fn cookies(&self) -> Vec<Cookie>` - The cookies that are set and not over, with all that they were set with, which a page does not see. A cookie is over by the time of the `TestClock`.
- `pub fn restart(&self)` - Does what the end of the app does: the values of the session go, and those that were saved stay. The session of a `Storage` that is in a folder is its own, and goes with it.

## FakeWebView

- **Kind:** `struct` | **Import:** `use eleganceui::test::FakeWebView;` | **Crate:** `elg-test`
- **Summary:** Inspectable and controllable handle to a headless webview instance created by FakeWebViewHost.

```rust
pub struct FakeWebView { /* private fields */ }
```

**Methods:**
- `pub fn profile(&self) -> &WebViewProfile` - Storage profile passed at creation.
- `pub fn user_agent(&self) -> Option<&str>` - Custom `User-Agent` passed at creation, if any.
- `pub fn devtools_enabled(&self) -> bool` - Whether developer tools were enabled at creation.
- `pub fn autoplay(&self) -> AutoplayPolicy` - Autoplay policy configured at creation.
- `pub fn context_menu_enabled(&self) -> bool` - Whether the native context menu was enabled at creation.
- `pub fn init_scripts(&self) -> &[String]` - Document-start init scripts registered at creation.
- `pub fn custom_protocol_schemes(&self) -> Vec<String>` - Normalized custom protocol schemes registered at creation.
- `pub fn loaded_urls(&self) -> Vec<String>` - Every URL passed to `load_url` (including initial `WebViewSource::Url`).
- `pub fn loaded_urls_with_headers(&self) -> Vec<(String, Vec<(String, String)>)>` - Every `(url, headers)` request passed to `load_url_with_headers`.
- `pub fn cookies_snapshot(&self) -> Vec<WebViewCookie>` - Snapshot of all cookies currently stored in this fake webview's cookie jar.
- `pub fn local_storage_snapshot(&self) -> BTreeMap<String, String>` - Snapshot of all entries in `localStorage`.
- `pub fn session_storage_snapshot(&self) -> BTreeMap<String, String>` - Snapshot of all entries in `sessionStorage`.
- `pub fn seed_cookie(&self, cookie: WebViewCookie)` - Seeds a cookie directly into the fake cookie jar (for testing reads).
- `pub fn seed_storage( &self, kind: WebStorageKind, key: impl Into<String>, value: impl Into<String>, )` - Seeds a storage entry directly into the fake storage map (for testing reads).
- `pub fn last_url(&self) -> Option<String>` - The most recently loaded URL, if any.
- `pub fn loaded_html(&self) -> Vec<(String, Option<String>)>` - Every `(html, base_url)` pair passed to `load_html` (including initial HTML).
- `pub fn last_html(&self) -> Option<(String, Option<String>)>` - The most recently loaded `(html, base_url)`, if any.
- `pub fn eval_scripts(&self) -> Vec<String>` - Every JavaScript snippet passed to `eval_js` or `eval_js_result`.
- `pub fn posted_messages(&self) -> Vec<String>` - Every string payload passed to `post_message` (Rust -> JS).
- `pub fn history_actions(&self) -> Vec<FakeHistoryAction>` - Recorded `go_back`, `go_forward`, `reload`, and `stop` calls.
- `pub fn cleared_data(&self) -> Vec<WebViewDataKinds>` - Recorded `clear_data` calls.
- `pub fn bounds(&self) -> Option<WebViewBounds>` - Most recent synchronized drawn/clipped bounds and visibility state.
- `pub fn is_transparent(&self) -> bool` - Current transparency flag.
- `pub fn zoom(&self) -> f64` - Current zoom factor.
- `pub fn devtools_opened_count(&self) -> usize` - Number of times `open_devtools` reached the backend.
- `pub fn is_focused(&self) -> bool` - Whether the webview currently holds native focus.
- `pub fn is_destroyed(&self) -> bool` - Whether `destroy()` has been called (for example on view unmount).
- `pub fn set_eval_handler( &self, handler: impl FnMut(&str) -> Result<String, WebViewError> + 'static, )` - Configures a deterministic handler for `eval_js_result` calls.
- `pub fn simulate_navigate( &self, url: impl Into<String>, is_main_frame: bool, is_user_initiated: bool, ) -> NavigationDecision` - Simulates a navigation policy check and returns the app's `NavigationDecision`.
- `pub fn simulate_new_window( &self, url: impl Into<String>, is_user_initiated: bool, ) -> NewWindowDecision` - Simulates a `window.open` / `target="_blank"` request and returns the app's decision.
- `pub fn simulate_message(&self, payload: &str)` - Simulates a JS -> Rust `window.elegance.postMessage(payload)` call.
- `pub fn simulate_title(&self, title: impl Into<String>)` - Simulates a document title change.
- `pub fn simulate_url(&self, url: impl Into<String>)` - Simulates a URL update from inside the webview.
- `pub fn simulate_loading(&self, loading: bool)` - Simulates a loading-state boolean update.
- `pub fn simulate_progress(&self, progress: f32)` - Simulates a load-progress update (`0.0..=1.0`).
- `pub fn simulate_history(&self, can_go_back: bool, can_go_forward: bool)` - Simulates a session history availability update.
- `pub fn simulate_load_event(&self, event: WebViewLoadEvent)` - Simulates a `WebViewLoadEvent` (and mirrors loading/progress/url state onto the handle).
- `pub fn simulate_download(&self, request: DownloadRequest) -> DownloadDecision` - Simulates a download request and returns the app's `DownloadDecision`.
- `pub fn simulate_custom_protocol( &self, scheme: &str, request: WebViewRequest, ) -> Option<WebViewResponse>` - Dispatches a custom protocol request to the registered handler for `scheme`, if any.
- `pub fn simulate_focus(&self, focused: bool)` - Simulates the user clicking inside (true) or outside (false) the native webview.
- `pub fn simulate_escape(&self)` - Simulates pressing Escape while focus is inside the native webview.

## FakeWebViewHost

- **Kind:** `struct` | **Import:** `use eleganceui::test::FakeWebViewHost;` | **Crate:** `elg-test`
- **Summary:** In-memory WebViewBackend installed by TestWindow to capture and drive mounted WebView instances without any OS browser runtime.

```rust
pub struct FakeWebViewHost { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self` - Creates an empty headless webview host.
- `pub fn fail_next_with(&self, error: Option<WebViewError>)` - Configures subsequent `create` calls to fail with `error` (useful for testing missing runtime error handling).
- `pub fn all(&self) -> Vec<FakeWebView>` - All webview instances created on this host, in mount order.
- `pub fn latest(&self) -> Option<FakeWebView>` - The most recently created webview instance, if any.
- `pub fn live(&self) -> Vec<FakeWebView>` - All webview instances that have not yet been destroyed.

## FakeWindow

- **Kind:** `struct` | **Import:** `use eleganceui::test::FakeWindow;` | **Crate:** `elg-test`
- **Summary:** A displayless window backed by in-memory state and a WindowLog.

```rust
pub struct FakeWindow {
    pub pixel_size: Cell<(u32, u32)>,
    pub scale: Cell<f32>,
    pub log: Rc<WindowLog>,
    /* private fields */
}
```

**Fields:**
- `pixel_size: Cell<(u32, u32)>`
- `scale: Cell<f32>`
- `log: Rc<WindowLog>`

## gpu_context

- **Kind:** `fn` | **Import:** `use eleganceui::test::gpu_context;` | **Crate:** `elg-test`
- **Summary:** Creates a headless GPU context using options.

```rust
pub fn gpu_context(options: GpuOptions) -> Result<GpuContext, Error>
```

## have_gpu

- **Kind:** `fn` | **Import:** `use eleganceui::test::have_gpu;` | **Crate:** `elg-test`
- **Summary:** Returns whether a GPU adapter is available under GpuOptions::from_env().

```rust
pub fn have_gpu() -> bool
```

## held_in

- **Kind:** `fn` | **Import:** `use eleganceui::test::held_in;` | **Crate:** `elg-test`
- **Summary:** How many images of window the render thread was asked to hold for the thread of the window.

```rust
pub fn held_in(shown: &Shown, window: u32) -> u64
```

## images_in

- **Kind:** `fn` | **Import:** `use eleganceui::test::images_in;` | **Crate:** `elg-test`
- **Summary:** How many images were shown in window.

```rust
pub fn images_in(shown: &Shown, window: u32) -> u64
```

## OnBuild

- **Kind:** `type` | **Import:** `use eleganceui::test::OnBuild;` | **Crate:** `elg-test`
- **Summary:** What content does as it builds frame number n (starting at 1): returns true when animating.

```rust
pub type OnBuild = Box<dyn FnMut(usize, &FrameRequest) -> bool>;
```

## OnInput

- **Kind:** `type` | **Import:** `use eleganceui::test::OnInput;` | **Crate:** `elg-test`
- **Summary:** What content does with user input: returns true when it needs a frame.

```rust
pub type OnInput = Box<dyn FnMut(&WindowHandle, &InputEvent) -> bool>;
```

## Pixels

- **Kind:** `struct` | **Import:** `use eleganceui::test::Pixels;` | **Crate:** `elg-test`
- **Summary:** An RGBA8 pixel buffer read back from an offscreen render target.

```rust
pub struct Pixels { /* private fields */ }
```

**Methods:**
- `pub fn new(width: u32, height: u32, data: Vec<u8>) -> Option<Self>` - Creates a pixel buffer from raw row-major RGBA8 bytes.
- `pub fn width(&self) -> u32` - Image width in pixels.
- `pub fn height(&self) -> u32` - Image height in pixels.
- `pub fn as_bytes(&self) -> &[u8]` - Raw row-major RGBA8 bytes.
- `pub fn at(&self, x: u32, y: u32) -> Option<[u8; 4]>` - The `[r, g, b, a]` value at `(x, y)`, or `None` if out of bounds.

## pointer_button_event

- **Kind:** `fn` | **Import:** `use eleganceui::test::pointer_button_event;` | **Crate:** `elg-test`
- **Summary:** Convenience helper for sending a left InputEvent::PointerButton at (x, y).

```rust
pub fn pointer_button_event(pressed: bool, x: f32, y: f32) -> InputEvent
```

## pointer_moved_event

- **Kind:** `fn` | **Import:** `use eleganceui::test::pointer_moved_event;` | **Crate:** `elg-test`
- **Summary:** Convenience helper for sending a InputEvent::PointerMoved at (x, y).

```rust
pub fn pointer_moved_event(x: f32, y: f32) -> InputEvent
```

## PopupFrame

- **Kind:** `type` | **Import:** `use eleganceui::test::PopupFrame;` | **Crate:** `elg-test`
- **Summary:** (x, y, width, height) in logical points of the parent window.

```rust
pub type PopupFrame = (f32, f32, f32, f32);
```

## render_scene

- **Kind:** `fn` | **Import:** `use eleganceui::test::render_scene;` | **Crate:** `elg-test`
- **Summary:** Renders scene into an offscreen target on context and reads back its RGBA8 pixels.

```rust
pub fn render_scene(
    context: &GpuContext,
    scene: &Scene,
    fonts: Option<&Fonts>,
) -> Result<Pixels, Error>
```

## Seen

- **Kind:** `struct` | **Import:** `use eleganceui::test::Seen;` | **Crate:** `elg-test`
- **Summary:** Record of every frame a Counting window content was asked to build.

```rust
pub struct Seen {
    pub frames: RefCell<Vec<SeenFrame>>,
}
```

**Fields:**
- `frames: RefCell<Vec<SeenFrame>>`

## SeenFrame

- **Kind:** `type` | **Import:** `use eleganceui::test::SeenFrame;` | **Crate:** `elg-test`
- **Summary:** One frame a window's content was asked for: its size in points, the scale, and its size in pixels.

```rust
pub type SeenFrame = (Size, f32, (u32, u32));
```

## Shown

- **Kind:** `type` | **Import:** `use eleganceui::test::Shown;` | **Crate:** `elg-test`
- **Summary:** Record of frames shown in each window by an offscreen backend.

```rust
pub type Shown = Arc<Mutex<HashMap<WindowId, Arc<Mutex<Record>>>>>;
```

## StorageSession

- **Kind:** `struct` | **Import:** `use eleganceui::test::StorageSession;` | **Crate:** `elg-test`
- **Summary:** Keeps a FakeStorage in use on the current thread.

```rust
pub struct StorageSession { /* private fields */ }
```

**Methods:**
- `pub fn new(storage: Arc<FakeStorage>) -> Self` - Puts `storage` in use, in place of one that is.
- `pub fn installed() -> Option<Arc<FakeStorage>>` - The storage that is in use on this thread, if one was put in use.
- `pub fn storage(&self) -> &Arc<FakeStorage>` - The storage that this keeps in use.

## TestClock

- **Kind:** `struct` | **Import:** `use eleganceui::test::TestClock;` | **Crate:** `elg-test`
- **Summary:** Time that stands still until a test moves it.

```rust
pub struct TestClock { /* private fields */ }
```

**Methods:**
- `pub fn start() -> Self` - Starts a paused clock at 1000.0 seconds.
- `pub fn at(seconds: f64) -> Self` - Starts a paused clock at `seconds`. Non-finite values fall back to `0.0`.
- `pub fn set_today(&self, date: Date)` - Makes `Date::today` this day on the current thread, until the clock is dropped. The clock does not move it.
- `pub fn now(&self) -> f64` - The current time on this thread, in seconds.
- `pub fn set(&self, seconds: f64)` - Moves the clock to `seconds`. Non-finite values are ignored.
- `pub fn advance(&self, seconds: f64)` - Advances the clock forward by `seconds`. Negative or non-finite values are ignored.

## TestWindow

- **Kind:** `struct` | **Import:** `use eleganceui::test::TestWindow;` | **Crate:** `elg-test`
- **Summary:** A headless window that mounts a view and drives it through Elegance's layout, reactive, lifecycle, input, and accessibility pipelines without a display server or GPU.

```rust
pub struct TestWindow {
    pub tree: TreeRef,
    pub focus: FocusManager,
    pub events: EventDispatcher,
    pub root: ElementId,
    /* private fields */
}
```

**Fields:**
- `tree: TreeRef`
- `focus: FocusManager`
- `events: EventDispatcher`
- `root: ElementId`

**Methods:**
- `pub fn new(view: impl IntoView) -> Self` - Mounts `view` in a default 800 by 600 headless window at scale 1.0 with bundled fonts, a floating layer, and an in-memory clipboard.
- `pub fn sized(view: impl IntoView, width: f32, height: f32) -> Self` - Mounts `view` at the given logical `width` and `height` (in points) at scale 1.0.
- `pub fn sized_with_scale( view: impl IntoView, width: f32, height: f32, scale: f32, ) -> Self` - Mounts `view` at the given logical size and display `scale`.
- `pub fn with_options(view: impl IntoView, options: TestWindowOptions) -> Self` - Mounts `view` using custom `TestWindowOptions`.
- `pub fn tree(&self) -> &TreeRef` - The underlying element tree.
- `pub fn focus(&self) -> &FocusManager` - The window's focus manager.
- `pub fn events(&self) -> &EventDispatcher` - The window's event dispatcher.
- `pub fn events_mut(&mut self) -> &mut EventDispatcher` - Mutable access to the window's event dispatcher.
- `pub fn root(&self) -> ElementId` - The root element id of the mounted view.
- `pub fn mount(&self) -> &Mount` - The live mount handle owning the view's reactive scope.
- `pub fn clipboard(&self) -> &Rc<FakeClipboard>` - The fake clipboard connected to this window's environment.
- `pub fn storage(&self) -> &Arc<FakeStorage>` - What the views of this window save to.
- `pub fn webview_host(&self) -> &Rc<FakeWebViewHost>` - The fake webview host connected to this window's environment.
- `pub fn webview(&self) -> Option<FakeWebView>` - The most recently mounted `FakeWebView` in this window, if any.
- `pub fn desktop(&self) -> Option<&Arc<FakeDesktop>>` - The fake desktop backend installed for this window, if one was configured via `TestWindowOptions::desktop`.
- `pub fn size(&self) -> Size` - Current logical size in points.
- `pub fn scale(&self) -> f32` - Current display scale factor.
- `pub fn title(&self) -> &str` - Current window title reported in the accessibility tree.
- `pub fn fonts(&self) -> Option<&Fonts>` - Fonts installed in this window's environment, if any.
- `pub fn resize(&mut self, width: f32, height: f32) -> Frame` - Resizes the window to `width` by `height` points and runs a frame. Non-finite or non-positive dimensions are ignored.
- `pub fn set_scale(&mut self, scale: f32) -> Frame` - Changes the display scale factor and runs a frame. Non-finite or non-positive values are ignored.
- `pub fn flush(&mut self)` - Flushes pending reactive effects, lets disabled handlers release presses and focus, and forwards any copied text to the fake clipboard, without running layout or painting.
- `pub fn relayout(&self)` - Lays the window's content out again at its current size.
- `pub fn changed(&mut self)` - Revalidates hover and pointer state after elements were added, removed, or moved.
- `pub fn step(&mut self) -> Frame` - Runs one complete turn of the run loop: effects, UI tasks, due timers, lifecycle actions, disabled-control release, hover/gesture deadlines, layout with any pending layout animation, painting, pointer revalidation, and end-of-update cleanup.
- `pub fn set_time(&mut self, seconds: f64) -> Frame` - Moves the test clock to `seconds` (starting a paused `TestClock` on this window if none was started yet) and runs a full turn via `step`.
- `pub fn advance(&mut self, seconds: f64) -> Frame` - Advances the test clock forward by `seconds` and runs a full turn via `step`.
- `pub fn settle(&mut self, max_frames: usize) -> Frame` - Runs turns until no pending effects, lifecycle actions, or tree changes remain (up to `max_frames.max(1)` frames), returning the last `Frame`.
- `pub fn render_pixels(&mut self, context: &GpuContext) -> Result<Pixels, Error>` - Runs a frame and renders its `Scene` to an offscreen target on `context`, returning the RGBA8 `Pixels`.
- `pub fn path_at(&self, x: f32, y: f32) -> Vec<ElementId>` - Elements under `(x, y)` in logical window coordinates, outermost first.
- `pub fn targets_at(&self, x: f32, y: f32) -> Vec<EventTarget>` - Event handlers under `(x, y)` in logical window coordinates, outermost first.
- `pub fn floats_at(&self) -> Option<Rect>` - Bounding rectangle of the topmost open panel in the window's `FloatingLayer`, if any.
- `pub fn send_input(&mut self, event: &InputEvent) -> bool` - Delivers a raw `InputEvent` to the dispatcher without automatically stepping a frame.
- `pub fn move_to(&mut self, x: f32, y: f32) -> bool` - Moves the pointer to `(x, y)`.
- `pub fn move_to_with(&mut self, x: f32, y: f32, modifiers: Modifiers) -> bool` - Moves the pointer to `(x, y)` while holding `modifiers`.
- `pub fn pointer_button( &mut self, kind: PointerKind, x: f32, y: f32, button: PointerButton, count: u32, modifiers: Modifiers, ) -> bool` - Sends a pointer button event.
- `pub fn pointer_down(&mut self, x: f32, y: f32) -> bool` - Presses the left pointer button at `(x, y)`.
- `pub fn pointer_up(&mut self, x: f32, y: f32) -> bool` - Releases the left pointer button at `(x, y)`.
- `pub fn pointer_left(&mut self) -> bool` - Signals that the pointer left the window.
- `pub fn scroll_event(&mut self, event: ScrollEvent) -> bool` - Sends a raw `ScrollEvent`.
- `pub fn key_event(&mut self, event: KeyEvent) -> bool` - Sends a raw `KeyEvent`, forwarding any copied text to the fake clipboard.
- `pub fn key(&mut self, kind: KeyKind, key: Key) -> bool` - Sends a key down or up event with no modifiers.
- `pub fn text_input(&mut self, event: &TextInputEvent) -> bool` - Sends a raw `TextInputEvent`.
- `pub fn click(&mut self, x: f32, y: f32) -> Frame` - Moves to `(x, y)`, clicks the left mouse button, and runs a frame.
- `pub fn double_click(&mut self, x: f32, y: f32) -> Frame` - Moves to `(x, y)`, performs a left double-click, and runs a frame.
- `pub fn right_click(&mut self, x: f32, y: f32) -> Frame` - Moves to `(x, y)`, clicks the right mouse button, and runs a frame.
- `pub fn drag(&mut self, from: (f32, f32), to: (f32, f32), steps: usize) -> Frame` - Drags the left mouse button from `from` to `to` in `steps.max(1)` interpolated moves and runs a frame.
- `pub fn scroll(&mut self, x: f32, y: f32, dx: f32, dy: f32) -> Frame` - Sends a precise scroll event of `(dx, dy)` at `(x, y)` and runs a frame.
- `pub fn press_key(&mut self, key: Key) -> Frame` - Presses and releases `key` with no modifiers and runs a frame.
- `pub fn press_key_with(&mut self, key: Key, modifiers: Modifiers) -> Frame` - Presses and releases `key` while holding `modifiers` and runs a frame.
- `pub fn type_text(&mut self, text: &str) -> Frame` - Commits `text` as text input to the focused view and runs a frame.
- `pub fn accessibility_tree(&self) -> AccessTree` - Builds the current accessibility tree for this window.
- `pub fn focused_element(&self) -> Option<ElementId>` - The element id that currently has keyboard focus, if any.
- `pub fn focused_node(&self) -> Option<AccessNode>` - The accessibility node that currently has focus, or `None` if focus is only on the window root (no control is focused).
- `pub fn find_by_label(&self, label: &str) -> Option<AccessNode>` - Finds the first non-root accessibility node whose label equals `label`.
- `pub fn find_all_by_label(&self, label: &str) -> Vec<AccessNode>` - Finds all non-root accessibility nodes whose label equals `label`.
- `pub fn find_by_role(&self, role: AccessRole) -> Option<AccessNode>` - Finds the first accessibility node with `role`.
- `pub fn find_all_by_role(&self, role: AccessRole) -> Vec<AccessNode>` - Finds all accessibility nodes with `role`.
- `pub fn find(&self, role: AccessRole, label: &str) -> Option<AccessNode>` - Finds the first accessibility node matching both `role` and `label`.
- `pub fn find_by_placeholder(&self, placeholder: &str) -> Option<AccessNode>` - Finds the first accessibility node whose placeholder equals `placeholder` (for example a `TextField`).
- `pub fn text_labels(&self) -> Vec<String>` - Returns the labels of all `AccessRole::Label` nodes in tree order.
- `pub fn press_by_label(&mut self, label: &str) -> bool` - Finds a node by `label` (preferring clickable nodes if multiple share the label), triggers `AccessibilityActionKind::Click`, and runs a frame.
- `pub fn press(&mut self, role: AccessRole, label: &str) -> bool` - Finds a node matching `role` and `label`, triggers `AccessibilityActionKind::Click`, and runs a frame.
- `pub fn click_by_label(&mut self, label: &str) -> bool` - Finds a node by `label` (preferring clickable nodes) and clicks the centre of its bounds with the pointer, then runs a frame. Returns `false` if no matching node exists.
- `pub fn focus_by_label(&mut self, label: &str) -> bool` - Finds a node by `label` (or placeholder if no label matches), requests keyboard focus on it, and runs a frame.
- `pub fn set_value_by_label(&mut self, label: &str, value: impl Into<String>) -> bool` - Finds a node by `label` or `placeholder`, sets its text value via `AccessibilityActionKind::SetValue`, and runs a frame.
- `pub fn perform_accessibility_action( &mut self, target: u64, action: &AccessibilityAction, ) -> bool` - Performs an arbitrary `AccessibilityAction` on `target` against the current accessibility tree and runs a frame if it succeeded.

## TestWindowOptions

- **Kind:** `struct` | **Import:** `use eleganceui::test::TestWindowOptions;` | **Crate:** `elg-test`
- **Summary:** Configuration for creating a TestWindow.

```rust
pub struct TestWindowOptions { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self` - Default app-like headless window options: 800 by 600 points, scale 1.0, centred content, floating layer enabled, bundled fonts, and an initial frame turn after mounting.
- `pub fn raw(width: f32, height: f32) -> Self` - Raw view-layer options: no floating layer wrapper, top-leading layout at `(0, 0)`, and no initial lifecycle/frame turn after initial layout. Useful for low-level `elg-ui` unit tests.
- `pub fn size(self, width: f32, height: f32) -> Self` - Logical window size in points. Non-finite or non-positive values fall back to the default.
- `pub fn scale(self, scale: f32) -> Self` - Display scale factor (pixels per logical point). Non-finite or non-positive values fall back to `1.0`.
- `pub fn title(self, title: impl Into<String>) -> Self` - Window title reported in the accessibility tree root.
- `pub fn background(self, color: Color) -> Self` - Background colour painted behind the view; defaults to the environment's `ThemeColor::Background`.
- `pub fn environment(self, environment: EnvironmentValues) -> Self` - Base `EnvironmentValues` passed into the mounted view.
- `pub fn fonts(self, fonts: Fonts) -> Self` - Fonts used for measuring and rendering text; defaults to `bundled_fonts`.
- `pub fn clipboard(self, clipboard: Rc<FakeClipboard>) -> Self` - Clipboard stand-in connected to `ClipboardKey`; defaults to a fresh `FakeClipboard`.
- `pub fn desktop(self, desktop: Arc<FakeDesktop>) -> Self` - Desktop stand-in installed for the lifetime of the `TestWindow` so views can invoke file dialogs, notifications, badges, progress, and external launchers without touching the OS.
- `pub fn storage(self, storage: Arc<FakeStorage>) -> Self` - What the views of the window save to, for as long as the `TestWindow` is there. It is the storage that the thread has already (`FakeStorage::install`) or else a fresh `FakeStorage`; one that is given here can be given to another window as well, which then finds what this one saved.
- `pub fn webview_host(self, host: Rc<FakeWebViewHost>) -> Self` - Headless webview backend installed in `elg_ui::WebViewHostKey`; defaults to a fresh `FakeWebViewHost`.
- `pub fn time(self, seconds: f64) -> Self` - Starts the window with a paused `TestClock` fixed at `seconds` before mounting, so timers and animations started during initial mount or `on_appear` are anchored at that time.
- `pub fn floating_layer(self, enabled: bool) -> Self` - Whether to wrap the view in `elg_ui::window_layer` so popovers, tooltips, menus, sheets, and alerts work without extra wrapping.
- `pub fn center_in_window(self, centered: bool) -> Self` - Whether to centre the root view inside the window bounds (matching `build_frame` in a real window) or place it at `(0, 0)`.
- `pub fn initial_step(self, enabled: bool) -> Self` - Whether to run an initial run-loop turn (including `on_appear` lifecycle actions) right after mounting.

## WindowLog

- **Kind:** `struct` | **Import:** `use eleganceui::test::WindowLog;` | **Crate:** `elg-test`
- **Summary:** What happened to a fake window, as the app asked.

```rust
pub struct WindowLog {
    pub shown: Cell<bool>,
    pub shown_count: Cell<u32>,
    pub images_when_shown: Cell<Option<u64>>,
    pub images_when_put_up_unseen: Cell<Option<u64>>,
    pub backgrounds: RefCell<Vec<Color>>,
    pub hands_first_frame_over: Cell<bool>,
    pub cannot_hide: Cell<bool>,
    pub fullscreen_requests: RefCell<Vec<bool>>,
    pub chrome_requests: RefCell<Vec<&'static str>>,
    pub made_fullscreen: Cell<bool>,
    pub text_input: RefCell<Vec<String>>,
    pub cursors: RefCell<Vec<Cursor>>,
    pub drags: RefCell<Vec<String>>,
    pub system_controls: Cell<Rect>,
    pub double_click: Cell<DoubleClick>,
    pub dark_mode: Cell<Option<bool>>,
    pub reduced_motion: Cell<bool>,
    pub text_scale: Cell<f32>,
    pub safe_area_insets: Cell<SafeAreaInsets>,
    pub titles: RefCell<Vec<String>>,
    pub refresh_millihertz: Cell<Option<u32>>,
    pub refresh_asked: Cell<u32>,
    pub has_frame_clock: Cell<bool>,
    pub frames_expected: Cell<u32>,
    pub in_step: Cell<bool>,
    pub hands_over: Cell<bool>,
    pub hands_all_over: Cell<bool>,
    pub current_monitor: RefCell<Option<MonitorInfo>>,
}
```

**Fields:**
- `shown: Cell<bool>`
- `shown_count: Cell<u32>`
- `images_when_shown: Cell<Option<u64>>`: How many images had been shown in it when it was shown.
- `images_when_put_up_unseen: Cell<Option<u64>>`: How many images had been shown in it when it was put on the screen unseen.
- `backgrounds: RefCell<Vec<Color>>`: The colours that the window system was told to show where the window has no frame, in order.
- `hands_first_frame_over: Cell<bool>`: Whether the window's first frame is held for the thread of the window to present as it is shown, which a test says.
- `cannot_hide: Cell<bool>`: Whether the window system has no way to hide the window, which a test says.
- `fullscreen_requests: RefCell<Vec<bool>>`: The requests to be fullscreen or not, as the app made them.
- `chrome_requests: RefCell<Vec<&'static str>>`: What the title bar was asked to do: minimize or toggle maximize; and the icon, to ask for attention.
- `made_fullscreen: Cell<bool>`: Whether the window was made asking to be fullscreen.
- `text_input: RefCell<Vec<String>>`: What the app asked about text input, as text.
- `cursors: RefCell<Vec<Cursor>>`: The shapes the mouse pointer was given, in order.
- `drags: RefCell<Vec<String>>`: What the window was asked to move or resize by with the pointer, as text.
- `system_controls: Cell<Rect>`: Where the controls that the system draws over the content are, which the window reports.
- `double_click: Cell<DoubleClick>`: What the person has set a double press on a title bar to do, which the window reports.
- `dark_mode: Cell<Option<bool>>`: Whether the system is set to its dark scheme, which the window reports, where it says.
- `reduced_motion: Cell<bool>`: Whether the system prefers reduced motion, which the window reports.
- `text_scale: Cell<f32>`: The system's dynamic accessibility text scale, which the window reports (0.0 means 1.0).
- `safe_area_insets: Cell<SafeAreaInsets>`: Physical safe-area insets reported by the window.
- `titles: RefCell<Vec<String>>`: The titles the app set after the window was made, in order.
- `refresh_millihertz: Cell<Option<u32>>`: How often the screen of the window refreshes, thousandths of a hertz, where a test says. A fake screen is a very fast one, so that frames are not held back for it.
- `refresh_asked: Cell<u32>`: How many times the app asked how often the screen refreshes.
- `has_frame_clock: Cell<bool>`: Whether the window system gives the window a clock of its own, which a test says.
- `frames_expected: Cell<u32>`: How many ticks of the clock the app asked for, one before each frame it posted.
- `in_step: Cell<bool>`: Whether the window system is changing the window now and has its frames given in step with it, which a test says.
- `hands_over: Cell<bool>`: Whether, in step, the window system takes the window's images from the thread of the window only, which a test says.
- `hands_all_over: Cell<bool>`: Whether every image of the window (including steady-state frames and background redraws) is handed over to the thread of the window, as on Wayland.
- `current_monitor: RefCell<Option<MonitorInfo>>`: The monitor this fake window currently reports being on.
