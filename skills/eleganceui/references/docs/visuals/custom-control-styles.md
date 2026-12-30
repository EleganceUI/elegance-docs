# Custom Control Styles

> Choose between per-instance .style(...) and subtree .control_style(...), build custom ButtonStyle and ToggleStyle implementations, wire ControlStyle propagation, and package reusable ViewModifiers.

Elegance separates **behavior** (keyboard activation, pointer capture, focus management, disabled state, accessibility roles) from **appearance**. Every built-in control keeps its interaction and accessibility logic inside the framework while delegating its visual body to a pluggable style trait.

That split lets you restyle a single toolbar button or overhaul an entire design system without ever re-implementing press tracking or screen-reader semantics.

## Per-Instance `.style(...)` vs. Subtree `.control_style(...)`

Elegance offers two deliberately distinct ways to apply control styles:

1. **Concrete `.style(...)` on a control:** Every stylable control (`Button`, `Toggle`, `Checkbox`, `Slider`, `Picker`, `Progress`, `TextField`, `TabView`, `Link`, and more) defines an inherent `.style(...)` method typed to its own style trait. Passing a `CheckboxStyle` to a `Button` fails at compile time.
2. **Subtree `.control_style(...)` (`EnvironmentExt`):** Propagates a style down through `EnvironmentValues` so every matching descendant adopts it automatically without repeating `.style(...)` on each control.

```rust
elg! {
    VStack(alignment: .leading, spacing: 16) {
        // Per-instance overrides when sibling buttons have different visual roles
        HStack(spacing: 10) {
            Button("Save Changes", save).style(ProminentButtonStyle)
            Button("Cancel", cancel).style(BorderedButtonStyle)
            Button("Delete", delete).style(PlainButtonStyle).foreground_style(.danger)
        }

        // Subtree-wide styling for a whole toolbar of matching controls
        HStack(spacing: 8) {
            Button("Cut", cut)
            Button("Copy", copy)
            Button("Paste", paste)
        }
        .control_style(PlainButtonStyle)
    }
}
```

Use `.style(...)` when a specific control plays a distinct visual role (for example a single prominent CTA next to a secondary action). Use `.control_style(...)` on containers, toolbars, forms, or the root of a window to establish a consistent default for all matching controls inside.

> **INFO: Built-in styles implement ControlStyle automatically**
> Built-in styles like `ProminentButtonStyle`, `BorderedButtonStyle`, `PlainButtonStyle`, `SwitchToggleStyle`, `SegmentedPickerStyle`, `RadioPickerStyle`, `MenuPickerStyle`, `LinearProgressStyle`, `CircularProgressStyle`, and `RoundedBorderTextFieldStyle` work with both `.style(...)` and `.control_style(...)` out of the box.

## Writing a Custom `ButtonStyle`

To create a custom button appearance, implement `ButtonStyle` and return a `View` from `make_body(&self, button: ButtonConfiguration) -> View`.

`ButtonConfiguration` gives you:
- `button.label() -> View`: the button's child content (text, icon, or custom layout).
- `button.is_pressed() -> bool`: whether the user is currently holding the button down.
- `button.is_hovered() -> bool`: whether the pointer is over the button.
- `button.is_enabled() -> bool`: whether the button is interactive or disabled.
- `button.is_focused() -> bool`: whether the button currently holds keyboard focus.

Here is a complete pill button style that adapts to light/dark mode, responds to hover, press, focus, and disabled states, and reads the inherited accent tint:

```rust
use eleganceui::prelude::*;

#[derive(Clone, Copy)]
struct PillButtonStyle;

impl ButtonStyle for PillButtonStyle {
    fn make_body(&self, button: ButtonConfiguration) -> View {
        let label = button.label();
        let bg_state = button.clone();
        let ring_state = button.clone();
        let scale_state = button.clone();

        let fill = Prop::from_environment(move |env: &EnvironmentValues| {
            let accent = env.color(ThemeColor::Accent);
            let color = if !bg_state.is_enabled() {
                accent.with_opacity(0.35)
            } else if bg_state.is_pressed() {
                accent.mix(Color::BLACK, 0.22)
            } else if bg_state.is_hovered() {
                accent.mix(Color::WHITE, 0.12)
            } else {
                accent
            };
            ShapeStyle::Color(color)
        });

        let ring = Prop::from_environment(move |env: &EnvironmentValues| {
            let color = if ring_state.is_focused() {
                env.color(ThemeColor::Accent).with_opacity(0.55)
            } else {
                Color::CLEAR
            };
            ShapeStyle::Color(color)
        });

        elg! {
            { label }
                .font(Font::platform(14.0, .semibold))
                .foreground_style(.on_accent)
                .padding(horizontal: 18, vertical: 9)
                .background_in(fill, Capsule())
                .outline_with(ring, 2.0, |o| o.offset(2.0).shape(Capsule()))
                .scale_effect(move || if scale_state.is_pressed() { 0.97 } else { 1.0 })
        }
        .into_view()
    }
}
```

