# URL-Path Routing

> Navigate an app with typed URL routes: Router, #[derive(Route)], Slot layouts, active links, controls bound to the query, pages kept for Back, guards, and history sync on desktop and web.

The router is how an Elegance app navigates. It turns a strongly typed Rust enum into the pages of your app: the URL says which page is shown, and links, tabs, Back, and deep links all go through it. The same router code syncs with the browser's History API on the web (`wasm32`), manages an in-memory history stack with keyboard shortcuts, mouse back/forward buttons, and deep links on desktop, and runs headlessly with `MemoryHistory` in tests.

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

A field with `#[query(default)]` that has its default value is left out of the URL, so `/projects/42` stays `/projects/42`.

Use `#[hash]` on an `Option<String>` or `String` field to bind the `#fragment` portion of the URL.

### Your Own Types in a URL with `#[derive(RouteParam)]`

A path parameter or a query field can be any type with `FromStr` and `Display`, such as `u64` or `String`. For an enum of your own, derive `RouteParam`:

```rust
#[derive(RouteParam, Clone, Copy, PartialEq, Default)]
enum FileSort {
    #[default]
    Name,
    DateAdded,
    #[param("size")]
    FileSize,
}
```

Each variant is written as its name in kebab-case, so `FileSort::DateAdded` is `?sort=date-added`. `#[param("...")]` gives it another name.

The two derives have similar names and different jobs:

| Derive | Put it on | It stands for |
| --- | --- | --- |
| `#[derive(Route)]` | The enum of your pages | A whole URL: `/projects/42?sort=size` |
| `#[derive(RouteParam)]` | An enum of plain names, without fields | One value inside a URL: the `size` in `?sort=size` |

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
            .title_template(|page| format!("{page} - Acme Studio"))
    }
}
```

The router sets the window title from `#[title(...)]`, listens to the Back and Forward keys and mouse buttons, and takes deep links. Each of these is on by default and has a method that turns it off, listed at the end of this page.

Because `Router` diffs the layout stack between the previous and next routes, navigating from `/workspace/acme/general` to `/workspace/acme/billing` keeps `AppShell`, `WorkspaceLayout`, and `SettingsLayout` mounted. Their `State` handles, focus, and scroll positions remain intact. Updating query parameters on the same route (such as changing `?q=first` to `?q=second`) also updates the view in place without discarding local component state.

### Animate Page Changes

Pages change at once unless you say otherwise. Set the motion on a `Slot()`, or on the `Router` for its outermost pages:

