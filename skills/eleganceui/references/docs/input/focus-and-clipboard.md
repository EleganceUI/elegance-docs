# Focus Management & Clipboard

> Control keyboard focus traversal, focus scopes, modal focus traps, custom focus rings, and cross-platform clipboard read/write access.

Reliable keyboard navigation and clean clipboard integration are what make a desktop or web app feel responsive to power users and accessible to everyone. Elegance manages keyboard focus across the entire window tree automatically, while giving you fine-grained tools (the focus modifiers of `EventExt`, `FocusHandle`, and `ClipboardHandle`) whenever you need to move focus programmatically, contain focus inside a modal, or exchange rich data with other apps.

## Tracking & Controlling Focus on Views

Built-in controls (`Button`, `TextField`, `Checkbox`, `Slider`, `Table`) are focusable out of the box. For custom interactive views, combine `.focusable(true)` with `.focused(...)` and `.focus_visible(...)`:

- **`.focusable(true)`** opts a custom view into `Tab` / `Shift+Tab` traversal and click-to-focus.
- **`.focused(binding)`** connects a two-way `Binding<bool>` to the view's focus state. Reading it tells you whether the view has focus; calling `binding.set(true)` focuses the view programmatically, and `binding.set(false)` clears focus from it. A `ScrollView` around it scrolls to a view that is focused this way, as it does with `Tab`, and to the caret of a text field. [Its `reveal` option](../layout/scrolling-and-virtualization.md#what-a-scroll-view-scrolls-to-by-itself) says where that goes.
- **`.focus_visible(binding)`** tracks whether the focus ring should be visible. Elegance sets this `true` when focus arrives via keyboard navigation (`Tab`, arrows, shortcuts) and `false` on mouse clicks so pointer users do not see distracting outlines.

```rust
use eleganceui::prelude::*;

#[component]
fn QuickSearchBar(query: State<String>) -> impl IntoView {
    let search_focused = State::new(false);
    let show_ring = State::new(false);

    elg! {
        HStack(spacing: 8) {
            TextField("Search commands...", query)
                .focused(search_focused.binding())
                .focus_visible(show_ring)
                .focus_ring_with(|ring| {
                    ring.width(2.0).offset(2.0).corner_radius(8.0)
                })

            Button("Focus Search", move || {
                search_focused.set(true);
            })
        }
        .padding(12)
        .on_command("search.focus", move || {
            search_focused.set(true);
        })
    }
}
```

### Customizing Focus Rings

Use `.focus_ring(FocusRingStyle)` or `.focus_ring_with(|style| ...)` to adjust ring color, stroke width, offset, or corner radius. Pass `FocusRingStyle::none()` only when your view draws its own unmistakable keyboard focus indicator (such as a highlighted border or background change driven by `.focus_visible(...)`).

## Focus Scopes & Modal Focus Traps

When a dialog, command palette, or drawer opens, pressing `Tab` should cycle through the controls inside that overlay rather than leaking into dimmed views behind it. When the overlay closes, focus should return to the button that opened it.

`.focus_scope()`, in `EventExt`, makes a container a focus scope: it can be driven with a `FocusHandle`, and focus goes back to where it was before if the container goes away while focus is inside. Its options make a modal of it:

- **`trap: open`** keeps `Tab` and `Shift+Tab` inside the container while `open` is `true`. Focus goes to the first control in it as that starts, and back to where it was when it ends.
- **`auto_focus: false`** leaves focus where it is as the trap starts. `auto_focus: true` also takes it as a scope without a trap appears.
- **`restore_focus: false`** leaves focus where it is at the end.
- **`handle: handle`** connects a `FocusHandle` of yours.

```rust
use eleganceui::prelude::*;

#[component]
fn RenameDialog(open: State<bool>, name: State<String>) -> impl IntoView {
    elg! {
        VStack(alignment: .leading, spacing: 12) {
            Text("Rename Project").font(.headline)
            TextField("Project name", name)
            HStack(spacing: 8) {
                Spacer()
                Button("Cancel", move || open.set(false))
                Button("Rename", move || {
                    // Save `name`, then:
                    open.set(false);
                })
                .style(ProminentButtonStyle)
            }
        }
        .padding(20)
        .background_in(.surface, RoundedRectangle(12))
        .focus_scope(trap: open)
        .on_key_press(Key::Escape, move || open.set(false))
    }
}
```

> **NOTE: Built-in sheets and alerts trap focus automatically**
> You do not need to add `.focus_scope(trap: ..)` manually when using `.sheet(...)` or `.alert(...)` from [Popovers, Sheets, Alerts & Tooltips](../controls/overlays-and-modals.md). Those overlays manage focus trapping and restoration for you. Use it when building custom inline modals, side drawers, or multi-step wizards.

## Programmatic Traversal with `FocusHandle` & `FocusKey`

There are two ways to obtain a `FocusHandle`:

1. **Scoped handle:** Create `let handle = FocusHandle::new();` and attach it to a container via `.focus_scope(handle: handle.clone())`. Methods like `handle.focus_first()`, `handle.focus_last()`, and `handle.contains_focus()` then operate within that scope.
2. **Window-wide handle:** Read the active window's `FocusManager` from the environment with `Environment::<FocusKey>::new().get()` (`Option<FocusManager>`), and call `.handle()` or invoke manager methods directly (`focus_next()`, `focus_previous()`, `clear()`, `save()`, `restore(&saved)`).

