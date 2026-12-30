# Keyboard, Shortcuts & Keymaps

> Handle raw key presses, IME text input, cross-platform shortcuts, multi-key chords, and context-aware Keymap commands.

Elegance separates **low-level key events** from **high-level named commands**. That distinction pays off as soon as an application grows beyond a handful of keys:

- Use **`.on_key_press` and `.on_key`** for local widget behavior such as closing a panel on `Escape`, nudging a selected item with arrow keys, or building a custom text control.
- Use **`.on_text_input`** whenever you want typed characters and IME composition strings rather than physical key codes.
- Use **`Keymap`, `KeyBinding`, `.key_context`, and `.on_command`** for application shortcuts, multi-key chords, user-rebindable controls, and menu bar items that automatically display their current shortcut label.

## Handling Individual Keys

Keyboard events are dispatched starting at the currently focused view and bubble up to the window root (with `_capture` variants running top down before the focused view). Attach `.focusable(true)` to any custom container that should be able to receive keyboard focus directly.

```rust
use eleganceui::prelude::*;

#[component]
fn InspectorDrawer(open: Binding<bool>, unsaved: State<bool>) -> impl IntoView {
    elg! {
        VStack(spacing: 12) {
            Text("Inspector").font(.headline)
            // Drawer controls...
        }
        .padding(16)
        .focusable(true)
        .on_key_press(Key::Escape, move || open.set(false))
        .on_key(move |event| {
            if event.kind != KeyKind::Down || event.repeat {
                return false;
            }

            let shortcut = KeyboardShortcut::primary(Key::Letter('S'));
            if event.key == shortcut.key && event.modifiers == shortcut.modifiers {
                // Write the changes, then:
                unsaved.set(false);
                return true;
            }

            false
        })
    }
}
```

### Understanding `Key` and `Modifiers`

`Key` represents what a key produces in the user's active keyboard layout without modifiers applied:

- `Key::Letter('A')` through `Key::Letter('Z')` (always uppercase ASCII letters)
- `Key::Digit(0)` through `Key::Digit(9)`
- `Key::Symbol('/')`, `Key::Symbol('[')`, and other unshifted ASCII punctuation
- `Key::Function(1)` through `Key::Function(12)`
- Navigation and editing keys: `Key::Enter`, `Key::Escape`, `Key::Backspace`, `Key::Tab`, `Key::Space`, `Key::Delete`, `Key::Home`, `Key::End`, `Key::PageUp`, `Key::PageDown`, `Key::Left`, `Key::Right`, `Key::Up`, `Key::Down`

`KeyboardShortcut::primary(Key::Letter('S'))` automatically uses `Cmd` (`super_key`) on macOS (and in browsers running on Apple hardware) and `Ctrl` (`control`) on Windows, Linux, and non-Apple web sessions.

### Which Modifiers Are Held

A `KeyEvent` or `ClickEvent` carries its `modifiers`. The action of a `Button`, a `MenuItem`, or a link gets no event, so ask `Modifiers::held()` there:

```rust
elg! {
    Button("Open", move || {
        if Modifiers::held().shift {
            open_beside(file.get());
        } else {
            open(file.get());
        }
    })
}
```

It says what is held at that moment, so call it inside the action. It isn't a tracked read, and a view that reads it does not update when a modifier is pressed.

> **WARNING: Use .on_text_input for typed text, not .on_key**
> `KeyEvent` is meant for shortcuts and navigation, not character entry. International layouts, dead keys, emoji pickers, and CJK input methods deliver final and in-progress text through `.on_text_input(|event: &TextInputEvent| ...)`, which yields `TextInputEvent::Commit(String)` and `TextInputEvent::Composition { text, cursor }`. For standard text entry, prefer [`TextField` and `TextArea`](../controls/text-input.md).

## Commands & Keymaps

Hardcoding `if event.key == ...` inside individual views quickly becomes fragile when you want user-customizable shortcuts, multi-key chords like `Ctrl+K Ctrl+S`, or a menu bar that reflects active bindings. Elegance's `Keymap` solves all three by decoupling **keys** from **command names**.

### Step 1: Define a `Keymap` on `App`

