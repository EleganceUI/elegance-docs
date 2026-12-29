# Choosing a Navigation Pattern

> Give each page a URL with the router, arrange the screen with split views, switch between things with tabs, and reveal details in place with disclosure groups.

Elegance has one navigation system: the URL-path `Router`. Its URL says which page is shown, and links, Back and Forward, deep links, and the address bar of a browser all go through it.

The other containers on this page do a different job. Split views arrange the screen, tabs switch between things, and disclosure groups reveal details. They can follow the router, but none of them keeps a history of its own, so there is always one answer to "where is the user?".

## Four Jobs, Four APIs

| Job | API | Where the state lives | Reach for it when |
| --- | --- | --- | --- |
| **Go somewhere** | `Router`, `Slot`, `Link`, `Navigator` | The URL and its history | Pages, detail screens, step-by-step flows, deep links, Back and Forward |
| **Arrange the screen** | `HSplitView`, `VSplitView` | `State<bool>` for a pane's visibility, `State<Option<f32>>` for its size | Sidebar shells, list beside detail, an editor above a terminal |
| **Switch between things** | `TabBar`, `TabView` | A `State`, a query parameter, or a route | Sections of a page, settings, open documents |
| **Reveal in place** | `DisclosureGroup` | An optional `State<bool>` | Advanced options, filter groups, inspector sections |

## When to Reach for Each One

### Go Somewhere with Links and `Navigator`

If the user would expect Back to undo it, it is navigation, and it belongs in a route. Define the pages as an enum with `#[derive(Route)]`, then go to them with a `Link` in the view or a `Navigator` in a callback:

```rust
use eleganceui::prelude::*;

#[component]
fn IssueRow(id: u64, title: String) -> impl IntoView {
    elg! {
        Link(title, to: AppRoute::Issue { id })
    }
}

#[component]
fn NewIssueButton() -> impl IntoView {
    let nav = Environment::<RouterKey>::new().get();

    elg! {
        Button("New issue", move || {
            let id = create_issue();

            nav.push(AppRoute::Issue { id });
        })
    }
}
```

The same code works on the desktop, where the history is in memory, and on the web, where it is the browser's. A page that Back returns to still has its state and scroll position. See [URL-Path Routing](url-routing.md).

### Arrange the Screen with Split Views

A router shows one page at a time. When people need two things side by side, such as a list and the selected item, or logs beneath an editor, put them in the panes of an `HSplitView` or a `VSplitView`. The user can drag the dividers, and a pane can be closed and opened again.

Split views only arrange. For the usual app shell, one pane holds a list of `Link`s and the other holds the router's `Slot()`. See [Split Views & Sidebars](split-views.md).

### Switch Between Things with Tabs

Use tabs for things at the same level that people jump between in any order. `TabView` is the short form: a bar of tabs with the content of the selected one. `TabBar` is the bar by itself, with any views in it.

What a tab bar selects decides how it behaves:

| Selection | Write it as | Choose it when |
| --- | --- | --- |
| A `State` | `TabView(tab)` | Nobody needs to come back to the tab, such as a panel in an inspector |
| A query parameter | `TabView(nav.query_binding("tab"))` | A reload or a shared link should open the same tab |
| A route | `TabBar { TabItem(to: route) }` above a `Slot()` | Each tab is a page of its own, with a title and pages below it |

See [Tabs & Disclosure Groups](tabs-and-disclosure.md).

### Reveal Details with `DisclosureGroup`

Before you add a page or a tab for a few secondary options, ask whether a `DisclosureGroup` is clearer. Its content is not mounted until it is opened, and related controls stay on the same screen.

## Combining Them in a Real App

Here is the shell of a project workspace. The split view arranges it, the links and the `Slot` go somewhere, and the settings page switches between its tabs:

