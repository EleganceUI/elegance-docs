# Buttons, Links, Toggles & Progress

> Trigger actions with Button and Link, bind boolean flags with Toggle and Checkbox, pair icons with Label, and display task status with Progress.

Every interactive form or toolbar starts with the same core building blocks: triggering commands (`Button`), navigating or opening URLs (`Link`), flipping binary choices (`Toggle` and `Checkbox`), aligning captions with icons (`Label`), and showing ongoing work (`Progress`). All of these controls live in `eleganceui::prelude::*`, support keyboard activation (`Space` and `Enter` when focused), and publish native accessibility roles automatically.

## Interactive Showcase

> **Live Example: Core Elements** (`cargo run -p eleganceui-examples --example core-elements`): Explore controls across all five tabs, including Link styles, Toggles, Steppers, Pickers, DisclosureGroups, Tables, and Modals.

## Triggering Actions with `Button`

`Button` accepts any label (a string, a reactive string closure, an `Image`, a `Label`, or a custom view block) and an `FnMut()` action closure.

```rust
use eleganceui::prelude::*;

#[component]
fn PublishBar(is_saving: State<bool>) -> impl IntoView {
    elg! {
        HStack(spacing: 10) {
            // Primary action button (default filled style)
            Button("Publish Release", move || { /* publish */ })
                .disabled(is_saving)

            // Secondary raised bordered button
            Button("Save Draft", move || { /* save draft */ })
                .style(BorderedButtonStyle)

            // Subtle icon-only button with an accessible name
            Button(Image("gear"), move || { /* open settings */ })
                .style(PlainButtonStyle)
                .accessibility_label("Release settings")

            // Custom label block
            Button(action: move || { /* open preview */ }) {
                HStack(spacing: 6) {
                    Image("eye")
                    Text("Live Preview")
                }
            }
            .style(BorderedButtonStyle)
        }
    }
}
```

Choose the button style that matches visual hierarchy:
- **Default button style:** High-emphasis accent button for the primary action in a dialog or toolbar.
- **`BorderedButtonStyle`:** Raised surface with an outline for secondary actions alongside a primary button.
- **`PlainButtonStyle`:** Unframed label that dims while pressed or disabled, ideal for icon buttons and inline toolbar actions.

### How a Button Was Pressed

Use `.on_press` when it matters how a button was pressed. It works on [any view](../input/pointer-and-gestures.md), and a button that has an action too runs that first. The callback receives a `PressEvent`:

- **`source`**: `PressSource::Pointer`, `Key`, or `Accessibility`.
- **`modifiers`**: the modifier keys that were held.
- **`count`**: 1 for a press on its own, 2 for the second of two quick ones, and so on, with the pointer and with the keys alike.

A button that asks before it deletes something can use `count` so that a double click, or `Enter` pressed twice, does not answer its own question:

```rust
elg! {
    Button {
        Text(move || if is_sure.get() { "Are you sure?" } else { "Delete" }.to_string())
    }
    .on_press(move |press| {
        if press.count > 1 {
            return;
        }

        if is_sure.get() { delete() } else { is_sure.set(true) }
    })
}
```

For something that only a double click does, use [`.on_double_click`](../input/pointer-and-gestures.md). It takes the second click instead of the button.

## Navigating and Opening Destinations with `Link`

Use `Link` instead of a plain-styled `Button` whenever clicking opens a URL or moves to another screen. `Link` renders with a pointing-hand cursor and hover underline by default, and reports `AccessRole::Link` to screen readers.

