# Popovers, Sheets, Alerts & Tooltips

> Present anchored popovers, window-modal sheets, structured confirmation alerts, and delayed hover tooltips across desktop popup windows and the web floating layer.

Elegance models temporary overlays as declarative view modifiers driven directly by reactive state (`State<bool>` or `Binding<bool>`), rather than imperative dialog queues. Attach the modifier to the view that triggers or owns the overlay, flip the boolean to `true` to present it, and let outside clicks, `Escape`, or your own buttons flip it back to `false`.

## Choosing the Right Overlay

| Overlay | Modifier | Blocking? | Best For |
| --- | --- | --- | --- |
| **Popover** | `.popover` / `.popover_with` | Soft-dismiss (outside click or `Esc`) | Quick inline editors, inspector details, filter panels anchored to a button |
| **Sheet** | `.sheet` / `.sheet_with` | Window-modal over dimmed scrim | Focused forms, settings dialogs, multi-step tasks tied to the current window |
| **Alert** | `.alert` / `.alert_with` | Window-modal with structured buttons | Destructive confirmations, critical warnings, concise yes/no decisions |
| **Tooltip** | `.tooltip` / `.tooltip_with` / `.tooltip_view` | Non-blocking hover hint | Short explanations and keyboard shortcut hints for icon buttons or dense controls |

## Interactive Demo: Anchored Popovers

> **Live Example: Interactive Popovers** (`cargo run -p eleganceui-examples --example popover`): Click 'Edit...' or the info icon to open anchored popovers. Click outside or press Esc to dismiss.

## Anchored Popovers (`.popover` & `.popover_with`)

Attach `.popover(is_open, content)` to any anchor view. Each time `is_open` transitions from `false` to `true`, Elegance calls `content()` in a fresh popup environment and anchors the panel beside the view.

```rust
use eleganceui::prelude::*;

#[component]
fn RenameTrigger(name: State<String>, shared: State<bool>) -> impl IntoView {
    let editing = State::new(false);

    elg! {
        Button("Edit...", move || editing.set(true))
            .popover(editing, move || elg! {
                VStack(alignment: .leading, spacing: 10) {
                    Text("Rename Item").font(.headline)
                    TextField("Name", name)
                    Toggle("Shared with team", shared)
                    HStack {
                        Spacer()
                        Button("Done", move || editing.set(false))
                    }
                }
            }, edge: .trailing, width: 240)
    }
}
```

When you need finer control over alignment, gap spacing, boundary containment, overflow behavior, padding, or transition motion, use `.popover_with(...)`:

```rust
elg! {
    Button("Filters", move || filters_open.toggle())
        .popover_with(
            filters_open,
            move || elg! { FilterPanel() },
            |options| {
                options
                    .edge(FloatingEdge::Bottom)
                    .alignment(FloatingAlignment::Start)
                    .overflow(FloatingOverflow::Flip)
                    .spacing(6)
                    .boundary(FloatingBoundary::Screen)
                    .padded(true)
            },
        )
}
```

### Opening at a Place Inside the View

A popover sits beside its whole view. When it belongs to one part of a larger view, such as a word in an editor, a bar in a chart, or a cell in a canvas, pass that part as `at:`. It is a `Rect` in points from the top left corner of the view, and the popover follows it when it changes:

```rust
elg! {
    Canvas(draw_chart)
        .frame(width: 480, height: 240)
        .popover(shows_details, move || elg! {
            Text(move || format!("{} visits", visits.get()))
        }, at: move || bar_frame.get())
}
```

`.menu`, `.tooltip`, and `.floating` take `at:` as well. A tooltip still appears when the pointer rests anywhere on its view.

### How Large a Popover or Sheet Is

