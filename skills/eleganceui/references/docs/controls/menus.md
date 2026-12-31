# Menus & Context Menus

> Compose dropdown menus, nested submenus, rich custom menu rows, menus near any view with .menu, and right-click context menus with full keyboard navigation.

Menus keep secondary commands out of the primary layout while staying fast to reach with either pointer or keyboard. In Elegance, the same declarative `Menu` block powers both dropdowns (`.menu` and `.menu_with`) and right-click menus (`.context_menu` and `.context_menu_with`).

On desktop platforms with popup window support, menus open in lightweight non-activating native popup windows so they can extend beyond the parent window's edges without stealing focus. On the web and non-composited environments, they render cleanly in the window's floating layer.

## Building a Dropdown Menu with `.menu` and `Menu`

Put `.menu(is_open, menu)` on the view that the menu belongs to, usually a `Button` that toggles `is_open`. The closure runs each time the menu opens, so menu items always reflect the latest reactive state (such as checkmarks, enabled status, or dynamic recent files):

```rust
use eleganceui::prelude::*;

#[component]
fn DocumentToolbar(
    word_wrap: State<bool>,
    can_undo: State<bool>,
) -> impl IntoView {
    let file_open = State::new(false);

    elg! {
        HStack(spacing: 8) {
            Button("File", move || file_open.toggle())
                .style(BorderedButtonStyle)
                .menu(file_open, move || elg! {
                    Menu {
                        MenuItem("New Document", move || { /* create */ })
                            .shortcut("Ctrl+N")
                            .image(Image::system("file-plus"))

                        MenuItem("Open...", move || { /* open */ })
                            .shortcut("Ctrl+O")
                            .image(Image::system("folder-open"))

                        Submenu("Export As", move || elg! {
                            Menu {
                                MenuItem("PNG Image", move || { /* export png */ })
                                MenuItem("SVG Vector", move || { /* export svg */ })
                                MenuItem("PDF Document", move || { /* export pdf */ })
                            }
                        })

                        Separator()

                        MenuItem("Word Wrap", move || word_wrap.toggle())
                            .checked(word_wrap)

                        MenuItem("Undo", move || { /* undo */ })
                            .shortcut("Ctrl+Z")
                            .disabled(move || !can_undo.get())

                        Separator()

                        MenuItem("Delete Document", move || { /* delete */ })
                            .destructive(true)
                    }
                })
        }
    }
}
```

A press outside, `Escape`, or choosing an item closes the menu and sets `is_open` to `false`. Because `is_open` is ordinary state, other code can open the menu too, such as `.on_command("file.menu", move || file_open.set(true))` for a shortcut. To screen readers, a `Button` with a menu is a popup button.

### Keyboard Navigation Built In

Every open `Menu` automatically routes keyboard input without taking window activation:
- A menu that was opened with the keyboard, through a shortcut or from a focused button, starts with its first enabled item highlighted.
- `Down` and `Up` move highlight across enabled rows and wrap around at the ends.
- `Right`, `Enter`, or `Space` opens a highlighted `Submenu` (hovering also opens it after a short rest delay).
- `Left` or `Escape` closes the deepest open submenu one level at a time, and a final `Escape` closes the root menu.
- Clicking or pressing `Enter`/`Space` on a `MenuItem` runs its action and closes the entire menu hierarchy.

### Placing and Styling the Menu

A menu opens below its view, and above it when there is no room. Named options, or `.menu_with(is_open, menu, |options| ...)` in plain Rust, change that:

