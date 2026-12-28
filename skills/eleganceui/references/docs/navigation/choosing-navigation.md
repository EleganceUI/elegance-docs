# Choosing a Navigation Pattern

> Decide when to use URL-path routing, navigation stacks, split views, tabs, or disclosure groups, and see how Elegance lets you combine them cleanly.

Most real applications do not rely on a single navigation container. A desktop workspace might keep a collapsible sidebar beside a multi-pane editor, switch top-level sections with a URL router, run a drill-down stack inside one inspector pane, and organize settings with tabs and collapsible sections.

Elegance gives you five distinct navigation primitives, each built around a specific mental model of state and screen transitions. Picking the right one up front keeps your state model simple and prevents fighting back buttons, deep links, or scroll preservation later.

## The Five Patterns at a Glance

| Pattern | Primary API | State Model | Best For |
| --- | --- | --- | --- |
| **URL-path routing** | `Router`, `#[derive(Route)]`, `Slot`, `Navigator` | Typed route enum synced to a URL history stack | Multi-screen desktop and web apps, deep links, browser back/forward, shareable URLs, nested persistent layouts |
| **Drill-down stack** | `NavigationStack` | `State<Vec<Route>>` push/pop vector | Linear step-by-step flows, inspectors, master-to-detail drill-down without global URL coupling |
| **Resizable split layout** | `NavigationSplitView`, `HSplitView`, `VSplitView` | Pane visibility `State<bool>` and sizes `State<Option<f32>>` | Sidebar-and-detail workspaces, three-column mail or notes apps, IDE-style multi-pane tools |
| **Flat sibling switching** | `TabView`, `Tab` | `State<T>` active tab key | Parallel views at the same hierarchy level (settings panes, document tabs, bottom/side toolbars) |
| **Inline progressive reveal** | `DisclosureGroup` | Optional `State<bool>` expanded flag | Advanced form options, collapsible filter groups, compact inspector sections |

## When to Reach for Each Pattern

### 1. Start with `Router` When Locations Need Addresses

Choose [URL-Path Routing](url-routing.md) whenever a screen has a meaningful address that users might bookmark, share, reopen from a desktop deep link, or navigate with browser/mouse Back and Forward buttons.

A `Router` shines when:
- You target the web (`wasm32`) and want the browser address bar, refresh button, and `Ctrl`/`Cmd`+click to work natively.
- Your desktop app supports deep links (`myapp://workspace/acme/settings`), keyboard back/forward shortcuts, or mouse back/forward buttons.
- Multiple routes share persistent chrome (a top navigation bar or workspace sidebar) that must keep its reactive state and scroll position alive while inner pages swap via `Slot()`.
- You need route guards (`on_before_navigate`) to stop a user from leaving a screen with unsaved edits.

### 2. Use `NavigationStack` for Self-Contained Drill-Down Flows

Choose `NavigationStack` (covered in [Stacks & Split Views](stacks-and-split-views.md)) when navigation belongs to a local region of the UI rather than the whole application URL.

For example, a settings modal sheet or a narrow inspector sidebar often needs to push from "Account" to "Security" to "Two-Factor Recovery" and slide back one level at a time. Backing that flow with a local `State<Vec<InspectorStep>>` keeps the logic self-contained and lets you push, pop, or reset to root simply by mutating a `Vec`.

If you later decide a stack should also reflect in the app's URL bar, `Navigator::sync_stack(root, path)` bridges a `NavigationStack`'s `Vec<R>` directly to the enclosing `Router` without rewriting your pages.

### 3. Use `NavigationSplitView` or `HSplitView` / `VSplitView` for Simultaneous Context

Stack and router screens show one destination at a time. When users need to see a list and a selected item side by side, or inspect logs beneath an editor, reach for a split container:

- **`NavigationSplitView`** handles standard two-column (sidebar + detail) and three-column (sidebar + content + detail) workspaces with built-in sidebar visibility toggling, animated show/hide transitions, and `ColumnWidth` bounds.
- **`HSplitView` and `VSplitView`** give you arbitrary horizontal or vertical resizable panes with `.pane_size(...)` and `.pane_visible(...)` bindings, drag-to-close/reopen behavior, and double-click divider reset.

### 4. Use `TabView` for Peer Sections and Open Documents

Use [Tabs & Disclosure Groups](tabs-and-disclosure.md) when destinations sit at the same level of importance and users jump between them frequently without a parent-child relationship. `TabView` supports `Top`, `Bottom`, `Leading`, and `Trailing` tab bars, smooth scrolling when tabs overflow, and dynamic tab lists where adding, closing, or reordering tabs preserves the active tab's state and focus.