A popover and a sheet are as large as what they show. `width`, `min_width`, `max_width`, `height`, `min_height`, and `max_height` size that content as [`.frame`](../layout/layout-system.md#how-large-a-view-is-frame) does, and the padding of the panel comes on top. A `ScrollView` takes all the height it is offered, so let it `.hug` its content up to a limit:

```rust
elg! {
    Button("Shortcuts", move || shown.set(true))
        .sheet(shown, move || elg! {
            ScrollView { ShortcutList() }
        }, width: 420, height: .hug, max_height: 500)
}
```

### What Closes a Popover

A click outside, `Escape`, and scrolling the anchor out of sight all close a popover. `dismiss:` turns single ones off, for example to keep a panel open while the user clicks around in the document behind it:

```rust
elg! {
    Button("Inspect", move || shown.toggle())
        .popover(
            shown,
            move || elg! { InspectorPanel() },
            dismiss: FloatingDismiss::default().outside_click(false),
        )
}
```

With `dismiss: .never` only your own code closes it. `.menu` takes `dismiss:` as well.

A popover that stays open on a click outside leaves the rest of the window usable, and the keyboard goes where the user clicks: into a text field of the popover, and back to the document with a click there, while the popover stays open. When a popover closes that has the focus, the view that had it before gets it back.

### Placement Stability and Overflow Rules

When a popover opens, Elegance picks the requested `FloatingEdge` (`Bottom`, `Top`, `Leading`, or `Trailing`) and keeps that side stable while the popover stays open so the panel never jitters back and forth as content grows or the anchor moves. By default (`FloatingOverflow::Clamp`), the panel stops at the boundary edge; pass `.overflow(FloatingOverflow::Flip)` only when you explicitly want it to flip to the opposite side if space runs out. If the anchor view is scrolled completely out of sight, the popover closes automatically (`FloatingDismiss::out_of_sight`).

> **TIP: Anchoring a popover to text inside an input**
> Need an `@mention`, emoji, or slash-command popover anchored directly beneath a character in a `TextField` or `TextArea` instead of the whole view? Use `.popover_at(at, content)` / `.popover_at_with(...)` driven by a `State<Option<usize>>` byte offset—see [Inline Autocomplete Popovers](text-input.md#step-6-inline-autocomplete-popovers-with-popover_at).

## Window-Modal Sheets (`.sheet` & `.sheet_with`)

Use `.sheet(is_open, content)` for centered dialogs displayed over a dimmed scrim that blocks pointer interaction with the window behind it. Clicking the scrim or pressing `Escape` sets `is_open` back to `false`.

When an action requires an explicit button click (such as accepting terms or finishing an export step), use `.sheet_with(...)` to disable scrim or `Escape` dismissal, remove default padding, or tint the scrim:

```rust
#[component]
fn SettingsLauncher() -> impl IntoView {
    let show_sheet = State::new(false);
    let project_name = State::new(String::from("Elegance"));

    elg! {
        Button("Project Settings", move || show_sheet.set(true))
            .sheet_with(
                show_sheet,
                move || elg! {
                    VStack(alignment: .leading, spacing: 14) {
                        Text("Project Settings").font(.headline)
                        Text("Review settings and click Save or Cancel to close.")
                            .foreground_style(.secondary)
                        TextField("Project name", project_name)
                        HStack(spacing: 8) {
                            Spacer()
                            Button("Cancel", move || show_sheet.set(false))
                                .style(BorderedButtonStyle)
                            Button("Save", move || {
                                // Persist changes, then dismiss.
                                show_sheet.set(false);
                            })
                        }
                    }
                },
                |options| {
                    options
                        .width(340)
                        .dismiss_on_scrim(false)
                        .dismiss_on_escape(true)
                },
            )
    }
}
```

## Confirmation Alerts (`.alert` & `.alert_with`)

Use `.alert(is_open, title, message, actions)` for concise confirmation prompts. Clicking any `AlertAction` automatically runs its closure and sets `is_open` to `false`. The label of an action is text or any view, such as an `HStack` with an icon:

- `AlertAction::new("Continue", || ...)`: default-role primary action.
- `AlertAction::cancel("Cancel")`: cancel-role button that simply dismisses the alert.
- `AlertAction::cancel_with("Cancel", || ...)`: cancel-role button that also runs cleanup logic.
- `AlertAction::destructive("Delete", || ...)`: destructive-role action styled in the theme's destructive color.

```rust
let confirm_delete = State::new(false);

elg! {
    Button("Delete Cache", move || confirm_delete.set(true))
        .style(BorderedButtonStyle)
        .alert(
            confirm_delete,
            "Delete all cached data?",
            "This removes temporary build outputs and cannot be undone.",
            [
                AlertAction::cancel("Cancel"),
                AlertAction::destructive("Delete", move || clear_build_cache()),
            ],
        )
}
```

For extra control (such as disabling `Escape` dismissal or applying a custom `AlertStyle` or `PopupMotion`), use `.alert_with(is_open, title, |options| options.message(...).actions([...]).dismiss_on_escape(false))`.

## Hover Hints with `.tooltip`, `.tooltip_with`, and `.tooltip_view`

Attach `.tooltip("Text")` to icon buttons or compact controls so hovering reveals a concise explanation after a short delay:

```rust
elg! {
    HStack(spacing: 8) {
        Button(Image("play"), run_build)
            .style(PlainButtonStyle)
            .accessibility_label("Run build")
            .tooltip("Run build (F5)")

        Button(Image("bug"), start_debug)
            .style(PlainButtonStyle)
            .accessibility_label("Debug")
            .tooltip_with("Start debugger (Ctrl+F5)", |options| {
                options
                    .edge(FloatingEdge::Bottom)
                    .delay(0.35)
                    .overflow(FloatingOverflow::Flip)
            })
    }
}
```

When a tooltip needs richer formatting (such as a title plus a shortcut badge), use `.tooltip_view(move || elg! { ... }, |options| options.delay(0.4))`.

## Custom Floating Panels with `.floating`

Popovers, menus, and tooltips are all built on Elegance's lower-level floating primitive. When you need a custom anchored surface without popover chrome or padding (such as a custom autocomplete panel, floating toolbar, or inspector callout), use `.floating(is_presented, content, options)` or `.floating_with(is_presented, content, |o| ...)`, both in `OverlayExt`:

```rust
let show_toolbar = State::new(false);

elg! {
    Text("Select to format")
        .on_click(move |_| show_toolbar.toggle())
        .floating_with(
            show_toolbar,
            move || elg! { FormattingToolbar() }.into_view(),
            |options| {
                options
                    .edge(FloatingEdge::Top)
                    .alignment(FloatingAlignment::Center)
                    .spacing(6)
                    .boundary(FloatingBoundary::Container)
            },
        )
}
```

When using `FloatingBoundary::Container`, mark the enclosing clipping boundary (for example, a split pane or card) with `.floating_container()` (`OverlayExt`) so floating panels clamp or flip inside that container instead of the full window or screen.

## Desktop Native Popup Windows vs. the Floating Layer

Elegance automatically selects the best host for floating content (popovers, tooltips, and menus) based on the platform:

- **Desktop with popup window support:** On Wayland (`xdg_popup`), macOS (non-activating child window), and Windows (owned non-activating popup), popovers, tooltips, and menus open in real native popup windows. They can extend smoothly past the edge of a compact parent window without clipping, and they never steal keyboard activation from the main window.
- **Web and non-composited environments:** On `wasm32`, X11 without a compositor, older Wayland compositors without popup positioning, or when `FloatingBoundary::Window` is requested, Elegance renders the exact same view tree inside the window's floating layer.

In both paths, keyboard input is routed directly to the deepest active popup or modal, and modal popups automatically dismiss if you click inside another window of your app.

> **WARNING: Dismissal only flips the binding to false**
> Clicking outside a popover or pressing `Escape` simply writes `false` to your `is_open` binding. Do not store side-effecting cleanup inside a button click alone if you also need to handle outside dismissal; instead, react to `is_open` transitions or read the committed state directly.

### Overlay Modifiers & Options

| Option | Type | Description |
| --- | --- | --- |
| `.popover(is_open, content) / .popover_with(..., opts)` | `impl IntoBinding<bool>, impl Fn() -> impl IntoView` | Anchors a floating panel beside the view. PopoverOptions configures edge, alignment, overflow, spacing, boundary, at (a place inside the view), dismiss, width, height and their limits, padded, motion, and style. |
| `.sheet(is_open, content) / .sheet_with(..., opts)` | `impl IntoBinding<bool>, impl Fn() -> impl IntoView` | Presents a centered window-modal dialog over a dimmed scrim. SheetOptions controls width, height and their limits, dismiss_on_scrim, dismiss_on_escape, scrim, padded, motion, and style. |
| `.alert(is_open, title, msg, actions) / .alert_with(..., opts)` | `impl IntoBinding<bool>, title, message, [AlertAction]` | Structured confirmation dialog with typed AlertAction buttons that auto-dismiss on click. |
| `.tooltip(text) / .tooltip_with(text, opts) / .tooltip_view(fn, opts)` | `impl IntoProp<String> \| impl Fn() -> impl IntoView` | Non-blocking delayed hover panel with configurable edge, delay, overflow, boundary, at, and style. |
| `.floating(open, fn, opts) / .floating_with(open, fn, opts) / .floating_container()` | `impl IntoBinding<bool>, FloatingOptions` | Low-level custom anchored floating panel primitive and container boundary marker. |

### Overlay & Modal APIs

- [`OverlayExt`](../../reference/modifiers.md) (trait): The family with .popover, .menu, .sheet, .alert, .tooltip, .tooltip_view, .floating, their *_with variants, and .floating_container.
- [`PopoverOptions`](../../reference/controls.md) (struct): Placement, boundary, overflow, size, padding, motion, and style options for popovers.
- [`SheetOptions`](../../reference/controls.md) (struct): Size, scrim, Escape dismissal, padding, motion, and style options for sheets.
- [`AlertAction`](../../reference/controls.md) (struct): Typed alert buttons: new, cancel, cancel_with, and destructive.
- [`FloatingEdge`](../../reference/layout.md) (enum): Anchor side: Bottom, Top, Leading, or Trailing.
- [`FloatingBoundary`](../../reference/layout.md) (enum): Containment area: Screen, Window, or Container.
- [`FloatingDismiss`](../../reference/layout.md) (struct): What closes a popover or a menu: a click outside, Escape, or its anchor going out of sight.
- [`FloatingOverflow`](../../reference/layout.md) (enum): Overflow behavior while open: Clamp or Flip.
