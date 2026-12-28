# Elegance API Reference: Files & Platform Services

> File and folder pickers and reading what was chosen, notifications, tray icons, taskbar/dock badges, and opening URLs.
> 21 public symbols.

## choose_files

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::choose_files;` | **Crate:** `elg-platform`
- **Summary:** The open dialog of the system.

```rust
pub fn choose_files(
    options: OpenFilesOptions,
    done: impl FnOnce(Vec<PathBuf>) + 'static,
)
```

## choose_folders

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::choose_folders;` | **Crate:** `elg-platform`
- **Summary:** The dialog for folders.

```rust
pub fn choose_folders(
    options: ChooseFolderOptions,
    done: impl FnOnce(Vec<PathBuf>) + 'static,
)
```

## choose_save_file

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::choose_save_file;` | **Crate:** `elg-platform`
- **Summary:** The save dialog.

```rust
pub fn choose_save_file(
    options: SaveFileOptions,
    done: impl FnOnce(Option<PathBuf>) + 'static,
)
```

## ChooseFolderOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ChooseFolderOptions;` | **Crate:** `elg-platform`
- **Summary:** How choose_folders asks.

```rust
pub struct ChooseFolderOptions {
    pub directory: Option<PathBuf>,
    pub multiple: bool,
}
```

**Fields:**
- `directory: Option<PathBuf>`
- `multiple: bool`

## FileFilter

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FileFilter;` | **Crate:** `elg-platform`
- **Summary:** A choice in the list of file types of a dialog: FileFilter::new("Images", &["png", "jpg"]).

```rust
pub struct FileFilter {
    pub name: String,
    pub extensions: Vec<String>,
}
```

**Fields:**
- `name: String`: What the list shows; empty: "Files".
- `extensions: Vec<String>`: Without the dot ("png"); a leading dot, or `*.`, is dropped.

**Methods:**
- `pub fn new(name: impl Into<String>, extensions: &[&str]) -> Self`

## FolderEntry

- **Kind:** `struct` | **Import:** `use eleganceui::files::FolderEntry;` | **Crate:** `elg-platform`
- **Summary:** What is in a folder: a file, or a folder of its own.

```rust
pub struct FolderEntry {
    pub path: PathBuf,
    pub is_folder: bool,
}
```

**Fields:**
- `path: PathBuf`
- `is_folder: bool`

## Notification

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Notification;` | **Crate:** `elg-platform`
- **Summary:** A notification of the system: what it says, and what clicking it does.

```rust
pub struct Notification {
    pub title: String,
    pub body: String,
    /* private fields */
}
```

**Fields:**
- `title: String`
- `body: String`

**Methods:**
- `pub fn new(title: impl Into<String>, body: impl Into<String>) -> Self`
- `pub fn on_click(self, action: impl FnOnce() + 'static) -> Self` - What clicking the notification does, on the UI thread while the app runs.

## notify

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::notify;` | **Crate:** `elg-platform`
- **Summary:** Shows a notification of the system.

```rust
pub fn notify(notification: Notification)
```

## open_path

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::open_path;` | **Crate:** `elg-platform`
- **Summary:** Opens path with the system's default application.

```rust
pub fn open_path(path: impl AsRef<Path>) -> Result<(), Error>
```

## open_url

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::open_url;` | **Crate:** `elg-platform`
- **Summary:** Opens url in the system's default browser or handler (or a new browser tab on the web).

```rust
pub fn open_url(url: &str) -> Result<(), Error>
```

## OpenFilesOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::OpenFilesOptions;` | **Crate:** `elg-platform`
- **Summary:** How choose_files asks.

```rust
pub struct OpenFilesOptions {
    pub filters: Vec<FileFilter>,
    pub directory: Option<PathBuf>,
    pub multiple: bool,
}
```

**Fields:**
- `filters: Vec<FileFilter>`: The file type list; empty: all files.
- `directory: Option<PathBuf>`: Where it opens; none: the system's choice.
- `multiple: bool`: Whether several files can be chosen.

