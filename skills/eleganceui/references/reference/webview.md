# Elegance API Reference: Embedded WebView

> Declarative WebView, reactive WebViewHandle controller, JS/Rust IPC, custom protocols, cookies, and web storage behind the webview feature.
> 27 public symbols.

## AutoplayPolicy

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::AutoplayPolicy;` | **Crate:** `elg-platform`
- **Summary:** Media autoplay policy for an embedded webview.

```rust
pub enum AutoplayPolicy {
    UserGestureRequired,
    Allow,
    AllowMuted,
    Deny,
}
```

**Variants:**
- `UserGestureRequired`: Media requires a user gesture before playback starts (default).
- `Allow`: Allow autoplay with audio.
- `AllowMuted`: Allow autoplay only while muted.
- `Deny`: Disallow autoplay.

## CookieSameSite

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::CookieSameSite;` | **Crate:** `elg-platform`
- **Summary:** SameSite policy for a WebViewCookie.

```rust
pub enum CookieSameSite {
    None,
    Lax,
    Strict,
}
```

**Variants:**
- `None`: Cookie is sent on cross-site requests (requires `secure = true` in modern engines).
- `Lax`: Cookie is sent on top-level cross-site navigations and same-site requests (default).
- `Strict`: Cookie is sent only on same-site requests.

## DownloadDecision

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::DownloadDecision;` | **Crate:** `elg-platform`
- **Summary:** Policy decision returned by .on_download(...).

```rust
pub enum DownloadDecision {
    Allow(PathBuf),
    Cancel,
}
```

**Variants:**
- `Allow(PathBuf)`: Allow the download and write it to the given destination file path.
- `Cancel`: Cancel the download (default).

## DownloadRequest

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DownloadRequest;` | **Crate:** `elg-platform`
- **Summary:** Information about a requested file download passed to .on_download(...).

```rust
pub struct DownloadRequest {
    pub url: String,
    pub suggested_filename: String,
    pub mime_type: Option<String>,
    pub total_bytes: Option<u64>,
}
```

**Fields:**
- `url: String`
- `suggested_filename: String`
- `mime_type: Option<String>`
- `total_bytes: Option<u64>`

## IntoWebViewSource

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::IntoWebViewSource;` | **Crate:** `elg-ui`
- **Summary:** Conversion into a reactive Prop<WebViewSource> accepted by WebView::new and WebView(src) in elg!.

```rust
pub trait IntoWebViewSource
```

**Methods:**
- `fn into_webview_source(self) -> Prop<WebViewSource>`

## MAX_COOKIE_FIELD_BYTES

- **Kind:** `constant` | **Import:** `use eleganceui::prelude::MAX_COOKIE_FIELD_BYTES;` | **Crate:** `elg-platform`
- **Summary:** Maximum byte length accepted for a cookie name, value, domain, or path (16 KiB).

```rust
pub const MAX_COOKIE_FIELD_BYTES: usize = 16_384usize;
```

## MAX_CUSTOM_HEADERS

- **Kind:** `constant` | **Import:** `use eleganceui::prelude::MAX_CUSTOM_HEADERS;` | **Crate:** `elg-platform`
- **Summary:** Maximum number of custom headers accepted by load_url_with_headers.

```rust
pub const MAX_CUSTOM_HEADERS: usize = 64usize;
```

## MAX_CUSTOM_PROTOCOL_RESPONSE_BYTES

- **Kind:** `constant` | **Import:** `use eleganceui::prelude::MAX_CUSTOM_PROTOCOL_RESPONSE_BYTES;` | **Crate:** `elg-platform`
- **Summary:** Maximum byte length accepted for a custom protocol response body (64 MiB).

```rust
pub const MAX_CUSTOM_PROTOCOL_RESPONSE_BYTES: usize = 67_108_864usize;
```

## MAX_IPC_BYTES

- **Kind:** `constant` | **Import:** `use eleganceui::prelude::MAX_IPC_BYTES;` | **Crate:** `elg-platform`
- **Summary:** Maximum byte length accepted for a JS <-> Rust IPC message payload (4 MiB).

```rust
pub const MAX_IPC_BYTES: usize = 4_194_304usize;
```

## MAX_PROFILE_NAME_BYTES

- **Kind:** `constant` | **Import:** `use eleganceui::prelude::MAX_PROFILE_NAME_BYTES;` | **Crate:** `elg-platform`
- **Summary:** Maximum byte length accepted for a named webview profile identifier.

```rust
pub const MAX_PROFILE_NAME_BYTES: usize = 128usize;
```

## MAX_URL_BYTES

- **Kind:** `constant` | **Import:** `use eleganceui::prelude::MAX_URL_BYTES;` | **Crate:** `elg-platform`
- **Summary:** Maximum byte length accepted for a URL passed to a webview (64 KiB).

```rust
pub const MAX_URL_BYTES: usize = 65_536usize;
```

## NavigationDecision

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::NavigationDecision;` | **Crate:** `elg-platform`
- **Summary:** Policy decision returned by .on_navigate(...).

