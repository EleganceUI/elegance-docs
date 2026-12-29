# Embedded WebView

> Embed native web content with WebView and WebViewHandle, exchange messages with JavaScript, persist cookies and storage across restarts, serve custom protocols, and test headlessly.

Elegance lets you embed web content directly inside any view hierarchy using `WebView` and control it reactively with `WebViewHandle`. You can load remote URLs or inline HTML, bridge JavaScript and Rust in both directions, manage cookies and `localStorage`/`sessionStorage`, intercept navigation and downloads, serve custom app schemes, and test every flow headlessly without launching a browser runtime.

## Enabling the `webview` Feature

`WebView` is opt-in so applications that do not embed web content do not pull in platform webview bindings. Enable the `webview` feature on `eleganceui` in your `Cargo.toml`:

```toml
[dependencies]
eleganceui = { git = "https://github.com/EleganceUI/elegance", branch = "main", features = ["webview"] }
```

When `webview` is enabled, `WebView`, `WebViewHandle`, `WebStorageHandle`, `WebViewCookie`, and all policy and error types are re-exported directly through `eleganceui::prelude::*`.

To see a complete working browser toolbar with navigation controls, inline HTML, and two-way JS messaging, run the workspace example:

```bash
cargo run -p eleganceui-examples --example webview --features webview
```

## Platform Support & Runtime Architecture

Rather than bundling a heavy browser engine into your binary, `WebView` delegates to the host platform's native web runtime:

| Platform | Backend | Status & Notes |
| --- | --- | --- |
| **Windows** | Edge WebView2 (`ICoreWebView2`) | Full support: native child host, persistent profiles, `HttpOnly` cookie jar, `localStorage`/`sessionStorage`, custom protocols, DevTools, and JS IPC. Requires the Evergreen WebView2 Runtime (preinstalled on Windows 10/11). |
| **Web (`wasm32`)** | Sandboxed `<iframe>` overlay | Supported: loads URLs (`src`) and inline HTML (`srcdoc`), tracks layout bounds, and supports same-origin JS evaluation, `document.cookie`, and web storage. Cross-origin frames cannot expose DOM internals or `HttpOnly` cookies and report `WebViewError::Unsupported`. |
| **macOS** | `WKWebView` | Full support: native AppKit child host, persistent and ephemeral profiles, `HttpOnly` cookie jar, `localStorage`/`sessionStorage`, custom protocols, Web Inspector (`devtools`), and JS IPC. |
| **Linux** | `WebKitGTK` | Planned. Currently degrades cleanly by setting `WebViewError::Unavailable` on `handle.last_error()` without panicking. |

### Layout, Clipping, Focus & Overlay Occlusion

Because native webviews are hosted as OS child views (or positioned DOM iframes on the web), Elegance keeps them synchronized with the GPU-rendered view tree automatically:

- **Frame and `ScrollView` clipping:** Every frame, Elegance pushes both the element's full unclipped drawn frame and its clipped visible rectangle to the backend. Scrolling a `WebView` inside a `ScrollView` clips the viewport smoothly without forcing page reflows.
- **Modal overlays:** Because OS child webviews sit above the GPU swapchain, opening a modal sheet, alert, popover, or menu over a `WebView` temporarily hides the native host surface so interactive overlays remain visible and clickable, then restores it when the overlay closes.
- **Focus and Escape:** Clicking inside a `WebView` yields Elegance's internal text focus so keystrokes go to the page; pressing `Escape` inside the webview notifies Elegance so active popups or focus scopes can respond.
- **Teardown:** When a `WebView` unmounts (for example when switching tabs or closing a branch in `if`), Elegance detaches its `WebViewHandle`, fails any in-flight async callbacks with `WebViewError::Detached`, and destroys the native instance immediately.

> **INFO: Fallback when a runtime is unavailable**
> If a user's machine is missing the WebView2 runtime or runs on a platform without a backend yet, `WebView` never panics. It records `WebViewError::Unavailable(reason)` on `handle.last_error()` so your UI can render a helpful fallback message or an external-browser link.

## Embedding a `WebView`

