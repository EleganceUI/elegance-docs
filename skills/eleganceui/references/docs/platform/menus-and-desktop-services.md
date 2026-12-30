# Menu Bars & Desktop Services

> Build native macOS, Windows, and in-window menu bars, open file dialogs, send notifications, manage tray icons and badges, and dispatch background work safely to the UI thread.

Elegance provides unified Rust APIs for the desktop integrations users expect from native applications: application menu bars, file and folder pickers, system notifications, Dock and taskbar badges, system tray icons, and safe background-to-UI thread dispatch. You write one codebase without sprinkling `#[cfg(target_os = ...)]` blocks across your UI.

## Application Menu Bars (`MenuBarItem` & `App::menu_bar`)

Pass a `Vec<MenuBarItem>` to `app.menu_bar(...)` to register your application's menus. Elegance adapts the presentation to each operating system automatically:

- **macOS:** Populates the native top-of-screen menu bar and merges your items with standard App, Edit, Window, and Help menus automatically. Call `app.standard_menus(false)` only if you want complete control with zero default system menus.
- **Windows:** Attaches a native Win32 menu bar to each window.
- **Linux and Web:** Renders a styled, theme-aware menu bar at the top of the window.

You can also override placement per platform with `app.menu_bar_placement(MenuBarPlacement::Automatic | Native | InWindow | Hidden)`.

```rust
use eleganceui::prelude::*;

fn configure_menus(
    app: &App,
    word_wrap: State<bool>,
    can_save: State<bool>,
    on_new: impl FnMut() + 'static,
) {
    app.menu_bar(vec![
        MenuBarItem::new("File").submenu([
            MenuBarItem::new("New Document")
                .shortcut(KeyboardShortcut::primary(Key::Letter('N')))
                .action(on_new),
            MenuBarItem::new("Save")
                .command("file.save")
                .enabled(can_save),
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
                .checked(word_wrap)
                .toggled(move |enabled| word_wrap.set(enabled)),
            MenuBarItem::separator(),
            MenuBarItem::of_role(MenuRole::ToggleFullscreen),
        ]),
    ]);
}
```

### Items That Follow State

`.enabled(...)` and `.checked(...)` take a plain value, a `State`, or a closure. With a state or a closure, the item changes whenever that does, in the native menu bars too, and a menu that is open stays open. You only need to call `menu_bar` again when the items themselves change, such as a list of recent files.

A mark that follows a state shows exactly what the state says: choosing the item calls `.toggled(...)` with the opposite value, and your closure sets the state. A mark given as a plain value, such as `.checked(false)`, is turned on and off by the menu bar itself.

### Connecting Menus to Your `Keymap`

Notice how the "Save" item uses `.command("file.save")` instead of `.shortcut(...)` and `.action(...)`. When your app registers a `Keymap` via `app.keymap(&keymap)`, Elegance looks up the active shortcut for `"file.save"` automatically, keeps the menu label in sync when the user rebinds keys, and routes clicks through the focused view's `.on_command("file.save", ...)` handler.

Items created with `MenuBarItem::of_role(MenuRole::...)` (such as `Quit`, `Hide`, `Minimize`, `ToggleFullscreen`, `Cut`, `Copy`, `Paste`, `Undo`) inherit localized system titles, standard shortcuts, and default OS behavior automatically unless you supply a custom `.action(...)`.

## File, Folder & Save Dialogs (`eleganceui::files`)

Functions in `eleganceui::files` open native OS sheets and dialogs, or the browser's own picker on the web, without blocking the UI thread. Callbacks always fire back on the UI thread so you can mutate reactive `State` directly:

```rust
use eleganceui::files::{
    choose_files, choose_save_file, read_file,
    FileFilter, OpenFilesOptions, SaveFileOptions,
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

Use `choose_folders(...)` when asking the user to pick a workspace directory, and `read_folder(...)` to list what is directly in it. Each `FolderEntry` has a `path` and says whether it `is_folder`:

```rust
use eleganceui::files::{choose_folders, read_folder, ChooseFolderOptions};
use eleganceui::prelude::*;

fn open_workspace(names: State<Vec<String>>) {
    choose_folders(ChooseFolderOptions::default(), move |folders| {
        // `folders` is empty when the user cancels the dialog.
        let Some(folder) = folders.first() else {
            return;
        };

        let entries = read_folder(folder).unwrap_or_default();
        let files = entries.iter().filter(|entry| !entry.is_folder);

        names.set(
            files
                .filter_map(|entry| entry.path.file_name())
                .map(|name| name.to_string_lossy().into_owned())
                .collect(),
        );
    });
}
```

### File and Folder Pickers in the Browser

`choose_files` and `choose_folders` also work in web builds, where they open the browser's picker. A page is given the contents of what was chosen and not its place on the disk, so the paths you receive are ones that only `read_file` and `read_folder` understand. Browsers add a few rules:

- **Open the picker from a click, tap, or key press.** Call it in a button's action, not from a timer or after a request to a server. If the browser refuses, the reason is logged and nothing is chosen.
- **Filters become one list.** The extensions of all your `FileFilter`s are offered together, and the browser decides where the picker opens, so `directory` has no effect.
- **A folder is a copy.** The picker takes one folder, even with `multiple: true`, and asks the user whether the page may have its files. You get them as they were at that moment and cannot write back. A folder without files looks the same as a cancelled dialog, and some phone browsers have no folder picker at all.
- **A page keeps up to 256 MiB** of chosen and dropped files, and the oldest go first. A larger single file is left out of the result. In a chosen folder, `read_folder` still lists the files beyond the limit, but `read_file` returns an error for them.

> **WARNING: Saving a file is not supported on the web**
> A browser never tells a page a path to save to, so `choose_save_file` logs a warning and calls back with `None`. Offer another way to export in a web build, such as copying to the clipboard.

## Notifications, Badges, Progress & External Launchers (`eleganceui::platform`)

Keep users informed of long-running exports, downloads, or incoming messages with native OS surfaces:

```rust
use eleganceui::platform::{
    notify, open_path, open_url, reveal_in_file_manager,
    set_badge, set_progress, Notification, ProgressState,
};
use std::path::Path;