```rust
pub enum NavigationDecision {
    Allow,
    Cancel,
    OpenExternal,
}
```

**Variants:**
- `Allow`: Allow the navigation inside the webview.
- `Cancel`: Block the navigation.
- `OpenExternal`: Block the navigation in the webview and open the URL in the system's default browser.

## NavigationDecisionRequest

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::NavigationDecisionRequest;` | **Crate:** `elg-platform`
- **Summary:** Information about a pending navigation passed to .on_navigate(...).

```rust
pub struct NavigationDecisionRequest {
    pub url: String,
    pub is_main_frame: bool,
    pub is_user_initiated: bool,
}
```

**Fields:**
- `url: String`
- `is_main_frame: bool`
- `is_user_initiated: bool`

## NewWindowDecision

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::NewWindowDecision;` | **Crate:** `elg-platform`
- **Summary:** Policy decision returned by .on_new_window(...).

```rust
pub enum NewWindowDecision {
    OpenInCurrent,
    OpenExternal,
    Cancel,
}
```

**Variants:**
- `OpenInCurrent`: Navigate the current webview to the requested URL.
- `OpenExternal`: Open the requested URL in the system's default browser.
- `Cancel`: Ignore and block the new-window request (default).

## NewWindowRequest

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::NewWindowRequest;` | **Crate:** `elg-platform`
- **Summary:** Information about a new-window request (window.open / target="_blank") passed to .on_new_window(...).

```rust
pub struct NewWindowRequest {
    pub url: String,
    pub is_user_initiated: bool,
}
```

**Fields:**
- `url: String`
- `is_user_initiated: bool`

## WebStorageHandle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::WebStorageHandle;` | **Crate:** `elg-ui`
- **Summary:** Scoped handle for interacting with window.localStorage or window.sessionStorage of a WebViewHandle.

```rust
pub struct WebStorageHandle { /* private fields */ }
```

**Methods:**
- `pub fn kind(&self) -> WebStorageKind` - Which web storage area (`Local` or `Session`) this handle targets.
- `pub fn get( &self, key: impl AsRef<str>, on_result: impl FnOnce(Result<Option<String>, WebViewError>) + 'static, )` - Reads the value stored under `key` asynchronously on the UI thread.
- `pub fn set(&self, key: impl AsRef<str>, value: impl AsRef<str>)` - Writes `value` under `key`.
- `pub fn remove(&self, key: impl AsRef<str>)` - Removes `key` from storage.
- `pub fn keys(&self, on_result: impl FnOnce(Result<Vec<String>, WebViewError>) + 'static)` - Lists all keys currently stored in this storage area asynchronously on the UI thread.
- `pub fn entries( &self, on_result: impl FnOnce(Result<Vec<(String, String)>, WebViewError>) + 'static, )` - Lists all `(key, value)` entries in this storage area asynchronously on the UI thread.
- `pub fn clear(&self)` - Clears all entries in this storage area.

