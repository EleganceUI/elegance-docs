# Elegance API Reference: Styles & Design Tokens

> Semantic theme tokens, environment values, and customizable control style protocols.
> 182 public symbols.

## AlertStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::AlertStyle;` | **Crate:** `elg-ui`
- **Summary:** How an alert dialog looks.

```rust
pub trait AlertStyle: 'static
```

**Methods:**
- `fn make_body(&self, alert: AlertConfiguration) -> View`
- `fn motion(&self) -> Option<PopupMotion>`

## AlertStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AlertStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the alerts below.

```rust
pub struct AlertStyleKey;
```

## AnyAlertStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyAlertStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of alerts as the environment holds it.

```rust
pub struct AnyAlertStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl AlertStyle) -> Self`

## AnyButtonStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyButtonStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of buttons as the environment holds it.

```rust
pub struct AnyButtonStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl ButtonStyle) -> Self`

## AnyCheckboxStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyCheckboxStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of check boxes as the environment holds it.

```rust
pub struct AnyCheckboxStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl CheckboxStyle) -> Self`

## AnyColorPickerStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyColorPickerStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of color pickers as the environment holds it.

```rust
pub struct AnyColorPickerStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl ColorPickerStyle) -> Self`

## AnyComboBoxStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyComboBoxStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of combo boxes as the environment holds it.

```rust
pub struct AnyComboBoxStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl ComboBoxStyle) -> Self`

## AnyDisclosureGroupStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyDisclosureGroupStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of disclosure groups as the environment holds it.

```rust
pub struct AnyDisclosureGroupStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl DisclosureGroupStyle) -> Self`

## AnyLinkStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyLinkStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of links as the environment holds it.

```rust
pub struct AnyLinkStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl LinkStyle) -> Self`

## AnyMenuStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyMenuStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of menus as the environment holds it.

```rust
pub struct AnyMenuStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl MenuStyle) -> Self`

## AnyNavigationStackStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyNavigationStackStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of navigation stacks as the environment holds it.

```rust
pub struct AnyNavigationStackStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl NavigationStackStyle) -> Self`

## AnyNumberInputStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyNumberInputStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of number inputs as the environment holds it.

```rust
pub struct AnyNumberInputStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl NumberInputStyle) -> Self`

## AnyPickerStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyPickerStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of pickers as the environment holds it.

```rust
pub struct AnyPickerStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl PickerStyle) -> Self`

## AnyPopoverStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyPopoverStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of popovers as the environment holds it.

```rust
pub struct AnyPopoverStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl PopoverStyle) -> Self`

## AnyProgressStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyProgressStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of progress indicators as the environment holds it.

```rust
pub struct AnyProgressStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl ProgressStyle) -> Self`

## AnyRangeSliderStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyRangeSliderStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of range sliders as the environment holds it.

```rust
pub struct AnyRangeSliderStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl RangeSliderStyle) -> Self`

## AnyRowStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyRowStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of rows as the environment holds it.

```rust
pub struct AnyRowStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl RowStyle) -> Self`

## AnySheetStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnySheetStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of sheets as the environment holds it.

```rust
pub struct AnySheetStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl SheetStyle) -> Self`

## AnySliderStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnySliderStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of sliders as the environment holds it.

```rust
pub struct AnySliderStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl SliderStyle) -> Self`

## AnyStepperStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyStepperStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of steppers as the environment holds it.

```rust
pub struct AnyStepperStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl StepperStyle) -> Self`

## AnyTableStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyTableStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of tables as the environment holds it.

```rust
pub struct AnyTableStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl TableStyle) -> Self`

## AnyTabViewStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyTabViewStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of tab views as the environment holds it.

```rust
pub struct AnyTabViewStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl TabViewStyle) -> Self`

## AnyTextFieldStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyTextFieldStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of text fields as the environment holds it.

```rust
pub struct AnyTextFieldStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl TextFieldStyle) -> Self`

## AnyToggleStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyToggleStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of toggles as the environment holds it.

```rust
pub struct AnyToggleStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl ToggleStyle) -> Self`

## AnyTooltipStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnyTooltipStyle;` | **Crate:** `elg-ui`
- **Summary:** A style of tooltips as the environment holds it.

```rust
pub struct AnyTooltipStyle(/* private */);
```

**Methods:**
- `pub fn new(style: impl TooltipStyle) -> Self`

## BarNavigationStackStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::BarNavigationStackStyle;` | **Crate:** `elg-ui`
- **Summary:** A bar above the pages: the title of the page that shows in the middle, and a back button at the start, with the title of the page before, while there is a page to go back from.

```rust
pub struct BarNavigationStackStyle { /* private fields */ }
```

**Methods:**
- `pub fn new(options: BarNavigationStackStyleOptions) -> Self`

## BarNavigationStackStyleOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::BarNavigationStackStyleOptions;` | **Crate:** `elg-ui`
- **Summary:** How a BarNavigationStackStyle looks.

```rust
pub struct BarNavigationStackStyleOptions {
    pub height: f32,
    pub background: Prop<Color>,
    pub title_font: Prop<Font>,
    pub back_color: Option<Prop<Color>>,
    pub shows_divider: bool,
}
```

**Fields:**
- `height: f32`
- `background: Prop<Color>`
- `title_font: Prop<Font>`
- `back_color: Option<Prop<Color>>`: The colour of the back button: the tint unless set.
- `shows_divider: bool`

## BlurTokens

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::BlurTokens;` | **Crate:** `elg-ui`
- **Summary:** Blur radii in points, the same in both schemes.

```rust
pub struct BlurTokens {
    pub xs: f32,
    pub sm: f32,
    pub md: f32,
    pub lg: f32,
    pub xl: f32,
    pub xxl: f32,
    pub xxxl: f32,
}
```

**Fields:**
- `xs: f32`
- `sm: f32`
- `md: f32`
- `lg: f32`
- `xl: f32`
- `xxl: f32`
- `xxxl: f32`

**Methods:**
- `pub fn get(&self, token: ThemeBlur) -> f32`

## BorderedButtonStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::BorderedButtonStyle;` | **Crate:** `elg-ui`
- **Summary:** A raised surface with an outline, the label in the tint.

```rust
pub struct BorderedButtonStyle;
```

## BoxCheckboxStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::BoxCheckboxStyle;` | **Crate:** `elg-ui`
- **Summary:** A rounded box that is filled in the tint with a check mark while checked, and with a dash while mixed.

```rust
pub struct BoxCheckboxStyle { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn size(self, size: impl Number) -> Self` - The width and height of the box.
- `pub fn corner_radius(self, radius: impl Number) -> Self`
- `pub fn fill(self, color: impl IntoProp<Color>) -> Self` - The colour of the box while checked or mixed, instead of the tint.
- `pub fn empty(self, color: impl IntoProp<Color>) -> Self` - The colour of the box while unchecked, instead of the raised surface of the theme.
- `pub fn border(self, color: impl IntoProp<Color>) -> Self` - The colour of the border while unchecked, instead of the outline of the theme.
- `pub fn border_width(self, width: impl Number) -> Self`
- `pub fn mark(self, color: impl IntoProp<Color>) -> Self` - The colour of the check mark and the dash, instead of the colour on the accent.
- `pub fn spacing(self, spacing: impl Number) -> Self` - The space between the box and the label.
- `pub fn animation(self, animation: impl Into<Animation>) -> Self` - Changes the box with `animation` when the user flips it, instead of smoothly over 0.3 seconds.
- `pub fn instant(self) -> Self` - Flips the box at once, with no motion.
- `pub fn check(self, view: impl IntoView) -> Self` - What is shown in the box while it is checked, instead of a check mark. It is laid out in the box, over it, and shown only while the box is checked and not mixed.
- `pub fn dash(self, view: impl IntoView) -> Self` - What is shown in the box while it is mixed, instead of a dash.

## BoxNumberInputStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::BoxNumberInputStyle;` | **Crate:** `elg-ui`
- **Summary:** A box of the raised surface with the field and the arrows in it, and an outline that is the tint while the field is being edited; faint while disabled.

```rust
pub struct BoxNumberInputStyle { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn background(self, color: impl IntoProp<Color>) -> Self` - The colour of the box, instead of the raised surface.
- `pub fn border(self, color: impl IntoProp<Color>) -> Self` - The colour of the outline, instead of the outline of the theme.
- `pub fn focused_border(self, color: impl IntoProp<Color>) -> Self` - The colour of the outline while the field has focus, instead of the tint.
- `pub fn border_width(self, width: impl Number) -> Self` - The width of the outline.
- `pub fn corner_radius(self, radius: impl Number) -> Self` - The radius of the corners of the box.
- `pub fn padding(self, padding: EdgeInsets) -> Self` - The room around the number and the arrows.
- `pub fn arrow_size(self, size: impl Number) -> Self` - The size of the icons of the arrows.

## ButtonStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::ButtonStyle;` | **Crate:** `elg-ui`
- **Summary:** How a button looks.

```rust
pub trait ButtonStyle: 'static
```

**Methods:**
- `fn make_body(&self, button: ButtonConfiguration) -> View` - The appearance of a button, made once for it, where the environment of the button is current.

## ButtonStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ButtonStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the buttons below, which is read when a button is made.

```rust
pub struct ButtonStyleKey;
```

## CheckboxStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::CheckboxStyle;` | **Crate:** `elg-ui`
- **Summary:** How a check box looks.

```rust
pub trait CheckboxStyle: 'static
```

**Methods:**
- `fn make_body(&self, checkbox: CheckboxConfiguration) -> View` - The appearance of a check box, made once for it, where the environment of the check box is current.
- `fn animation(&self) -> Option<Animation>` - What a flip by the user animates with: the marks fade, the colours change. Smooth over 0.3 seconds unless it says otherwise; none changes at once. A change that the app makes to what the check box is bound to is not animated, unless it is made in an animation of the app.

## CheckboxStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::CheckboxStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the check boxes below, which is read when one is made.

```rust
pub struct CheckboxStyleKey;
```

## CircularProgressStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::CircularProgressStyle;` | **Crate:** `elg-ui`
- **Summary:** A ring filled clockwise from the top to the fraction; while busy, with an arc turning round it.

```rust
pub struct CircularProgressStyle { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn track(self, color: impl IntoProp<Color>) -> Self` - The colour of the ring behind the fill.
- `pub fn fill(self, color: impl IntoProp<Color>) -> Self` - The colour of the fill, instead of the tint.
- `pub fn size(self, size: impl Number) -> Self` - The diameter of the ring, in points.
- `pub fn line_width(self, width: impl Number) -> Self` - The width of the line of the ring, in points.
- `pub fn sweep(self, sweep: impl Number) -> Self` - Length of the indeterminate spinning arc as a fraction of a full turn (`0.0..=1.0`, defaults to `RING_SWEEP`). Non-finite values fall back to the default.
- `pub fn period(self, seconds: impl Number) -> Self` - Duration of one full revolution of the indeterminate arc, in seconds (defaults to `RING_PERIOD`). Non-finite or non-positive values fall back to the default.

## ClipboardKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ClipboardKey;` | **Crate:** `elg-ui`
- **Summary:** The clipboard of the window of the views below.

```rust
pub struct ClipboardKey;
```

## ColorPickerStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::ColorPickerStyle;` | **Crate:** `elg-ui`
- **Summary:** How a color picker looks.

```rust
pub trait ColorPickerStyle: 'static
```

**Methods:**
- `fn make_body(&self, picker: ColorPickerConfiguration) -> View`

## ColorPickerStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ColorPickerStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the color pickers below, which is read when a color picker is made.

```rust
pub struct ColorPickerStyleKey;
```

## ColorSchemeKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ColorSchemeKey;` | **Crate:** `elg-ui`
- **Summary:** Whether the light or the dark colours are in use.

```rust
pub struct ColorSchemeKey;
```

## ComboBoxStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::ComboBoxStyle;` | **Crate:** `elg-ui`
- **Summary:** How a combo box's input container looks.

```rust
pub trait ComboBoxStyle: 'static
```

**Methods:**
- `fn make_body(&self, combo: ComboBoxConfiguration) -> View`

## ComboBoxStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ComboBoxStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the combo boxes below, which is read when a combo box is made.

```rust
pub struct ComboBoxStyleKey;
```

## ContainerLayerKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ContainerLayerKey;` | **Crate:** `elg-ui`
- **Summary:** The layer of the container that the views below are in, if there is one: what is shown there is above what the container holds, under what is outside it, and kept within and cut to it.

```rust
pub struct ContainerLayerKey;
```

## ControlStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::ControlStyle;` | **Crate:** `elg-ui`
- **Summary:** A control or surface style that can be applied to every matching view in a subtree via ControlStyleExt::control_style.

```rust
pub trait ControlStyle: 'static
```

**Methods:**
- `fn apply(self, view: View) -> View` - Wraps `view` so descendants inherit this style from the environment.

## DeepLinkKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DeepLinkKey;` | **Crate:** `elg-ui`
- **Summary:** Environment key carrying the app's DeepLinkChannel for automatic App::on_open_urls handoff into mounted Router instances.

```rust
pub struct DeepLinkKey;
```

## DefaultAlertStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DefaultAlertStyle;` | **Crate:** `elg-ui`
- **Summary:** The default alert look: a centered surface card with bold title, secondary message, and trailing action buttons styled by role.

```rust
pub struct DefaultAlertStyle;
```

## DefaultColorPickerStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DefaultColorPickerStyle;` | **Crate:** `elg-ui`
- **Summary:** The default color picker look: an optional label beside a rounded color swatch that opens a popover with SV square, hue/opacity sliders, and hex entry.

```rust
pub struct DefaultColorPickerStyle;
```

## DefaultComboBoxStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DefaultComboBoxStyle;` | **Crate:** `elg-ui`
- **Summary:** The default combo box look: a rounded surface container with the editable field and a trailing dropdown chevron button.

```rust
pub struct DefaultComboBoxStyle;
```

## DefaultDisclosureGroupStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DefaultDisclosureGroupStyle;` | **Crate:** `elg-ui`
- **Summary:** The default disclosure group look: a clickable header row with a rotating chevron beside the label, and indented content below when expanded.

```rust
pub struct DefaultDisclosureGroupStyle;
```

## DefaultLinkStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DefaultLinkStyle;` | **Crate:** `elg-ui`
- **Summary:** The default link look: accent-tinted label with a pointing hand cursor and a subtle underline when hovered or focused.

```rust
pub struct DefaultLinkStyle;
```

## DefaultMenuBarStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DefaultMenuBarStyle;` | **Crate:** `elg-ui`
- **Summary:** The look that a menu bar has if the app gives it no other.

```rust
pub struct DefaultMenuBarStyle;
```

## DefaultMenuStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DefaultMenuStyle;` | **Crate:** `elg-ui`
- **Summary:** A raised panel with rounded corners, an outline and a shadow, at least 200 points wide, the items with space around them.

```rust
pub struct DefaultMenuStyle;
```

## DefaultPopoverStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DefaultPopoverStyle;` | **Crate:** `elg-ui`
- **Summary:** A raised panel with rounded corners, an outline and a shadow, the content with space around it.