- **`edge:`, `alignment:`, `overflow:`, `spacing:`, `offset:`** say where the menu goes, as for a popover. `alignment: .end` lines it up with the trailing edge of its view.
- **`at:`** opens the menu at a `Rect` inside its view, as [for a popover](overlays-and-modals.md#opening-at-a-place-inside-the-view).
- **`style:`** takes a `MenuStyle` for this menu and its item rows. `Menu { ... }.style(...)` and `.control_style(...)` on an ancestor work as well.
- **`motion:`** takes a `PopupMotion` for how the menu comes and goes.

The button is an ordinary `Button` with its own `.style(...)`, and its label is all yours, so add a chevron if you want one:

```rust
#[component]
fn SortMenu(newest_first: State<bool>) -> impl IntoView {
    let open = State::new(false);

    elg! {
        Button(action: move || open.toggle()) {
            HStack(spacing: 6) {
                Text("Sort")
                Image(move || if open.get() { "caret-up" } else { "caret-down" })
            }
        }
        .style(PlainButtonStyle)
        .menu(open, move || elg! {
            Menu {
                MenuItem("Newest First", move || newest_first.set(true)).checked(newest_first)
                MenuItem("Oldest First", move || newest_first.set(false))
                    .checked(move || !newest_first.get())
            }
        }, alignment: .end)
    }
}
```

### Long Menus

Give a menu a `max_height:` when its items may need more room than you want it to take. The items scroll from there on, and the arrow keys bring theirs into sight. It works for a menu, a submenu, and a context menu:

```rust
Menu(max_height: 300) {
    ForEach(branches, id: |branch| branch.clone()) { branch in
        MenuItem(branch.clone(), move || { /* switch branch */ })
    }
}
```

## Custom Views Inside `MenuItem` and `Submenu`

Sometimes a plain text row is not enough: you might want a color swatch, an avatar with a subtitle, a badge count, or a custom two-column layout inside a menu. Both `MenuItem` and `Submenu` accept arbitrary views directly inside their block (`MenuItem(action: ...) { ... }` or `MenuItem(elg! { ... }, action)`).

To make custom menu rows adapt visually when hovered, keyboard-focused, or marked `.destructive(true)`, read `MenuItemHighlightedKey` and `MenuItemDestructiveKey` from the environment inside `Prop::from_environment(...)`:

```rust
#[component]
fn WorkspaceMenuRow(
    name: String,
    badge: String,
) -> impl IntoView {
    elg! {
        HStack(spacing: 10) {
            Text(name)
            Spacer()
            Text(badge)
                .font(.caption)
                .foreground_style(Prop::from_environment(|env| {
                    let highlighted = env.get::<MenuItemHighlightedKey>();
                    let destructive = env.get::<MenuItemDestructiveKey>();

                    let color = if highlighted {
                        env.color(ThemeColor::OnAccent)
                    } else if destructive {
                        env.color(ThemeColor::Danger)
                    } else {
                        env.color(ThemeColor::Secondary)
                    };
                    ShapeStyle::Color(color)
                }))
        }
    }
}

#[component]
fn AccountMenu() -> impl IntoView {
    let open = State::new(false);

    elg! {
        Button("Workspace", move || open.toggle()).menu(open, || elg! {
            Menu {
                MenuItem(action: move || { /* switch workspace */ }) {
                    WorkspaceMenuRow(name: "Acme Core", badge: "12")
                }
                Separator()
                MenuItem(action: move || { /* leave workspace */ }) {
                    WorkspaceMenuRow(name: "Leave Workspace", badge: "Danger")
                }
                .destructive(true)
            }
        })
    }
}
```

## Right-Click Menus with `.context_menu` and `.context_menu_with`

Attach `.context_menu(builder)` to any view (a list row, canvas item, tab header, or document surface) to open a menu at the pointer on secondary click (or keyboard context-menu key):

```rust
#[component]
fn FileRowItem(
    file: FileEntry,
    files: State<Vec<FileEntry>>,
    renaming: State<Option<u64>>,
) -> impl IntoView {
    let id = file.id;
    let path = file.path.clone();
    let clipboard = Environment::<ClipboardKey>::new().get();

    elg! {
        HStack(spacing: 8) {
            Image("file")
            Text(file.name.clone())
            Spacer()
        }
        .padding(horizontal: 10, vertical: 6)
        .content_shape(Rectangle())
        .context_menu(move || {
            // The menu is built each time it opens, so give each build its own copies.
            let path = path.clone();
            let clipboard = clipboard.clone();

            elg! {
                Menu {
                    MenuItem("Rename", move || renaming.set(Some(id)))
                        .shortcut("F2")
                    MenuItem("Copy Path", move || clipboard.set_text(&path))
                    Separator()
                    MenuItem("Delete", move || { files.update(|all| all.retain(|f| f.id != id)); })
                        .destructive(true)
                }
            }
            .into_view()
        })
    }
}
```

Use `.context_menu_with(builder, |options| ...)` when you want to customize the menu's `MenuStyle` (`.style(...)`) or track a moving anchor inside a scrollable canvas (`.follow(|opened_at| ...)`). When the view that opened a context menu scrolls out of sight, Elegance automatically closes the menu so it never floats detached in space.

> **TIP: Give clickable rows a full hit shape**
> If a context menu is attached to an `HStack` containing text and a `Spacer()`, add `.content_shape(Rectangle())` so right-clicking anywhere across the row width opens the menu, not just over the text glyphs.

> **INFO: Context menus vs. the application menu bar**
> `Menu`, `.menu`, and `.context_menu` build in-window and popup dropdown menus. For top-level application menus (`File`, `Edit`, `View`, `Window`) integrated into the macOS screen menu bar or Windows window bar, configure `App::menu_bar` with `MenuBar` and `MenuBarItem`.

### Menu & Context Menu Builders

| Option | Type | Description |
| --- | --- | --- |
| `.menu(is_open, builder)` | `impl IntoBinding<bool>, impl Fn() -> V + 'static` | OverlayExt modifier that shows a Menu near the view while is_open is true. |
| `.menu_with(is_open, builder, configure)` | `impl FnOnce(MenuOptions) -> MenuOptions` | Configures edge, alignment, overflow, spacing, offset, at, dismiss, motion, and style of the menu. In elg!, write them as named options of .menu(...). |
| `MenuItem(label, action)` | `impl IntoLabel, impl FnMut() + 'static` | Action row supporting .shortcut(...), .image(...), .checked(...), .destructive(...), and custom view blocks. |
| `Submenu(label, builder)` | `impl IntoLabel, impl Fn() -> View + 'static` | Cascading menu row opening a child Menu beside it on hover, click, or Right arrow. |
| `.context_menu(builder)` | `impl Fn() -> View + 'static` | OverlayExt modifier opening a Menu anchored to the secondary-click position. |
| `.context_menu_with(builder, configure)` | `impl FnOnce(ContextMenuOptions) -> ContextMenuOptions` | Configures custom MenuStyle or dynamic anchor tracking (.follow(...)) for a context menu. |

### Menu APIs

- [`Menu`](../../reference/controls.md) (struct): Vertical panel of menu items, submenus, and separators.
- [`MenuOptions`](../../reference/controls.md) (struct): Placement, motion, and style of a menu shown with .menu.
- [`MenuItem`](../../reference/controls.md) (struct): Standard or custom-view menu row with shortcuts, icons, checkmarks, and destructive styling.
- [`MenuItemHighlightedKey`](../../reference/styles-tokens.md) (struct): Environment key reporting whether a custom menu row is currently highlighted.
- [`MenuItemDestructiveKey`](../../reference/styles-tokens.md) (struct): Environment key reporting whether a custom menu row is marked destructive.
- [`Submenu`](../../reference/controls.md) (struct): Nested menu trigger supporting keyboard and hover cascade.
- [`OverlayExt`](../../reference/modifiers.md) (trait): The family with .menu, .menu_with, .context_menu, and .context_menu_with.
- [`Separator`](../../reference/layout.md) (struct): Hairline divider separating logical groups inside menus and stacks.