Create a `Keymap`, populate default bindings with `set_defaults`, and attach it to `App` with `app.keymap(&keymap)`. You can build `KeySequence` values from `KeyboardShortcut` structs, fixed arrays of shortcuts, or by parsing readable text strings:

```rust
use eleganceui::prelude::*;

fn build_keymap() -> Result<Keymap, KeymapError> {
    let keymap = Keymap::new();

    keymap.set_defaults(vec![
        KeyBinding::new(KeyboardShortcut::primary(Key::Letter('S')), "file.save"),
        KeyBinding::new("primary-shift-p".parse::<KeySequence>()?, "palette.open"),
        KeyBinding::new("ctrl-k ctrl-s".parse::<KeySequence>()?, "settings.shortcuts"),
        KeyBinding::new("y y".parse::<KeySequence>()?, "editor.yank_line")
            .context("editor && !readonly".parse()?),
        KeyBinding::new("down".parse::<KeySequence>()?, "suggestions.next")
            .context("editor > suggestions".parse()?)
            .repeats(true)
            .before_views(true),
    ]);

    Ok(keymap)
}
```

Key sequences accept space-separated steps and modifier prefixes: `primary`, `ctrl` (`control`), `alt` (`option`), `shift`, and `cmd` (`super` / `win`).

### Step 2: Tag Contexts & Handle Commands in Views

Views declare what mode or region they represent with `.key_context(...)`, and respond to commands with `.on_command` or `.on_commands`:

```rust
#[component]
fn EditorWorkspace(readonly: State<bool>, show_palette: State<bool>) -> impl IntoView {
    elg! {
        VStack(spacing: 0) {
            // EditorBuffer derives EventExt
            EditorBuffer()
                .key_context(move || {
                    if readonly.get() { "editor readonly" } else { "editor" }
                })
                .on_command("editor.yank_line", move || yank_current_line())
                .on_command("file.save", move || save_active_buffer())
        }
        .key_context("workspace")
        .on_command("palette.open", move || show_palette.set(true))
    }
}
```

You can also register an app-wide fallback handler with `app.on_commands(|command| ...)` for commands that no focused view handled (such as opening a new window or switching global preferences). Return `true` when your handler executed the command and `false` to let the key keep propagating.

### How Context Matching & Resolution Work

When a key is pressed, Elegance walks outward from the focused view to the root:

1. Context words collected by `.key_context(...)` are evaluated against each `KeyBinding`'s `KeyContext` expression:
   - `editor` matches a view tagged with `editor`.
   - `a && b` and `a || b` combine words on the same view.
   - `!readonly` requires that `readonly` is absent on the view and all of its ancestors.
   - `workspace > suggestions` matches `suggestions` anywhere inside a `workspace` ancestor.
2. Bindings without a `.context(...)` act as global fallbacks and run last.
3. If a binding matches a command that no view handles, the key is not swallowed; dispatch continues so another binding or view can handle it.
4. Normally a focused view's `.on_key` sees keys before keymap bindings, except for bindings marked `.before_views(true)` (useful when a floating autocomplete list needs `Up`/`Down` before the underlying `TextField` moves its caret).

### User Overrides & Displaying Shortcuts

`Keymap` keeps application defaults (`set_defaults`) separate from user overrides (`set_own`). User bindings take precedence over defaults, and `KeyBinding::nothing(keys)` explicitly unbinds a default shortcut:

```rust
// Replace Ctrl+K Ctrl+S and disable the default yank chord
keymap.set_own(vec![
    KeyBinding::new("primary-,".parse::<KeySequence>()?, "settings.shortcuts"),
    KeyBinding::nothing("y y".parse::<KeySequence>()?),
]);
```

Because `Keymap` is reactive, calling `keymap.keys_of("file.save")` inside a view or menu tracks changes automatically. Each `KeySequence::text()` formats itself cleanly for the active OS (`Cmd+S` / `⌘S` on macOS, `Ctrl+S` elsewhere). For standalone shortcuts outside a `Keymap`, Elegance also provides `shortcut_text(&shortcut)` (OS-formatted display label), `standard_shortcut(MenuRole::...)` (standard platform shortcut for Cut/Copy/Paste/Undo/etc.), and `match_shortcut(&menus, &shortcut)` (looking up which menu item matches a pressed shortcut). When you wire a menu item with `MenuBarItem::new("Save").command("file.save")`, the [Menu Bar](../platform/menus-and-desktop-services.md) automatically displays the active keymap binding and dispatches that command when clicked.