## WebStorageKind

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::WebStorageKind;` | **Crate:** `elg-platform`
- **Summary:** Selects between window.localStorage and window.sessionStorage.

```rust
pub enum WebStorageKind {
    Local,
    Session,
}
```

**Variants:**
- `Local`: Persistent origin-scoped `window.localStorage`.
- `Session`: Session-scoped `window.sessionStorage`.

## WebView

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::WebView;` | **Crate:** `elg-ui`
- **Summary:** Declarative view hosting a native or browser-embedded webview.
- **`elg!` DSL:** `WebView(impl IntoWebViewSource)`, `WebView()`

```rust
pub struct WebView { /* private fields */ }
```

**Methods:**
- `pub fn new(source: impl IntoWebViewSource) -> Self` - Creates a webview from a URL, reactive URL state, or `WebViewSource`.
- `pub fn url(url: impl IntoProp<String>) -> Self` - Creates a webview that loads and reactively tracks `url`.
- `pub fn html(html: impl IntoProp<String>) -> Self` - Creates a webview that renders inline HTML directly.
- `pub fn html_with_base(html: impl IntoProp<String>, base_url: impl Into<String>) -> Self` - Creates a webview that renders inline HTML with `base_url` for resolving relative URLs.
- `pub fn blank() -> Self` - Creates an empty webview driven imperatively through a `WebViewHandle`.
- `pub fn controller(self, handle: WebViewHandle) -> Self` - Attaches a reactive/imperative `WebViewHandle` controller.
- `pub fn profile(self, profile: impl Into<WebViewProfile>) -> Self` - Selects the storage/session profile (`.default`, `.ephemeral`, or `WebViewProfile::Named`).
- `pub fn user_agent(self, ua: impl Into<String>) -> Self` - Overrides the HTTP `User-Agent` header sent by the webview.
- `pub fn transparent(self, transparent: impl IntoProp<bool>) -> Self` - Makes the webview canvas transparent so Elegance backgrounds show through.
- `pub fn devtools(self, enabled: bool) -> Self` - Enables or disables browser developer tools (defaults to `false`).
- `pub fn init_script(self, script: impl Into<String>) -> Self` - Injects JavaScript at document start before page scripts run. Chainable.
- `pub fn custom_protocol( self, scheme: impl Into<String>, handler: impl Fn(&WebViewRequest) -> WebViewResponse + 'static, ) -> Self` - Registers a custom URL protocol handler (for example `"app"` for `app://...`). Chainable.
- `pub fn on_navigate( self, handler: impl FnMut(&NavigationDecisionRequest) -> NavigationDecision + 'static, ) -> Self` - Decides whether each navigation should be allowed, cancelled, or opened externally.
- `pub fn on_new_window( self, handler: impl FnMut(&NewWindowRequest) -> NewWindowDecision + 'static, ) -> Self` - Decides how `window.open` / `target="_blank"` requests are handled (defaults to `Cancel`).
- `pub fn on_message(self, handler: impl FnMut(&str) + 'static) -> Self` - Receives string payloads posted from JavaScript via `window.elegance.postMessage(payload)`.
- `pub fn on_load_state(self, handler: impl FnMut(&WebViewLoadEvent) + 'static) -> Self` - Receives page load lifecycle events (`Started`, `Committed`, `Finished`, `Failed`).
- `pub fn on_title_change(self, handler: impl FnMut(&str) + 'static) -> Self` - Receives document title changes.
- `pub fn on_download( self, handler: impl FnMut(&DownloadRequest) -> DownloadDecision + 'static, ) -> Self` - Decides whether a download is allowed (and where to save it) or cancelled (default).
- `pub fn autoplay(self, policy: impl Into<AutoplayPolicy>) -> Self` - Sets the media autoplay policy (defaults to `AutoplayPolicy::UserGestureRequired`).
- `pub fn context_menu(self, enabled: bool) -> Self` - Enables or disables the native webview context menu (defaults to `true`).

