# Split Views & Sidebars

> Arrange resizable, closable panes with HSplitView and VSplitView, slide a sidebar in and out, and build an app shell of links beside a Slot.

`HSplitView` puts panes side by side and `VSplitView` puts them one above the other, with a divider between each two that the user can drag. They work for a sidebar beside a page, a list beside its detail, or a whole workbench of nested panes.

A split view only arranges the screen. What a pane shows is up to you, and in an app with pages that is usually the [`Router`](url-routing.md).

## Resizable Panes with `HSplitView` and `VSplitView`

Put the panes in the block. Two modifiers connect a pane to your state. Both are in `Placement`, so every view and every component has them:

- **`.pane_size(State<Option<f32>>, min: 150, max: 420)`:** The width (or height) of the pane, in points. `None` is its ideal size. Dragging a divider writes the new size, so you can save it and give it back on the next launch. `min:` and `max:` are how small and how large a divider can make the pane, and both can follow state.
- **`.pane_visible(State<bool>)`:** Whether the pane is shown. It also lets the user close the pane by dragging its divider. A hidden pane stays mounted and keeps its state.

```rust
use eleganceui::prelude::*;

#[component]
fn CodeWorkbench() -> impl IntoView {
    let explorer_width = State::new(Some(240.0_f32));
    let explorer_open = State::new(true);
    let terminal_height = State::new(Some(180.0_f32));
    let terminal_open = State::new(true);

    // Every component has .pane_size and .pane_visible. For .frame, a pane derives LayoutExt.
    elg! {
        HSplitView(dividers: |o| o.thickness(1).active_thickness(3)) {
            FileExplorer()
                .pane_size(explorer_width, min: 150, max: 420)
                .pane_visible(explorer_open)

            VSplitView {
                EditorArea()
                    .frame(width: .fill, height: .fill, min_height: 200)
                    // Spare height goes here first, so the terminal keeps its own.
                    .layout_priority(1)

                TerminalPanel()
                    .pane_size(terminal_height, min: 100, max: 400)
                    .pane_visible(terminal_open)
            }
        }
    }
}
```

> **WARNING: Say which pane takes the spare room**
> What the window gains or loses goes to the pane with the highest layout priority, and to the last of equals. Without `.layout_priority(1)` on the editor above, the terminal is the last pane and grows to its `max` at once, whatever size it was given.

### Limits from the Content

A pane without `min:` or `max:` takes that limit from its content. It gets no smaller than the content can be, and it grows only if the content fills, as the editor above does with `.frame(width: .fill, height: .fill, min_height: 200)`. That is enough for a pane whose size you do not keep in state:

```rust
MessageList()
    .frame(width: .fill, min_width: 240, ideal_width: 300, max_width: 460)
```

`ideal_width` is the size that the pane starts with and that a double click on its divider goes back to.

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
            .frame(width: .fill, height: .fill, ideal_width: 200)
            .background(.surface)
            .pane_size(sidebar_width, min: 160, max: 300)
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
            // The page takes all the room that the sidebar leaves.
            .frame(width: .fill, height: .fill, alignment: .top_leading)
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
                .frame(width: .fill, min_width: 160, ideal_width: 200, max_width: 300)
                .pane_visible(folders_open)
            MessageList(folder: folder)
                .frame(width: .fill, min_width: 240, ideal_width: 300, max_width: 460)
            VStack { Slot() }
                .frame(width: .fill, height: .fill, min_width: 320)
        }
    }
}
```

Choosing a message goes to `/inbox/42`. The lists stay where they are, and Back returns to the message before.

## How Dividers Behave

Every split view has these interactions without any setup:

- **Only the neighbors change:** Dragging a divider resizes the two panes beside it, within the limits of both.
- **When there is no room for every least size:** A pane is never smaller than its `min:`, or than its content can be where it has none. If the split view itself has less room than the sum of its panes' least sizes, panes give way in the same priority order they take spare room in, and each pane is clipped cleanly where its room ends.
- **Drag to close, and to open again:** Dragging the divider well past the smallest size of a pane with `.pane_visible(...)` closes it and sets the binding to `false`. Dragging back in the same drag opens it again. A pane that is opened again has the size it had before it closed.
- **Panes that cannot be closed:** With no `.pane_visible(...)`, or a read-only binding such as `Binding::read_only(|| true)`, dragging stops at the smallest size.
- **Double-click to reset:** A double click on a divider puts the two panes beside it back at their ideal sizes. The other panes stay as they are.
- **Hidden means out of reach:** A closed pane takes no pointer input and is not in the accessibility tree.

> **TIP: Give every pane a smallest and an ideal size**
> The limits come from `min:` and `max:` of `.pane_size(...)`, or from the pane's frame. The initial size and the target of a double click are the ideal size: `ideal_width` in an `HSplitView`, or `ideal_height` in a `VSplitView`. Let the main pane fill with `.frame(width: .fill, height: .fill)` and, unless it is the last one, give it `.layout_priority(1)`.

### Split View Options & Modifiers

| Option | Type | Description |
| --- | --- | --- |
| `.pane_size(size, min:, max:) / .pane_size_with(size, \|o\| ...)` | `impl IntoBinding<Option<f32>>, impl IntoProp<f32>` | Placement modifier that reads and writes the width or height of a pane in points, within limits. None is its ideal size. |
| `.pane_visible(visible)` | `impl IntoBinding<bool>` | Placement modifier that shows or hides a pane, and lets a drag of its divider close it. Slides inside with_animation(...). |
| `.layout_priority(priority)` | `impl Number` | Placement modifier: the pane with the highest priority takes the spare room first, and the last of equals. |
| `.dividers(\|o\| ...)` | `impl FnOnce(SplitViewOptions) -> SplitViewOptions` | Sets the color and thickness of the dividers, and those while a divider is hovered or dragged. |

### Split View APIs

- [`HSplitView`](../../reference/layout.md) (struct): Panes side by side, with dividers that can be dragged.
- [`VSplitView`](../../reference/layout.md) (struct): Panes one above the other, with dividers that can be dragged.
- [`Placement`](../../reference/modifiers.md) (trait): Has .pane_size, .pane_visible, and .layout_priority for the panes of a split view.
- [`PaneSizeOptions`](../../reference/layout.md) (struct): How small and how large a divider can make a pane.
- [`SplitViewOptions`](../../reference/layout.md) (struct): Color and thickness of the dividers.
- [`Slot`](../../reference/layout.md) (struct): Shows the page of the current route in a pane of a layout.
- [`Link`](../../reference/controls.md) (struct): Goes to a route, and knows whether its page is shown.
