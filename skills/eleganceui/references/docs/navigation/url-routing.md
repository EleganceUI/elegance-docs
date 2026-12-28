# URL-Path Routing

> Build typed URL-path navigation with Router, #[derive(Route)], Slot layouts, Navigator, Link::to, query parameters, guards, and cross-platform history sync.

Elegance's URL-path router turns a strongly typed Rust enum into a full multi-screen navigation system. The same router code syncs with the browser's History API on the web (`wasm32`), manages an in-memory history stack with keyboard shortcuts, mouse back/forward buttons, and deep links on desktop, and runs headlessly with `MemoryHistory` in tests.

## Step 1: Define a Typed Route Enum

Start by deriving `Route` on an enum that lists every destination in your app. Path parameters (`:id`), catch-all segments (`..rest`), query parameters (`#[query]`), URL fragments (`#[hash]`), redirects (`#[redirect(...)]`), titles (`#[title(...)]`), and fallbacks (`#[fallback]`) are all checked at compile time:

```rust
use eleganceui::prelude::*;

#[derive(Clone, PartialEq, Route)]
#[layout(AppShell)]
enum AppRoute {
    #[route("/", view: HomeView)]
    #[title("Home")]
    Home,

    #[route("/projects/:id", view: ProjectView)]
    #[title(format!("Project #{id}"))]
    Project {
        id: u64,
        #[query(default)]
        q: String,
        #[query]
        tag: Vec<String>,
        #[hash]
        section: Option<String>,
    },

    #[nest("/workspace/:workspace")]
    #[layout(WorkspaceLayout(workspace))]
    Workspace {
        workspace: String,
        #[child]
        route: SettingsRoute,
    },

    #[route("/old-home")]
    #[redirect(AppRoute::Home)]
    LegacyHome,

    #[route("/files/..rest", view: FilesView)]
    #[title("Files")]
    Files { rest: Vec<String> },

    #[fallback]
    #[route("/..path", view: NotFoundView)]
    #[title("Not Found")]
    NotFound { path: String },
}
```

When a variant names `view: MyComponent`, `#[derive(Route)]` automatically forwards matching route fields to `MyComponent`'s props by name. You can also omit `view:` on variants and supply a `.render(|route| ...)` closure on `Router` when you prefer centralizing view construction in one `match`.

### Query Parameters and Hash Fragments

`#[query]` adapts to the Rust field type:
- `Option<T>`: parses the query key if present, or `None` when omitted.
- `Vec<T>`: collects repeated keys (such as `?tag=ui&tag=router`).
- Plain `T` with `#[query(default)]`: falls back to `T::default()` when missing.
- Plain `T` without `default`: treats the query key as required for the route to match.
- Custom key name: use `#[query("q")]` or `#[query(name = "q", default)]` when the URL key differs from the Rust field name.

Use `#[hash]` on an `Option<String>` or `String` field to bind the `#fragment` portion of the URL.

## Step 2: Mount `Router` and Render Nested Layouts with `Slot`

Any component referenced by `#[layout(...)]` renders the next layout layer or active leaf screen wherever you place `Slot()`.

```rust
#[derive(Clone, PartialEq, Route)]
#[layout(SettingsLayout)]
enum SettingsRoute {
    #[route("/general", view: GeneralSettings)]
    #[title("General Settings")]
    General,

    #[route("/billing", view: BillingSettings)]
    #[title("Billing")]
    Billing,

    // Clear every ancestor layout for a clean print-preview screen.
    #[route("/print", view: PrintSettings)]
    #[layout(none)]
    #[title("Print Preview")]
    Print,

    // Drop ancestor layouts and start a fresh layout stack.
    #[route("/focus", view: FocusSettings)]
    #[layout(reset_to: MinimalLayout)]
    #[title("Focus Mode")]
    Focus,
}

#[component]
fn AppShell() -> impl IntoView {
    elg! {
        VStack(spacing: 0) {
            NavBar()
            Separator()
            Slot()
        }
    }
}

#[component]
fn WorkspaceLayout(workspace: String) -> impl IntoView {
    elg! {
        HStack(spacing: 0) {
            WorkspaceSidebar(workspace: workspace)
            Separator(.vertical)
            Slot()
                .transition_for(|dir| match dir {
                    NavigationDirection::Forward => Transition::slide(),
                    NavigationDirection::Back => Transition::slide(),
                    NavigationDirection::Replace => Transition::opacity(),
                })
                .animation(Animation::ease_out(0.2))
        }
    }
}
```

