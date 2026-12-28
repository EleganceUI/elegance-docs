# Stacks & Split Views

> Build drill-down navigation with NavigationStack and resizable multi-pane desktop layouts with NavigationSplitView, HSplitView, and VSplitView.

When users work inside a workspace rather than jumping across full web pages, two layout containers do most of the heavy lifting: **`NavigationStack`** for hierarchical push/pop drill-down, and **`NavigationSplitView` / `HSplitView` / `VSplitView`** for simultaneous resizable panes.

## Hierarchical Drill-Down with `NavigationStack`

`NavigationStack` pairs a root view with a reactive `State<Vec<Route>>` path. When the vector is empty, the root view is displayed. Pushing a value onto the path mounts the destination view for that route; popping removes the top page and returns to the page underneath.

```rust
use eleganceui::prelude::*;

#[derive(Clone, PartialEq)]
enum DocPage {
    Folder(String),
    Document { id: u64, title: String },
}

#[component]
fn DocsInspector() -> impl IntoView {
    let path = State::new(Vec::<DocPage>::new());

    elg! {
        NavigationStack(
            path,
            destination: move |page: &DocPage| match page {
                DocPage::Folder(name) => elg! {
                    FolderView(name: name.clone(), path: path)
                }.into_view(),
                DocPage::Document { id, title } => elg! {
                    DocumentView(id: *id, title: title.clone(), path: path)
                }.into_view(),
            },
            root_title: "Library",
            title: |page: &DocPage| match page {
                DocPage::Folder(name) => name.clone(),
                DocPage::Document { title, .. } => title.clone(),
            },
            transition: .slide,
            back_gestures: true,
        ) {
            LibraryRoot(path: path)
        }
    }
}

#[component]
fn LibraryRoot(path: State<Vec<DocPage>>) -> impl IntoView {
    elg! {
        VStack(alignment: .leading, spacing: 10) {
            Button("Open Engineering Docs", move || {
                path.update(|stack| stack.push(DocPage::Folder("Engineering".into())));
            })
            Button("Jump to Architecture Spec", move || {
                path.set(vec![
                    DocPage::Folder("Engineering".into()),
                    DocPage::Document { id: 12, title: "Architecture".into() },
                ]);
            })
        }
        .padding(16)
    }
}
```

Because navigation is driven purely by `State<Vec<DocPage>>`, complex operations require no special API:
- **Push one page:** `path.update(|s| s.push(next_page))`
- **Pop one page:** `path.update(|s| { s.pop(); })`
- **Pop to root:** `path.update(|s| s.clear())`
- **Deep jump:** `path.set(vec![folder, document])`

### Transitions and Back Gestures

`NavigationStack` supports three `PageTransition` modes:
- `PageTransition::Slide` (`.slide`): incoming pages slide in while the page underneath shifts slightly for depth.
- `PageTransition::Fade` (`.fade`): cross-fades between pages.
- `PageTransition::None` (`.none`): swaps pages immediately without animation.

With `back_gestures: true` (the default), horizontal trackpad swipe gestures pop the top page naturally. You can also connect a `NavigationStack` to an enclosing `Router` by calling `nav.sync_stack(root_route, path)` — or the standalone helper `bind_navigation_stack(navigator, root_route, path)` — inside the component that owns the path (see [URL-Path Routing](url-routing.md)).

## Master-Detail Layouts with `NavigationSplitView`

`NavigationSplitView` arranges two columns (sidebar + detail) or three columns (sidebar + content + detail) separated by draggable dividers. Pass the columns as children in its block, configure widths with `ColumnWidth::new(min, ideal, max)`, and bind `sidebar_visible` to a `State<bool>`:

```rust
#[component]
fn MailWorkspace() -> impl IntoView {
    let selected_folder = State::new(String::from("Inbox"));
    let selected_message = State::new(None::<u64>);
    let sidebar_visible = State::new(true);

    elg! {
        NavigationSplitView(
            sidebar_visible: sidebar_visible,
            sidebar_width: ColumnWidth::new(160.0, 220.0, 320.0),
            content_width: ColumnWidth::new(240.0, 300.0, 460.0),
            detail_width: ColumnWidth::new(320.0, 500.0, f32::INFINITY),
            dividers: |o| o.thickness(1).active_thickness(3),
        ) {
            FolderSidebar(selected: selected_folder)
            MessageList(folder: selected_folder, selected: selected_message)
            MessageDetail(message_id: selected_message, sidebar_visible: sidebar_visible)
        }
    }
}
```

> **WARNING: Exactly two or three columns**
> `NavigationSplitView` accepts either two children (sidebar and detail) or three children (sidebar, content, and detail). Passing one child or four or more children is a usage error. For arbitrary pane counts or vertical splits, use `HSplitView` and `VSplitView`.

When `sidebar_visible` is bound to a writable `State<bool>` or `Binding<bool>`, users can close the sidebar either by toggling a toolbar button (`sidebar_visible.toggle()`) or by dragging its divider past the close threshold toward the leading edge.

## Custom Multi-Pane Workspaces with `HSplitView` and `VSplitView`

For IDEs, audio workstations, or dashboards where you want nested horizontal and vertical splits with full control over each pane's size and visibility, compose `HSplitView` and `VSplitView` with the pane modifiers, which are in `Placement` and so on every view and component:

