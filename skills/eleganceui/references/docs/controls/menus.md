# Menus & Context Menus

> Compose dropdown menus, nested submenus, rich custom menu rows, MenuButton triggers, and right-click context menus with full keyboard navigation.

Menus keep secondary commands out of the primary layout while staying fast to reach with either pointer or keyboard. In Elegance, the same declarative `Menu` block powers both toolbar dropdowns (`MenuButton`) and right-click menus (`.context_menu` and `.context_menu_with`).

On desktop platforms with popup window support, menus open in lightweight non-activating native popup windows so they can extend beyond the parent window's edges without stealing focus. On the web and non-composited environments, they render cleanly in the window's floating layer.

## Building a Dropdown Menu with `MenuButton` and `Menu`

Pass a label and a builder closure to `MenuButton`. The closure runs lazily each time the menu opens, so menu items always reflect the latest reactive state (such as checkmarks, enabled status, or dynamic recent files):

```rust
use eleganceui::prelude::*;

#[component]
fn DocumentToolbar(
    word_wrap: State<bool>,
    can_undo: State<bool>,
) -> impl IntoView {
    elg! {
        HStack(spacing: 8) {
            MenuButton("File", move || elg! {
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
            .button_style(BorderedButtonStyle)
        }
    }
}
```

### Keyboard Navigation Built In

Every open `Menu` automatically routes keyboard input without taking window activation:
- `Down` and `Up` move highlight across enabled rows and wrap around at the ends.
- `Right`, `Enter`, or `Space` opens a highlighted `Submenu` (hovering also opens it after a short rest delay).
- `Left` or `Escape` closes the deepest open submenu one level at a time, and a final `Escape` closes the root menu.
- Clicking or pressing `Enter`/`Space` on a `MenuItem` runs its action and closes the entire menu hierarchy.

### Styling `MenuButton`

Because `MenuButton` consists of two distinct surfaces (the trigger button and the dropdown panel), it is the one control that provides two concrete style setters:
- **`.button_style(impl ButtonStyle)`:** Styles the trigger button (for example, `PlainButtonStyle` or `BorderedButtonStyle`).
- **`.menu_style(impl MenuStyle)`:** Styles the opened `Menu` panel and its item rows.
- **`.options(MenuButtonOptions)`:** Adjusts placement, popup motion, or whether the trailing chevron indicator is shown (`shows_indicator`).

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
    elg! {
        MenuButton("Workspace", move || elg! {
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
> `Menu`, `MenuButton`, and `.context_menu` build in-window and popup dropdown menus. For top-level application menus (`File`, `Edit`, `View`, `Window`) integrated into the macOS screen menu bar or Windows window bar, configure `App::menu_bar` with `MenuBar` and `MenuBarItem`.

### Menu & Context Menu Builders

| Option | Type | Description |
| --- | --- | --- |
| `MenuButton(label, builder)` | `impl IntoLabel, impl Fn() -> View + 'static` | Button that opens a Menu below it. Style independently with .button_style(...) and .menu_style(...). |
| `MenuItem(label, action)` | `impl IntoLabel, impl FnMut() + 'static` | Action row supporting .shortcut(...), .image(...), .checked(...), .destructive(...), and custom view blocks. |
| `Submenu(label, builder)` | `impl IntoLabel, impl Fn() -> View + 'static` | Cascading menu row opening a child Menu beside it on hover, click, or Right arrow. |
| `.context_menu(builder)` | `impl Fn() -> View + 'static` | ContextMenuExt modifier opening a Menu anchored to the secondary-click position. |
| `.context_menu_with(builder, configure)` | `impl FnOnce(ContextMenuOptions) -> ContextMenuOptions` | Configures custom MenuStyle or dynamic anchor tracking (.follow(...)) for a context menu. |

### Menu APIs

- [`Menu`](../../reference/controls.md) (struct): Vertical panel of menu items, submenus, and separators.
- [`MenuButton`](../../reference/controls.md) (struct): Trigger button opening a dropdown Menu with separate button and menu style slots.
- [`MenuItem`](../../reference/controls.md) (struct): Standard or custom-view menu row with shortcuts, icons, checkmarks, and destructive styling.
- [`MenuItemHighlightedKey`](../../reference/styles-tokens.md) (struct): Environment key reporting whether a custom menu row is currently highlighted.
- [`MenuItemDestructiveKey`](../../reference/styles-tokens.md) (struct): Environment key reporting whether a custom menu row is marked destructive.
- [`Submenu`](../../reference/controls.md) (struct): Nested menu trigger supporting keyboard and hover cascade.
- [`ContextMenuExt`](../../reference/modifiers.md) (trait): View modifiers .context_menu and .context_menu_with.
- [`Separator`](../../reference/layout.md) (struct): Hairline divider separating logical groups inside menus and stacks.
