# Pickers, ComboBox & ColorPicker

> Let users choose from fixed options with Picker styles, filter large lists with ComboBox, and edit RGBA colors with ColorPicker.

When a user needs to pick one value from a known set of choices, search a long list of strings, or select a color, Elegance gives you three dedicated controls: `Picker`, `ComboBox`, and `ColorPicker`.

## Choosing from Fixed Options with `Picker`

`Picker` binds to any `Clone + PartialEq + 'static` type (typically an enum) and takes an iterator of `(value, label)` pairs. The same `Picker` view adapts to three built-in visual styles via `.style(...)`:

1. **`SegmentedPickerStyle` (default):** Every option sits side by side inside a rounded track, with the active segment raised. Best for 2 to 4 short options that users toggle frequently (alignment, view mode, zoom presets).
2. **`MenuPickerStyle`:** Shows the chosen option on a bordered trigger button that opens a checkmarked dropdown menu. Best for compact toolbars or 5+ options.
3. **`RadioPickerStyle`:** Displays every option with a radio circle and label, stacked vertically (`RadioPickerStyle::new()`) or laid out in a row (`RadioPickerStyle::horizontal()`, with optional `.spacing(...)`). Best for settings forms where reading every choice at a glance helps users decide.

```rust
use eleganceui::prelude::*;

#[derive(Clone, Copy, PartialEq, Eq)]
enum Quality {
    Fast,
    Balanced,
    Ultra,
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum Region {
    UsEast,
    UsWest,
    EuCentral,
    ApTokyo,
}

#[component]
fn ExportPreferences() -> impl IntoView {
    let view_mode = State::new(0_i32);
    let quality = State::new(Quality::Balanced);
    let region = State::new(Region::EuCentral);

    elg! {
        VStack(alignment: .leading, spacing: 18) {
            // Default segmented control
            Picker(view_mode, [(0, "Grid"), (1, "List"), (2, "Columns")])

            // Vertical radio group
            VStack(alignment: .leading, spacing: 6) {
                Text("Render Quality").font(.headline)
                Picker(quality, [
                    (Quality::Fast, "Fast (lower latency)"),
                    (Quality::Balanced, "Balanced (recommended)"),
                    (Quality::Ultra, "Ultra (highest fidelity)"),
                ])
                .style(RadioPickerStyle::new().spacing(8))
            }

            // Compact dropdown menu picker
            HStack(spacing: 10) {
                Text("Build Region")
                Picker(region, [
                    (Region::UsEast, "US East"),
                    (Region::UsWest, "US West"),
                    (Region::EuCentral, "EU Central"),
                    (Region::ApTokyo, "Asia Pacific (Tokyo)"),
                ])
                .style(MenuPickerStyle)
            }
        }
        .padding(16)
    }
}
```

### Icons and Other Views as Options

The label of an option is text or any view, such as an `Image`. Give an icon an `accessibility_label`, as a screen reader has nothing else to read:

```rust
elg! {
    Picker(alignment, [
        (0, Image("text-align-left").accessibility_label("Left")),
        (1, Image("text-align-center").accessibility_label("Center")),
        (2, Image("text-align-right").accessibility_label("Right")),
    ])
}
```

> **WARNING: Style Picker with .style(...), not .picker_style(...)**
> Like other single-surface controls, `Picker` uses `.style(RadioPickerStyle::new())` or `.style(MenuPickerStyle)` on the instance, or `.control_style(...)` on an ancestor container. There is no `.picker_style(...)` method.

## Searchable Suggestions with `ComboBox`

When a dropdown has dozens of choices (fonts, time zones, country names, graphics backends) or users may also enter a custom string, a menu picker becomes tedious to scan. `ComboBox` pairs an editable text input with a live-filtered dropdown popup that opens as you type or click the trailing chevron.

- **Keyboard navigation:** `Down` and `Up` highlight filtered suggestions, `Enter` commits the highlighted suggestion, and `Escape` closes the popup without losing focus.
- **Free-form vs. strict selection:** By default, `.allow_custom(true)` lets users type any string in addition to the suggested list. Set `.allow_custom(false)` when the bound `State<String>` must always match one of the provided options.
- **Filtering and height:** `.case_sensitive(bool)` controls matching. The list is at most `240` points high and scrolls where it has more; `.max_height(points)` changes that.