fn report_export_complete(output_path: &Path) {
    set_progress(None, ProgressState::Normal);
    set_badge(Some("1"));

    let target = output_path.to_path_buf();
    notify(
        Notification::new("Export complete", "Your render is ready to review.")
            .on_click(move || {
                let _ = reveal_in_file_manager(&target);
            }),
    );
}

fn show_export_progress(fraction: f64) {
    set_progress(Some(fraction), ProgressState::Normal);
}

fn open_docs() {
    let _ = open_url("https://eleganceui.github.io");
}
```

Pass `ProgressState::Indeterminate` with `None` while duration is unknown, `ProgressState::Paused` or `ProgressState::Error` to tint the taskbar progress indicator, and `set_badge(None)` to clear the badge. Use `open_path(&path)` to launch a file in its default system application, or `reveal_in_file_manager(&path)` to highlight it in Finder or File Explorer.

In a web build, `open_url` opens a new browser tab, while `open_path` and `reveal_in_file_manager` return an error. Notifications, badges, progress, and tray icons do nothing there.

## System Tray Icons (`TrayIcon`)

Create a menu bar or system tray icon with `TrayIcon::new(TrayIconOptions { ... })`. Hold the returned `TrayIcon` value in app state for as long as the icon should stay visible; dropping it removes the icon cleanly.

```rust
use eleganceui::platform::{TrayIcon, TrayIconOptions, TrayMenuItem};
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

### File Functions (eleganceui::files)

| Option | Type | Description |
| --- | --- | --- |
| `choose_files / choose_folders` | `(options, FnOnce(Vec<PathBuf>))` | Opens the picker for files or folders, on desktop and in the browser. The list is empty when the user cancels. |
| `choose_save_file` | `(SaveFileOptions, FnOnce(Option<PathBuf>))` | Asks where to save, and does not create the file. Desktop only. |
| `read_file(path)` | `impl AsRef<Path> -> io::Result<Vec<u8>>` | Reads bytes from a picker-selected or dropped file on both desktop and WebAssembly. |
| `read_folder(path)` | `impl AsRef<Path> -> io::Result<Vec<FolderEntry>>` | Lists the files and folders directly in a chosen folder, by name. Call it again for the folders inside. |

### Platform Service Functions (eleganceui::platform)

| Option | Type | Description |
| --- | --- | --- |
| `notify(notification)` | `Notification` | Sends a native OS notification with title, body, and optional .on_click(...) handler. |
| `set_badge(text)` | `Option<&str>` | Displays or clears a badge count/label on the Dock or taskbar icon. Linux launchers show only numbers. |
| `set_progress(fraction, state)` | `Option<f64>, ProgressState` | Shows determinate or indeterminate task progress on the app icon. |
| `open_url / open_path / reveal_in_file_manager` | `&str / impl AsRef<Path> -> Result<(), Error>` | Launches URLs in the default browser, opens files, or highlights paths in the system file manager. |

## Next Steps

- Keep what the user chose, such as recent files and window sizes, with [Storage, Secrets & Databases](storage.md).
- Connect `.command(...)` menu items to rebindable shortcuts in [Keyboard, Shortcuts & Keymaps](../input/keyboard-and-keymaps.md).
- Test file dialogs, notifications, badges, and tray menus without touching the OS using `FakeDesktop` in [Headless Testing](headless-testing.md).

### Menu & Desktop APIs

- [`MenuBar`](../../reference/controls.md) (struct): Manages native macOS/Windows or in-window application menus.
- [`MenuBarItem`](../../reference/controls.md) (struct): Defines menu headings, action items, checkable items, separators, and submenus.
- [`MenuRole`](../../reference/controls.md) (enum): Standard OS menu item roles (Quit, Undo, Copy, Paste, ToggleFullscreen, etc.).
- [`choose_files`](../../reference/desktop.md) (fn): Opens the file picker of the system or the browser.
- [`read_file`](../../reference/desktop.md) (fn): Reads a chosen or dropped file on every platform.
- [`TrayIcon`](../../reference/desktop.md) (struct): Persistent system tray or macOS status bar icon with dynamic menu and tooltip.
- [`Notification`](../../reference/desktop.md) (struct): Desktop notification payload with optional click callback.
- [`post_to_ui_thread`](../../reference/app-windows.md) (fn): Schedules a Send closure to run safely on the UI thread.
- [`Os`](../../reference/app-windows.md) (enum): Runtime operating system identifier (Windows, MacOs, Linux).