## WebViewCookie

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::WebViewCookie;` | **Crate:** `elg-platform`
- **Summary:** An HTTP cookie stored in a webview profile's native cookie jar.

```rust
pub struct WebViewCookie {
    pub name: String,
    pub value: String,
    pub domain: String,
    pub path: String,
    pub expires: Option<i64>,
    pub http_only: bool,
    pub secure: bool,
    pub same_site: CookieSameSite,
}
```

**Fields:**
- `name: String`
- `value: String`
- `domain: String`
- `path: String`
- `expires: Option<i64>`: Expiration time as Unix timestamp in seconds, or `None` for a session cookie.
- `http_only: bool`: Whether the cookie is hidden from `document.cookie` JavaScript access.
- `secure: bool`: Whether the cookie is sent only over HTTPS.
- `same_site: CookieSameSite`

**Methods:**
- `pub fn new( name: impl Into<String>, value: impl Into<String>, domain: impl Into<String>, ) -> Self` - Creates a new session cookie for `domain` with path `"/"` and `CookieSameSite::Lax`.
- `pub fn path(self, path: impl Into<String>) -> Self` - Sets the cookie path (defaults to `"/"`).
- `pub fn expires(self, unix_seconds: impl Into<Option<i64>>) -> Self` - Sets the cookie expiration as a Unix timestamp in seconds (`None` makes it a session cookie).
- `pub fn http_only(self, http_only: bool) -> Self` - Marks the cookie as `HttpOnly`.
- `pub fn secure(self, secure: bool) -> Self` - Marks the cookie as `Secure` (HTTPS only).
- `pub fn same_site(self, same_site: impl Into<CookieSameSite>) -> Self` - Sets the cookie's `SameSite` policy.

## WebViewDataKinds

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::WebViewDataKinds;` | **Crate:** `elg-platform`
- **Summary:** Bitmask selecting which browsing data categories WebViewInstance::clear_data removes.

```rust
pub struct WebViewDataKinds(/* private */);
```

**Methods:**
- `pub const fn is_empty(self) -> bool` - Whether no data kinds are selected.
- `pub const fn contains(self, other: Self) -> bool` - Whether all flags in `other` are set in `self`.
- `pub const fn bits(self) -> u8` - Raw bit representation.

## WebViewError

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::WebViewError;` | **Crate:** `elg-platform`
- **Summary:** Errors reported by webview creation, navigation, IPC, or script evaluation.

```rust
pub enum WebViewError {
    Unavailable(String),
    InvalidUrl(String),
    InvalidScheme(String),
    InvalidProfile(String),
    InvalidCookie(String),
    InvalidHeader(String),
    PayloadTooLarge { size: usize, limit: usize },
    ScriptFailed(String),
    NavigationFailed(String),
    Unsupported(String),
    Detached,
    Platform(String),
}
```

**Variants:**
- `Unavailable(String)`: The platform webview runtime is unavailable (for example WebView2 Runtime is not installed).
- `InvalidUrl(String)`: A URL was empty, too long, or contained invalid control characters.
- `InvalidScheme(String)`: A custom protocol scheme was malformed or reserved.
- `InvalidProfile(String)`: A named profile identifier was empty, too long, or contained unsafe characters.
- `InvalidCookie(String)`: A cookie field was empty, malformed, or contained forbidden characters.
- `InvalidHeader(String)`: A custom HTTP request header name or value was invalid.
- `PayloadTooLarge { size: usize, limit: usize }`: An IPC or custom-protocol payload exceeded its byte limit.
- `ScriptFailed(String)`: Evaluating JavaScript failed or threw an uncaught error.
- `NavigationFailed(String)`: Navigation failed to load the target resource.
- `Unsupported(String)`: The requested operation is not supported by the active backend (for example cross-origin `eval_js` inside a browser `<iframe>`).
- `Detached`: The controller is not attached to a live mounted webview.
- `Platform(String)`: An underlying platform error occurred.

## WebViewHandle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::WebViewHandle;` | **Crate:** `elg-ui`
- **Summary:** Lightweight UI-thread controller attached to a WebView via .controller(handle).