`WebView` implements `IntoView` and `BasicView`, so every standard layout, style, event, lifecycle, and accessibility modifier (`.frame(...)`, `.padding(...)`, `.corner_radius(...)`, `.on_appear(...)`, and so on) works on it directly.

Inside `elg!`, pass a URL string, a `WebViewSource`, or nothing (for a blank page):

```rust
use eleganceui::prelude::*;

#[component]
fn DocsPanel(url: State<String>) -> impl IntoView {
    elg! {
        WebView(url)
            .profile(.ephemeral)
            .frame(max_width: .infinity, max_height: .infinity)
    }
}
```

When you pass a reactive `State<String>` or closure to `WebView::url(...)` or `WebView::html(...)`, updates to that reactive value navigate or reload the webview automatically. Use the explicit constructors when loading inline HTML or starting blank:

- `WebView::new(source)` / `WebView(source)`: accepts any `IntoWebViewSource` (`&str`, `String`, `State<String>`, `WebViewSource`, etc.).
- `WebView::url(url)`: binds to a static or reactive URL string.
- `WebView::html(html)`: renders static or reactive inline HTML.
- `WebView::html_with_base(html, base_url)`: renders inline HTML while resolving relative links and scripts against `base_url`.
- `WebView::blank()` / `WebView()`: mounts an empty `about:blank` document until you drive it imperatively with `WebViewHandle`.

### WebView Configuration Builders

| Option | Type | Description |
| --- | --- | --- |
| `.controller(handle)` | `WebViewHandle` | Attaches a Copy WebViewHandle for reactive signals and imperative commands. |
| `.profile(profile)` | `impl Into<WebViewProfile>` | Selects .default, .ephemeral (in-memory), or WebViewProfile::named("name") isolated on-disk storage. |
| `.transparent(flag)` | `impl IntoProp<bool>` | Makes the webview background transparent so Elegance views behind it show through (supports reactive updates). |
| `.devtools(enabled)` | `bool` | Allows opening browser developer tools via handle.open_devtools() and keyboard shortcuts (false by default). |
| `.user_agent(ua)` | `impl Into<String>` | Overrides the HTTP User-Agent header sent by the webview. |
| `.autoplay(policy)` | `impl Into<AutoplayPolicy>` | Controls media autoplay: .user_gesture_required (default), .allow, .allow_muted, or .deny. |
| `.context_menu(enabled)` | `bool` | Enables or disables the native browser right-click context menu (true by default). |
| `.init_script(script)` | `impl Into<String>` | Registers a JavaScript snippet injected at document start on every page load. Chainable. |
| `.custom_protocol(scheme, handler)` | `impl Into<String>, Fn(&WebViewRequest) -> WebViewResponse` | Intercepts requests for a custom URL scheme (such as "app") and serves responses from Rust. Chainable. |

## Controlling Navigation & Reading Live State (`WebViewHandle`)

`WebViewHandle` is a lightweight `Copy` handle scoped to the component where `WebViewHandle::new()` is called, just like `State`. Pass it to `.controller(handle)` to read live page state reactively and trigger imperative actions from toolbars, keyboard shortcuts, or lifecycle callbacks.

```rust
use eleganceui::prelude::*;

#[component]
fn MiniBrowser() -> impl IntoView {
    let address = State::new(String::from("https://eleganceui.github.io/elegance-docs/"));
    let web = WebViewHandle::new();

    elg! {
        VStack(spacing: 0) {
            HStack(spacing: 8) {
                Button(Image("arrow-left"), move || web.go_back())
                    .disabled(move || !web.can_go_back().get())
                Button(Image("arrow-right"), move || web.go_forward())
                    .disabled(move || !web.can_go_forward().get())
                Button(Image("arrow-clockwise"), move || {
                    if web.is_loading().get() {
                        web.stop();
                    } else {
                        web.reload();
                    }
                })

                TextField("https://...", address)
                    .on_submit(move || web.load_url(address.get()))
                    .frame(max_width: .infinity)

                if web.is_loading().get() {
                    Progress(web.progress())
                        .style(CircularProgressStyle::new().size(16.0).line_width(2.0))
                }
            }
            .padding(8)

            Separator()

            WebView("https://eleganceui.github.io/elegance-docs/")
                .controller(web)
                .devtools(true)
                .on_load_state(move |event| {
                    if let WebViewLoadEvent::Committed { url } = event {
                        address.set(url.clone());
                    }
                })
                .frame(max_width: .infinity, max_height: .infinity)

            Separator()

            Text(move || {
                let title = web.title().get();
                if title.is_empty() { web.url().get() } else { title }
            })
            .foreground_style(.secondary)
            .padding(8)
        }
    }
}
```