> **WARNING: Read configuration flags inside reactive closures, not at top level**
> `make_body` runs once when the button mounts. Calling `button.is_pressed()` or `button.is_hovered()` directly at the top of `make_body` would capture a single snapshot of `false` and never update! Instead, clone `button` (`ButtonConfiguration` is cheap to clone) and call `.is_pressed()`, `.is_hovered()`, `.is_enabled()`, and `.is_focused()` inside reactive closures or `Prop::from_environment(...)` so Elegance subscribes to live interaction updates.

## Enabling `.control_style(...)` for Your Custom Style

Your `PillButtonStyle` already works per-instance via `Button("Publish", publish).style(PillButtonStyle)`. To use it across a whole subtree with `.control_style(...)`, you have two options:

1. **Wrap it inline with `AnyButtonStyle::new(...)`:**
   ```rust
   toolbar.control_style(AnyButtonStyle::new(PillButtonStyle))
   ```
2. **Implement `ControlStyle` directly** so callers can write `.control_style(PillButtonStyle)` cleanly without a wrapper:
   ```rust
   impl ControlStyle for PillButtonStyle {
       fn apply(self, view: View) -> View {
           AnyButtonStyle::new(self).apply(view)
       }
   }
   ```

The same pattern applies to every other control family (`AnyToggleStyle`, `AnyCheckboxStyle`, `AnySliderStyle`, `AnyTextFieldStyle`, `AnyPickerStyle`, `AnyTabStyle`, and overlay styles like `AnyPopoverStyle` and `AnySheetStyle`).

## Other Control Style Traits

### Common Control Style Traits

| Option | Type | Description |
| --- | --- | --- |
| `ButtonStyle (ButtonConfiguration)` | `make_body(&self, button) -> View` | Accesses label(), is_pressed(), is_hovered(), is_enabled(), and is_focused(). |
| `ToggleStyle (ToggleConfiguration)` | `make_body(&self, toggle) -> View` | Accesses label(), is_on(), toggle(), plus press/hover/enabled/focused flags and optional animation(). |
| `CheckboxStyle (CheckboxConfiguration)` | `make_body(&self, checkbox) -> View` | Supports checked, unchecked, and is_mixed() indeterminate states alongside label() and toggle(). |
| `SliderStyle (SliderConfiguration)` | `make_track / make_fill / make_thumb` | Separates track, active fill, and draggable thumb views while reading live normalized fraction(). |
| `TextFieldStyle (TextFieldConfiguration)` | `make_body(&self, field) -> View` | Wraps field() with custom chrome reacting to is_focused(), is_hovered(), is_enabled(), and is_read_only(). |
| `TabStyle (TabConfiguration, TabBarConfiguration)` | `make_body(&self, tab) / make_bar(&self, bar)` | Draws one tab from label(), is_selected(), is_closable(), close(), and the interaction flags, and optionally what is around all tabs. |
| `LinkStyle (LinkConfiguration)` | `make_body(&self, link) -> View` | Accesses label(), url(), and is_active(), which says whether the page of a router link is shown, plus the interaction flags. |

## Reusable Decorations (`ViewModifier`)

Not every visual pattern belongs to a control style. When you repeat the same card padding, surface fill, hairline border, and drop shadow across dozens of views, extract it into a `ViewModifier`:

```rust
struct ElevatedCard {
    radius: f32,
}

impl ViewModifier for ElevatedCard {
    fn body(&self, content: View) -> View {
        let radius = self.radius;
        elg! {
            { content }
                .padding(16)
                .background_in(.surface, RoundedRectangle(radius))
                .border(.outline, 1, shape: RoundedRectangle(radius))
                .shadow_with(|s| s.color(Color::BLACK.with_opacity(0.14)).radius(16).y(6))
        }
        .into_view()
    }
}

// Apply to any view:
// summary_panel.modifier(ElevatedCard { radius: 14.0 })
```

For built-in control usage and interactive state bindings, see [Buttons, Toggles & Progress](../controls/buttons-toggles-and-progress.md). For shadows, glass blur, and gradients to use inside custom styles, continue to [Shapes, Gradients & Visual Effects](shapes-and-effects.md).

### Control Styling APIs

- [`ControlStyle`](../../reference/styles-tokens.md) (trait): Marks a style as applicable across a whole subtree via .control_style(...).
- [`EnvironmentExt`](../../reference/modifiers.md) (trait): The family with .control_style(...), on every built-in view and on components that derive it.
- [`ButtonStyle`](../../reference/styles-tokens.md) (trait): Custom appearance trait for Button.
- [`ButtonConfiguration`](../../reference/controls.md) (struct): Label and reactive interaction flags passed to ButtonStyle::make_body.
- [`ToggleStyle`](../../reference/styles-tokens.md) (trait): Custom appearance trait for Toggle.
- [`SliderStyle`](../../reference/styles-tokens.md) (trait): Custom track, fill, and thumb builder trait for Slider.
- [`TextFieldStyle`](../../reference/styles-tokens.md) (trait): Custom chrome trait for TextField.
- [`ViewModifier`](../../reference/dsl.md) (trait): Reusable modifier pipeline applied with .modifier(...).