`Link` supports four entry points depending on what it targets:
- `Link::to("Project 42", AppRoute::Project { id: 42 })` (or `Link("Project 42", to: route)` in `elg!`): goes to a typed route of the nearest `Router` (use `.replace(true)` to take the place of the current history entry). It can show that its page is the current one, or with `section: true` one of the pages below: see [Mark Active Links](../navigation/url-routing.md#mark-active-links).
- `Link::to_path("Docs", "/docs/getting-started")`: navigates to a raw `UrlPath` inside the router.
- `Link::url("Elegance Website", "https://example.com")`: opens an external web URL in the system browser or browser tab.
- `Link("Show details", move || open_details())`: runs a custom closure with link semantics and styling.

```rust
elg! {
    HStack(spacing: 16) {
        Link("Workspace Settings", to: AppRoute::Settings)
        Link("Release Notes", destination: "https://example.com/releases")
        Link("Inspect logs", move || show_logs.set(true))
            .style(PlainLinkStyle)
    }
    // Optional: intercept external URLs or new-window links anywhere in this subtree
    .open_url_handler(move |url| println!("Opening external URL: {url}"))
    .open_in_new_window_handler(move |path| println!("Opening route in new window: {path}"))
}
```

Use `.open_url_handler(...)` and `.open_in_new_window_handler(...)` (`EnvironmentExt`) when you want to log outbound links, enforce an allowlist, or open a secondary desktop window via `AppHandle` when a user Cmd/Ctrl-clicks a route link.

## Boolean Controls: `Toggle` vs. `Checkbox`

Both `Toggle` and `Checkbox` bind directly to `State<bool>` or `Binding<bool>`, and both come in labeled and unlabeled forms. Pick between them based on user expectation:

- **Use `Toggle`** for immediate on/off settings that take effect as soon as the switch flips (such as "Dark mode", "Auto-save", or "Notifications").
- **Use `Checkbox`** for selections, agreements, or options submitted with a form (such as "Remember me", selecting rows in a batch action, or tri-state parent checkboxes).

### Tri-State Checkboxes with `.mixed(...)`

When a parent checkbox controls a group of child items, pass `.mixed(impl IntoProp<bool>)` to show an indeterminate dash whenever some (but not all) children are selected. Clicking a mixed checkbox checks it:

```rust
#[component]
fn NotificationPrefs() -> impl IntoView {
    let email_alerts = State::new(true);
    let push_alerts = State::new(false);
    let dark_mode = State::new(true);

    let all_alerts = Binding::new(
        move || email_alerts.get() && push_alerts.get(),
        move |checked| {
            email_alerts.set(checked);
            push_alerts.set(checked);
        },
    );
    let some_alerts = Computed::new(move || email_alerts.get() != push_alerts.get());

    elg! {
        VStack(alignment: .leading, spacing: 12) {
            Toggle("Dark mode", dark_mode)
                .style(SwitchToggleStyle::new().fills_width(true))

            Separator()

            Checkbox("All notifications", all_alerts)
                .mixed(some_alerts)

            VStack(alignment: .leading, spacing: 6) {
                Checkbox("Email summaries", email_alerts)
                Checkbox("Desktop push alerts", push_alerts)
            }
            .padding(leading: 22)
        }
        .padding(16)
    }
}
```

When placing a switch or checkbox inside a compact table cell, use the unlabeled constructor (`Toggle(is_on)` or `Checkbox::unlabeled(is_checked)`) and attach `.accessibility_label(...)` so assistive tools still announce what it controls.

## Pairing Icons and Titles with `Label`

`Label` lays out an `Image` icon beside a title aligned cleanly on the text baseline. Many controls (`Button`, `Toggle`, `Tab`, `MenuItem`, `DisclosureGroup`) accept `Label` directly because it implements `IntoLabel`:

```rust
elg! {
    VStack(alignment: .leading, spacing: 8) {
        Label("Build Succeeded", Image::system("check"))
        Button(Label("Export Archive", Image::system("download")), move || export())
            .style(BorderedButtonStyle)
    }
}
```

## Communicating Progress with `Progress`

Use `Progress` to show either determinate completion (`0.0..=1.0`) or indeterminate activity while a task runs:

```rust
#[component]
fn UploadStatus(fraction: State<Option<f32>>) -> impl IntoView {
    elg! {
        VStack(alignment: .leading, spacing: 12) {
            // Determinate bar (0.0..=1.0)
            Progress(0.65_f32)
                .style(LinearProgressStyle::new().thickness(6.0))

            // Indeterminate busy ring
            HStack(spacing: 8) {
                Progress()
                    .style(CircularProgressStyle::new().size(18.0).line_width(2.5))
                Text("Indexing workspace...").foreground_style(.secondary)
            }

            // Reactive Option<f32>: None renders indeterminate, Some(f) renders determinate
            { Progress::optional(fraction) }
        }
    }
}
```

## Concrete `.style(...)` vs. Subtree `.control_style(...)`

Every control in Elegance takes its concrete style via `.style(...)`, for example `Button(...).style(BorderedButtonStyle)` or `Progress(...).style(CircularProgressStyle::new())`. To apply a default style to every control of that kind inside a panel or window, use `.control_style(...)` (`EnvironmentExt`) on a parent container:

```rust
elg! {
    HStack(spacing: 8) {
        Button("Cut", cut)
        Button("Copy", copy)
        Button("Paste", paste)
    }
    .control_style(PlainButtonStyle)
}
```

> **WARNING: Use .style(...), not .button_style(...)**
> `Button`, `Link`, `Toggle`, `Checkbox`, and `Progress` all use `.style(...)` for per-control styling and `.control_style(...)` on an ancestor for subtree defaults. `Button` does not have a `.button_style(...)` method. A button that opens a menu is styled like any other, and its menu with `.menu(open, menu, style: ...)` (see [Menus & Context Menus](menus.md)).

### Core Control Constructors & Styles

| Option | Type | Description |
| --- | --- | --- |
| `Button(label, action)` | `impl IntoLabel, impl FnMut() + 'static` | Push button supporting PlainButtonStyle, BorderedButtonStyle, or custom ButtonStyle via .style(...). |
| `Link::to(label, route) / Link::url(label, url)` | `impl IntoLabel, R: Routable \| impl Into<String>` | Route or external link with AccessRole::Link semantics and PlainLinkStyle option. |
| `Toggle(label, is_on) / Toggle(is_on)` | `impl IntoLabel, impl IntoBinding<bool>` | On/off switch customizable with SwitchToggleStyle (on/off colors, knob, fills_width, animation). |
| `Checkbox(label, is_checked).mixed(prop)` | `impl IntoLabel, impl IntoBinding<bool>` | Two- or three-state check box for forms and multi-select hierarchies. |
| `Progress(fraction) / Progress::indeterminate() / Progress::optional(opt)` | `impl IntoProp<f32> \| impl IntoProp<Option<f32>>` | Determinate or busy indicator styled with LinearProgressStyle or CircularProgressStyle. |
| `.control_style(style)` | `impl ControlStyle` | Sets the default style for all matching controls inside a subtree. |

### Related APIs & Guides

- [`Button`](../../reference/controls.md) (struct): Action button with text, icon, Label, or custom view block.
- [`Link`](../../reference/controls.md) (struct): Clickable route, external URL, or action link control.
- [`Toggle`](../../reference/controls.md) (struct): Two-state switch bound to boolean state.
- [`Checkbox`](../../reference/controls.md) (struct): Check box with optional tri-state .mixed(...) support.
- [`Progress`](../../reference/controls.md) (struct): Linear or circular determinate and indeterminate progress indicator.
- [`Label`](../../reference/controls.md) (struct): Baseline-aligned icon and text pair implementing IntoLabel.
- [`EnvironmentExt`](../../reference/modifiers.md) (trait): The family with .control_style(...), which styles controls and floating surfaces across a subtree, and with the link handlers .open_url_handler and .open_in_new_window_handler.
- [`Custom Control Styles`](../visuals/custom-control-styles.md) (article): Implement ButtonStyle, ToggleStyle, and other style traits to match your brand.