```rust
#[component]
fn TypographyAndBackend() -> impl IntoView {
    let font_family = State::new(String::from("Inter"));
    let backend = State::new(String::from("Vulkan"));

    elg! {
        VStack(alignment: .leading, spacing: 14) {
            VStack(alignment: .leading, spacing: 6) {
                Text("Editor Font (custom names allowed)").font(.caption).foreground_style(.secondary)
                ComboBox("Choose or type a font...", font_family, [
                    "Inter",
                    "JetBrains Mono",
                    "Fira Code",
                    "IBM Plex Sans",
                    "Source Sans 3",
                    "Cascadia Code",
                ])
                .allow_custom(true)
                .max_height(160)
                .frame(width: 280)
            }

            VStack(alignment: .leading, spacing: 6) {
                Text("Graphics Backend (strict list)").font(.caption).foreground_style(.secondary)
                ComboBox("Select a backend...", backend, [
                    "Vulkan",
                    "Direct3D 12",
                    "Metal",
                    "WebGPU",
                    "WebGL",
                ])
                .allow_custom(false)
                .case_sensitive(false)
                .frame(width: 280)
            }
        }
        .padding(16)
    }
}
```

## Interactive Color Selection with `ColorPicker`

`ColorPicker` binds directly to `State<Color>` or `Binding<Color>` and renders an optional label beside a rounded color swatch. Clicking the swatch opens an anchored popover containing:
- A 2D saturation-value (SV) picker square
- A hue spectrum slider
- An opacity slider (when `.supports_opacity(true)`, the default)
- A validated hex color input field

Use `ColorPicker::unlabeled(color)` inside dense inspectors or toolbars where the swatch sits inside a custom row layout:

```rust
#[component]
fn ThemeTintEditor() -> impl IntoView {
    let accent = State::new(Color::new(0.22, 0.56, 0.98, 0.85));
    let canvas_bg = State::new(Color::rgb(0.11, 0.12, 0.15));

    let hex_summary = Computed::new(move || {
        let c = accent.get();
        format!(
            "RGBA({:.2}, {:.2}, {:.2}, {:.2})",
            c.r, c.g, c.b, c.a
        )
    });

    elg! {
        VStack(alignment: .leading, spacing: 14) {
            ColorPicker("Accent tint", accent)
                .supports_opacity(true)
                .frame(width: 300)

            Text("{hex_summary}")
                .font(.caption)
                .foreground_style(.secondary)

            ColorPicker("Opaque backdrop", canvas_bg)
                .supports_opacity(false)
                .frame(width: 300)
        }
        .padding(16)
    }
}
```

> **TIP: Popover placement on desktop and web**
> Both `ComboBox` suggestion lists and `ColorPicker` panels use Elegance's floating popup infrastructure, so on desktop platforms with popup window support they can extend cleanly outside a small inspector window without getting clipped.

### Picker, ComboBox & ColorPicker Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `Picker(selection, options)` | `impl IntoBinding<T>, impl IntoIterator<Item = (T, impl IntoLabel)>` | - | Single-choice selector whose options are text or any view, defaulting to SegmentedPickerStyle; pass .style(MenuPickerStyle) or .style(RadioPickerStyle::new()). |
| `RadioPickerStyle::horizontal() / .spacing(n)` | `RadioPickerStyle` | - | Arranges radio buttons horizontally or vertically with custom spacing. |
| `ComboBox(placeholder, value, options)` | `impl IntoProp<String>, impl IntoBinding<String>, IntoIterator<Item = S>` | - | Filterable text field with dropdown popup supporting .allow_custom, .case_sensitive, and .max_height. |
| `ColorPicker(label, color) / ColorPicker::unlabeled(color)` | `impl IntoLabel, impl IntoBinding<Color>` | - | Swatch trigger and HSV/alpha/hex popover bound directly to Color. |
| `.supports_opacity(bool)` | `bool` | `true` | ColorPicker only. Hides the alpha slider and locks alpha to opaque when set to false. |

### Selection Control APIs

- [`Picker`](../../reference/controls.md) (struct): Typed single-choice selector for enums and values.
- [`SegmentedPickerStyle`](../../reference/styles-tokens.md) (struct): Default inline segmented track style for Picker.
- [`MenuPickerStyle`](../../reference/styles-tokens.md) (struct): Bordered trigger button with a checkmarked popup menu.
- [`RadioPickerStyle`](../../reference/styles-tokens.md) (struct): Vertical or horizontal radio button group style.
- [`ComboBox`](../../reference/controls.md) (struct): Editable, searchable dropdown input for string options.
- [`ColorPicker`](../../reference/controls.md) (struct): Swatch button and interactive HSV/opacity/hex color editor.