## ProgressState

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::ProgressState;` | **Crate:** `elg-platform`
- **Summary:** What a progress bar on the icon says besides how far along it is.

```rust
pub enum ProgressState {
    Normal,
    Paused,
    Error,
    Indeterminate,
}
```

**Variants:**
- `Normal`
- `Paused`: Windows: yellow; elsewhere drawn as normal.
- `Error`: Windows: red; macOS: a red bar.
- `Indeterminate`: Busy, with no fraction: Windows animates it; macOS and Linux show it full.

## read_file

- **Kind:** `fn` | **Import:** `use eleganceui::files::read_file;` | **Crate:** `elg-platform`
- **Summary:** The bytes of the file at path: one that a drop or a dialog told of, or one of a folder that read_folder read, on any platform.

```rust
pub fn read_file(path: impl AsRef<Path>) -> Result<Vec<u8>>
```

## read_folder

- **Kind:** `fn` | **Import:** `use eleganceui::files::read_folder;` | **Crate:** `elg-platform`
- **Summary:** What is in the folder at path, by name: one that choose_folders told of, or a folder that is in one, on any platform.

```rust
pub fn read_folder(path: impl AsRef<Path>) -> Result<Vec<FolderEntry>>
```

## reveal_in_file_manager

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::reveal_in_file_manager;` | **Crate:** `elg-platform`
- **Summary:** Reveals path in the system file manager (Finder on macOS, Explorer on Windows, or the desktop file manager on Linux).

```rust
pub fn reveal_in_file_manager(path: impl AsRef<Path>) -> Result<(), Error>
```

## SaveFileOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::SaveFileOptions;` | **Crate:** `elg-platform`
- **Summary:** How choose_save_file asks.

```rust
pub struct SaveFileOptions {
    pub filters: Vec<FileFilter>,
    pub directory: Option<PathBuf>,
    pub name: String,
}
```

**Fields:**
- `filters: Vec<FileFilter>`
- `directory: Option<PathBuf>`
- `name: String`: The suggested file name.

## set_badge

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::set_badge;` | **Crate:** `elg-platform`
- **Summary:** A short label on the icon of the app, as an unread count is: the Dock shows the text, the taskbar button a badge of about two characters, and a launcher of Linux a number, so other text is not shown there.

```rust
pub fn set_badge(text: Option<&str>)
```

## set_progress

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::set_progress;` | **Crate:** `elg-platform`
- **Summary:** A progress bar on the icon of the app, from 0 to 1 (a number that is not one is 0), or none to remove it.

```rust
pub fn set_progress(fraction: Option<f64>, state: ProgressState)
```

## TrayIcon

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TrayIcon;` | **Crate:** `elg-platform`
- **Summary:** An icon in the tray of the system (the notification area of Windows), with a menu.

```rust
pub struct TrayIcon { /* private fields */ }
```

**Methods:**
- `pub fn new(options: TrayIconOptions) -> Result<Self, Error>` - Shows the icon. A usage error when no app runs or off the UI thread.
- `pub fn set_tooltip(&self, tooltip: &str)`
- `pub fn set_menu(&self, menu: Vec<TrayMenuItem>)` - Replaces the menu.

## TrayIconOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TrayIconOptions;` | **Crate:** `elg-platform`
- **Summary:** How a tray icon is made.

```rust
pub struct TrayIconOptions {
    pub icon: Option<ImageSource>,
    pub tooltip: String,
    pub menu: Vec<TrayMenuItem>,
}
```

**Fields:**
- `icon: Option<ImageSource>`: The picture, a file or data; none, or one that can't be read (with a warning in the log), is a plain blue dot.
- `tooltip: String`: Shown when the pointer rests on the icon.
- `menu: Vec<TrayMenuItem>`: The menu that the icon opens.

## TrayMenuItem

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TrayMenuItem;` | **Crate:** `elg-platform`
- **Summary:** One entry of the menu of a tray icon.

```rust
pub struct TrayMenuItem {
    pub title: String,
    pub action: Option<Box<dyn FnMut()>>,
    pub checked: Option<bool>,
    pub toggled: Option<Box<dyn FnMut(bool)>>,
    pub enabled: bool,
    pub submenu: Vec<TrayMenuItem>,
}
```

**Fields:**
- `title: String`
- `action: Option<Box<dyn FnMut()>>`: What it does when it is chosen.
- `checked: Option<bool>`: A check box, initially checked or not.
- `toggled: Option<Box<dyn FnMut(bool)>>`: Told the new state when a check box is chosen.
- `enabled: bool`: Whether it can be chosen: otherwise it is shown dimmed.
- `submenu: Vec<TrayMenuItem>`: Not empty: the entry opens this menu instead.

**Methods:**
- `pub fn new(title: impl Into<String>, action: impl FnMut() + 'static) -> Self` - An entry that does `action` when it is chosen.
- `pub fn separator() -> Self`
- `pub fn check_box( title: impl Into<String>, checked: bool, toggled: impl FnMut(bool) + 'static, ) -> Self` - A check box, which `toggled` is told the new state of when it is chosen.
- `pub fn submenu(title: impl Into<String>, items: Vec<TrayMenuItem>) -> Self` - An entry that opens a menu.
- `pub fn enabled(self, enabled: bool) -> Self`