- **`.pane_size(State<Option<f32>>)`:** Reads and writes a pane's explicit size in logical points. When `None`, the pane starts at its ideal size; dragging a divider writes the new `Some(points)` value back so you can persist user layout preferences.
- **`.pane_visible(State<bool>)`:** Controls whether a pane is shown or collapsed.

```rust
#[component]
fn CodeWorkbench() -> impl IntoView {
    let explorer_width = State::new(Some(240.0_f32));
    let explorer_open = State::new(true);
    let terminal_height = State::new(Some(180.0_f32));
    let terminal_open = State::new(true);

    // The panes derive LayoutExt for .frame. Every component has .pane_size and .pane_visible.
    elg! {
        HSplitView(dividers: |o| o.thickness(1).active_thickness(3)) {
            FileExplorer()
                .frame(min_width: 150, ideal_width: 240, max_width: 420)
                .pane_size(explorer_width)
                .pane_visible(explorer_open)

            VSplitView {
                EditorTabs()
                    .frame(min_height: 200, max_height: .infinity)
                    // Spare height goes here first, so the terminal keeps its own.
                    .layout_priority(1)

                TerminalPanel()
                    .frame(min_height: 100, ideal_height: 180, max_height: 400)
                    .pane_size(terminal_height)
                    .pane_visible(terminal_open)
            }
        }
    }
}
```

> **WARNING: Say which pane takes the spare room**
> What the window gains or loses goes to the pane with the highest layout priority, and to the last of equals. Without `.layout_priority(1)` on the editor above, the terminal is the last pane and grows to its `max_height` at once, whatever `.pane_size(...)` says.

> **Live Example: Split View** (`cargo run -p eleganceui-examples --example split-view`): Drag the divider above the notes down to close the pane, or drag the sidebar's divider to resize it.

### Built-In Divider Ergonomics

Split views ship with desktop-grade divider interactions out of the box:

- **Neighbor-only resizing:** Dragging a divider adjusts only the two panes immediately beside it, clamped to each pane's `min` and `max` frame constraints.
- **Drag-to-close and drag-to-reopen:** When a pane has a writable `.pane_visible(...)` binding (or `sidebar_visible` on `NavigationSplitView`), dragging the divider well past the pane's minimum size collapses it cleanly and sets the binding to `false`. Dragging back out during the same drag reopens it, and reopening restores the size the pane had before it closed.
- **Read-only visibility protection:** If `.pane_visible(...)` is given a read-only binding (such as `Binding::read_only(|| true)`), dragging stops at the pane's minimum size instead of closing it.
- **Double-click to reset:** Double-clicking any divider resets both adjacent panes back to their ideal sizes, leaving every other pane untouched.
- **Hit-testing and accessibility isolation:** A closed pane is automatically excluded from pointer hit-testing and the accessibility tree, so focus never wanders into hidden controls.

> **TIP: Always set min and ideal sizes on resizable panes**
> A split view uses each pane's flexible frame bounds (`min_width` / `ideal_width` / `max_width` for `HSplitView`, or heights for `VSplitView`) to decide initial sizing, drag limits, and double-click reset targets. Give your primary workspace pane `max_width: .infinity` and, unless it is the last pane, `.layout_priority(1)` so it absorbs window resize deltas.

### Key Stack & Split Modifiers

| Option | Type | Description |
| --- | --- | --- |
| `NavigationStack(path, destination: fn)` | `impl IntoBinding<Vec<R>>, impl Fn(&R) -> impl IntoView` | Drives a push/pop page stack from a reactive route vector. Accepts root_title, title, transition, animation, and back_gestures. |
| `ColumnWidth::new(min, ideal, max)` | `f32, f32, f32` | Sets minimum, initial ideal, and maximum width for NavigationSplitView columns. |
| `.dividers(\|o\| ...)` | `impl FnOnce(SplitViewOptions) -> SplitViewOptions` | Customizes divider color, active hover/drag color, thickness, and active_thickness. |
| `.pane_size(size)` | `impl IntoBinding<Option<f32>>` | Placement modifier binding a split pane width or height in points. None falls back to ideal size. |
| `.pane_visible(visible)` | `impl IntoBinding<bool>` | Placement modifier controlling visibility and enabling drag-to-close/reopen when writable. |

### Stack & Split View APIs

- [`NavigationStack`](../../reference/layout.md) (struct): Push/pop drill-down stack driven by a reactive Vec of routes.
- [`PageTransition`](../../reference/layout.md) (enum): Transition style for NavigationStack: Slide, Fade, or None.
- [`NavigationSplitView`](../../reference/layout.md) (struct): Two- or three-column master-detail workspace with animated sidebar toggling.
- [`ColumnWidth`](../../reference/controls.md) (struct): Minimum, ideal, and maximum column width bounds for NavigationSplitView.
- [`HSplitView`](../../reference/layout.md) (struct): Horizontal resizable multi-pane container with draggable dividers.
- [`VSplitView`](../../reference/layout.md) (struct): Vertical resizable multi-pane container with draggable dividers.
- [`Placement`](../../reference/modifiers.md) (trait): Has .pane_size and .pane_visible for split view panes.
- [`SplitViewOptions`](../../reference/layout.md) (struct): Divider color and thickness configuration for split containers.