```rust
pub struct WebViewHandle { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self` - Creates a new webview controller handle.
- `pub fn is_attached(&self) -> bool` - Whether this handle is currently attached to a live mounted webview.
- `pub fn url(&self) -> Signal<String>` - Reactive signal holding the webview's current URL.
- `pub fn title(&self) -> Signal<String>` - Reactive signal holding the current document title.
- `pub fn is_loading(&self) -> Signal<bool>` - Reactive signal indicating whether the webview is currently loading.
- `pub fn progress(&self) -> Signal<f32>` - Reactive signal holding estimated load progress in `0.0..=1.0`.
- `pub fn can_go_back(&self) -> Signal<bool>` - Reactive signal indicating whether backward session history navigation is available.
- `pub fn can_go_forward(&self) -> Signal<bool>` - Reactive signal indicating whether forward session history navigation is available.
- `pub fn last_error(&self) -> Signal<Option<WebViewError>>` - Reactive signal holding the most recent backend or validation error, if any.
- `pub fn load_url(&self, url: impl AsRef<str>)` - Navigates the webview to `url`. Invalid URLs are rejected without panicking and recorded in `last_error`.
- `pub fn load_html(&self, html: impl AsRef<str>, base_url: Option<&str>)` - Renders inline `html` in the webview, optionally resolving relative links against `base_url`.
- `pub fn go_back(&self)` - Navigates backward in session history.
- `pub fn go_forward(&self)` - Navigates forward in session history.
- `pub fn reload(&self)` - Reloads the current page.
- `pub fn stop(&self)` - Stops an in-progress load.
- `pub fn eval_js(&self, script: impl AsRef<str>)` - Evaluates JavaScript without returning a result.
- `pub fn eval_js_result( &self, script: impl AsRef<str>, on_result: impl FnOnce(Result<String, WebViewError>) + 'static, )` - Evaluates JavaScript and delivers the JSON-serialized result asynchronously on the UI thread.
- `pub fn post_message(&self, payload: impl AsRef<str>)` - Posts a string payload to page JavaScript (`window.elegance.onMessage`).
- `pub fn set_zoom(&self, factor: f64)` - Sets the page zoom factor (clamped to `0.25..=5.0`; non-finite or non-positive values reset to `1.0`).
- `pub fn open_devtools(&self)` - Opens developer tools for this webview. This is a no-op unless `.devtools(true)` was enabled on the mounted `WebView`.
- `pub fn load_url_with_headers( &self, url: impl AsRef<str>, headers: impl IntoIterator<Item = (impl Into<String>, impl Into<String>)>, )` - Navigates the webview to `url` with additional HTTP request `headers`.
- `pub fn clear_data(&self, kinds: WebViewDataKinds)` - Clears the selected browsing data categories (`COOKIES`, `CACHE`, `STORAGE`, or `ALL`) for the webview's active profile.
- `pub fn cookies( &self, url: Option<&str>, on_result: impl FnOnce(Result<Vec<WebViewCookie>, WebViewError>) + 'static, )` - Queries cookies from the active profile's native cookie jar (including `HttpOnly` cookies on desktop backends).
- `pub fn set_cookie(&self, cookie: WebViewCookie)` - Inserts or updates a cookie in the active profile's native cookie jar.
- `pub fn delete_cookie( &self, name: impl AsRef<str>, domain: impl AsRef<str>, path: impl AsRef<str>, )` - Deletes cookies matching `name`, `domain`, and `path` from the active profile's cookie jar.
- `pub fn clear_cookies(&self)` - Deletes all cookies from the active profile's cookie jar.
- `pub fn local_storage(&self) -> WebStorageHandle` - Returns a lightweight `Copy` handle for reading and mutating `window.localStorage` in the current document's origin.
- `pub fn session_storage(&self) -> WebStorageHandle` - Returns a lightweight `Copy` handle for reading and mutating `window.sessionStorage` in the current document's origin.