```rust
pub struct DefaultPopoverStyle;
```

## DefaultProgressStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DefaultProgressStyle;` | **Crate:** `elg-ui`
- **Summary:** What a progress indicator is when no style is set: the bar of LinearProgressStyle with a fraction, and the ring of CircularProgressStyle without.

```rust
pub struct DefaultProgressStyle;
```

## DefaultSheetStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DefaultSheetStyle;` | **Crate:** `elg-ui`
- **Summary:** The default modal sheet look: a dimmed backdrop scrim with a centered raised surface card, rounded corners, hairline border, and drop shadow.

```rust
pub struct DefaultSheetStyle;
```

## DefaultStepperStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DefaultStepperStyle;` | **Crate:** `elg-ui`
- **Summary:** The default stepper look: an optional label beside a compact segmented − | + pill.

```rust
pub struct DefaultStepperStyle;
```

## DefaultTableStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DefaultTableStyle;` | **Crate:** `elg-ui`
- **Summary:** The default table look: a rounded surface frame with a sticky raised header bar, hairline divider, and virtualized scrollable rows.

```rust
pub struct DefaultTableStyle;
```

## DefaultTooltipStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DefaultTooltipStyle;` | **Crate:** `elg-ui`
- **Summary:** Small text on a raised panel with rounded corners, an outline and a shadow.

```rust
pub struct DefaultTooltipStyle;
```

## DisabledKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DisabledKey;` | **Crate:** `elg-ui`
- **Summary:** Whether the views below are disabled: their handlers hear no presses, keys or text, and focus leaves them.

```rust
pub struct DisabledKey;
```

## DisclosureGroupStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::DisclosureGroupStyle;` | **Crate:** `elg-ui`
- **Summary:** How a disclosure group looks.

```rust
pub trait DisclosureGroupStyle: 'static
```

**Methods:**
- `fn make_body(&self, group: DisclosureGroupConfiguration) -> View`
- `fn animation(&self) -> Option<Animation>` - The animation used when the user toggles the disclosure group.

## DisclosureGroupStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DisclosureGroupStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the disclosure groups below, which is read when one is made.

```rust
pub struct DisclosureGroupStyleKey;
```

## DynamicTypeScaleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DynamicTypeScaleKey;` | **Crate:** `elg-ui`
- **Summary:** Dynamic accessibility text scale multiplier applied to Text, StyledText, and TextField font sizes (defaults to 1.0).

```rust
pub struct DynamicTypeScaleKey;
```