### Pre-Mount Command Queueing

You can call imperative methods on `WebViewHandle` before the `WebView` has finished mounting (for example during component setup or in `.on_appear(...)`). Up to **64** commands are queued in order and flushed automatically as soon as the native backend attaches.

In particular, calling `web.set_cookie(...)` before mount flushes the cookie into the profile's cookie jar **before** the initial URL navigation starts, ensuring authentication cookies are sent on the very first HTTP request.

### WebViewHandle Signals & Imperative Methods

| Option | Type | Description |
| --- | --- | --- |
| `url() / title()` | `Signal<String>` | Reactive read-only signals tracking the current URL and document title. |
| `is_loading() / progress()` | `Signal<bool> / Signal<f32>` | Reactive loading indicator and clamped 0.0..=1.0 load progress. |
| `can_go_back() / can_go_forward()` | `Signal<bool>` | Reactive session history availability for enabling toolbar buttons. |
| `last_error() / is_attached()` | `Signal<Option<WebViewError>> / bool` | Most recent backend or validation error, and whether a live native webview is currently attached. |
| `load_url(url) / load_url_with_headers(url, headers)` | `impl AsRef<str>, iterator of (K, V)` | Navigates to a validated URL, optionally sending custom HTTP request headers (up to MAX_CUSTOM_HEADERS). |
| `load_html(html, base_url)` | `impl AsRef<str>, Option<&str>` | Loads inline HTML with an optional base URL for relative resource resolution. |
| `go_back() / go_forward() / reload() / stop()` | `()` | Standard session history and page load controls. |
| `set_zoom(factor)` | `f64` | Sets page zoom factor, clamped to 0.25..=5.0 (non-finite or non-positive values reset to 1.0). |
| `open_devtools()` | `()` | Opens the browser inspector window. No-op unless .devtools(true) was set on the WebView. |
| `clear_data(kinds)` | `WebViewDataKinds` | Clears COOKIES, CACHE, STORAGE, or ALL (combinable with \|) for the active profile. |

## Two-Way JavaScript & Rust Messaging

Elegance automatically injects a lightweight bridge object (`window.elegance`) into every loaded document so page scripts and Rust view code can communicate without polling:

- **JavaScript -> Rust:** Call `window.elegance.postMessage(payload)` in the page (passing a string, such as JSON). Receive it in Rust via `.on_message(|payload: &str| ...)`.
- **Rust -> JavaScript:** Call `web.post_message(payload)` from Rust. Receive it in JavaScript by registering `window.elegance.onMessage((payload) => { ... })`.
- **Run arbitrary JavaScript:** Call `web.eval_js(script)` for fire-and-forget execution, or `web.eval_js_result(script, |res| ...)` to receive the JSON-serialized evaluation result asynchronously on the UI thread.
- **Bootstrapping scripts:** Use `.init_script(js)` on `WebView` to inject globals, polyfills, or helper wrappers before any page script executes.