At the root of your window, mount `Router::<AppRoute>::new()` (or `Router::<AppRoute>()` inside `elg!`):

```rust
#[component]
fn AppRoot() -> impl IntoView {
    elg! {
        Router::<AppRoute>()
            .sync_title(true)
            .title_template(|page| format!("{page} - Acme Studio"))
            .keyboard_shortcuts(true)
            .mouse_navigation(true)
            .deep_links(true)
    }
}
```

Because `Router` diffs the layout stack between the previous and next routes, navigating from `/workspace/acme/general` to `/workspace/acme/billing` keeps `AppShell`, `WorkspaceLayout`, and `SettingsLayout` mounted. Their `State` handles, focus, and scroll positions remain intact. Updating query parameters on the same route (such as changing `?q=first` to `?q=second`) also updates the view in place without discarding local component state.

## Step 3: Navigate with `Link::to` and `Navigator`

For declarative navigation, use `Link::to("Label", route)` (or `Link("Label", to: route)` in `elg!`). It handles standard clicks, `Ctrl`/`Cmd`+click (opening in a new browser tab on web or invoking `.on_open_in_new_window(...)` on desktop), and `AccessRole::Link` semantics automatically. Call `.replace(true)` when a link should replace the current history entry instead of pushing.

For programmatic navigation inside callbacks, read `Navigator` from the environment with `Environment::<RouterKey>::new().get()`:

```rust
#[component]
fn NavBar() -> impl IntoView {
    // `Navigator` is a cheap handle: give each closure its own clone.
    let nav = Environment::<RouterKey>::new().get();
    let (back, can_back) = (nav.clone(), nav.clone());
    let (forward, can_forward) = (nav.clone(), nav);

    elg! {
        HStack(spacing: 12) {
            Link("Home", to: AppRoute::Home)
            Link("Project 42", to: AppRoute::Project {
                id: 42,
                q: String::new(),
                tag: Vec::new(),
                section: None,
            })

            Spacer()

            Button("Back", move || { back.back(); })
                .disabled(move || !can_back.can_go_back())
            Button("Forward", move || { forward.forward(); })
                .disabled(move || !can_forward.can_go_forward())
        }
        .padding(horizontal: 16, vertical: 10)
    }
}
```

### Reactive Query and Active-Route Helpers

`Navigator` reads reactively inside closures, `Computed`, and effects:
- **Active checks:** `nav.is_active(&route)` checks exact route match (including query), while `nav.is_path_active(&route)` ignores query and hash differences.
- **Query updates:** `nav.query("q")` and `nav.query_all("tag")` read current query values; `nav.replace_query("q", "rust")`, `nav.push_query("q", "rust")`, `nav.replace_query_all("tag", ["ui", "gpu"])`, `nav.remove_query("q")`, and `nav.push_remove_query("q")` mutate query strings cleanly without rebuilding the entire route manually.
- **Stack bridging:** Call `nav.sync_stack(root_route, path_state)` to keep a `NavigationStack`'s `State<Vec<R>>` synchronized with the enclosing router.

## Step 4: Guard Navigation and Handle Redirects

Prevent users from losing unsaved work or redirect unauthenticated visitors using `.on_before_navigate(...)` on either `Router` (global) or `Navigator` (scoped to a mounted screen, returning a `GuardHandle` with `.remove()`):

```rust
Router::<AppRoute>::new()
    .on_before_navigate(move |req| {
        if has_unsaved_edits.get() {
            NavigateAnswer::Stay
        } else if req.to_route::<AppRoute>() == Some(AppRoute::Settings) && !is_signed_in.get() {
            NavigateAnswer::redirect(AppRoute::Home)
        } else {
            NavigateAnswer::Proceed
        }
    })
```

A guard receives a `NavigateRequest` with `.from()`, `.to()`, `.from_route::<R>()`, `.to_route::<R>()`, and `.direction()`, and returns `NavigateAnswer::Proceed`, `NavigateAnswer::Stay`, or `NavigateAnswer::Redirect(url)` (or the typed helper `NavigateAnswer::redirect(route)`).