## Environment

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Environment;` | **Crate:** `elg-ui`
- **Summary:** Reads an environment value while views are built: in a component's body, a modifier's body or a style.

```rust
pub struct Environment<K: EnvironmentKey> { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self` - Captures the environment of the views being built.
- `pub fn get(&self) -> K::Value` - The value in the captured environment.

## EnvironmentKey

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::EnvironmentKey;` | **Crate:** `elg-ui`
- **Summary:** A kind of value of the environment.

```rust
pub trait EnvironmentKey: 'static
```

**Methods:**
- `fn default_value(environment: &EnvironmentValues) -> Self::Value` - The value where none was set.

## EnvironmentModifier

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::EnvironmentModifier;` | **Crate:** `elg-ui`
- **Summary:** A modifier of an app's own that changes what the view and everything inside it inherit: the font, the foreground and the like.

```rust
pub trait EnvironmentModifier: 'static
```

**Methods:**
- `fn apply(&self, values: &mut EnvironmentValues)` - Sets values for everything inside, in `values`, a copy of the environment from outside the view. Called when the view is mounted.

## EnvironmentScope

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::EnvironmentScope;` | **Crate:** `elg-ui`
- **Summary:** Makes environment the one Environment readers capture, until it is dropped.

```rust
pub struct EnvironmentScope { /* private fields */ }
```

**Methods:**
- `pub fn enter(environment: &EnvironmentValues) -> Self`

## EnvironmentValues

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::EnvironmentValues;` | **Crate:** `elg-ui`
- **Summary:** The environment at one place in the view tree.

```rust
pub struct EnvironmentValues { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn contains<K: EnvironmentKey>(&self) -> bool` - Whether a value for `K` was explicitly set in this environment.
- `pub fn get<K: EnvironmentKey>(&self) -> K::Value` - The value for `K`: the nearest one set above, else the key's default. A tracked read when the value was set from state.
- `pub fn set<K: EnvironmentKey>(&mut self, value: impl IntoProp<K::Value>)` - Sets `K` here and for everything derived from this. A value that depends on the environment is resolved against this environment as it was before the call, so a key never depends on itself.
- `pub fn focus_ring(&self) -> FocusRingTokens` - Resolves the effective focus ring tokens (color, width, offset, corner radius) from `FocusRingKey`, design tokens (`classic.focus_ring.*`), and `TintKey`. A tracked read.
- `pub fn for_popup(&self) -> EnvironmentValues` - This environment as the content of a popup is made in: what belongs to the window of the view that opens it, its tree, its focus and where it is in a scroll view or a menu, is left behind, and the rest, the look, is kept.
- `pub fn color(&self, token: ThemeColor) -> Color` - The colour for `token` in the theme and scheme here. A tracked read.
- `pub fn blur(&self, token: ThemeBlur) -> f32` - The blur for `token` in the theme here. A tracked read.
- `pub fn foreground_style(&self) -> ShapeStyle` - The active foreground fill style: `ForegroundStyleKey` if set, otherwise `ForegroundKey` as a solid colour. A tracked read.
- `pub fn tokens(&self) -> Tokens` - The tokens here.
- `pub fn token_colour(&self, name: &str) -> Color`
- `pub fn token_opacity(&self, name: &str) -> f32`
- `pub fn token_length(&self, name: &str) -> f32`
- `pub fn token_font_size(&self, name: &str) -> f32`
- `pub fn token_font_weight(&self, name: &str) -> u16`
- `pub fn token_shadow(&self, name: &str) -> ShadowToken`

## FewerEffectsKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FewerEffectsKey;` | **Crate:** `elg-ui`
- **Summary:** Whether the window is drawn with fewer effects, as on a CPU adapter: backdrop blurs are a flat tint, views are not blurred, and only the shadows of single shapes are drawn.

```rust
pub struct FewerEffectsKey;
```

## FloatingLayerKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FloatingLayerKey;` | **Crate:** `elg-ui`
- **Summary:** The layer of the window that the views below are in.

```rust
pub struct FloatingLayerKey;
```

## FocusKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FocusKey;` | **Crate:** `elg-ui`
- **Summary:** The focus of the window the views below are in.

```rust
pub struct FocusKey;
```

## FocusRingKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FocusRingKey;` | **Crate:** `elg-ui`
- **Summary:** Environment key carrying FocusRingStyle overrides for the views below.

```rust
pub struct FocusRingKey;
```

## FocusScopeKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FocusScopeKey;` | **Crate:** `elg-ui`
- **Summary:** The nearest enclosing focus scope handle, set by .focus_scope(...) and .focus_trap(...).

```rust
pub struct FocusScopeKey;
```

## FocusVisibleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FocusVisibleKey;` | **Crate:** `elg-ui`
- **Summary:** Whether the window's active focus should show a keyboard focus indicator.

```rust
pub struct FocusVisibleKey;
```

## FontFeaturesKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FontFeaturesKey;` | **Crate:** `elg-ui`
- **Summary:** OpenType font features inherited by text views below, applied on top of FontKey's features.

```rust
pub struct FontFeaturesKey;
```

## FontKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FontKey;` | **Crate:** `elg-ui`
- **Summary:** The font of the text below, which a text takes unless it is given another.

```rust
pub struct FontKey;
```

## FontsKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FontsKey;` | **Crate:** `elg-ui`
- **Summary:** The registered fonts of the window the views below are in.

```rust
pub struct FontsKey;
```

## ForegroundKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ForegroundKey;` | **Crate:** `elg-ui`
- **Summary:** The colour text and shapes with no colour of their own take: the primary one.

```rust
pub struct ForegroundKey;
```

## ForegroundStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ForegroundStyleKey;` | **Crate:** `elg-ui`
- **Summary:** Optional paint style (such as a gradient) for text and shapes that inherit foreground style.

```rust
pub struct ForegroundStyleKey;
```

## HighlightRowStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::HighlightRowStyle;` | **Crate:** `elg-ui`
- **Summary:** The content, padded, on a rounded highlight: the tint while selected, with the text in the colour on it, faint while hovered, and outlined in the tint while it has the keys.

```rust
pub struct HighlightRowStyle {
    pub selected: Option<Prop<Color>>,
    pub on_selected: Prop<Color>,
    pub hovered: Prop<Color>,
    pub corner_radius: f32,
    pub padding: EdgeInsets,
}
```

**Fields:**
- `selected: Option<Prop<Color>>`: The highlight of a selected row; the tint where none.
- `on_selected: Prop<Color>`: The text and icons of a selected row.
- `hovered: Prop<Color>`: The highlight of a hovered row, shown at half strength.
- `corner_radius: f32`
- `padding: EdgeInsets`: Around the content, inside the highlight.

**Methods:**
- `pub fn new() -> Self`
- `pub fn selected(self, color: impl IntoProp<Color>) -> Self`
- `pub fn on_selected(self, color: impl IntoProp<Color>) -> Self`
- `pub fn hovered(self, color: impl IntoProp<Color>) -> Self`
- `pub fn corner_radius(self, radius: impl Number) -> Self`
- `pub fn padding(self, padding: EdgeInsets) -> Self`

## HitTestTransformedKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::HitTestTransformedKey;` | **Crate:** `elg-ui`
- **Summary:** Whether transformed views (rotation_effect, scale_effect, skew_effect, transform_effect) invert their layer transform during hit testing and pointer delivery.

```rust
pub struct HitTestTransformedKey;
```

## HoverDelayKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::HoverDelayKey;` | **Crate:** `elg-ui`
- **Summary:** The hover delay of the handlers below that have none of their own.

```rust
pub struct HoverDelayKey;
```

## ItalicKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ItalicKey;` | **Crate:** `elg-ui`
- **Summary:** Whether text views below use an italic face (None leaves the font's own slant intact).

```rust
pub struct ItalicKey;
```

## Key

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::Key;` | **Crate:** `elg-platform`
- **Summary:** A key by what it means in the layout the user has, without the modifiers: Shift+1 is Digit(1), and Shift+/ is Symbol('/').

```rust
pub enum Key {
    Letter(char),
    Digit(u8),
    Symbol(char),
    Function(u8),
    Enter,
    Escape,
    Backspace,
    Tab,
    Space,
    Delete,
    Insert,
    Home,
    End,
    PageUp,
    PageDown,
    Left,
    Right,
    Up,
    Down,
    Menu,
    Unknown,
}
```

**Variants:**
- `Letter(char)`: A letter of the Latin alphabet, always in upper case.
- `Digit(u8)`: A digit of the row above the letters, 0 to 9.
- `Symbol(char)`: A key that types ASCII punctuation when no modifier is held: `Symbol('/')`, `Symbol('[')`. A layout that has the character only with Shift has no such key: `/` is on the 7 of a German keyboard, which is `Digit(7)` there.
- `Function(u8)`: A function key, 1 to 12.
- `Enter`
- `Escape`
- `Backspace`
- `Tab`
- `Space`
- `Delete`
- `Insert`
- `Home`
- `End`
- `PageUp`
- `PageDown`
- `Left`
- `Right`
- `Up`
- `Down`
- `Menu`
- `Unknown`

## KnobRangeSliderStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::KnobRangeSliderStyle;` | **Crate:** `elg-ui`
- **Summary:** The default range slider style, visually matching KnobSliderStyle.

```rust
pub struct KnobRangeSliderStyle { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn track_color(self, color: impl IntoProp<Color>) -> Self`
- `pub fn fill_color(self, color: impl IntoProp<Color>) -> Self`
- `pub fn thickness(self, thickness: impl Number) -> Self`
- `pub fn thumb_size(self, size: impl Number) -> Self`

## KnobSliderStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::KnobSliderStyle;` | **Crate:** `elg-ui`
- **Summary:** A thin capsule track, filled in the tint up to a round knob with a soft shadow and a thin outline.

```rust
pub struct KnobSliderStyle { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn track(self, color: impl IntoProp<Color>) -> Self` - The colour of the track, instead of the outline of the theme.
- `pub fn fill(self, color: impl IntoProp<Color>) -> Self` - The colour of the fill, instead of the tint.
- `pub fn track_thickness(self, thickness: impl Number) -> Self` - The height of the track and the fill.
- `pub fn knob_size(self, size: impl Number) -> Self` - The diameter of the knob.

## LayoutDirectionKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::LayoutDirectionKey;` | **Crate:** `elg-ui`
- **Summary:** Horizontal layout and reading direction for views in this environment (defaults to LayoutDirection::LeftToRight).

```rust
pub struct LayoutDirectionKey;
```

## LayoutKey

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::LayoutKey;` | **Crate:** `elg-ui`
- **Summary:** A kind of value that views say to their layout.

```rust
pub trait LayoutKey: 'static
```

**Methods:**
- `fn default_value() -> Self::Value` - What a child that said nothing has.

## LinearProgressStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::LinearProgressStyle;` | **Crate:** `elg-ui`
- **Summary:** A bar as wide as it is offered, filled to the fraction; while busy, with a segment sweeping across it.

```rust
pub struct LinearProgressStyle { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn track(self, color: impl IntoProp<Color>) -> Self` - The colour behind the fill.
- `pub fn fill(self, color: impl IntoProp<Color>) -> Self` - The colour of the fill, instead of the tint.
- `pub fn thickness(self, thickness: impl Number) -> Self` - The height of the bar, in points.

## LineHeightKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::LineHeightKey;` | **Crate:** `elg-ui`
- **Summary:** Explicit line height override for text below.

```rust
pub struct LineHeightKey;
```

## LineLimitKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::LineLimitKey;` | **Crate:** `elg-ui`
- **Summary:** Maximum number of lines shown by text views below (0 means no limit).

```rust
pub struct LineLimitKey;
```

## LineSpacingKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::LineSpacingKey;` | **Crate:** `elg-ui`
- **Summary:** Extra vertical space between consecutive lines of text, in points.

```rust
pub struct LineSpacingKey;
```

## LinkStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::LinkStyle;` | **Crate:** `elg-ui`
- **Summary:** How a link looks.

```rust
pub trait LinkStyle: 'static
```

**Methods:**
- `fn make_body(&self, link: LinkConfiguration) -> View` - The appearance of a link, made once for it, where the environment of the link is current.

## LinkStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::LinkStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the links below, which is read when a link is made.

```rust
pub struct LinkStyleKey;
```

## MenuBarKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MenuBarKey;` | **Crate:** `elg-ui`
- **Summary:** The menu bar that the views below are in the window of.

```rust
pub struct MenuBarKey;
```

## MenuBarStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::MenuBarStyle;` | **Crate:** `elg-ui`
- **Summary:** How a menu bar looks that is drawn in a window.

```rust
pub trait MenuBarStyle: 'static
```

**Methods:**
- `fn make_body(&self, bar: MenuBarConfiguration) -> View` - The bar. The default is the titles alone where the app placed it, and else a band across the window.
- `fn make_title(&self, title: MenuBarTitleConfiguration) -> View` - The title of one menu. The default is the text with some room around it, which fades while it is pressed.

## MenuItemDestructiveKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MenuItemDestructiveKey;` | **Crate:** `elg-ui`
- **Summary:** Whether the menu item that a view is in is marked destructive.

```rust
pub struct MenuItemDestructiveKey;
```

## MenuItemHighlightedKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MenuItemHighlightedKey;` | **Crate:** `elg-ui`
- **Summary:** Whether the menu item or submenu row that a view is in is highlighted (hovered or focused, while enabled).

```rust
pub struct MenuItemHighlightedKey;
```

## MenuLevelKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MenuLevelKey;` | **Crate:** `elg-ui`
- **Summary:** How many menus are open around the views below, counting from 0 for the outermost; -1 where none is.

```rust
pub struct MenuLevelKey;
```

## MenuPickerStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MenuPickerStyle;` | **Crate:** `elg-ui`
- **Summary:** The chosen option on a bordered button that opens a menu of the options, the chosen one with a check mark.

```rust
pub struct MenuPickerStyle;
```

## MenuStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::MenuStyle;` | **Crate:** `elg-ui`
- **Summary:** How menus look: the panel, and each item in it.

```rust
pub trait MenuStyle: 'static
```

**Methods:**
- `fn make_body(&self, menu: MenuConfiguration) -> View`
- `fn motion(&self) -> Option<PopupMotion>` - How menus come and go, submenus and context menus included: with none, at once.
- `fn make_item(&self, item: MenuItemConfiguration) -> View` - One item. The default is a row of the leading view, the title, space and the trailing view, in the colour of the item, highlighted on a rounded background.

## MenuStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MenuStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the menus below.

```rust
pub struct MenuStyleKey;
```

## NavigationStackStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::NavigationStackStyle;` | **Crate:** `elg-ui`
- **Summary:** How a navigation stack looks around its pages.

```rust
pub trait NavigationStackStyle: 'static
```

**Methods:**
- `fn make_body(&self, stack: NavigationStackConfiguration) -> View`

## NavigationStackStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::NavigationStackStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the navigation stacks below.

```rust
pub struct NavigationStackStyleKey;
```

## NumberInputStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::NumberInputStyle;` | **Crate:** `elg-ui`
- **Summary:** How a number input looks.

```rust
pub trait NumberInputStyle: 'static
```

**Methods:**
- `fn make_body(&self, input: NumberInputConfiguration) -> View`

## NumberInputStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::NumberInputStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the number inputs below, which is read when one is made.

```rust
pub struct NumberInputStyleKey;
```

## OpenedFromKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::OpenedFromKey;` | **Crate:** `elg-ui`
- **Summary:** What the popup that a view is in was opened from: none in the other windows.

```rust
pub struct OpenedFromKey;
```

## OpenInNewWindowKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::OpenInNewWindowKey;` | **Crate:** `elg-ui`
- **Summary:** Environment key overriding how modifier-clicked router links open a new window/tab.

```rust
pub struct OpenInNewWindowKey;
```

## OpenUrlKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::OpenUrlKey;` | **Crate:** `elg-ui`
- **Summary:** Environment key overriding how Link::url opens URLs in a view subtree.

```rust
pub struct OpenUrlKey;
```

## PickerStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::PickerStyle;` | **Crate:** `elg-ui`
- **Summary:** How a picker looks.

```rust
pub trait PickerStyle: 'static
```

**Methods:**
- `fn make_body(&self, picker: PickerConfiguration) -> View` - The appearance of a picker, made once for it, where the environment of the picker is current.

## PickerStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PickerStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the pickers below, which is read when a picker is made.

```rust
pub struct PickerStyleKey;
```

## PlainButtonStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PlainButtonStyle;` | **Crate:** `elg-ui`
- **Summary:** Just the label, in the colours around it, dimmed while pressed or disabled.

```rust
pub struct PlainButtonStyle;
```

## PlainLinkStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PlainLinkStyle;` | **Crate:** `elg-ui`
- **Summary:** Just the label, with a pointing hand cursor while enabled.

```rust
pub struct PlainLinkStyle;
```

## PlainMenuStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PlainMenuStyle;` | **Crate:** `elg-ui`
- **Summary:** Just the items.

```rust
pub struct PlainMenuStyle;
```

## PlainNavigationStackStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PlainNavigationStackStyle;` | **Crate:** `elg-ui`
- **Summary:** Just the pages.

```rust
pub struct PlainNavigationStackStyle;
```

## PlainNumberInputStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PlainNumberInputStyle;` | **Crate:** `elg-ui`
- **Summary:** The field and the arrows, with no box.

```rust
pub struct PlainNumberInputStyle;
```

## PlainPopoverStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PlainPopoverStyle;` | **Crate:** `elg-ui`
- **Summary:** Just the content.

```rust
pub struct PlainPopoverStyle;
```

## PlainRowStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PlainRowStyle;` | **Crate:** `elg-ui`
- **Summary:** Just the content, for rows that show their state themselves, by RowSelectedKey.

```rust
pub struct PlainRowStyle;
```

## PlainSheetStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PlainSheetStyle;` | **Crate:** `elg-ui`
- **Summary:** Just the dimmed scrim and the content without a surrounding card box.

```rust
pub struct PlainSheetStyle;
```

## PlainTextFieldStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PlainTextFieldStyle;` | **Crate:** `elg-ui`
- **Summary:** Just the text, with no box around it.

```rust
pub struct PlainTextFieldStyle;
```

## PlainTooltipStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PlainTooltipStyle;` | **Crate:** `elg-ui`
- **Summary:** Just the content.

```rust
pub struct PlainTooltipStyle;
```

## PopoverStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::PopoverStyle;` | **Crate:** `elg-ui`
- **Summary:** How the panel of a popover looks.

```rust
pub trait PopoverStyle: 'static
```

**Methods:**
- `fn make_body(&self, popover: PopoverConfiguration) -> View`
- `fn motion(&self) -> Option<PopupMotion>` - How popovers come and go, unless a popover is given its own: with none, at once.

## PopoverStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PopoverStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the popovers below.

```rust
pub struct PopoverStyleKey;
```

## PopupHostKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PopupHostKey;` | **Crate:** `elg-ui`
- **Summary:** The host of the windows below, if there is one: windows that are not on a window system that has popups, and trees with no app, have none, and then floating content is drawn in the window.

```rust
pub struct PopupHostKey;
```

## ProgressStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::ProgressStyle;` | **Crate:** `elg-ui`
- **Summary:** How a progress indicator looks.

```rust
pub trait ProgressStyle: 'static
```

**Methods:**
- `fn make_body(&self, progress: ProgressConfiguration) -> View` - The appearance of an indicator, made once for it, where the environment of the indicator is current.

## ProgressStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ProgressStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the progress indicators below, which is read when one is made.

```rust
pub struct ProgressStyleKey;
```

## ProminentButtonStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ProminentButtonStyle;` | **Crate:** `elg-ui`
- **Summary:** Filled with the tint, the label in the colour on it: the default.

```rust
pub struct ProminentButtonStyle;
```

## RadioPickerStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::RadioPickerStyle;` | **Crate:** `elg-ui`
- **Summary:** Every option shown as a radio circle with its label, stacked vertically by default.

```rust
pub struct RadioPickerStyle { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn horizontal() -> Self` - Arranges the radio options horizontally instead of vertically.
- `pub fn axis(self, axis: impl Into<Axis>) -> Self` - Sets whether the radio options stack vertically or horizontally.
- `pub fn spacing(self, spacing: impl Number) -> Self` - Sets the spacing between radio options.

## RangeSliderStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::RangeSliderStyle;` | **Crate:** `elg-ui`
- **Summary:** How a range slider looks.

```rust
pub trait RangeSliderStyle: 'static
```

**Methods:**
- `fn make_track(&self, slider: RangeSliderConfiguration) -> View`
- `fn make_fill(&self, _slider: RangeSliderConfiguration) -> View` - The active range fill between the two thumbs; empty unless overridden.
- `fn make_thumb(&self, slider: RangeSliderConfiguration, thumb: RangeThumb) -> View`

## RangeSliderStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::RangeSliderStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the range sliders below, which is read when a range slider is made.

```rust
pub struct RangeSliderStyleKey;
```

## RedactedKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::RedactedKey;` | **Crate:** `elg-ui`
- **Summary:** Whether views below render as rounded skeleton placeholders instead of live content.

```rust
pub struct RedactedKey;
```

## RedactionStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::RedactionStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The fill used for redacted skeleton placeholders below.

```rust
pub struct RedactionStyleKey;
```

## ReducedMotionKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ReducedMotionKey;` | **Crate:** `elg-ui`
- **Summary:** Whether reduced motion is active for views in this environment (defaults to false).

```rust
pub struct ReducedMotionKey;
```

## RoundedBorderTextFieldStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::RoundedBorderTextFieldStyle;` | **Crate:** `elg-ui`
- **Summary:** The box that a field is drawn in: rounded, in the raised surface, with an outline that the pointer darkens and a ring in the tint that shows while it has focus.

```rust
pub struct RoundedBorderTextFieldStyle;
```

## RouterKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::RouterKey;` | **Crate:** `elg-ui`
- **Summary:** Environment key providing the active Navigator inside a Router.

```rust
pub struct RouterKey;
```

## RowSelectedKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::RowSelectedKey;` | **Crate:** `elg-ui`
- **Summary:** Whether the row that a view is in is selected.

```rust
pub struct RowSelectedKey;
```

## RowStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::RowStyle;` | **Crate:** `elg-ui`
- **Summary:** How rows look.

```rust
pub trait RowStyle: 'static
```

**Methods:**
- `fn make_body(&self, row: RowConfiguration) -> View` - The appearance of a row, made once for it, where the environment of the row is current.

## RowStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::RowStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the selectable rows below, which is read when a row is made.

```rust
pub struct RowStyleKey;
```

## RunStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::RunStyle;` | **Crate:** `elg-ui`
- **Summary:** How a run of text differs from the text around it.
- **`elg!` DSL:** `RunStyle()`

```rust
pub struct RunStyle {
    pub weight: Option<Weight>,
    pub italic: bool,
    pub family: String,
    pub color: Option<Color>,
    pub fill: Option<ShapeStyle>,
    pub background: Option<Color>,
    pub underline: bool,
    pub strikethrough: bool,
    pub keep_together: bool,
    pub features: Vec<FontFeature>,
}
```

**Fields:**
- `weight: Option<Weight>`
- `italic: bool`: Slanted. Only where the family has a face that is: nothing is slanted by force.
- `family: String`: The family; empty is the text's own.
- `color: Option<Color>`
- `fill: Option<ShapeStyle>`: Fill style override (such as a gradient); takes precedence over `color` when set.
- `background: Option<Color>`: A rounded highlight behind the run.
- `underline: bool`
- `strikethrough: bool`
- `keep_together: bool`: No line breaks inside the run. A run with a background is kept together too.
- `features: Vec<FontFeature>`: OpenType font features applied to this run on top of the text's font features.

**Methods:**
- `pub fn new() -> Self`
- `pub fn weight(self, weight: impl Into<Weight>) -> Self`
- `pub fn italic(self, italic: bool) -> Self`
- `pub fn family(self, family: impl Into<String>) -> Self`
- `pub fn color(self, color: impl Into<Color>) -> Self`
- `pub fn foreground_style(self, style: impl Into<ShapeStyle>) -> Self` - Sets the fill style (colour, gradient, or backdrop) of this run.
- `pub fn background(self, color: impl Into<Color>) -> Self`
- `pub fn underline(self, underline: bool) -> Self`
- `pub fn strikethrough(self, strikethrough: bool) -> Self`
- `pub fn keep_together(self, keep: bool) -> Self`
- `pub fn monospaced_digits(self) -> Self` - Uses tabular (equal-width) figures (`tnum = 1`) for this run.
- `pub fn feature(self, feature: FontFeature) -> Self` - Sets an OpenType feature on this run, replacing any earlier entry with the same tag.
- `pub fn features(self, features: impl IntoIterator<Item = FontFeature>) -> Self` - Sets multiple OpenType features on this run.

## SafeAreaInsetsKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::SafeAreaInsetsKey;` | **Crate:** `elg-ui`
- **Summary:** Physical safe-area insets of the enclosing window in logical points (defaults to SafeAreaInsets::ZERO).

```rust
pub struct SafeAreaInsetsKey;
```

## SegmentedPickerStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::SegmentedPickerStyle;` | **Crate:** `elg-ui`
- **Summary:** Every option visible, as a segment in a rounded track in the outline colour; the chosen one is raised.

```rust
pub struct SegmentedPickerStyle;
```

## SelectionKey

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::SelectionKey;` | **Crate:** `elg-ui`
- **Summary:** What can be the key of a selectable row: what keys a ForEach, and can be made from the key again.

```rust
pub trait SelectionKey: IntoItemKey + Clone + Ord + 'static
```

**Methods:**
- `fn from_item_key(key: &ItemKey) -> Option<Self>` - The key that `key` is, if it is one of this type.

## ShadowToken

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ShadowToken;` | **Crate:** `elg-ui`
- **Summary:** A shadow as a token gives it: where, how blurred, and in which colour and opacity.

```rust
pub struct ShadowToken {
    pub x: f32,
    pub y: f32,
    pub blur: f32,
    pub color: Color,
    pub opacity: f32,
}
```

**Fields:**
- `x: f32`
- `y: f32`
- `blur: f32`
- `color: Color`
- `opacity: f32`

## SheetStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::SheetStyle;` | **Crate:** `elg-ui`
- **Summary:** How a modal sheet is styled (scrim + dialog container).

```rust
pub trait SheetStyle: 'static
```

**Methods:**
- `fn make_body(&self, sheet: SheetConfiguration) -> View`
- `fn motion(&self) -> Option<PopupMotion>` - Default enter/exit motion for sheets using this style.

## SheetStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::SheetStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the sheets below.

```rust
pub struct SheetStyleKey;
```

## SliderStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::SliderStyle;` | **Crate:** `elg-ui`
- **Summary:** How a slider looks, in three parts that the slider places itself, so that a style does not need to know its width: the track, which is offered the length of the slider less the width of the thumb and takes its own height; the fill, over the track from its start to the middle of the thumb; and the thumb, at its own size, in the middle of the value.

```rust
pub trait SliderStyle: 'static
```

**Methods:**
- `fn make_track(&self, slider: SliderConfiguration) -> View` - The track. The parts are made once for a slider, where the environment of the slider is current.
- `fn make_fill(&self, _slider: SliderConfiguration) -> View` - The fill; nothing unless a style makes it.
- `fn make_thumb(&self, slider: SliderConfiguration) -> View` - The thumb.

## SliderStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::SliderStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the sliders below, which is read when a slider is made.

```rust
pub struct SliderStyleKey;
```

## StepperStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::StepperStyle;` | **Crate:** `elg-ui`
- **Summary:** How a stepper looks.

```rust
pub trait StepperStyle: 'static
```

**Methods:**
- `fn make_body(&self, stepper: StepperConfiguration) -> View`

## StepperStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::StepperStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the steppers below, which is read when a stepper is made.

```rust
pub struct StepperStyleKey;
```

## StrikethroughKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::StrikethroughKey;` | **Crate:** `elg-ui`
- **Summary:** Whether text views below draw a strikethrough line.

```rust
pub struct StrikethroughKey;
```

## SwitchToggleStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::SwitchToggleStyle;` | **Crate:** `elg-ui`
- **Summary:** A capsule track with a knob that is at the leading end while off and the trailing end while on.

```rust
pub struct SwitchToggleStyle { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn on(self, color: impl IntoProp<Color>) -> Self` - The colour of the track while on, instead of the tint.
- `pub fn off(self, color: impl IntoProp<Color>) -> Self` - The colour of the track while off, instead of the outline of the theme.
- `pub fn knob(self, color: impl IntoProp<Color>) -> Self` - The colour of the knob.
- `pub fn width(self, width: impl Number) -> Self`
- `pub fn height(self, height: impl Number) -> Self` - The height of the track; the knob is as tall, less its insets.
- `pub fn knob_inset(self, inset: impl Number) -> Self` - The space between the knob and the edge of the track.
- `pub fn spacing(self, spacing: impl Number) -> Self` - The space between the label and the switch.
- `pub fn animation(self, animation: impl Into<Animation>) -> Self` - Moves the knob with `animation` when the user flips the switch, instead of smoothly over 0.3 seconds.
- `pub fn instant(self) -> Self` - Flips the switch at once, with no motion.
- `pub fn fills_width(self, fills_width: bool) -> Self` - The label at the leading edge and the switch at the trailing one, across the width offered, as in a row of settings. Otherwise it is as wide as the label and the switch.

## TableStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::TableStyle;` | **Crate:** `elg-ui`
- **Summary:** How a table's outer frame and divider look.

```rust
pub trait TableStyle: 'static
```

**Methods:**
- `fn make_body(&self, table: TableConfiguration) -> View`

## TableStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TableStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the tables below, which is read when a table is made.

```rust
pub struct TableStyleKey;
```

## TabViewStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::TabViewStyle;` | **Crate:** `elg-ui`
- **Summary:** How a tab view looks.

```rust
pub trait TabViewStyle: 'static
```

**Methods:**
- `fn make_body(&self, tabs: TabViewConfiguration) -> View`

## TabViewStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TabViewStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the tab views below, which is read when a tab view is made.

```rust
pub struct TabViewStyleKey;
```

## TextAlignmentKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TextAlignmentKey;` | **Crate:** `elg-ui`
- **Summary:** Horizontal alignment of lines within multi-line text views below.

```rust
pub struct TextAlignmentKey;
```

## TextFieldStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::TextFieldStyle;` | **Crate:** `elg-ui`
- **Summary:** How a text field looks around its text.

```rust
pub trait TextFieldStyle: 'static
```

**Methods:**
- `fn make_body(&self, field: TextFieldConfiguration) -> View` - The appearance of a field, made once for it, where the environment of the field is current.

## TextFieldStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TextFieldStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the text fields below, which is read when a field is made.

```rust
pub struct TextFieldStyleKey;
```

## TextScaleKey

- **Kind:** `type` | **Import:** `use eleganceui::prelude::TextScaleKey;` | **Crate:** `elg-ui`
- **Summary:** Alias for DynamicTypeScaleKey.

```rust
pub type TextScaleKey = DynamicTypeScaleKey;
```

## TextShadowKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TextShadowKey;` | **Crate:** `elg-ui`
- **Summary:** Optional shadow drawn behind text views below.

```rust
pub struct TextShadowKey;
```

## TextStrokeKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TextStrokeKey;` | **Crate:** `elg-ui`
- **Summary:** Optional outline drawn around text views below.

```rust
pub struct TextStrokeKey;
```

## Theme

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Theme;` | **Crate:** `elg-ui`
- **Summary:** The colours and blurs the built-in views use.

```rust
pub struct Theme {
    pub light: ThemeColors,
    pub dark: ThemeColors,
    pub blur: BlurTokens,
}
```

**Fields:**
- `light: ThemeColors`
- `dark: ThemeColors`
- `blur: BlurTokens`

**Methods:**
- `pub fn from_tokens(tokens: &Tokens) -> Self` - The theme that `tokens` make: the roles `accent`, `on_accent`, `primary` and `secondary` are the values of the tokens `color.accent`, `color.on_accent`, `color.text` and `color.text_secondary`, and each other role and each blur is that of the token of the classic file for it.
- `pub fn colors(&self, scheme: ColorScheme) -> &ThemeColors` - The colours of `scheme`.
- `pub fn classic() -> Self` - The classic theme: the colours and blurs that views had before they read tokens.

## ThemeBlur

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::ThemeBlur;` | **Crate:** `elg-ui`
- **Summary:** A blur radius by its size.

```rust
pub enum ThemeBlur {
    Xs,
    Sm,
    Md,
    Lg,
    Xl,
    Xxl,
    Xxxl,
}
```

**Variants:**
- `Xs`
- `Sm`
- `Md`
- `Lg`
- `Xl`
- `Xxl`
- `Xxxl`

## ThemeColor

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::ThemeColor;` | **Crate:** `elg-ui`
- **Summary:** A colour by its role.

```rust
pub enum ThemeColor {
    Background,
    Surface,
    SurfaceRaised,
    Outline,
    Primary,
    Secondary,
    Tertiary,
    Accent,
    OnAccent,
    Danger,
    Success,
    Warning,
    GlassUltraThin,
    GlassThin,
    GlassRegular,
    GlassThick,
    GlassUltraThick,
}
```

**Variants:**
- `Background`
- `Surface`
- `SurfaceRaised`
- `Outline`
- `Primary`
- `Secondary`
- `Tertiary`
- `Accent`
- `OnAccent`
- `Danger`
- `Success`
- `Warning`
- `GlassUltraThin`
- `GlassThin`
- `GlassRegular`
- `GlassThick`
- `GlassUltraThick`

## ThemeColors

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ThemeColors;` | **Crate:** `elg-ui`
- **Summary:** The colours of one scheme.

```rust
pub struct ThemeColors {
    pub background: Color,
    pub surface: Color,
    pub surface_raised: Color,
    pub outline: Color,
    pub primary: Color,
    pub secondary: Color,
    pub tertiary: Color,
    pub accent: Color,
    pub on_accent: Color,
    pub danger: Color,
    pub success: Color,
    pub warning: Color,
    pub glass_ultra_thin: Color,
    pub glass_thin: Color,
    pub glass_regular: Color,
    pub glass_thick: Color,
    pub glass_ultra_thick: Color,
}
```

**Fields:**
- `background: Color`
- `surface: Color`
- `surface_raised: Color`
- `outline: Color`
- `primary: Color`
- `secondary: Color`
- `tertiary: Color`
- `accent: Color`
- `on_accent: Color`
- `danger: Color`
- `success: Color`
- `warning: Color`
- `glass_ultra_thin: Color`
- `glass_thin: Color`
- `glass_regular: Color`
- `glass_thick: Color`
- `glass_ultra_thick: Color`

**Methods:**
- `pub fn get(&self, token: ThemeColor) -> Color` - The colour for `token`.

## ThemeKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ThemeKey;` | **Crate:** `elg-ui`
- **Summary:** The colours and blurs in use.

```rust
pub struct ThemeKey;
```

## TintKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TintKey;` | **Crate:** `elg-ui`
- **Summary:** The colour of what is active: the accent one.

```rust
pub struct TintKey;
```

## ToggleStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::ToggleStyle;` | **Crate:** `elg-ui`
- **Summary:** How a toggle looks.

```rust
pub trait ToggleStyle: 'static
```

**Methods:**
- `fn make_body(&self, toggle: ToggleConfiguration) -> View` - The appearance of a toggle, made once for it, where the environment of the toggle is current.
- `fn animation(&self) -> Option<Animation>` - What a flip by the user animates with: the knob moves, the colours change. Smooth over 0.3 seconds unless it says otherwise; none changes at once. A change that the app makes to what the toggle is bound to is not animated, unless it is made in an animation of the app.

## ToggleStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ToggleStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the toggles below, which is read when a toggle is made.

```rust
pub struct ToggleStyleKey;
```

## Token

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Token;` | **Crate:** `elg-ui`
- **Summary:** A token: its value for the light scheme and for the dark one, of one kind.

```rust
pub struct Token { /* private fields */ }
```

**Methods:**
- `pub fn kind(&self) -> TokenKind`
- `pub fn value(&self, scheme: ColorScheme) -> &TokenValue`

## TokenKind

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::TokenKind;` | **Crate:** `elg-ui`
- **Summary:** What a token is.

```rust
pub enum TokenKind {
    Colour,
    Fill,
    Opacity,
    Length,
    FontSize,
    FontWeight,
    Shadow,
}
```

**Variants:**
- `Colour`
- `Fill`
- `Opacity`
- `Length`
- `FontSize`
- `FontWeight`
- `Shadow`

## Tokens

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Tokens;` | **Crate:** `elg-ui`
- **Summary:** The tokens of an environment: the shipped ones, with the replacements of the views above, the nearest first.

```rust
pub struct Tokens { /* private fields */ }
```

**Methods:**
- `pub fn shipped() -> Self` - The shipped tokens.
- `pub fn get(&self, name: &str) -> Option<&Token>` - The token of that name that is nearest: in the replacements, and then in what they are over.
- `pub fn replaced_by(&self, set: &TokenSet) -> Self` - These tokens with `set` over them: each token of the set has the value it gives, and the others keep theirs.
- `pub fn theme(&self) -> Theme` - The theme these tokens make: what colours and blurs are, unless the app sets a theme.
- `pub fn names(&self) -> Vec<String>` - The names of all the tokens, once each, in order.
- `pub fn colour(&self, name: &str, scheme: ColorScheme) -> Color` - A colour or a fill, as a colour with an alpha.
- `pub fn opacity(&self, name: &str, scheme: ColorScheme) -> f32`
- `pub fn length(&self, name: &str, scheme: ColorScheme) -> f32`
- `pub fn font_size(&self, name: &str, scheme: ColorScheme) -> f32`
- `pub fn font_weight(&self, name: &str, scheme: ColorScheme) -> u16`
- `pub fn shadow(&self, name: &str, scheme: ColorScheme) -> ShadowToken`

## TokenSet

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TokenSet;` | **Crate:** `elg-ui`
- **Summary:** Tokens with different names.

```rust
pub struct TokenSet { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn token_schemes(self, name: &str, light: TokenValue, dark: TokenValue) -> Self` - Adds a token with a value for each colour scheme, which are of one kind.
- `pub fn token(self, name: &str, value: TokenValue) -> Self` - Adds a token with one value for both colour schemes.
- `pub fn colour(self, name: &str, color: Color) -> Self`
- `pub fn colour_schemes(self, name: &str, light: Color, dark: Color) -> Self` - Adds a colour token with separate values for the light and dark schemes.
- `pub fn opacity(self, name: &str, opacity: f32) -> Self`
- `pub fn opacity_schemes(self, name: &str, light: f32, dark: f32) -> Self` - Adds an opacity token with separate values for the light and dark schemes.
- `pub fn length(self, name: &str, length: f32) -> Self`
- `pub fn length_schemes(self, name: &str, light: f32, dark: f32) -> Self` - Adds a length token with separate values for the light and dark schemes.
- `pub fn font_size(self, name: &str, size: f32) -> Self`
- `pub fn font_weight(self, name: &str, weight: u16) -> Self`
- `pub fn fill(self, name: &str, layers: &[FillLayer]) -> Self` - Adds a fill token: layers from the bottom to the top, which are read as the one colour that they make. Panics with a usage error for no layer, as for any other value out of range.
- `pub fn fill_schemes(self, name: &str, light: &[FillLayer], dark: &[FillLayer]) -> Self` - Adds a fill token with layers for each colour scheme.
- `pub fn shadow(self, name: &str, shadow: ShadowToken) -> Self` - Adds a shadow token.
- `pub fn shadow_schemes(self, name: &str, light: ShadowToken, dark: ShadowToken) -> Self` - Adds a shadow token with a shadow for each colour scheme.
- `pub fn get(&self, name: &str) -> Option<&Token>`
- `pub fn len(&self) -> usize`
- `pub fn is_empty(&self) -> bool`
- `pub fn names(&self) -> impl Iterator<Item = &str>`

## TokensKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TokensKey;` | **Crate:** `elg-ui`
- **Summary:** The tokens that views below read.

```rust
pub struct TokensKey;
```

## TokenValue

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::TokenValue;` | **Crate:** `elg-ui`
- **Summary:** The value of a token for one colour scheme.

```rust
pub enum TokenValue {
    Colour(Color),
    Fill(Vec<(Color, f32)>),
    Opacity(f32),
    Length(f32),
    FontSize(f32),
    FontWeight(u16),
    Shadow(ShadowToken),
}
```

**Variants:**
- `Colour(Color)`
- `Fill(Vec<(Color, f32)>)`: Layers from the bottom to the top, each a colour and an opacity.
- `Opacity(f32)`
- `Length(f32)`
- `FontSize(f32)`
- `FontWeight(u16)`: 100 to 900.
- `Shadow(ShadowToken)`

**Methods:**
- `pub fn kind(&self) -> TokenKind`

## TooltipStyle

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::TooltipStyle;` | **Crate:** `elg-ui`
- **Summary:** How the panel of a tooltip looks.

```rust
pub trait TooltipStyle: 'static
```

**Methods:**
- `fn make_body(&self, tooltip: TooltipConfiguration) -> View`
- `fn motion(&self) -> Option<PopupMotion>` - How tooltips come and go, unless a tooltip is given its own: with none, at once.

## TooltipStyleKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TooltipStyleKey;` | **Crate:** `elg-ui`
- **Summary:** The style of the tooltips below.

```rust
pub struct TooltipStyleKey;
```

## TrackingKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TrackingKey;` | **Crate:** `elg-ui`
- **Summary:** Extra horizontal space between character clusters, in points.

```rust
pub struct TrackingKey;
```

## TruncationModeKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TruncationModeKey;` | **Crate:** `elg-ui`
- **Summary:** Where text is truncated when it exceeds its line limit or maximum height.

```rust
pub struct TruncationModeKey;
```

## UnderlineKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::UnderlineKey;` | **Crate:** `elg-ui`
- **Summary:** Whether text views below draw an underline.

```rust
pub struct UnderlineKey;
```

## UnderlineTabViewStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::UnderlineTabViewStyle;` | **Crate:** `elg-ui`
- **Summary:** The default tab view look: a tab strip with an accent indicator bar along the active tab, separated from the content by a thin hairline.

```rust
pub struct UnderlineTabViewStyle;
```

## WindowControlsStyle

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::WindowControlsStyle;` | **Crate:** `elg-ui`
- **Summary:** How the window controls look.

```rust
pub enum WindowControlsStyle {
    Automatic,
    Caption,
    TrafficLights,
}
```

**Variants:**
- `Automatic`: The system's: caption buttons on Windows and Linux, traffic lights on macOS.
- `Caption`: Minimize, maximize and close buttons, as on Windows.
- `TrafficLights`: Three coloured circles, as on macOS.

## WindowKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::WindowKey;` | **Crate:** `elg-ui`
- **Summary:** The window the views are in, set by the window.

```rust
pub struct WindowKey;
```