```rust
use eleganceui::prelude::*;

const BRIDGE_HTML: &str = r#"<!doctype html>
<html>
<body>
  <button onclick="window.elegance.postMessage('ping')">Ping Rust</button>
  <pre id="out"></pre>
  <script>
    window.elegance.onMessage((msg) => {
      document.getElementById('out').textContent = msg;
    });
  </script>
</body>
</html>"#;

#[component]
fn IpcBridge() -> impl IntoView {
    let last_reply = State::new(String::from("Waiting..."));
    let web = WebViewHandle::new();

    elg! {
        VStack(spacing: 8) {
            HStack(spacing: 8) {
                Button("Send Greeting", move || web.post_message("Hello from Rust"))
                Button("Read Title via JS", move || {
                    web.eval_js_result("document.title", move |res| {
                        if let Ok(json) = res {
                            last_reply.set(format!("JS title: {json}"));
                        }
                    });
                })
                Text(last_reply).foreground_style(.secondary)
            }

            WebView::html(BRIDGE_HTML)
                .controller(web)
                .on_message(move |payload| {
                    last_reply.set(format!("From JS: {payload}"));
                    web.post_message("pong");
                })
                .frame(max_width: .infinity, max_height: .infinity)
        }
        .padding(12)
    }
}
```

Both directions enforce a `MAX_IPC_BYTES` (4 MiB) payload limit so oversized messages cannot exhaust memory. Exceeding the limit records `WebViewError::PayloadTooLarge` on `web.last_error()` without panicking.

## Profiles, Persistence, Cookies & Web Storage

### Storage Profiles & Persistence Across Restarts

Choose how browsing state (cookies, `localStorage`, caches, and IndexedDB) is stored with `.profile(...)`:

- **`WebViewProfile::Default` (`.default`):** Persistent on-disk profile shared across webviews that use the default profile. Data survives application restarts.
- **`WebViewProfile::Named(name)` (`WebViewProfile::named("work")`):** Isolated persistent on-disk profile. Two webviews with the same profile name share cookies and storage; different names stay completely separate (ideal for multi-account tabs). Profile names are validated (non-empty ASCII alphanumeric plus `-` and `_`, up to `MAX_PROFILE_NAME_BYTES` = 128 bytes).
- **`WebViewProfile::Ephemeral` (`.ephemeral`):** In-memory private session. Nothing is written to disk and all state disappears when the webview closes.

On Windows (WebView2), persistent profiles are stored under `%LOCALAPPDATA%\Elegance\WebView2\<profile>\`. Just like a standard browser:

- **Persistent cookies** (cookies with `expires: Some(unix_seconds)` in the future) and **`localStorage`** survive full app restarts.
- **Session cookies** (`expires: None`) and **`sessionStorage`** are cleared automatically when the app session exits.

### Reading & Writing Cookies

Use `WebViewHandle`'s native cookie jar methods to inspect, seed, update, or delete cookies directly from Rust. On desktop backends this accesses the native cookie manager, including `HttpOnly` cookies that page JavaScript cannot read.

```rust
use eleganceui::prelude::*;

fn seed_session_cookie(web: WebViewHandle, token: &str) {
    // Persistent cookie valid for 7 days (Unix timestamp in seconds).
    let expires = 1_893_456_000_i64;

    let cookie = WebViewCookie::new("session_id", token, "app.example.com")
        .path("/")
        .expires(Some(expires))
        .http_only(true)
        .secure(true)
        .same_site(CookieSameSite::Lax);

    // Safe to call before the WebView mounts: flushed before the first request.
    web.set_cookie(cookie);
}

fn inspect_cookies(web: WebViewHandle, summary: State<String>) {
    // Pass Some("https://app.example.com/") to filter by URL, or None for all profile cookies.
    web.cookies(Some("https://app.example.com/"), move |result| match result {
        Ok(list) => summary.set(format!("{} cookies stored", list.len())),
        Err(err) => summary.set(format!("Cookie query failed: {err}")),
    });
}
```

Remove individual cookies with `web.delete_cookie("session_id", "app.example.com", "/")` or wipe the entire cookie jar with `web.clear_cookies()`.

> **WARNING: WebAssembly iframe cookie and storage restrictions**
> Inside a browser (`wasm32`), `WebView` runs in an `<iframe>`. Same-origin frames support `document.cookie`, `localStorage`, and `sessionStorage`, but browsers never expose `HttpOnly` cookies to JavaScript and block cross-origin DOM access entirely (returning `WebViewError::Unsupported`).

### Reading & Writing `localStorage` and `sessionStorage`

Access the current document origin's `window.localStorage` or `window.sessionStorage` through `WebStorageHandle` (a `Copy` handle returned by `web.local_storage()` and `web.session_storage()`, with `.kind()` returning `WebStorageKind::Local` or `WebStorageKind::Session`):

```rust
let local = web.local_storage();

