# Accessibility & Live Regions

> Publish semantic roles, labels, values, actions, live region announcements, and combobox active descendants to native screen readers and the web ARIA tree.

Elegance builds accessibility directly into the element tree rather than bolting it on as a separate layer. Every frame, mounted elements publish semantic roles, names, values, states, bounds, and actions directly to the host platform:

- **Windows:** Windows UI Automation (UIA) via AccessKit
- **macOS:** NSAccessibility / VoiceOver via AccessKit
- **Linux:** AT-SPI via AccessKit
- **WebAssembly:** Synchronized DOM ARIA mirror and `aria-live` regions

That means built-in controls work with VoiceOver, NVDA, JAWS, and Orca out of the box, and the exact same accessibility tree powers label and role queries in [Headless Testing](../platform/headless-testing.md).

## Built-In Control Semantics

Before adding custom accessibility modifiers, rely on standard controls whenever possible. Each built-in control already reports its native semantics:

- `Button` and `Link` expose `AccessRole::Button` / `AccessRole::Link` and default press actions.
- `TextField`, `TextArea`, and `ComboBox` expose editable values, placeholders, caret/selection offsets, and focusability.
- `Checkbox`, `Toggle`, and radio `Picker` styles report toggled/checked states.
- `Slider`, `RangeSlider`, and `Stepper` expose numeric values, ranges, and increment/decrement actions.
- `TabView`, `DisclosureGroup`, `Table`, `Sheet`, and `Alert` expose structural container and modal semantics.

## Enriching Controls & Custom Views

When you create an icon-only button, a custom meter, or a clickable card, attach semantic metadata using `AccessibilityExt` modifiers. These modifiers travel down to the element they describe so you can apply them naturally in any modifier chain.

### Labeling Icon-Only Controls

An icon without visible text looks obvious visually but reads as an unlabeled button to a screen reader unless you give it an `.accessibility_label(...)`:

```rust
use eleganceui::prelude::*;

#[component]
fn ToolbarActions(is_pinned: State<bool>) -> impl IntoView {
    elg! {
        HStack(spacing: 8) {
            Button(Image("push-pin"), move || is_pinned.set(!is_pinned.get()))
                .style(PlainButtonStyle)
                .accessibility_label("Pin note")
                .accessibility_value(move || {
                    if is_pinned.get() { "Pinned" } else { "Not pinned" }
                })

            Button(Image("trash"), move || { /* move to Trash */ })
                .style(PlainButtonStyle)
                .foreground_style(.danger)
                .accessibility_label("Delete note")
                .accessibility_hint("Moves this note to Trash")
        }
    }
}
```

### Grouping Custom Widgets & Hiding Decorative Art

If you compose a custom interactive card out of multiple `Text` and `Image` elements, screen readers will otherwise step through every inner piece separately. Combine `.accessibility_element()`, `.accessibility_role(...)`, `.accessibility_label(...)`, and `.accessibility_action(...)` (or `.on_press(...)`, which makes the view a button named by the text inside) to present one clean interactive node, and mark purely decorative icons or dividers with `.accessibility_hidden(true)`:

```rust
#[component]
fn StorageMeter(used_gb: State<f32>, total_gb: f32) -> impl IntoView {
    elg! {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Image("hard-drive").accessibility_hidden(true)
                Text("Cloud Storage").font(.headline)
            }
            Progress(move || (used_gb.get() / total_gb).clamp(0.0, 1.0))
        }
        .padding(14)
        .accessibility_element()
        .accessibility_role(AccessRole::Progress)
        .accessibility_label("Cloud Storage")
        .accessibility_value(move || {
            format!("{:.1} of {:.0} GB used", used_gb.get(), total_gb)
        })
    }
}
```

### AccessibilityExt Modifiers

| Option | Type | Description |
| --- | --- | --- |
| `.accessibility_label(label)` | `impl IntoProp<String>` | Sets the spoken name for an element. Accepts static strings or reactive closures. |
| `.accessibility_value(value)` | `impl IntoProp<String>` | Reports dynamic state such as "75%", "Pinned", or "3 unread". |
| `.accessibility_hint(hint)` | `impl IntoProp<String>` | Provides brief supplemental guidance explaining the result of activating the control. |
| `.accessibility_role(role)` | `impl Into<AccessRole>` | Overrides the semantic role (Heading, Button, Link, Progress, ListBox, ListBoxOption, Tab, and more). |
| `.accessibility_live_region(mode)` | `impl IntoProp<LiveRegion>` | Announces text updates automatically using LiveRegion::Off, LiveRegion::Polite, or LiveRegion::Assertive. |
| `.accessibility_hidden(hidden)` | `bool` | Excludes purely decorative elements from the accessibility tree. |
| `.accessibility_element()` | `()` | Groups a composite subtree into a single accessible element. |
| `.accessibility_action(cb)` | `impl FnMut()` | Handles assistive technology default press/activate requests on a custom view. |

## Live Regions (`LiveRegion`)

Status banners, form validation messages, background sync indicators, and toast notifications change asynchronously while the user's keyboard focus stays elsewhere. Moving focus to a banner would interrupt typing; doing nothing leaves screen reader users unaware anything happened.