## WebViewLoadEvent

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::WebViewLoadEvent;` | **Crate:** `elg-platform`
- **Summary:** Page load lifecycle event emitted to .on_load_state(...).

```rust
pub enum WebViewLoadEvent {
    Started { url: String },
    Committed { url: String },
    Finished { url: String },
    Failed { url: String, error: String },
}
```

**Variants:**
- `Started { url: String }`: Navigation started for `url`.
- `Committed { url: String }`: Response headers received and document content has begun committing.
- `Finished { url: String }`: Document load finished successfully.
- `Failed { url: String, error: String }`: Navigation or document load failed.

## WebViewProfile

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::WebViewProfile;` | **Crate:** `elg-platform`
- **Summary:** Storage and session isolation profile for a webview.

```rust
pub enum WebViewProfile {
    Default,
    Ephemeral,
    Named(String),
}
```

**Variants:**
- `Default`: The application's default persistent profile.
- `Ephemeral`: In-memory only: zero cookies, cache, or storage written to disk.
- `Named(String)`: An isolated persistent storage partition identified by name.

**Methods:**
- `pub fn named(name: impl Into<String>) -> Self` - Convenience constructor for an isolated named persistent profile.

## WebViewRequest

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::WebViewRequest;` | **Crate:** `elg-platform`
- **Summary:** HTTP-like request delivered to a .custom_protocol(scheme, handler) callback.

```rust
pub struct WebViewRequest {
    pub url: String,
    pub method: String,
    pub headers: Vec<(String, String)>,
    pub body: Vec<u8>,
}
```

**Fields:**
- `url: String`
- `method: String`
- `headers: Vec<(String, String)>`
- `body: Vec<u8>`

## WebViewResponse

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::WebViewResponse;` | **Crate:** `elg-platform`
- **Summary:** Response returned by a .custom_protocol(scheme, handler) callback.

```rust
pub struct WebViewResponse {
    pub status: u16,
    pub content_type: String,
    pub headers: Vec<(String, String)>,
    pub body: Vec<u8>,
}
```

**Fields:**
- `status: u16`
- `content_type: String`
- `headers: Vec<(String, String)>`
- `body: Vec<u8>`

**Methods:**
- `pub fn new( status: u16, content_type: impl Into<String>, body: impl Into<Vec<u8>>, ) -> Self` - Builds a response with explicit status code, MIME content type, and body bytes.
- `pub fn ok(content_type: impl Into<String>, body: impl Into<Vec<u8>>) -> Self` - Builds a `200 OK` response.
- `pub fn html(html: impl Into<String>) -> Self` - Builds a `200 OK` UTF-8 HTML response.
- `pub fn text(text: impl Into<String>) -> Self` - Builds a `200 OK` UTF-8 plain text response.
- `pub fn not_found() -> Self` - Builds a `404 Not Found` response.
- `pub fn header(self, name: impl Into<String>, value: impl Into<String>) -> Self` - Appends a response header.

## WebViewSource

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::WebViewSource;` | **Crate:** `elg-platform`
- **Summary:** Initial or updated content source for a webview.

```rust
pub enum WebViewSource {
    Url(String),
    Html { html: String, base_url: Option<String> },
    Blank,
}
```

**Variants:**
- `Url(String)`: Navigate to a URL.
- `Html { html: String, base_url: Option<String> }`: Render inline HTML with an optional base URL for relative links and assets.
- `Blank`: Mount an empty webview driven imperatively through a handle.