local.set("theme", "dark");
local.get("theme", move |res| {
    if let Ok(Some(value)) = res {
        theme_label.set(value);
    }
});

local.keys(move |res| {
    if let Ok(keys) = res {
        key_count.set(keys.len());
    }
});

local.entries(move |res| {
    if let Ok(pairs) = res {
        // Vec<(String, String)> of every (key, value) pair in the origin.
        entry_count.set(pairs.len());
    }
});

local.remove("draft");
// Or wipe all entries in this storage area:
// local.clear();
```

### Clearing Profile Data

To clear multiple categories of browsing data at once for the active profile, combine `WebViewDataKinds` flags with `|`:

```rust
web.clear_data(WebViewDataKinds::COOKIES | WebViewDataKinds::CACHE);

// Or wipe cookies, HTTP cache, and web storage together:
web.clear_data(WebViewDataKinds::ALL);
```

## Custom Protocols & Policy Callbacks

### Serving App Assets via Custom Schemes

Register one or more custom protocol handlers with `.custom_protocol(scheme, handler)` to serve embedded HTML, CSS, JavaScript, or binary assets directly from Rust memory without opening a local HTTP port.

Schemes are normalized to lowercase ASCII and validated (reserved web schemes like `http`, `https`, `file`, `data`, `blob`, `javascript`, `about`, and `ws` cannot be overridden). Responses larger than `MAX_CUSTOM_PROTOCOL_RESPONSE_BYTES` (64 MiB) are rejected cleanly.

```rust
use eleganceui::prelude::*;

