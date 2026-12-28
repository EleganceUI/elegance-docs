# Menu Bars & Desktop Services

> Build native macOS, Windows, and in-window menu bars, open file dialogs, send notifications, manage tray icons and badges, and dispatch background work safely to the UI thread.

Elegance provides unified Rust APIs for the desktop integrations users expect from native applications: application menu bars, OS file and folder pickers, system notifications, Dock and taskbar badges, system tray icons, and safe background-to-UI thread dispatch. You write one codebase without sprinkling `#[cfg(target_os = ...)]` blocks across your UI.

## Application Menu Bars (`MenuBarItem` & `App::menu_bar`)

Pass a `Vec<MenuBarItem>` to `app.menu_bar(...)` to register your application's menus. Elegance adapts the presentation to each operating system automatically:

- **macOS:** Populates the native top-of-screen menu bar and merges your items with standard App, Edit, Window, and Help menus automatically. Call `app.standard_menus(false)` only if you want complete control with zero default system menus.
- **Windows:** Attaches a native Win32 menu bar to each window.
- **Linux and Web:** Renders a styled, theme-aware menu bar at the top of the window.

You can also override placement per platform with `app.menu_bar_placement(MenuBarPlacement::Automatic | Native | InWindow | Hidden)`.

```rust
use eleganceui::prelude::*;

fn configure_menus(app: &App, word_wrap: State<bool>, on_new: impl FnMut() + 'static) {
    app.menu_bar(vec![
        MenuBarItem::new("File").submenu([
            MenuBarItem::new("New Document")
                .shortcut(KeyboardShortcut::primary(Key::Letter('N')))
                .action(on_new),
            MenuBarItem::new("Save")
                .command("file.save"),
            MenuBarItem::separator(),
            MenuBarItem::of_role(MenuRole::CloseWindow),
            MenuBarItem::of_role(MenuRole::Quit),
        ]),
        MenuBarItem::new("Edit").submenu([
            MenuBarItem::of_role(MenuRole::Undo),
            MenuBarItem::of_role(MenuRole::Redo),
            MenuBarItem::separator(),
            MenuBarItem::of_role(MenuRole::Cut),
            MenuBarItem::of_role(MenuRole::Copy),
            MenuBarItem::of_role(MenuRole::Paste),
            MenuBarItem::of_role(MenuRole::SelectAll),
        ]),
        MenuBarItem::new("View").submenu([
            MenuBarItem::new("Word Wrap")
                .checked(word_wrap.get())
                .toggled(move |enabled| word_wrap.set(enabled)),
            MenuBarItem::separator(),
            MenuBarItem::of_role(MenuRole::ToggleFullscreen),
        ]),
    ]);
}
```

### Connecting Menus to Your `Keymap`

Notice how the "Save" item uses `.command("file.save")` instead of `.shortcut(...)` and `.action(...)`. When your app registers a `Keymap` via `app.keymap(&keymap)`, Elegance looks up the active shortcut for `"file.save"` automatically, keeps the menu label in sync when the user rebinds keys, and routes clicks through the focused view's `.on_command("file.save", ...)` handler.

Items created with `MenuBarItem::of_role(MenuRole::...)` (such as `Quit`, `Hide`, `Minimize`, `ToggleFullscreen`, `Cut`, `Copy`, `Paste`, `Undo`) inherit localized system titles, standard shortcuts, and default OS behavior automatically unless you supply a custom `.action(...)`.

## Native File, Folder & Save Dialogs

Functions in `eleganceui::desktop` open native OS sheets and dialogs asynchronously without blocking the UI thread. Callbacks always fire back on the UI thread so you can mutate reactive `State` directly:

```rust
use eleganceui::desktop::{
    choose_files, choose_folders, choose_save_file, read_file,
    ChooseFolderOptions, FileFilter, OpenFilesOptions, SaveFileOptions,
};
use eleganceui::prelude::*;

fn open_images(selected: State<Vec<String>>) {
    let opts = OpenFilesOptions {
        filters: vec![FileFilter::new("Images", &["png", "jpg", "webp"])],
        directory: None,
        multiple: true,
    };

    choose_files(opts, move |paths| {
        // `paths` is empty when the user cancels the dialog.
        let names = paths
            .iter()
            .filter_map(|p| {
                let bytes = read_file(p).ok()?;
                let name = p.file_name()?.to_string_lossy().into_owned();
                Some(format!("{name} ({} bytes)", bytes.len()))
            })
            .collect();
        selected.set(names);
    });
}

fn export_report(default_name: &str, on_path: impl FnOnce(std::path::PathBuf) + 'static) {
    let opts = SaveFileOptions {
        filters: vec![FileFilter::new("Markdown", &["md"])],
        directory: None,
        name: default_name.to_string(),
    };

    choose_save_file(opts, move |path| {
        if let Some(target) = path {
            on_path(target);
        }
    });
}
```

Use `choose_folders(ChooseFolderOptions { directory: None, multiple: false }, |paths| ...)` when asking the user to pick a workspace directory.

## Notifications, Badges, Progress & External Launchers

Keep users informed of long-running exports, downloads, or incoming messages with native OS surfaces:

```rust
use eleganceui::desktop::{
    notify, open_path, open_url, reveal_in_file_manager,
    set_badge, set_progress, Notification, ProgressState,
};
use std::path::Path;

fn report_export_complete(output_path: &Path) {
    let _ = set_progress(None, ProgressState::Normal);
    let _ = set_badge(Some("1"));

    let target = output_path.to_path_buf();
    let _ = notify(
        Notification::new("Export complete", "Your render is ready to review.")
            .on_click(move || {
                let _ = reveal_in_file_manager(&target);
            }),
    );
}

fn show_export_progress(fraction: f64) {
    let _ = set_progress(Some(fraction.clamp(0.0, 1.0)), ProgressState::Normal);
}

fn open_docs() {
    let _ = open_url("https://eleganceui.github.io");
}
```