```rust
#[component]
fn FormFooter() -> impl IntoView {
    // `FocusManager` is a cheap handle: give each action its own clone.
    let focus_manager = Environment::<FocusKey>::new().get();
    let (previous, next, clear) =
        (focus_manager.clone(), focus_manager.clone(), focus_manager);

    elg! {
        HStack(spacing: 8) {
            Button("Previous Field", move || {
                if let Some(focus) = &previous {
                    focus.focus_previous();
                }
            })
            Button("Next Field", move || {
                if let Some(focus) = &next {
                    focus.focus_next();
                }
            })
            Button("Clear Focus", move || {
                if let Some(focus) = &clear {
                    focus.clear();
                }
            })
        }
    }
}
```

### Key FocusHandle Methods

| Option | Type | Description |
| --- | --- | --- |
| `focus() / clear()` | `-> bool` | Focuses the attached scope or clears focus from the window. |
| `focus_first() / focus_last()` | `-> bool` | Moves focus to the first or last focusable element inside the handle scope. |
| `focus_next() / focus_previous()` | `-> bool` | Advances or rewinds focus in tab order. |
| `contains_focus() / focus_visible()` | `-> bool` | Queries whether the scope currently owns focus and whether keyboard focus rings are visible. |
| `save() / restore(&SavedFocus)` | `-> Option<SavedFocus> / -> bool` | Snapshots the currently focused element and returns focus to it later if it is still mounted. |

## Reading & Writing the System Clipboard

Every Elegance window injects a `ClipboardHandle` into the view environment under `ClipboardKey`. Reading `Environment::<ClipboardKey>::new().get()` gives you a lightweight handle that talks to the native OS clipboard on desktop (macOS, Windows, Linux), the browser clipboard on WebAssembly, or `FakeClipboard` inside [Headless Testing](../platform/headless-testing.md).

```rust
use eleganceui::prelude::*;

#[component]
fn ShareSnippet(code: String, status: State<String>) -> impl IntoView {
    let clipboard = Environment::<ClipboardKey>::new().get();
    let paste_from = clipboard.clone();

    elg! {
        HStack(spacing: 8) {
            Button("Copy Snippet", move || {
                clipboard.set_text(&code);
                status.set("Copied to clipboard".into());
            })

            Button("Paste", move || {
                if let Some(pasted) = paste_from.text() {
                    status.set(format!("Pasted {} characters", pasted.len()));
                } else {
                    status.set("Clipboard has no text".into());
                }
            })
        }
    }
}
```

Outside of the views, such as in a menu action or a callback of the app, `window.clipboard()` on a `WindowHandle` gives you the same handle.

### Rich Formats: HTML, Images & File Paths

Beyond plain text, `ClipboardHandle` supports three additional payload formats:

- **HTML:** `clipboard.set_html("<b>Hello</b>", Some("Hello"))` writes rich markup alongside a plain-text fallback, and `clipboard.html()` reads `Option<String>`.
- **Images:** `ClipboardImage::new(width, height, rgba_bytes)` validates RGBA8 image buffers (`width * height * 4` bytes) for `clipboard.set_image(&img)` and `clipboard.image()`.
- **Files:** `clipboard.set_files(&paths)` and `clipboard.files()` exchange `Vec<PathBuf>` lists with Finder, File Explorer, or Linux file managers.
- **Clearing:** `clipboard.clear()` empties the active clipboard contents.

> **WARNING: Browser clipboard permissions on WebAssembly**
> On the web, browsers restrict clipboard reads and writes to user-initiated events such as button clicks or keyboard shortcuts. Calling `clipboard.set_text(...)` inside a `.on_click` or `Button` action works smoothly; calling `clipboard.text()` inside a background timer or `.on_appear` may return `None` if the browser denies access.

## Next Steps

- Pair focus management with screen reader announcements in [Accessibility & Live Regions](accessibility-and-live-regions.md).
- Test focus order and clipboard writes without a display using `FakeClipboard` in [Headless Testing](../platform/headless-testing.md).

### Focus & Clipboard APIs

- [`EventExt`](../../reference/modifiers.md) (trait): The family with .focused, .focus_scope, .focus_visible, and .focus_ring.
- [`FocusHandle`](../../reference/events-a11y.md) (struct): Programmatic focus traversal, containment queries, and save/restore.
- [`FocusKey`](../../reference/styles-tokens.md) (struct): Environment key providing Option<FocusManager> for the active window.
- [`FocusRingStyle`](../../reference/events-a11y.md) (struct): Configures focus ring color, stroke width, offset, and corner radius.
- [`ClipboardHandle`](../../reference/events-a11y.md) (struct): Cross-platform read/write interface for text, HTML, images, and files.
- [`ClipboardKey`](../../reference/styles-tokens.md) (struct): Environment key supplying the active window ClipboardHandle.
- [`ClipboardImage`](../../reference/events-a11y.md) (struct): Validated RGBA8 pixel buffer for clipboard image exchange.
