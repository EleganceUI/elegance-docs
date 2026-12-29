# Split Views & Sidebars

> Arrange resizable, closable panes with HSplitView and VSplitView, slide a sidebar in and out, and build an app shell of links beside a Slot.

`HSplitView` puts panes side by side and `VSplitView` puts them one above the other, with a divider between each two that the user can drag. They work for a sidebar beside a page, a list beside its detail, or a whole workbench of nested panes.

A split view only arranges the screen. What a pane shows is up to you, and in an app with pages that is usually the [`Router`](url-routing.md).

## Resizable Panes with `HSplitView` and `VSplitView`

Put the panes in the block, and say how small and how large each may be with `.frame(...)`. Two modifiers connect a pane to your state. Both are in `Placement`, so every view and every component has them:

- **`.pane_size(State<Option<f32>>)`:** The width (or height) of the pane, in points. `None` is its ideal size. Dragging a divider writes the new size, so you can save it and give it back on the next launch.
- **`.pane_visible(State<bool>)`:** Whether the pane is shown. It also lets the user close the pane by dragging its divider. A hidden pane stays mounted and keeps its state.

```rust
use eleganceui::prelude::*;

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
                EditorArea()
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

## A Sidebar of Links Beside a `Slot`

The shell of most desktop apps is a sidebar with the pages of the app and the current page beside it. Write it as a route layout: an `HSplitView` with `Link`s in one pane and the router's `Slot()` in the other.

```rust
use eleganceui::prelude::*;

#[derive(Clone, PartialEq, Route)]
#[layout(LibraryShell)]
enum Library {
    #[route("/", view: RecentPage)]
    #[title("Recent")]
    Recent,

    #[route("/games", view: GamesPage)]
    #[title("Games")]
    Games,

    #[route("/games/:id", view: GamePage)]
    #[title(format!("Game {id}"))]
    Game { id: i64 },
}

#[component]
fn LibraryShell() -> impl IntoView {
    let sidebar_open = State::new(true);
    let sidebar_width = State::new(None::<f32>);

    elg! {
        HSplitView {
            ScrollView {
                VStack(alignment: .leading, spacing: 2) {
                    Link("Recent", to: Library::Recent)
                    // Marked on /games/7 too, not only on /games.
                    Link("Games", to: Library::Games, section: true)
                }
                .padding(12)
            }
            .frame(min_width: 160, ideal_width: 200, max_width: 300, max_height: .infinity)
            .background(.surface)
            .pane_size(sidebar_width)
            .pane_visible(sidebar_open)

            VStack(alignment: .leading, spacing: 0) {
                Button(Image("sidebar"), move || {
                    with_animation(Animation::smooth(0.25), || sidebar_open.toggle());
                })
                .style(PlainButtonStyle)
                .accessibility_label("Toggle sidebar")
                .padding(12)

                // The page of the current route.
                Slot()
            }
            .layout_priority(1)
        }
    }
}

#[component]
fn LibraryWindow() -> impl IntoView {
    elg! { Router::<Library>() }
}
```

The shell is a layout, so it stays mounted while pages come and go: the sidebar keeps its width, its scroll position, and whether it is open. The selected row is not a state of the sidebar. A link knows from the URL whether its page is shown, and a `LinkStyle` of your own can mark it (see [Mark Active Links](url-routing.md#mark-active-links)).

> **Live Example: Split View** (`cargo run -p eleganceui-examples --example split-view`): Pick a game in the sidebar, slide the sidebar out with the button beside it, or drag the divider above the notes down to close that pane.

### Slide a Pane In and Out

A change of the `.pane_visible(...)` binding shows or hides the pane at once. Make the change inside `with_animation(...)` and the pane slides out while its neighbors take its room, or slides back in:

```rust
with_animation(Animation::smooth(0.25), || sidebar_open.toggle());
```

### Three Columns: Folders, Messages, and a Message

There is no limit of two panes. A mail app has three, and the last one is the `Slot()`:

```rust
use eleganceui::prelude::*;