To draw each key by itself, `shortcut.key_labels()` gives them one by one, `["⇧", "⌘", "F"]` with Apple's keys and `["Ctrl", "Shift", "F"]` elsewhere. Keys like `Enter` and `Backspace` are signs with Apple's keys too, `"↩"` and `"⌫"`:

```rust
#[component]
fn KeyCaps(shortcut: KeyboardShortcut) -> impl IntoView {
    elg! {
        HStack(spacing: 4) {
            ForEach(shortcut.key_labels(), id: |label| label.clone()) { label in
                Text(label.clone())
                    .font(.caption)
                    .padding(horizontal: 6, vertical: 2)
                    .background_in(.surface_raised, RoundedRectangle(4))
            }
        }
    }
}
```

`apple_keys()` says whether the keyboard is used as on Apple's systems, also in a browser on a Mac, and `primary_modifier()` is the modifier that shortcuts are made with there or elsewhere.

> **TIP: Plain single-key shortcuts inside text editors**
> Single unmodified keys like `j`, `k`, or `y y` are suppressed while a text field is accepting typed characters so users can type normally. If you are building a modal editor (for example Vim normal mode) where unmodified letters should trigger commands even on a text-capable surface, toggle `.plain_shortcuts(true)` while normal mode is active.

### Keyboard & Keymap Modifiers

| Option | Type | Description |
| --- | --- | --- |
| `.on_key_press(key, cb) / .on_key_press_capture(key, cb)` | `impl Into<Key>, impl FnMut()` | Runs a callback when a specific key is pressed down (bubble phase, or top-down capture phase before focused descendants). |
| `.on_key(cb) / .on_key_capture(cb)` | `impl FnMut(&KeyEvent) -> bool` | Low-level key down/up handler with modifiers and repeat flags. Return true to consume the event. |
| `.on_text_input(cb) / .on_text_input_capture(cb)` | `impl FnMut(&TextInputEvent) -> bool` | Receives committed Unicode text and IME composition updates (bubble or top-down capture phase). |
| `.key_context(words)` | `impl IntoProp<String>` | Attaches space-separated reactive context tags used by KeyBinding::context expressions. |
| `.on_command(name, cb) / .on_commands(cb)` | `impl Into<String>, FnMut() / FnMut(&str) -> bool` | Handles one named keymap command or dispatches multiple commands from a single closure. |

## Next Steps

- Learn how keyboard focus moves between controls and traps inside modals in [Focus Management & Clipboard](focus-and-clipboard.md).
- Connect keymap commands directly to native application menus in [Menu Bars & Desktop Services](../platform/menus-and-desktop-services.md).

### Keyboard & Keymap APIs

- [`KeyboardShortcut`](../../reference/events-a11y.md) (struct): A Key paired with Modifiers, with KeyboardShortcut::primary() and .key_labels().
- [`Modifiers`](../../reference/events-a11y.md) (struct): The modifier keys of an event, or those held now with Modifiers::held().
- [`apple_keys`](../../reference/events-a11y.md) (fn): Whether Command makes shortcuts, as on macOS and in a browser on a Mac.
- [`primary_modifier`](../../reference/events-a11y.md) (fn): Command with Apple's keys, Control elsewhere.
- [`Keymap`](../../reference/events-a11y.md) (struct): Reactive table of default and user-overridden key bindings attached to App.
- [`KeyBinding`](../../reference/events-a11y.md) (struct): Maps a KeySequence to a command name with optional context, repeat, and precedence.
- [`KeySequence`](../../reference/events-a11y.md) (struct): One or more sequential shortcuts parsed from text or built from KeyboardShortcut.
- [`KeyContext`](../../reference/events-a11y.md) (struct): Boolean and hierarchy expression (&&, ||, !, >) matching .key_context() tags.
- [`Key`](../../reference/styles-tokens.md) (enum): Layout-aware logical key enum (Letter, Digit, Symbol, Function, navigation keys).