If you want to show a confirmation modal before letting a blocked transition continue, store the pending request and call `req.proceed()` if the user confirms.

## History Modes: Web, Desktop, and Tests

- **Web (`wasm32`):** By default, `Router` binds to the browser History API (`HistoryMode::path()`). Path URLs need two things from the page and its host: a `base` in the page metadata and a fallback to `index.html`, both covered in [Pages with Path Routes](../platform/web-and-wasm.md#pages-with-path-routes). Call `.base_path("/app")` if your app is hosted under a subpath, or `.hash_mode()` (`HistoryMode::Hash`) for static hosts that cannot rewrite unknown paths.
- **Desktop:** Uses `MemoryHistory` automatically. Enable `.keyboard_shortcuts(true)`, `.mouse_navigation(true)`, and `.deep_links(true)` so OS shortcuts, mouse side buttons, and custom URL schemes drive navigation.
- **Headless tests:** Pass `.history(Rc::new(MemoryHistory::new("/initial")))` to drive and assert URL transitions deterministically in `TestWindow`.
- **Dynamic escape hatch:** If your URLs are defined at runtime (such as a plugin or CMS), use `Router::<UntypedRoute> { route in ... }` and inspect `route.url().path()` and `route.url().query(...)`.

> **WARNING: Redirect loops and fallback order**
> Variants are matched in declaration order, except `#[fallback]` which is always tried last. Always make sure a `#[redirect(...)]` target does not bounce back to itself, and place static routes like `/projects/new` above parameterized routes like `/projects/:id`.

## See It Running

The [`router` example](https://github.com/EleganceUI/elegance/blob/main/examples/router.rs) is a small app with every piece on this page: stacked layouts, a layout-free focus mode, query-synced filters and tabs, a redirect, a catch-all file browser, a 404 page, an editable address bar, and an unsaved-changes guard with a confirmation alert.

```bash
# On the desktop
cargo run -p eleganceui-examples --example router

# In the browser, with real URLs (workspace example)
cargo xtask web router --serve

# In your own project (with base = "/" in [package.metadata.web])
cargo elegance web --serve
```

### Key Router Configuration Methods

| Option | Type | Description |
| --- | --- | --- |
| `.render(fn)` | `impl Fn(&R) -> impl IntoView` | Overrides Routable::render when mapping matched route variants to views manually. |
| `.fallback(fn)` | `impl Fn(&UrlPath) -> impl IntoView` | View rendered when no route variant matches and no #[fallback] variant is defined. |
| `.mode(HistoryMode) / .base_path(prefix) / .hash_mode()` | `HistoryMode \| impl Into<String>` | Controls path vs hash URLs and subpath prefixes on web builds and external links. |
| `.sync_title(bool) / .title_template(fn)` | `bool, impl Fn(&str) -> String` | Syncs #[title(...)] values to the native window title or browser document title. |
| `.on_before_navigate(guard)` | `impl Fn(&NavigateRequest) -> NavigateAnswer` | Global guard that can allow (Proceed), cancel (Stay), or rewrite (Redirect) any transition. |
| `.transition_for(fn) / .animation(anim)` | `impl Fn(NavigationDirection) -> Transition` | Applies direction-aware transitions (Forward, Back, Replace) when route views swap. |

### Routing APIs

- [`Router`](../../reference/layout.md) (struct): Declarative URL-path router with layouts, guards, history sync, and transitions.
- [`Route`](../../reference/dsl.md) (macro): Derive macro implementing Routable with path params, queries, layouts, nesting, and redirects.
- [`Slot`](../../reference/layout.md) (struct): Mounts the active child layout or leaf view inside a #[layout(...)] component.
- [`Navigator`](../../reference/layout.md) (struct): Environment handle for pushing, replacing, querying, guarding, and syncing navigation stacks.
- [`NavigateAnswer`](../../reference/layout.md) (enum): Guard outcome: Proceed, Stay, or Redirect(UrlPath).
- [`NavigationDirection`](../../reference/layout.md) (enum): Transition direction: Forward, Back, or Replace.
- [`MemoryHistory`](../../reference/events-a11y.md) (struct): In-memory HistoryBackend used on desktop and in headless tests.
- [`Link`](../../reference/controls.md) (struct): Declarative route and external URL link control with Link::to(label, route).