Attach `.accessibility_live_region(...)` to announce updates without stealing focus:

```rust
use eleganceui::prelude::*;

#[component]
fn SaveStatusBar(status: State<String>, error: State<Option<String>>) -> impl IntoView {
    elg! {
        VStack(alignment: .leading, spacing: 6) {
            Text("{status}")
                .font(.caption)
                .foreground_style(.secondary)
                .accessibility_live_region(.polite)

            match error.get() {
                Some(message) => Text(message)
                    .font(.caption)
                    .foreground_style(.danger)
                    .accessibility_live_region(.assertive),
                None => EmptyView(),
            }
        }
    }
}
```

Choose the announcement urgency carefully:

- **`LiveRegion::Polite` (`.polite`):** Waits until the screen reader finishes its current sentence before speaking the update. Use this for save confirmations, search result counts, and background progress milestones.
- **`LiveRegion::Assertive` (`.assertive`):** Interrupts speech immediately. Reserve this for urgent failures such as network loss or destructive warnings.
- **`LiveRegion::Off` (`.off`):** Default mode; updates are not announced automatically.

> **WARNING: Keep live region containers mounted when possible**
> Screen readers listen for changes inside an already-registered live region. For status lines like "Saved" or "3 results found", keep the `Text` node mounted with an empty string initially and update its `State<String>` when the status changes, rather than mounting and unmounting the view on every update.

## Driven Lists & `active_descendant` (`SelectionController`)

Command palettes, search-as-you-type lists, and autocomplete popovers have a classic accessibility challenge: the user must keep typing in a `TextField` while pressing `Up`, `Down`, `PageUp`, `PageDown`, and `Enter` to highlight and pick rows from a list below.

`SelectionController` coordinates both controls without moving keyboard focus out of the text field, and automatically publishes `active_descendant` to screen readers so assistive technology announces each highlighted row as the user arrows through results:

```rust
use eleganceui::prelude::*;

#[component]
fn CommandPalette(items: Vec<(u64, String)>, picked: State<Option<u64>>) -> impl IntoView {
    let query = State::new(String::new());
    let selected = State::new(items.first().map(|(id, _)| *id));
    let controller = SelectionController::new();

    elg! {
        VStack(spacing: 8) {
            TextField("Type a command...", query)
                .selection_controller(controller.clone())

            VStack(spacing: 2) {
                ForEach(items, id: |item| item.0) { item in
                    Text(item.1.clone())
                        .padding(8)
                        .accessibility_role(AccessRole::ListBoxOption)
                }
            }
            .accessibility_role(AccessRole::ListBox)
            .selection_with(selected, move |opts| {
                opts.controller(controller.clone())
                    .on_activate(move |id| picked.set(Some(*id)))
            })
        }
        .padding(12)
    }
}
```

> **Live Example: Command Palette** (`cargo run -p eleganceui-examples --example command-palette`): Open the commands, type a few letters, then use the arrow keys and Enter. The keyboard stays in the field.

The [`command-palette` example](https://github.com/EleganceUI/elegance/blob/main/examples/command-palette.rs) builds on this with a `Keymap` shortcut that opens the palette, a focus trap that gives the focus back when it closes, and a polite live region that announces how many commands match.

## Respecting System Preferences

Accessibility also includes visual comfort. Elegance reads system motion and text-scaling preferences automatically into the view environment:

- **`ReducedMotionKey`:** Check `Environment::<ReducedMotionKey>::new().get()` before launching large parallax or spring transitions, and simplify motion when `true`.
- **`DynamicTypeScaleKey`:** Use semantic typography tokens (`.title`, `.headline`, `.body`, `.caption`) rather than fixed pixel frames around text so layouts scale cleanly when users enlarge system text.

> **TIP: Verify accessibility in unit tests**
> Because `TestWindow` queries the exact same accessibility tree (`find_by_label`, `find_by_role`, `press_by_label`, `accessibility_tree`), writing headless UI tests around labels and roles automatically catches missing labels and broken keyboard flows before release. See [Headless Testing](../platform/headless-testing.md).

## Next Steps

- Manage focus rings, scopes, and modal focus traps in [Focus Management & Clipboard](focus-and-clipboard.md).
- Test your accessibility tree headlessly in [Headless Testing](../platform/headless-testing.md).

### Accessibility APIs

- [`AccessibilityExt`](../../reference/modifiers.md) (trait): View modifiers for labels, values, hints, roles, live regions, hidden flags, and actions.
- [`LiveRegion`](../../reference/events-a11y.md) (enum): Controls screen reader live announcements (Off, Polite, Assertive).
- [`AccessRole`](../../reference/events-a11y.md) (enum): Semantic roles exposed to AccessKit on desktop and ARIA on the web.
- [`SelectionController`](../../reference/controls.md) (struct): Connects a TextField or TextArea to a selectable list with active_descendant semantics.
- [`EventExt`](../../reference/modifiers.md) (trait): The family with .selection and .selection_with, keyboard and pointer row selection for ForEach stacks.