```rust
use eleganceui::prelude::*;

#[derive(Clone, PartialEq, Route)]
#[layout(WorkspaceShell)]
enum AppRoute {
    #[route("/", view: OverviewPage)]
    #[title("Overview")]
    Overview,

    #[route("/issues", view: IssuesPage)]
    #[title("Issues")]
    Issues,

    #[route("/issues/:id", view: IssuePage)]
    #[title(format!("Issue #{id}"))]
    Issue { id: u64 },

    #[route("/settings", view: SettingsPage)]
    #[title("Settings")]
    Settings,
}

#[component]
fn WorkspaceShell() -> impl IntoView {
    let sidebar_open = State::new(true);

    elg! {
        HSplitView {
            VStack(alignment: .leading, spacing: 6) {
                Link("Overview", to: AppRoute::Overview)
                // Active on /issues/42 as well.
                Link("Issues", to: AppRoute::Issues, section: true)
                Link("Settings", to: AppRoute::Settings)
            }
            .padding(14)
            .frame(width: .fill, height: .fill, min_width: 180, ideal_width: 220, max_width: 320, alignment: .top_leading)
            .pane_visible(sidebar_open)

            VStack(alignment: .leading, spacing: 0) {
                Button("Toggle sidebar", move || {
                    with_animation(Animation::smooth(0.25), || sidebar_open.toggle());
                })
                .style(PlainButtonStyle)
                .padding(12)

                // The page of the current route.
                Slot()
            }
            // The page takes all the room that the sidebar leaves.
            .frame(width: .fill, height: .fill, alignment: .top_leading)
            .layout_priority(1)
        }
    }
}

#[derive(RouteParam, Clone, Copy, PartialEq, Default)]
enum SettingsTab {
    #[default]
    General,
    Shortcuts,
}

#[component]
fn SettingsPage() -> impl IntoView {
    let nav = Environment::<RouterKey>::new().get();

    elg! {
        // /settings, or /settings?tab=shortcuts
        TabView(nav.query_binding::<SettingsTab>("tab")) {
            Tab(SettingsTab::General, "General") { GeneralPane() }
            Tab(SettingsTab::Shortcuts, "Shortcuts") { ShortcutsPane() }
        }
    }
}
```

1. `Router::<AppRoute>()` at the root of the window owns the URL, the history, and the window title.
2. `WorkspaceShell` is a `#[layout(...)]`, so it stays mounted while pages change. Whether the sidebar is open, and how wide it was dragged, survives every navigation.
3. The tab of the settings page is in the query, so `/settings?tab=shortcuts` can be opened directly.

> **TIP: What belongs in the URL**
> Put what should survive a reload, a shared link, or Back in the URL: which page, which project, which tab, which search. Keep what only concerns the look of this window, such as whether the sidebar is open, in a local `State`.

## Common Pitfalls

> **WARNING: Do not keep the current page in a State too**
> With a `State<Section>` beside the router, the two can disagree after Back or a deep link. Read the route with `nav.current::<AppRoute>()` or `nav.is_active(&route)`. For a control, bind it to the query with `nav.query_binding`.

- **Several routers for one window:** A window has one main `Router`. Give sections of the app their own route enums with `#[nest("/prefix")]` and `#[child]`, and their own shells with `#[layout(...)]`. A second router is right only for steps inside a sheet, a popover, or an inspector: that is [`Router::local`](url-routing.md#steps-inside-a-sheet-with-routerlocal).
- **Tabs for a wizard:** Tabs let people jump to any step. If step 2 depends on step 1, make the steps routes of a `Router::local`, so that Back goes one step back.
- **Complex forms in popovers:** Popovers close on a click outside or `Escape`. For a form with Save and Cancel, use a route, a pane, or a `.sheet(...)` (see [Popovers, Sheets, Alerts & Tooltips](../controls/overlays-and-modals.md)).

## Where to Go Next

### Navigation Guides

- [`URL-Path Routing`](url-routing.md) (article): Define typed routes, share layouts with Slot, mark active links, bind controls to the query, keep pages for Back, and guard navigation.
- [`Split Views & Sidebars`](split-views.md) (article): Arrange resizable, closable panes with HSplitView and VSplitView, and build a sidebar of links beside a Slot.
- [`Tabs & Disclosure Groups`](tabs-and-disclosure.md) (article): Switch between sections with TabView, build your own bars with TabBar and TabItem, style them, and reveal sections with DisclosureGroup.