#[component]
fn BundledWebApp() -> impl IntoView {
    elg! {
        WebView("app://index.html")
            .custom_protocol("app", |req| match req.url.as_str() {
                "app://index.html" => WebViewResponse::html("<h1>Served from Rust</h1>"),
                "app://api/health" => WebViewResponse::ok("application/json", r#"{"ok":true}"#)
                    .header("Cache-Control", "no-store"),
                _ => WebViewResponse::not_found(),
            })
            .frame(max_width: .infinity, max_height: .infinity)
    }
}
```

`WebViewResponse` provides convenience constructors `WebViewResponse::new(status, content_type, body)`, `WebViewResponse::ok(content_type, body)`, `WebViewResponse::html(html)`, `WebViewResponse::text(text)`, `WebViewResponse::not_found()`, and `.header(name, value)`.

### Controlling Navigation, New Windows & Downloads

Policy callbacks run synchronously on the UI thread before the browser commits a navigation, opens a popup window, or writes a downloaded file. Both new windows and file downloads default to `Cancel` for security unless you opt in explicitly.

```rust
use eleganceui::prelude::*;

#[component]
fn RestrictedPortal() -> impl IntoView {
    let status = State::new(String::new());

    elg! {
        WebView("https://docs.example.com/")
            .on_navigate(|req| {
                if req.url.starts_with("https://docs.example.com/") {
                    NavigationDecision::Allow
                } else if req.url.starts_with("https://") {
                    NavigationDecision::OpenExternal
                } else {
                    NavigationDecision::Cancel
                }
            })
            .on_new_window(|req| {
                if req.is_user_initiated {
                    NewWindowDecision::OpenExternal
                } else {
                    NewWindowDecision::Cancel
                }
            })
            .on_download(|req| {
                if req.suggested_filename.ends_with(".pdf") {
                    DownloadDecision::Allow(std::env::temp_dir().join(&req.suggested_filename))
                } else {
                    DownloadDecision::Cancel
                }
            })
            .on_load_state(move |event| match event {
                WebViewLoadEvent::Started { url } => status.set(format!("Loading {url}...")),
                WebViewLoadEvent::Committed { .. } => status.set(String::from("Rendering...")),
                WebViewLoadEvent::Finished { .. } => status.set(String::from("Ready")),
                WebViewLoadEvent::Failed { error, .. } => status.set(format!("Failed: {error}")),
            })
            .on_title_change(move |title| {
                // Mirror document title to your window or tab label.
                let _ = title;
            })
            .frame(max_width: .infinity, max_height: .infinity)
    }
}
```

### Policy & Lifecycle Callbacks

| Option | Type | Description |
| --- | --- | --- |
| `.on_navigate(\|req: &NavigationDecisionRequest\| -> NavigationDecision)` | `Allow (default) \| Cancel \| OpenExternal` | Inspects req.url, req.is_main_frame, and req.is_user_initiated before a navigation proceeds. |
| `.on_new_window(\|req: &NewWindowRequest\| -> NewWindowDecision)` | `Cancel (default) \| OpenInCurrent \| OpenExternal` | Handles window.open and target="_blank" requests safely. |
| `.on_download(\|req: &DownloadRequest\| -> DownloadDecision)` | `Cancel (default) \| Allow(PathBuf)` | Inspects req.url, req.suggested_filename, req.mime_type, and req.total_bytes before allowing a file download. |
| `.on_load_state(\|event: &WebViewLoadEvent\|)` | `Started \| Committed \| Finished \| Failed` | Fires on each stage of a document navigation lifecycle. |
| `.on_title_change(\|title: &str\|)` | `&str` | Fires whenever document.title changes (also mirrored automatically to handle.title()). |
| `.on_message(\|payload: &str\|)` | `&str` | Receives string payloads sent from page JavaScript via window.elegance.postMessage(payload). |

## Error Handling & Validation Limits

Untrusted URLs, headers, cookies, scheme names, profile names, and IPC payloads are validated before reaching platform backends. Invalid inputs never panic: they populate `handle.last_error()` (or return `Err(WebViewError)` to async callbacks).

Key `WebViewError` variants include:

- `Unavailable(String)`: No webview backend or OS runtime is available on this machine.
- `InvalidUrl(String)`, `InvalidScheme(String)`, `InvalidProfile(String)`, `InvalidCookie(String)`, `InvalidHeader(String)`: Rejected by input validation (for example control characters, CR/LF header injection, empty names, or reserved schemes).
- `PayloadTooLarge { size, limit }`: An IPC message, storage value, or custom protocol body exceeded its limit.
- `ScriptFailed(String)` / `NavigationFailed(String)`: Runtime failure reported by the browser engine.
- `Unsupported(String)`: The active backend cannot perform the operation (for example cross-origin storage access inside a WebAssembly iframe).
- `Detached`: An async query (`eval_js_result`, `cookies`, or storage read) was issued or pending when the `WebView` unmounted.
- `Platform(String)`: Underlying OS or browser engine error.

| Constant | Limit | Applies to |
| --- | --- | --- |
| `MAX_IPC_BYTES` | 4 MiB | `post_message`, `window.elegance.postMessage`, and storage keys/values |
| `MAX_CUSTOM_PROTOCOL_RESPONSE_BYTES` | 64 MiB | `WebViewResponse::body` returned by `.custom_protocol(...)` |
| `MAX_URL_BYTES` | 64 KiB | URLs passed to `WebView::url`, `load_url`, `load_url_with_headers`, and `cookies` |
| `MAX_PROFILE_NAME_BYTES` | 128 bytes | Named profile identifiers in `WebViewProfile::named(...)` |
| `MAX_COOKIE_FIELD_BYTES` | 16 KiB | Individual `WebViewCookie` name, value, domain, and path fields |
| `MAX_CUSTOM_HEADERS` | 64 headers | Request headers passed to `load_url_with_headers` |

## Testing WebViews Headlessly

Enable both `test-utils` and `webview` in `[dev-dependencies]` to test components containing `WebView` without launching WebView2 or opening a display:

```toml
[dev-dependencies]
eleganceui = { git = "https://github.com/EleganceUI/elegance", branch = "main", features = ["test-utils", "webview"] }
```

Every `TestWindow` installs an in-memory `FakeWebViewHost` automatically. Retrieve the mounted `FakeWebView` via `window.webview()` (or pass your own `Rc<FakeWebViewHost>` through `TestWindowOptions::new().webview_host(host)` to inspect creation failures with `host.fail_next_with(...)`):

```rust
use eleganceui::prelude::*;
use eleganceui::test::{FakeWebViewHost, TestWindow, TestWindowOptions};
use std::rc::Rc;

#[test]
fn ipc_and_cookies_work_headlessly() {
    let host = Rc::new(FakeWebViewHost::new());
    let web = WebViewHandle::new();
    let received = State::new(String::new());

    // Pre-mount cookie write is queued and flushed before initial navigation.
    web.set_cookie(WebViewCookie::new("sid", "abc123", "example.com"));

    let mut window = TestWindow::with_options(
        elg! {
            WebView("https://example.com/")
                .controller(web)
                .on_message(move |msg| received.set(msg.to_owned()))
                .frame(width: 640.0, height: 480.0)
        },
        TestWindowOptions::new()
            .size(640.0, 480.0)
            .webview_host(host.clone()),
    );

    let fake = window.webview().expect("webview should mount");
    assert_eq!(fake.last_url().as_deref(), Some("https://example.com/"));
    assert_eq!(fake.cookies_snapshot().len(), 1);

    // Simulate page load lifecycle and JS -> Rust IPC.
    fake.simulate_load_event(WebViewLoadEvent::Finished {
        url: "https://example.com/dashboard".to_owned(),
    });
    fake.simulate_title("Dashboard");
    fake.simulate_message("ready");
    window.step();

    assert_eq!(web.title().get(), "Dashboard");
    assert!(!web.is_loading().get());
    assert_eq!(received.get(), "ready");

    // Simulate deterministic eval_js_result responses.
    fake.set_eval_handler(|script| Ok(format!("ran:{script}")));
    let eval_out = State::new(String::new());
    web.eval_js_result("1 + 1", move |res| {
        if let Ok(val) = res {
            eval_out.set(val);
        }
    });
    assert_eq!(eval_out.get(), "ran:1 + 1");
}
```

`FakeWebView` also provides helpers for `simulate_navigate`, `simulate_new_window`, `simulate_download`, `simulate_custom_protocol`, `simulate_focus`, `simulate_escape`, `seed_cookie`, `seed_storage`, `local_storage_snapshot`, `session_storage_snapshot`, `history_actions`, `posted_messages`, `eval_scripts`, `bounds`, and `is_destroyed`.

## Next Steps

- Run deterministic UI tests for the rest of your app in [Headless Testing](headless-testing.md).
- Bundle your app for browsers with WebGPU and WebGL2 fallback in [Deploying to the Web](web-and-wasm.md).
- Integrate menus, file dialogs, and notifications in [Menu Bars & Desktop Services](menus-and-desktop-services.md).

### Embedded WebView APIs

- [`WebView`](../../reference/webview.md) (struct): Declarative embedded web content view supporting URLs, inline HTML, IPC, custom protocols, and policies.
- [`WebViewHandle`](../../reference/webview.md) (struct): Copy reactive controller exposing page signals, navigation, JS evaluation, cookies, and web storage.
- [`WebStorageHandle`](../../reference/webview.md) (struct): Copy handle for reading and mutating window.localStorage and window.sessionStorage.
- [`WebViewCookie`](../../reference/webview.md) (struct): Cookie descriptor with domain, path, expiration, HttpOnly, Secure, and SameSite flags.
- [`WebViewProfile`](../../reference/webview.md) (enum): Selects persistent Default, isolated Named, or in-memory Ephemeral browsing profiles.
- [`WebViewDataKinds`](../../reference/webview.md) (struct): Combinable flags (COOKIES, CACHE, STORAGE, ALL) passed to clear_data.
- [`WebViewResponse`](../../reference/webview.md) (struct): HTTP-like response returned from custom_protocol handlers.
- [`NavigationDecision`](../../reference/webview.md) (enum): Policy decision (Allow, Cancel, OpenExternal) returned by on_navigate.
- [`WebViewLoadEvent`](../../reference/webview.md) (enum): Page load lifecycle events (Started, Committed, Finished, Failed).
- [`WebViewError`](../../reference/webview.md) (enum): Structured runtime and validation error reported on last_error() and async callbacks.