- **`.transition(.page_slide)`:** A new page slides in over the one before, and out again on Back.
- **`.transition(...)`:** Any other `Transition`, also [one of your own](../visuals/animations-and-transitions.md#transitions-of-your-own). It is reversed on Back, and not used when a page replaces another.
- **`.transition_for(...)`:** Your own choice for each `NavigationDirection`. `.animation(...)` sets the timing.

```rust
elg! {
    Slot()
        .transition_for(|dir| match dir {
            NavigationDirection::Forward => Transition::slide_to(Edges::TRAILING),
            NavigationDirection::Back => Transition::slide_to(Edges::LEADING),
            NavigationDirection::Replace => Transition::opacity(),
        })
        .animation(Animation::ease_out(0.2))
}
```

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

### Mark Active Links

A link knows whether its page is shown, so a sidebar needs no selection of its own. Read `is_active()` in a `LinkStyle`:

```rust
struct SidebarLinkStyle;

impl LinkStyle for SidebarLinkStyle {
    fn make_body(&self, link: LinkConfiguration) -> View {
        let label = link.label();

        elg! {
            HStack { { label } }
                .padding(horizontal: 10, vertical: 7)
                .foreground_style(move || if link.is_active() { ThemeColor::Accent } else { ThemeColor::Primary })
        }
        .into_view()
    }
}

#[component]
fn Sidebar() -> impl IntoView {
    elg! {
        VStack(alignment: .leading, spacing: 2) {
            Link("Home", to: AppRoute::Home)
            // Active on /files/docs/readme.md as well.
            Link("Files", to: AppRoute::Files { rest: Vec::new() }, section: true)
        }
        .control_style(AnyLinkStyle::new(SidebarLinkStyle))
    }
}
```

A link is active while the current page has its path and everything it names of the query and the hash. A link to `/projects/42` is active on `/projects/42?q=gpu`, but a link to `/projects/42?q=gpu` is not active on `/projects/42`.

With `section: true`, a link is active on the pages below its own as well, which is what a sidebar usually wants. Leave it off for a link to `/`, because every page is below that.

`Navigator` answers the same questions for your own views:

| Method | True when the current page is |
| --- | --- |
| `nav.is_active(&route)` | At `route`: the same path, and what `route` names of the query and the hash |
| `nav.is_path_active(&route)` | At the path of `route`, whatever the query and the hash are |
| `nav.is_section_active(&route)` | At `route`, or on a page below it |

### Read the Current Page

All of these are reactive inside closures, `Computed`, and effects:

- **`nav.current::<AppRoute>()`:** The route that is shown, as your enum.
- **`nav.title()`:** The title of the current route, for a title bar of your own.
- **`nav.query("q")` and `nav.query_all("tag")`:** The values of a query parameter.

To change the query from a callback, use `nav.replace_query(key, values)`. It takes one value, several, or `None`, which removes the parameter:

```rust
nav.replace_query("sort", "date");
nav.replace_query("tag", ["ui", "gpu"]);
nav.replace_query("tag", None);
```

`nav.push_query(key, values)` does the same and adds a history entry, so that Back undoes the change.

### Bind Controls to the Query

A control can keep its value in the URL. `nav.query_binding::<T>("key")` returns a `Binding`, which works for any control that takes one: tabs, pickers, toggles, search fields.

```rust
#[component]
fn FileList() -> impl IntoView {
    let nav = Environment::<RouterKey>::new().get();
    let search = nav.query_binding::<String>("q");
    let sort = nav.push_query_binding::<FileSort>("sort");

    elg! {
        VStack(alignment: .leading, spacing: 12) {
            TextField("Search files", search)
            Picker(sort, [
                (FileSort::Name, "Name"),
                (FileSort::DateAdded, "Date added"),
                (FileSort::FileSize, "Size"),
            ])
            FileRows(search: search, sort: sort)
        }
    }
}
```

- **The control follows the URL:** A reload, a shared link, or a deep link to `/files?sort=size` shows the same list.
- **The default stays out of the URL:** `T::default()` is written as no parameter, and a value in the URL that is not one of `T` reads as the default. `T` is any `RouteParam` with a `Default`.
- **History:** `query_binding` takes the place of the current history entry, which is right while someone types. `push_query_binding` adds an entry for each change, so Back returns to the choice before.
- **The page stays mounted:** Only the query changes, so nothing around the control is made again.

## Step 4: Keep Pages for Back

When a page is left for another one, its `Slot` keeps it. Back shows it again as it was, with its state, its focus, and the position of the scroll views in it. While it is covered, a page is not drawn, takes no input, and is not in the accessibility tree.

This is for Back only. A link to a page that was left before opens a new one.

```rust
#[component]
fn AppRoot() -> impl IntoView {
    elg! {
        Router::<AppRoute>()
            .keep_pages(5)
            .transition(.page_slide)
    }
}
```

- **`.keep_pages(count)`:** How many pages each slot keeps. The default is 10. A page further back is made again when Back comes to it, and with `keep_pages(0)` every page is.
- **`.swipe_back(bool)`:** Two fingers to the right on a touch pad drag the page away and show the one below. It is on by default, and it needs the page below to be kept.

A covered page is still mounted, so what it runs goes on. Let it rest with `nav.is_page_shown()`, which is reactive:

```rust
#[component]
fn LessonPage(id: u64) -> impl IntoView {
    let nav = Environment::<RouterKey>::new().get();
    let player = lesson_player(id);
    let resting = player.clone();

    effect(move || {
        if !nav.is_page_shown() {
            resting.pause();
        }
    });

    elg! { VideoView(&player) }
}
```

> **INFO: Read the navigator inside the page**
> Inside a page, `Environment::<RouterKey>::new().get()` is the navigator of that page. While the page is covered, it goes on reading the URL that the page was left at, so the page does not change behind the one on top.

## Step 5: Guard Navigation and Handle Redirects

Prevent users from losing unsaved work or redirect unauthenticated visitors using `.on_before_navigate(...)` on either `Router` (global) or `Navigator` (scoped to a mounted screen, returning a `GuardHandle` with `.remove()`):

```rust
Router::<AppRoute>::new()
    .on_before_navigate(move |req| {
        if has_unsaved_edits.get() {
            NavigateAnswer::Stay
        } else if matches!(req.to_route(), Some(AppRoute::Workspace { .. })) && !is_signed_in.get() {
            NavigateAnswer::redirect(AppRoute::Home)
        } else {
            NavigateAnswer::Proceed
        }
    })
```

A guard receives a `NavigateRequest` with `.from()`, `.to()`, `.from_route::<R>()`, `.to_route::<R>()`, and `.direction()`, and returns `NavigateAnswer::Proceed`, `NavigateAnswer::Stay`, or `NavigateAnswer::Redirect(url)` (or the typed helper `NavigateAnswer::redirect(route)`).

If you want to show a confirmation modal before letting a blocked transition continue, store the pending request and call `req.proceed()` if the user confirms.

Guards are asked when the path changes. They are not asked when only the query or the hash does, because the page stays where it is: switching a tab that is bound to the query does not trigger an "unsaved changes" dialog. A guard that a page added is asked only while that page is shown, not while it is covered.

## Steps Inside a Sheet with `Router::local`

A sheet, a popover, or an inspector can have steps of its own. `Router::local` is a router for them, and it starts at the URL you give it:

```rust
#[derive(Clone, PartialEq, Route)]
enum ExportStep {
    #[route("/", view: ChooseFormat)]
    Format,

    #[route("/options/:format", view: FormatOptions)]
    Options { format: String },
}

#[component]
fn ExportButton() -> impl IntoView {
    let exporting = State::new(false);

    elg! {
        Button("Export", move || exporting.set(true))
            .sheet(exporting, move || {
                Router::<ExportStep>::local("/").transition(Transition::page_slide())
            })
    }
}
```

`Link`, `Navigator`, Back, and kept pages work inside it as they do in the main router. Its history is its own and ends with the sheet: it is not in the address bar, it does not set the window title, and it takes no deep links.

## History Modes: Web, Desktop, and Tests

- **Web (`wasm32`):** By default, `Router` binds to the browser History API (`HistoryMode::path()`). Path URLs need two things from the page and its host: a `base` in the page metadata and a fallback to `index.html`, both covered in [Pages with Path Routes](../platform/web-and-wasm.md#pages-with-path-routes). Call `.base_path("/app")` if your app is hosted under a subpath, or `.hash_mode()` (`HistoryMode::Hash`) for static hosts that cannot rewrite unknown paths.
- **Desktop:** Uses `MemoryHistory` automatically. Shortcuts (`Alt+Left` and `Alt+Right`, and on macOS also `Cmd+[` and `Cmd+]`), mouse side buttons, and custom URL schemes drive navigation unless you turn them off.
- **Headless tests:** Pass `.history(Rc::new(MemoryHistory::new("/initial")))` to drive and assert URL transitions deterministically in `TestWindow`.
- **Dynamic escape hatch:** If your URLs are defined at runtime (such as a plugin or CMS), use `Router::<UntypedRoute> { route in ... }` and inspect `route.url().path()` and `route.url().query(...)`.

> **WARNING: Redirect loops and fallback order**
> Variants are matched in declaration order, except `#[fallback]` which is always tried last. Always make sure a `#[redirect(...)]` target does not bounce back to itself, and place static routes like `/projects/new` above parameterized routes like `/projects/:id`.

## See It Running

The [`router` example](https://github.com/EleganceUI/elegance/blob/main/examples/router.rs) is a small app with most of what is on this page: a sidebar of active links, stacked layouts, a layout-free focus mode, a filter and tabs in the query, tabs that are pages, a redirect, a catch-all file browser, a 404 page, an editable address bar, and an unsaved-changes guard with a confirmation alert.

```bash
# On the desktop
cargo run -p eleganceui-examples --example router

# In the browser, with real URLs (workspace example)
cargo xtask web router --serve

# In your own project (with base = "/" in [package.metadata.web])
cargo elegance web --serve
```

### Key Router Configuration Methods

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `Router::local(url)` | `impl Into<String>` | - | A router with a history of its own, for the steps inside a sheet, a popover, or an inspector. |
| `.render(fn)` | `impl Fn(&R) -> impl IntoView` | - | Overrides Routable::render when mapping matched route variants to views manually. |
| `.fallback(fn)` | `impl Fn(&UrlPath) -> impl IntoView` | - | View rendered when no route variant matches and no #[fallback] variant is defined. |
| `.mode(HistoryMode) / .base_path(prefix) / .hash_mode()` | `HistoryMode \| impl Into<String>` | - | Controls path vs hash URLs and subpath prefixes on web builds and external links. |
| `.sync_title(bool) / .title_template(fn)` | `bool, impl Fn(&str) -> String` | `true` | Syncs #[title(...)] values to the native window title or browser document title. |
| `.keyboard_shortcuts(bool) / .mouse_navigation(bool) / .deep_links(bool)` | `bool` | `true` | The keys and the mouse buttons for Back and Forward, and the URLs that the system opens the app with. |
| `.on_before_navigate(guard)` | `impl Fn(&NavigateRequest) -> NavigateAnswer` | - | Global guard that can allow (Proceed), cancel (Stay), or rewrite (Redirect) a change of the path. |
| `.keep_pages(count)` | `usize` | `10` | How many pages each slot keeps for Back, with their state and scroll position. 0 makes every page again. |
| `.swipe_back(bool)` | `bool` | `true` | Goes back with a swipe of two fingers to the right on a touch pad. |
| `.transition(transition)` | `impl Into<Transition>` | - | How pages change, reversed on Back: .page_slide slides a page in over the one before. |
| `.transition_for(fn) / .animation(anim)` | `impl Fn(NavigationDirection) -> Transition` | - | Applies direction-aware transitions (Forward, Back, Replace) when route views swap. |

### Routing APIs

- [`Router`](../../reference/layout.md) (struct): Declarative URL-path router with layouts, guards, history sync, and transitions.
- [`Route`](../../reference/dsl.md) (macro): Derive macro implementing Routable with path params, queries, layouts, nesting, and redirects.
- [`RouteParam`](../../reference/layout.md) (trait): A value inside a URL. Derive it for an enum of plain names.
- [`Slot`](../../reference/layout.md) (struct): Mounts the active child layout or leaf view inside a #[layout(...)] component, and keeps pages for Back.
- [`Navigator`](../../reference/layout.md) (struct): Environment handle for going to routes, reading the current one, binding controls to the query, and adding guards.
- [`NavigateAnswer`](../../reference/layout.md) (enum): Guard outcome: Proceed, Stay, or Redirect(UrlPath).
- [`NavigationDirection`](../../reference/layout.md) (enum): Transition direction: Forward, Back, or Replace.
- [`MemoryHistory`](../../reference/events-a11y.md) (struct): In-memory HistoryBackend used on desktop and in headless tests.
- [`Link`](../../reference/controls.md) (struct): Goes to a route with Link::to(label, route), or to an external URL, and knows whether its page is shown.