### 5. Use `DisclosureGroup` for Optional Detail in Place

Before introducing a new route or tab for a handful of secondary toggles, ask whether an inline `DisclosureGroup` is clearer. Collapsed disclosure groups keep their children unmounted until opened, so they add zero layout cost while keeping related controls on the same screen.

## Combining Patterns in a Real App

Large applications layer these patterns together cleanly because each operates on its own state and scope. Consider a project workspace app:

```rust
use eleganceui::prelude::*;

#[derive(Clone, PartialEq, Route)]
#[layout(WorkspaceShell)]
enum AppRoute {
    #[route("/", view: OverviewPage)]
    #[title("Overview")]
    Overview,

    #[route("/issues/:id", view: IssueDetailPage)]
    #[title(format!("Issue #{id}"))]
    Issue { id: u64 },

    #[route("/settings", view: SettingsPage)]
    #[title("Settings")]
    Settings,
}

#[component]
fn WorkspaceShell() -> impl IntoView {
    let sidebar_visible = State::new(true);

    elg! {
        NavigationSplitView(
            sidebar_visible: sidebar_visible,
            sidebar_width: ColumnWidth::new(180.0, 220.0, 320.0),
        ) {
            WorkspaceSidebar()
            VStack(spacing: 0) {
                TopToolbar(sidebar_visible: sidebar_visible)
                Separator()
                // Active route mounts here without remounting the split view or sidebar.
                Slot()
            }
        }
    }
}

#[component]
fn WorkspaceSidebar() -> impl IntoView {
    elg! {
        VStack(alignment: .leading, spacing: 6) {
            Text("Workspace").font(.headline)
            Link("Overview", to: AppRoute::Overview)
            Link("Issue #42", to: AppRoute::Issue { id: 42 })
            Link("Settings", to: AppRoute::Settings)
            Spacer()
        }
        .padding(14)
    }
}
```

In this layout:
1. `Router::<AppRoute>::new()` owns the top-level screen address, window title, and history stack.
2. `WorkspaceShell` is a persistent `#[layout(...)]` that hosts `NavigationSplitView`. Its `sidebar_visible` state and user-dragged sidebar width survive every route change.
3. Inside `SettingsPage`, you can embed a `TabView` for General, Appearance, and Shortcuts, and inside each tab place `DisclosureGroup` panels for advanced flags.
4. Inside `IssueDetailPage`, you could even host a local `NavigationStack` inside a side inspector drawer to drill into linked commits or attachments.

> **TIP: Keep URL state and ephemeral UI state separate**
> Put navigation targets that users expect to survive a reload or back button (like the active project ID or search query) in your `Route` enum or URL query parameters. Keep transient presentation flags (like whether a sidebar is collapsed or a disclosure group is expanded) in local `State<bool>` handles.

## Common Pitfalls to Avoid

> **WARNING: Do not duplicate the same selection in two places**
> Avoid keeping both a `State<Section>` and a `Router` driving the same primary screen unless you explicitly bridge them with `Navigator::sync_stack`. When a `Router` is present, read the active route via `nav.current::<AppRoute>()` or `nav.is_active(&route)` instead of mirroring it into a separate `State`.

- **Over-nesting `Router` instances:** A window typically has one root `Router`. Use `#[nest("/prefix")]` and `#[child]` route enums with stacked `#[layout(...)]` components rather than mounting independent routers inside child views.
- **Using `TabView` for linear wizards:** If step 2 depends on completing step 1, use a `NavigationStack` (or stepped state) rather than tabs that allow jumping to any step out of order.
- **Putting complex forms inside popovers:** Popovers dismiss on outside click or `Escape`. For multi-field forms or workflows with explicit Save/Cancel steps, use a route, a detail pane, or a window-modal `.sheet(...)` (see [Popovers, Sheets, Alerts & Tooltips](../controls/overlays-and-modals.md)).

## Where to Go Next

### Navigation Guides

- [`URL-Path Routing`](url-routing.md) (article): Define typed routes with #[derive(Route)], persistent layouts with Slot, query parameters, guards, and desktop/web history sync.
- [`Stacks & Split Views`](stacks-and-split-views.md) (article): Build push/pop drill-down stacks with NavigationStack and resizable multi-pane workspaces with NavigationSplitView, HSplitView, and VSplitView.
- [`Tabs & Disclosure Groups`](tabs-and-disclosure.md) (article): Organize sibling views with scrollable dynamic TabView strips and lazily mounted DisclosureGroup sections.