#[derive(Clone, PartialEq, Route)]
#[layout(MailShell(folder))]
enum MailRoute {
    #[route("/:folder", view: NoMessagePage)]
    Folder { folder: String },

    #[route("/:folder/:id", view: MessagePage)]
    Message { folder: String, id: u64 },
}

#[component]
fn MailShell(folder: String) -> impl IntoView {
    let folders_open = State::new(true);

    elg! {
        HSplitView {
            FolderList()
                .frame(min_width: 160, ideal_width: 200, max_width: 300)
                .pane_visible(folders_open)
            MessageList(folder: folder)
                .frame(min_width: 240, ideal_width: 300, max_width: 460)
            VStack { Slot() }
                .frame(min_width: 320, max_width: .infinity, max_height: .infinity)
        }
    }
}
```

Choosing a message goes to `/inbox/42`. The lists stay where they are, and Back returns to the message before.

## How Dividers Behave

Every split view has these interactions without any setup:

- **Only the neighbors change:** Dragging a divider resizes the two panes beside it, within the smallest and largest sizes of their frames.
- **When there is no room for every least size:** A pane is never smaller than its content's least size (`.frame(min_width: ...)` or `min_height`). If the split view itself has less room than the sum of its panes' least sizes, panes give way in the same priority order they take spare room in, and each pane is clipped cleanly where its room ends.
- **Drag to close, and to open again:** Dragging the divider well past the smallest size of a pane with `.pane_visible(...)` closes it and sets the binding to `false`. Dragging back in the same drag opens it again. A pane that is opened again has the size it had before it closed.
- **Panes that cannot be closed:** With no `.pane_visible(...)`, or a read-only binding such as `Binding::read_only(|| true)`, dragging stops at the smallest size.
- **Double-click to reset:** A double click on a divider puts the two panes beside it back at their ideal sizes. The other panes stay as they are.
- **Hidden means out of reach:** A closed pane takes no pointer input and is not in the accessibility tree.

> **TIP: Give every pane a smallest and an ideal size**
> A split view takes the initial size, the drag limits, and the target of a double click from each pane's frame: `min_width`, `ideal_width`, and `max_width` in an `HSplitView`, or the heights in a `VSplitView`. Give the main pane `max_width: .infinity` and, unless it is the last one, `.layout_priority(1)`.

### Split View Options & Modifiers

| Option | Type | Description |
| --- | --- | --- |
| `.pane_size(size)` | `impl IntoBinding<Option<f32>>` | Placement modifier that reads and writes the width or height of a pane in points. None is its ideal size. |
| `.pane_visible(visible)` | `impl IntoBinding<bool>` | Placement modifier that shows or hides a pane, and lets a drag of its divider close it. Slides inside with_animation(...). |
| `.layout_priority(priority)` | `impl Number` | Placement modifier: the pane with the highest priority takes the spare room first, and the last of equals. |
| `.dividers(\|o\| ...)` | `impl FnOnce(SplitViewOptions) -> SplitViewOptions` | Sets the color and thickness of the dividers, and those while a divider is hovered or dragged. |

### Split View APIs

- [`HSplitView`](../../reference/layout.md) (struct): Panes side by side, with dividers that can be dragged.
- [`VSplitView`](../../reference/layout.md) (struct): Panes one above the other, with dividers that can be dragged.
- [`Placement`](../../reference/modifiers.md) (trait): Has .pane_size, .pane_visible, and .layout_priority for the panes of a split view.
- [`SplitViewOptions`](../../reference/layout.md) (struct): Color and thickness of the dividers.
- [`Slot`](../../reference/layout.md) (struct): Shows the page of the current route in a pane of a layout.
- [`Link`](../../reference/controls.md) (struct): Goes to a route, and knows whether its page is shown.