Pass `ProgressState::Indeterminate` with `None` while duration is unknown, `ProgressState::Paused` or `ProgressState::Error` to tint the taskbar progress indicator, and `set_badge(None)` to clear the badge. Use `open_path(&path)` to launch a file in its default system application, or `reveal_in_file_manager(&path)` to highlight it in Finder or File Explorer.

## System Tray Icons (`TrayIcon`)

Create a menu bar or system tray icon with `TrayIcon::new(TrayIconOptions { ... })`. Hold the returned `TrayIcon` value in app state for as long as the icon should stay visible; dropping it removes the icon cleanly.

```rust
use eleganceui::desktop::{TrayIcon, TrayIconOptions, TrayMenuItem};
use eleganceui::prelude::*;

fn create_tray_icon(
    paused: State<bool>,
    app_handle: AppHandle,
    show_window: impl FnMut() + 'static,
) -> Result<TrayIcon, Error> {
    TrayIcon::new(TrayIconOptions {
        icon: Some(asset!("images/tray.png")),
        tooltip: "Sync Agent".into(),
        menu: vec![
            TrayMenuItem::new("Open Dashboard", show_window),
            TrayMenuItem::check_box("Pause Syncing", paused.get(), move |next| {
                paused.set(next);
            }),
            TrayMenuItem::separator(),
            TrayMenuItem::new("Quit", move || app_handle.quit()),
        ],
    })
}
```

Update the tooltip or menu dynamically at runtime with `tray.set_tooltip(...)` and `tray.set_menu(...)`.

## Background Work & Platform Detection

All reactive `State`, `Binding`, and view mutations belong on the UI thread. They are not `Send`, so a worker thread cannot hold them. For blocking file I/O, compression, or heavy computation, give `ctx.spawn` the work and a second closure that takes its result on the UI thread:

```rust
use eleganceui::prelude::*;

#[component]
fn IndexStatus(root: std::path::PathBuf) -> impl IntoView {
    let status = State::new("Indexing files...".to_string());

    elg! {
        Text("{status}").task(move |ctx| {
            let root = root.clone();

            ctx.spawn(
                // On a worker thread: only `Send` data goes in and comes back.
                move |_token| count_files_recursively(&root),
                // On the UI thread, unless the view is gone.
                move |count| status.set(format!("Indexed {count} files")),
            );
        })
    }
}
```

The task belongs to the view: when the user navigates away its token is cancelled and the result is dropped (see [Effects, Timers & Async Tasks](../state/effects-timers-and-tasks.md)). A thread that no view owns can hand plain `Send` data to the UI thread with `post_to_ui_thread`.

> **TIP: Use Os::current() instead of #[cfg(target_os = ...)]**
> Whenever you need platform-aware UI copy, icon placement, or menu layout (for example placing window controls on the left on macOS and on the right elsewhere), branch on `eleganceui::Os::current()` (`Os::Windows`, `Os::MacOs`, `Os::Linux`). Keeping OS checks at runtime avoids dead-code warnings across targets and keeps every branch type-checked on every machine.

### Desktop Service Functions (eleganceui::desktop)

| Option | Type | Description |
| --- | --- | --- |
| `choose_files / choose_folders / choose_save_file` | `(options, done)` | Opens native open/folder/save pickers asynchronously and delivers results on the UI thread. |
| `read_file(path)` | `impl AsRef<Path> -> Result<Vec<u8>, Error>` | Reads bytes from a picker-selected or dropped file on both desktop and WebAssembly. |
| `notify(Notification)` | `Notification -> Result<(), Error>` | Sends a native OS notification with title, body, and optional .on_click(...) handler. |
| `set_badge(Option<&str>)` | `Option<&str> -> Result<(), Error>` | Displays or clears a badge count/label on the Dock or taskbar icon. |
| `set_progress(Option<f64>, ProgressState)` | `Option<f64>, ProgressState -> Result<(), Error>` | Shows determinate or indeterminate task progress on the app icon. |
| `open_url / open_path / reveal_in_file_manager` | `&str / impl AsRef<Path>` | Launches URLs in the default browser, opens files, or highlights paths in the system file manager. |

## Next Steps

- Connect `.command(...)` menu items to rebindable shortcuts in [Keyboard, Shortcuts & Keymaps](../input/keyboard-and-keymaps.md).
- Test file dialogs, notifications, badges, and tray menus without touching the OS using `FakeDesktop` in [Headless Testing](headless-testing.md).

### Menu & Desktop APIs

- [`MenuBar`](../../reference/controls.md) (struct): Manages native macOS/Windows or in-window application menus.
- [`MenuBarItem`](../../reference/controls.md) (struct): Defines menu headings, action items, checkable items, separators, and submenus.
- [`MenuRole`](../../reference/controls.md) (enum): Standard OS menu item roles (Quit, Undo, Copy, Paste, ToggleFullscreen, etc.).
- [`TrayIcon`](../../reference/desktop.md) (struct): Persistent system tray or macOS status bar icon with dynamic menu and tooltip.
- [`Notification`](../../reference/desktop.md) (struct): Desktop notification payload with optional click callback.
- [`post_to_ui_thread`](../../reference/app-windows.md) (fn): Schedules a Send closure to run safely on the UI thread.
- [`Os`](../../reference/app-windows.md) (enum): Runtime operating system identifier (Windows, MacOs, Linux).
