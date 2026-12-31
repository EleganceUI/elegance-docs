# Elegance API Reference: Controls & Inputs

> Interactive buttons, text fields, sliders, pickers, tabs, tables, menus, and progress indicators.
> 94 public symbols.

## AlertAction

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AlertAction;` | **Crate:** `elg-ui`
- **Summary:** One action button shown at the bottom of an alert dialog.

```rust
pub struct AlertAction { /* private fields */ }
```

**Methods:**
- `pub fn new(label: impl IntoLabel, action: impl FnMut() + 'static) -> Self` - A standard primary action button.
- `pub fn cancel(label: impl IntoLabel) -> Self` - A cancel button that simply dismisses the alert.
- `pub fn cancel_with(label: impl IntoLabel, action: impl FnMut() + 'static) -> Self` - A cancel button that runs `action` when chosen.
- `pub fn destructive(label: impl IntoLabel, action: impl FnMut() + 'static) -> Self` - A destructive action button (styled with a danger/red accent by default).
- `pub fn label(&self) -> View` - What the button shows: a text or any view.
- `pub fn role(&self) -> AlertRole` - The button's semantic role.
- `pub fn run(&self)` - Runs the button's callback.

## AlertConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AlertConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What an AlertStyle draws an alert dialog from.

```rust
pub struct AlertConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn title(&self) -> Prop<String>` - The dialog's heading text.
- `pub fn message(&self) -> Option<Prop<String>>` - Optional body message text.
- `pub fn actions(&self) -> &[AlertAction]` - The action buttons (guaranteed non-empty; defaults to a single "OK" action).
- `pub fn scrim(&self) -> Option<Color>` - Optional custom scrim color.
- `pub fn dismiss(&self)` - Dismisses the alert by setting its presentation binding to `false`.

## AlertOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AlertOptions;` | **Crate:** `elg-ui`
- **Summary:** Options for configuring an alert presented via OverlayExt::alert_with.

```rust
pub struct AlertOptions {
    pub message: Option<Prop<String>>,
    pub actions: Vec<AlertAction>,
    pub dismiss_on_escape: bool,
    pub scrim: Option<Color>,
    pub motion: Option<PopupMotion>,
    pub style: Option<AnyAlertStyle>,
}
```

**Fields:**
- `message: Option<Prop<String>>`: Optional explanatory body text shown below the title.
- `actions: Vec<AlertAction>`: The action buttons; when empty, a default "OK" button is added automatically.
- `dismiss_on_escape: bool`: Whether pressing Escape dismisses the alert (default `true`).
- `scrim: Option<Color>`: Optional custom scrim color.
- `motion: Option<PopupMotion>`: Enter/exit motion; unset uses the style default.
- `style: Option<AnyAlertStyle>`: Optional style override for this alert; unset inherits `AlertStyleKey`.

**Methods:**
- `pub fn message(self, message: impl IntoProp<String>) -> Self` - Sets the explanatory message shown beneath the alert title.
- `pub fn action(self, action: AlertAction) -> Self` - Adds an action button to the alert.
- `pub fn actions(self, actions: impl IntoIterator<Item = AlertAction>) -> Self` - Replaces the alert's action buttons.
- `pub fn dismiss_on_escape(self, dismiss: bool) -> Self` - Whether pressing Escape dismisses the alert.
- `pub fn scrim(self, color: impl Into<Color>) -> Self` - Sets a custom backdrop scrim color.
- `pub fn motion(self, motion: PopupMotion) -> Self` - Sets the alert's enter/exit motion.
- `pub fn style(self, style: impl AlertStyle) -> Self` - Overrides the style of this alert.

## AlertRole

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::AlertRole;` | **Crate:** `elg-ui`
- **Summary:** The semantic role of an AlertAction button.

```rust
pub enum AlertRole {
    Default,
    Cancel,
    Destructive,
}
```

**Variants:**
- `Default`
- `Cancel`
- `Destructive`

## Button

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Button;` | **Crate:** `elg-ui`
- **Summary:** A push button: a label that runs an action when it is clicked, or activated with Space or Enter while it has focus.
- **`elg!` DSL:** `Button { children... }`, `Button()`, `Button(impl IntoLabel, impl FnMut() + 'static)`

```rust
pub struct Button { /* private fields */ }
```

**Methods:**
- `pub fn new(label: impl IntoLabel, action: impl FnMut() + 'static) -> Self`
- `pub fn action(self, action: impl FnMut() + 'static) -> Self` - What it does when it is clicked.
- `pub fn on_press(self, action: impl FnMut(&PressEvent) + 'static) -> Self` - What it does when it is clicked, told how it was: with the pointer or a key, with which modifiers, and how many presses came one right after the other. In place of `action`.
- `pub fn label(self, label: impl IntoLabel) -> Self` - What it shows: a title or a view.
- `pub fn title(self, title: impl IntoProp<String>) -> Self` - A title, static or reactive.
- `pub fn style(self, style: impl ButtonStyle) -> Self` - Overrides the style of this button.

## ButtonConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ButtonConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a ButtonStyle draws a button from: its label, and its state.

```rust
pub struct ButtonConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn label(&self) -> View` - What the button shows.
- `pub fn is_pressed(&self) -> bool` - Pressed, with the pointer still over it.
- `pub fn is_hovered(&self) -> bool`
- `pub fn is_enabled(&self) -> bool` - False inside `.disabled(true)`.
- `pub fn is_focused(&self) -> bool` - Has keyboard focus.

## Checkbox

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Checkbox;` | **Crate:** `elg-ui`
- **Summary:** A box bound to a value, for choosing something, where a toggle switches something on: a click, or Space or Enter with focus, checks it or unchecks it, and checks one that is mixed.
- **`elg!` DSL:** `Checkbox(impl IntoLabel, impl IntoBinding<bool>)`, `Checkbox(impl IntoBinding<bool>)`

```rust
pub struct Checkbox { /* private fields */ }
```

**Methods:**
- `pub fn new(label: impl IntoLabel, is_checked: impl IntoBinding<bool>) -> Self`
- `pub fn unlabeled(is_checked: impl IntoBinding<bool>) -> Self` - Just the box.
- `pub fn mixed(self, mixed: impl IntoProp<bool>) -> Self` - Some of what it stands for is checked: it shows a dash, and checking it checks it fully.
- `pub fn style(self, style: impl CheckboxStyle) -> Self` - Overrides the style of this checkbox.

## CheckboxConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::CheckboxConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a CheckboxStyle draws a check box from: its label, whether it is checked or mixed, and its state.

```rust
pub struct CheckboxConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn label(&self) -> Option<View>` - What the check box shows beside the box; none for a check box without a label.
- `pub fn is_checked(&self) -> bool`
- `pub fn is_mixed(&self) -> bool` - Some of what it stands for is checked.
- `pub fn toggle(&self)` - Flips it, with the animation of the style: a box that is mixed becomes checked.
- `pub fn is_pressed(&self) -> bool` - Pressed, with the pointer still over it.
- `pub fn is_hovered(&self) -> bool`
- `pub fn is_enabled(&self) -> bool` - False inside `.disabled(true)`.
- `pub fn is_focused(&self) -> bool` - Has keyboard focus.

## ColorPicker

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ColorPicker;` | **Crate:** `elg-ui`
- **Summary:** A core color value picker bound to Color.
- **`elg!` DSL:** `ColorPicker(impl IntoBinding<Color>)`, `ColorPicker(impl IntoLabel, impl IntoBinding<Color>)`

```rust
pub struct ColorPicker { /* private fields */ }
```

**Methods:**
- `pub fn new(label: impl IntoLabel, color: impl IntoBinding<Color>) -> Self`
- `pub fn unlabeled(color: impl IntoBinding<Color>) -> Self`
- `pub fn supports_opacity(self, supports: bool) -> Self` - Whether the user can adjust the alpha channel (default `true`).
- `pub fn style(self, style: impl ColorPickerStyle) -> Self` - Overrides the style of this color picker.

## ColorPickerConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ColorPickerConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a ColorPickerStyle draws a color picker from.

```rust
pub struct ColorPickerConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn label(&self) -> Option<View>` - The optional label beside the color swatch.
- `pub fn color(&self) -> Color` - The current color. A tracked read.
- `pub fn set_color(&self, color: Color)` - Writes a new color to the binding (clamping alpha to `1.0` when opacity is disabled).
- `pub fn supports_opacity(&self) -> bool` - Whether the opacity channel is editable.
- `pub fn is_open(&self) -> bool` - Whether the color picker popover is open. A tracked read.
- `pub fn toggle(&self)` - Opens or closes the color picker popover.
- `pub fn set_open(&self, open: bool)` - Explicitly sets whether the color picker popover is open (opening is ignored while disabled).
- `pub fn open_binding(&self) -> Binding<bool>` - Binding to the popover open state, for attaching custom popovers in external styles.
- `pub fn is_enabled(&self) -> bool` - False inside `.disabled(true)`. A tracked read.

## ComboBox

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ComboBox;` | **Crate:** `elg-ui`
- **Summary:** An editable text field paired with a filterable popup list of options.
- **`elg!` DSL:** `ComboBox(impl IntoProp<String>, impl IntoBinding<String>, impl IntoIterator<Item = S>)`

```rust
pub struct ComboBox { /* private fields */ }
```

**Methods:**
- `pub fn new<S: Into<String>>( placeholder: impl IntoProp<String>, value: impl IntoBinding<String>, options: impl IntoIterator<Item = S>, ) -> Self`
- `pub fn allow_custom(self, allow: bool) -> Self` - Whether arbitrary text not in `options` is kept on submit (default `true`).
- `pub fn case_sensitive(self, sensitive: bool) -> Self` - Whether substring filtering is case-sensitive (default `false`).
- `pub fn max_height(self, height: impl IntoProp<f32>) -> Self` - The list of options is no higher than this and scrolls where it has more: `240` unless set.
- `pub fn style(self, style: impl ComboBoxStyle) -> Self` - Overrides the style of this combo box.

## ComboBoxConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ComboBoxConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a ComboBoxStyle draws a combo box from: the editable field, dropdown state, and toggle action.

```rust
pub struct ComboBoxConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn field(&self) -> View` - The editable text field inside the combo box.
- `pub fn is_open(&self) -> bool` - Whether the options dropdown is currently shown. A tracked read.
- `pub fn toggle(&self)` - Toggles the dropdown open or closed.
- `pub fn set_open(&self, open: bool)` - Explicitly sets whether the options dropdown is open (opening is ignored while disabled).
- `pub fn open_binding(&self) -> Binding<bool>` - Binding to the dropdown open state.
- `pub fn is_enabled(&self) -> bool` - False inside `.disabled(true)`. A tracked read.

## ContextMenuOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ContextMenuOptions;` | **Crate:** `elg-ui`
- **Summary:** How a context menu is shown.

```rust
pub struct ContextMenuOptions { /* private fields */ }
```

**Methods:**
- `pub fn follow<F: Fn() -> Option<Point> + 'static>( self, follow: impl Fn(Point) -> F + 'static, ) -> Self` - For a view that scrolls or zooms what is in it by itself, such as a canvas that the app draws: the menu goes where that goes. `follow` is given where the pointer opened the menu, from the top left corner of the view, and what it returns says where that is now, or `None` once it is gone, which closes the menu. It is asked in every frame while the menu is open, and must do nothing else.
- `pub fn style(self, style: impl MenuStyle) -> Self` - Overrides the style of this context menu.

## Date

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Date;` | **Crate:** `elg-core`
- **Summary:** A day of the Gregorian calendar, from the year 1 to 9999.

```rust
pub struct Date { /* private fields */ }
```

**Methods:**
- `pub fn new(year: i32, month: u32, day: u32) -> Option<Self>` - The day, with the month and the day counted from 1; none where there is no such day.
- `pub fn today() -> Self` - The day it is where the user is, by the clock and the time zone of the system.
- `pub fn year(self) -> i32`
- `pub fn month(self) -> u32` - The month, where January is 1.
- `pub fn day(self) -> u32` - The day of the month, from 1.
- `pub fn month_name(self) -> &'static str` - The name of its month in English.
- `pub fn weekday(self) -> Weekday`
- `pub fn add_days(self, days: i32) -> Self` - The day that is `days` after this one, or before it where that is negative. It ends at `Date::MIN` and `Date::MAX`.
- `pub fn add_months(self, months: i32) -> Self` - The same day `months` later, or earlier where that is negative. In a month that is shorter, it is the last day: a month after January 31 is February 28. It ends at `Date::MIN` and `Date::MAX`.
- `pub fn days_since(self, other: Self) -> i32` - How many days it is after `other`, or before it where that is negative.
- `pub fn start_of_month(self) -> Self` - The first day of its month.
- `pub fn start_of_week(self, first: Weekday) -> Self` - The first day of its week, where weeks begin on `first`.

## DateBinding

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DateBinding;` | **Crate:** `elg-ui`
- **Summary:** The day that a control edits, whether there can be none or not.

```rust
pub struct DateBinding(/* private */);
```

## DateBounds

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DateBounds;` | **Crate:** `elg-ui`
- **Summary:** The days that can be chosen, from the first to the last.

```rust
pub struct DateBounds(/* private */);
```

## DatePicker

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DatePicker;` | **Crate:** `elg-ui`
- **Summary:** Chooses a day: DatePicker("Due", due) for a State<Date>, or a State<Option<Date>>, which can be cleared.
- **`elg!` DSL:** `DatePicker(impl IntoDateBinding)`, `DatePicker(impl IntoLabel, impl IntoDateBinding)`

```rust
pub struct DatePicker(/* private */);
```

**Methods:**
- `pub fn new(label: impl IntoLabel, selection: impl IntoDateBinding) -> Self`
- `pub fn unlabeled(selection: impl IntoDateBinding) -> Self`
- `pub fn format(self, format: impl Fn(Date) -> String + 'static) -> Self` - How the day is written on the button: `30 Dec 2026` unless set.
- `pub fn range(self, range: impl IntoDateBounds) -> Self` - The days that there are to choose from: a range such as `Date::today()..`, or a closure that returns one. All of them unless set.
- `pub fn first_weekday(self, weekday: impl Into<Weekday>) -> Self` - The day that weeks begin on: Monday unless set.
- `pub fn placeholder(self, placeholder: impl IntoProp<String>) -> Self` - What the button says where nothing is chosen.
- `pub fn style(self, style: impl DatePickerStyle) -> Self` - Overrides the style of this picker.

## DatePickerConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DatePickerConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a DatePickerStyle draws a DatePicker or a DateRangePicker from.

```rust
pub struct DatePickerConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn label(&self) -> Option<View>` - What the day is for, if it says so.
- `pub fn date(&self) -> Option<Date>` - The day that is chosen, which is the first where it is a range. A tracked read.
- `pub fn days(&self) -> Option<RangeInclusive<Date>>` - The days that are chosen, from the first to the last: just the one where it is not a range. A tracked read.
- `pub fn text(&self) -> String` - What is chosen as text, or the placeholder where there is nothing. A tracked read.
- `pub fn select(&self, date: Option<Date>)` - Chooses a day, or none, and closes the calendar if it is in a popover. A day that is not offered is left out, as is none where there has to be one. Where it is a range, the day is all of it.
- `pub fn select_days(&self, days: RangeInclusive<Date>)` - Chooses the days from the first to the last, as `select` does one: `today.add_days(-6)..=today`. Where it is not a range, that is the first of them.
- `pub fn offers(&self, date: Date) -> bool` - Whether the day can be chosen. A tracked read.
- `pub fn is_optional(&self) -> bool` - Whether there can be nothing chosen, so that it can be cleared. A tracked read.
- `pub fn is_range(&self) -> bool` - Whether it is a range of days that is chosen, as in a `DateRangePicker`. A tracked read.
- `pub fn first_weekday(&self) -> Weekday` - The day that weeks begin on. A tracked read.
- `pub fn is_open(&self) -> bool` - Whether the popover with the calendar is open. A tracked read.
- `pub fn set_open(&self, open: bool)` - Opens or closes the popover with the calendar. It does not open while the picker is disabled.
- `pub fn open_binding(&self) -> Binding<bool>` - Whether it is open, for the popover of a style of your own.
- `pub fn is_enabled(&self) -> bool` - False inside `.disabled(true)`. A tracked read.
- `pub fn calendar(&self) -> View` - The month with the day that is chosen, to choose one from. The arrow keys go from day to day, Page Up and Page Down from month to month, and with Shift from year to year.

## DateRange

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::DateRange;` | **Crate:** `elg-ui`
- **Summary:** What a DateRangePicker can edit: the first and the last day as a RangeInclusive or a pair, or an Option of them, which can be cleared.

```rust
pub trait DateRange: Clone + 'static
```

**Methods:**
- `fn ends(&self) -> Option<(Date, Date)>` - The first and the last day.
- `fn from_ends(ends: Option<(Date, Date)>) -> Option<Self>` - What holds these days, if it can.

## DateRangeBinding

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DateRangeBinding;` | **Crate:** `elg-ui`
- **Summary:** The first and the last day that a control edits, whether there can be none or not.

```rust
pub struct DateRangeBinding(/* private */);
```

## DateRangePicker

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DateRangePicker;` | **Crate:** `elg-ui`
- **Summary:** Chooses a range of days by its first and its last: DateRangePicker("Stay", stay) for a State<RangeInclusive<Date>> or a State<(Date, Date)>, or for a state of an Option of them, which can be cleared.
- **`elg!` DSL:** `DateRangePicker(impl IntoDateRangeBinding)`, `DateRangePicker(impl IntoLabel, impl IntoDateRangeBinding)`

```rust
pub struct DateRangePicker(/* private */);
```

**Methods:**
- `pub fn new(label: impl IntoLabel, selection: impl IntoDateRangeBinding) -> Self`
- `pub fn unlabeled(selection: impl IntoDateRangeBinding) -> Self`
- `pub fn format(self, format: impl Fn(Date, Date) -> String + 'static) -> Self` - How the first and the last day are written on the button: `24 – 30 Dec 2026` unless set.
- `pub fn range(self, range: impl IntoDateBounds) -> Self` - The days that there are to choose from: a range such as `Date::today()..`, or a closure that returns one. All of them unless set.
- `pub fn first_weekday(self, weekday: impl Into<Weekday>) -> Self` - The day that weeks begin on: Monday unless set.
- `pub fn placeholder(self, placeholder: impl IntoProp<String>) -> Self` - What the button says where nothing is chosen.
- `pub fn style(self, style: impl DatePickerStyle) -> Self` - Overrides the style of this picker.

## DateValue

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::DateValue;` | **Crate:** `elg-ui`
- **Summary:** What a DatePicker can edit: a Date, or an Option of one, which can be cleared.

```rust
pub trait DateValue: Clone + 'static
```

**Methods:**
- `fn date(&self) -> Option<Date>`
- `fn from_date(date: Option<Date>) -> Option<Self>` - What holds this day, if it can.

## DeepLinkChannel

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DeepLinkChannel;` | **Crate:** `elg-ui`
- **Summary:** Broadcast channel for OS deep-link URLs (delivered by elg-app when Event::OpenUrls arrives).

```rust
pub struct DeepLinkChannel { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn dispatch(&self, url: &str)` - Dispatches an incoming deep-link URL to all subscribed routers.
- `pub fn subscribe(&self, listener: impl Fn(&str) + 'static) -> HistorySubscription` - Subscribes to incoming deep-link URLs; dropping the returned guard unsubscribes.

## DisclosureGroup

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DisclosureGroup;` | **Crate:** `elg-ui`
- **Summary:** A collapsible section with a header label and expandable content.
- **`elg!` DSL:** `DisclosureGroup { children... }`, `DisclosureGroup(impl IntoLabel)`, `DisclosureGroup(impl IntoLabel, impl IntoBinding<bool>)`

```rust
pub struct DisclosureGroup { /* private fields */ }
```

**Methods:**
- `pub fn new(label: impl IntoLabel, is_expanded: impl IntoBinding<bool>) -> Self` - A controlled disclosure group whose expansion follows `is_expanded`.
- `pub fn uncontrolled(label: impl IntoLabel) -> Self` - An uncontrolled disclosure group that owns its own expansion state, collapsed by default.
- `pub fn initially_expanded(self, expanded: bool) -> Self` - Sets whether an uncontrolled disclosure group starts expanded.
- `pub fn content(self, content: impl IntoView) -> Self` - Sets the content revealed when the group is expanded.
- `pub fn style(self, style: impl DisclosureGroupStyle) -> Self` - Overrides the style of this disclosure group.

## DisclosureGroupConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DisclosureGroupConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a DisclosureGroupStyle draws a disclosure group from: its header label, lazily mounted content, expansion state, and toggle action.

```rust
pub struct DisclosureGroupConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn label(&self) -> View` - The header label shown next to the disclosure chevron.
- `pub fn content(&self) -> View` - The expandable content view, mounted only while expanded.
- `pub fn is_expanded(&self) -> bool` - Whether the group is currently expanded. A tracked read.
- `pub fn toggle(&self)` - Flips the expansion state inside the style's animation.
- `pub fn is_enabled(&self) -> bool` - False inside `.disabled(true)`. A tracked read.

## IntoDateBinding

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::IntoDateBinding;` | **Crate:** `elg-ui`
- **Summary:** What a DatePicker takes: a state or a binding of a Date or an Option<Date>, or a computed one or a closure, which it only shows.

```rust
pub trait IntoDateBinding
```

**Methods:**
- `fn into_date_binding(self) -> DateBinding`

## IntoDateBounds

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::IntoDateBounds;` | **Crate:** `elg-ui`
- **Summary:** What can say which days a DatePicker or a DateRangePicker offers: a range of dates such as today.., or a closure that returns one and follows the state it reads.

```rust
pub trait IntoDateBounds
```

**Methods:**
- `fn into_date_bounds(self) -> DateBounds`

## IntoDateRangeBinding

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::IntoDateRangeBinding;` | **Crate:** `elg-ui`
- **Summary:** What a DateRangePicker takes: a state or a binding of a DateRange, such as State<Option<RangeInclusive<Date>>>, or a computed one or a closure, which it only shows.

```rust
pub trait IntoDateRangeBinding
```

**Methods:**
- `fn into_date_range_binding(self) -> DateRangeBinding`

## IntoNumberBinding

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::IntoNumberBinding;` | **Crate:** `elg-ui`
- **Summary:** What a control that edits a number takes: a state or a binding of a number of any type, or a computed one or a closure, which it only shows.

```rust
pub trait IntoNumberBinding
```

**Methods:**
- `fn into_number_binding(self) -> NumberBinding`

## IntoNumberRangeBinding

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::IntoNumberRangeBinding;` | **Crate:** `elg-ui`
- **Summary:** What a control that edits a range takes: a state or a binding of a NumberRange of numbers of any type, or a computed one or a closure, which it only shows.

```rust
pub trait IntoNumberRangeBinding
```

**Methods:**
- `fn into_number_range_binding(self) -> NumberRangeBinding`

## Label

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Label;` | **Crate:** `elg-ui`
- **Summary:** A title with an icon in front of it.
- **`elg!` DSL:** `Label(impl IntoProp<String>, impl IntoImage)`

```rust
pub struct Label { /* private fields */ }
```

**Methods:**
- `pub fn new(title: impl IntoProp<String>, icon: Image) -> Self`

## Link

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Link;` | **Crate:** `elg-ui`
- **Summary:** A clickable link control: runs an action or opens a URL on click or Space/Enter while focused, and reports AccessRole::Link to assistive technologies.
- **`elg!` DSL:** `Link { children... }`, `Link()`, `Link(impl IntoLabel)`, `Link(impl IntoLabel, impl FnMut() + 'static)`

```rust
pub struct Link { /* private fields */ }
```

**Methods:**
- `pub fn new(label: impl IntoLabel, action: impl FnMut() + 'static) -> Self`
- `pub fn url(label: impl IntoLabel, url: impl Into<String>) -> Self` - Creates a link that opens `url` via the environment's `OpenUrlKey` handler, or `elg_platform::desktop::open_url` by default.
- `pub fn to<R: Routable>(label: impl IntoLabel, route: R) -> Self` - Creates a router link that navigates to typed `route` via the enclosing `Router`, exposing `LinkConfiguration::is_active` and the resolved URL for styling, accessibility, and modifier-click (new tab / new window).
- `pub fn to_path(label: impl IntoLabel, path: impl Into<UrlPath>) -> Self` - Creates a router link that navigates to an untyped application URL path (for example `"/settings?tab=audio"`).
- `pub fn label(self, label: impl IntoLabel) -> Self` - Replaces the label shown by the link.
- `pub fn action(self, action: impl FnMut() + 'static) -> Self` - Replaces the action run when the link is activated.
- `pub fn destination(self, url: impl Into<String>) -> Self` - Sets a destination URL to open when the link is activated, replacing any previous action.
- `pub fn route<R: Routable>(self, route: R) -> Self` - Sets a typed router destination, replacing any previous action.
- `pub fn section(self, section: bool) -> Self` - When `true` on a router link, it is active on the pages below its own as well: a link to `/projects` is on `/projects/42`. Every page is below `/`.
- `pub fn replace(self, replace: bool) -> Self` - When `true` on a router link, clicking replaces the current history entry instead of pushing a new one.
- `pub fn style(self, style: impl LinkStyle) -> Self` - Overrides the style of this link.

## LinkConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::LinkConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a LinkStyle draws a link from: its label and interaction state.

```rust
pub struct LinkConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn label(&self) -> View` - What the link shows.
- `pub fn is_pressed(&self) -> bool` - Pressed, with the pointer still over it.
- `pub fn is_hovered(&self) -> bool`
- `pub fn is_enabled(&self) -> bool` - False inside `.disabled(true)`.
- `pub fn is_focused(&self) -> bool` - Has keyboard focus.
- `pub fn is_active(&self) -> bool` - Whether the enclosing `Router` shows where this link leads: the path is the same, and what the link names of the query and the hash. A `section` link is active on the pages below as well. Always `false` for callback links, external URL links, or links outside any router. This is a tracked reactive read.
- `pub fn is_in_text(&self) -> bool` - Whether the link is in a `Text`, where it is part of what is written. A style that adds nothing around the `label` has it flow and wrap with the words around it; one that does makes the link one piece in its line.
- `pub fn url(&self) -> Option<String>` - Resolved destination URL of this link (external URL for `Link::url`, or the router's external URL including `base_path` / hash prefix for `Link::to`). `None` for plain callback links.

## Menu

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Menu;` | **Crate:** `elg-ui`
- **Summary:** A menu: items, one under the other, in a panel.
- **`elg!` DSL:** `Menu { children... }`, `Menu()`

```rust
pub struct Menu { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn child(self, item: impl IntoView) -> Self`
- `pub fn children(self, items: impl IntoIterator<Item = impl IntoView>) -> Self`
- `pub fn max_height(self, height: impl IntoProp<f32>) -> Self` - The items take no more height than this and scroll where they need more. What the style puts around them comes on top.
- `pub fn style(self, style: impl MenuStyle) -> Self` - Overrides the style of this menu.

## MenuBar

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MenuBar;` | **Crate:** `elg-ui`
- **Summary:** The menu bar of an app, shared by its windows.

```rust
pub struct MenuBar { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn set(&self, menus: Vec<MenuBarItem>)` - Gives the menus, which are added to the system's standard menus where it has them (macOS) unless they are turned off. The marks that were chosen so far are forgotten.
- `pub fn set_standard(&self, standard: bool)` - Whether the system's standard menus are shown, with the app's added to them: on macOS the app menu, File, Edit, View, Window and Help, which are there unless this turns them off; other systems have none. With them off, the app's menus are all there is, and none is none.
- `pub fn set_placement(&self, placement: MenuBarPlacement)` - Who shows the bar. A window that draws it does so from the start.
- `pub fn is_in_window(&self, system_shows: bool) -> bool` - Whether each window has the bar at its top, on a system that shows menus itself or not.
- `pub fn set_style(&self, style: impl MenuBarStyle)` - How the bar looks where it is drawn in a window. A bar that is there already keeps its look.
- `pub fn set_keymap(&self, keymap: &Keymap)` - The keymap whose keys are shown with the items that are for a command.
- `pub fn revision(&self) -> u64` - A number that changes when what is shown changes, the marks and the keys of the items included.
- `pub fn native_menus(&self) -> Vec<MenuEntry>` - The menus as they are shown, with the marks that choosing gave, for a system that shows them itself. Where the bar is not for the system there are none, but on macOS, which always has a bar, there are the standard ones.
- `pub fn current_source(&self) -> MenuSource` - The menus that the shown items came from.
- `pub fn for_window(&self) -> Self` - The same menus for a window that draws them, which is asked for what is chosen there.
- `pub fn native_source(&self) -> MenuSource` - The menus that `native_menus` came from.
- `pub fn take_requests(&self) -> Vec<MenuRequest>` - What is asked of the window or the app by what was chosen, since this was last called.
- `pub fn choose(&self, source: &MenuSource, id: u32)` - Chooses the item that has `id` in `source`, which is the menus it was shown from; an id is never looked for in menus that were given since, where it may be another item.
- `pub fn choose_shortcut(&self, shortcut: &KeyboardShortcut) -> bool` - Chooses the item of the shown menus that `shortcut` is for, or of those that the screen has beside them, which leaves to the app the keys that the app can have something else for. Gives whether there is one.
- `pub fn wrap(&self, content: View) -> View` - The bar for the top of a window, and `content` under it.

## MenuBarConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MenuBarConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a MenuBarStyle draws a bar from.

```rust
pub struct MenuBarConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn titles(&self) -> View` - The titles of the menus side by side. Each of them opens its menu.
- `pub fn is_placed(&self) -> bool` - The bar is a `MenuBarView` somewhere in a window, and not across its top.

## MenuBarItem

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MenuBarItem;` | **Crate:** `elg-ui`
- **Summary:** An item of the menu bar: a menu, with items in it, or one of those, or a separator.

```rust
pub struct MenuBarItem {
    pub title: String,
    pub action: Option<Rc<dyn Fn()>>,
    pub checked: Option<Prop<bool>>,
    pub toggled: Option<Rc<dyn Fn(bool)>>,
    pub enabled: Prop<bool>,
    pub shortcut: Option<KeyboardShortcut>,
    pub command: Option<Rc<str>>,
    pub role: MenuRole,
    pub submenu: Vec<MenuBarItem>,
}
```

**Fields:**
- `title: String`: Empty, with no role and no items: a separator. With a role, the title of the role.
- `action: Option<Rc<dyn Fn()>>`
- `checked: Option<Prop<bool>>`: An item with a check mark. Choosing turns a mark that is given as a plain value on or off; one that follows a state is as that says.
- `toggled: Option<Rc<dyn Fn(bool)>>`: Told the mark that choosing gave the item.
- `enabled: Prop<bool>`
- `shortcut: Option<KeyboardShortcut>`
- `command: Option<Rc<str>>`: The command of the keymap that choosing the item asks for.
- `role: MenuRole`
- `submenu: Vec<MenuBarItem>`

**Methods:**
- `pub fn new(title: impl Into<String>) -> Self`
- `pub fn separator() -> Self`
- `pub fn of_role(role: MenuRole) -> Self` - An item for a role, with its title and shortcut.
- `pub fn action(self, action: impl FnMut() + 'static) -> Self`
- `pub fn checked(self, checked: impl IntoProp<bool>) -> Self` - Gives the item a check mark, which is there while `checked` is true. Choosing the item turns a mark that is given as a plain value on or off. One that is given as a state or a closure follows that, and `toggled` or the action of the item changes it.
- `pub fn toggled(self, toggled: impl FnMut(bool) + 'static) -> Self`
- `pub fn enabled(self, enabled: impl IntoProp<bool>) -> Self` - Whether the item can be chosen: `.enabled(can_save)`. The menus follow a state or a closure while they are shown, and one that is open stays open.
- `pub fn shortcut(self, shortcut: KeyboardShortcut) -> Self`
- `pub fn command(self, command: impl Into<Rc<str>>) -> Self` - Asks for `command` as the keys do that the app's `Keymap` has for it: the views around the one with focus have it first, and then the app. The item shows the first of those keys, and no shortcut of its own.
- `pub fn role(self, role: MenuRole) -> Self`
- `pub fn submenu(self, items: impl IntoIterator<Item = MenuBarItem>) -> Self`

## MenuBarPlacement

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::MenuBarPlacement;` | **Crate:** `elg-ui`
- **Summary:** Who shows the menu bar of an app.

```rust
pub enum MenuBarPlacement {
    Automatic,
    Native,
    InWindow,
    Hidden,
}
```

**Variants:**
- `Automatic`: The system where it has menus of its own (macOS and Windows), and Elegance at the top of each window where it has none.
- `Native`: The system, and nobody where it has none.
- `InWindow`: Elegance, at the top of each window.
- `Hidden`: Nobody, unless the app has a `MenuBarView` somewhere in a window, which Elegance draws. The shortcuts of the items work either way.

## MenuBarTitleConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MenuBarTitleConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a MenuBarStyle draws the title of a menu from.

```rust
pub struct MenuBarTitleConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn label(&self) -> View` - The title, as a text.
- `pub fn is_open(&self) -> bool` - The menu is open.
- `pub fn is_hovered(&self) -> bool`
- `pub fn is_pressed(&self) -> bool`
- `pub fn is_focused(&self) -> bool` - Has keyboard focus.
- `pub fn is_enabled(&self) -> bool`

## MenuBarView

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MenuBarView;` | **Crate:** `elg-ui`
- **Summary:** The menu bar of the app at a place of its own in a window, as in a title bar that the app draws.
- **`elg!` DSL:** `MenuBarView()`

```rust
pub struct MenuBarView;
```

**Methods:**
- `pub fn new() -> Self`

## MenuConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MenuConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a MenuStyle draws a menu from.

```rust
pub struct MenuConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn items(&self) -> View` - The items of the menu, one under the other.

## MenuItem

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MenuItem;` | **Crate:** `elg-ui`
- **Summary:** An item of a menu: a label (text or any view) that runs an action when it is chosen, by a click, or by Enter or Space while it has focus.
- **`elg!` DSL:** `MenuItem { children... }`, `MenuItem()`, `MenuItem(impl IntoLabel, impl FnMut() + 'static)`

```rust
pub struct MenuItem { /* private fields */ }
```

**Methods:**
- `pub fn new(label: impl IntoLabel, action: impl FnMut() + 'static) -> Self`
- `pub fn label(self, label: impl IntoLabel) -> Self` - What it shows: a title or any view.
- `pub fn action(self, action: impl FnMut() + 'static) -> Self` - What it does when it is chosen.
- `pub fn shortcut(self, shortcut: impl IntoProp<String>) -> Self` - A hint at the end of the row, such as "Ctrl+R". It binds no keys.
- `pub fn destructive(self, destructive: impl IntoProp<bool>) -> Self` - Marks the item as destructive, colouring it in the colour of danger and setting `MenuItemDestructiveKey` for views inside its label.
- `pub fn image(self, image: Image) -> Self` - An icon in front, after the check mark if there is one: 16 points square, in the font of an icon of 15 points.
- `pub fn checked(self, checked: impl IntoProp<bool>) -> Self` - A check mark in front while `checked` is true.

## MenuItemConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MenuItemConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a MenuStyle draws a menu item from.

```rust
pub struct MenuItemConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn title(&self) -> View` - The label of the item: text or any view.
- `pub fn leading(&self) -> View` - What goes before the title, such as a check mark; the empty view if nothing does.
- `pub fn trailing(&self) -> View` - What goes after the title, such as a shortcut; the empty view if nothing does.
- `pub fn is_highlighted(&self) -> bool` - The pointer is over the item, or it has focus.
- `pub fn is_enabled(&self) -> bool`
- `pub fn is_destructive(&self) -> bool`

## MenuItemShown

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MenuItemShown;` | **Crate:** `elg-ui`
- **Summary:** An item as it is shown, with what the platform makes of it.

```rust
pub struct MenuItemShown {
    pub id: u32,
    pub title: String,
    pub separator: bool,
    pub enabled: bool,
    pub checked: Option<bool>,
    pub shortcut: Option<KeyboardShortcut>,
    pub keys: Option<KeySequence>,
    pub command: Option<Rc<str>>,
    pub role: MenuRole,
    pub submenu: Vec<MenuItemShown>,
    pub source: Option<MenuSource>,
}
```

**Fields:**
- `id: u32`: Where it is in the menus the app gave, counting from 1 in a walk that goes down into each item before the next; 0 for separators and for menus that were added.
- `title: String`
- `separator: bool`
- `enabled: bool`
- `checked: Option<bool>`
- `shortcut: Option<KeyboardShortcut>`: The shortcut that chooses the item. One that is for a command has none: its keys are the keymap's.
- `keys: Option<KeySequence>`: The keys that are shown with the item.
- `command: Option<Rc<str>>`
- `role: MenuRole`
- `submenu: Vec<MenuItemShown>`
- `source: Option<MenuSource>`: The menus it was shown from, in which its id is that of its item.

## MenuOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MenuOptions;` | **Crate:** `elg-ui`
- **Summary:** How a menu that opens near a view is shown.

```rust
pub struct MenuOptions {
    pub placement: FloatingPlacement,
    pub at: Option<Prop<Rect>>,
    pub dismiss: FloatingDismiss,
    pub motion: Option<PopupMotion>,
    pub style: Option<AnyMenuStyle>,
}
```

**Fields:**
- `placement: FloatingPlacement`: Below the view, a little away from it, and above it when there is no room.
- `at: Option<Prop<Rect>>`: The place in the view that it is near instead of all of it.
- `dismiss: FloatingDismiss`: What closes the menu, besides choosing an item.
- `motion: Option<PopupMotion>`: How the menu comes and goes; with none, what the menu style says.
- `style: Option<AnyMenuStyle>`: Optional style override for this menu; unset inherits `MenuStyleKey`.

**Methods:**
- `pub fn placement( self, placement: impl FnOnce(FloatingPlacement) -> FloatingPlacement, ) -> Self` - Where it goes, as `placement` changes the placement it has.
- `pub fn edge(self, edge: impl Into<FloatingEdge>) -> Self` - The side of the view it is on.
- `pub fn alignment(self, alignment: impl Into<FloatingAlignment>) -> Self` - How it lines up with the view along that side.
- `pub fn overflow(self, overflow: impl Into<FloatingOverflow>) -> Self` - What it does when the room on that side runs out while it is open.
- `pub fn spacing(self, spacing: impl Number) -> Self` - The space between it and the view, in points.
- `pub fn offset(self, offset: impl Into<Point>) -> Self` - How far it is moved after it was placed, in points.
- `pub fn at(self, at: impl IntoProp<Rect>) -> Self` - The place in the view that it is near instead of all of it, from the top left corner of the view. It goes with a place that moves while it is open.
- `pub fn dismiss(self, dismiss: impl Into<FloatingDismiss>) -> Self` - What closes it, besides choosing an item. Where a press outside does not, the rest of the window stays usable while it is open.
- `pub fn motion(self, motion: PopupMotion) -> Self` - What it does as it comes and goes.
- `pub fn style(self, style: impl MenuStyle) -> Self` - Overrides the style of this menu.

## MenuRequest

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::MenuRequest;` | **Crate:** `elg-ui`
- **Summary:** What a chosen item asks of the window or the app, beyond what it does by its own action.

```rust
pub enum MenuRequest {
    Quit,
    Minimize,
    Zoom,
    CloseWindow,
    Key(KeyboardShortcut),
    Command(Rc<str>),
}
```

**Variants:**
- `Quit`
- `Minimize`
- `Zoom`
- `CloseWindow`
- `Key(KeyboardShortcut)`: The key to give the view with focus.
- `Command(Rc<str>)`: The command to do.

## MenuRole

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::MenuRole;` | **Crate:** `elg-ui`
- **Summary:** What a menu item is for, which gives it a title, a shortcut and something to do where it has none of its own.

```rust
pub enum MenuRole {
    None,
    App,
    Window,
    Help,
    About,
    Settings,
    Quit,
    Hide,
    HideOthers,
    ShowAll,
    Undo,
    Redo,
    Cut,
    Copy,
    Paste,
    SelectAll,
    Minimize,
    Zoom,
    ToggleFullscreen,
    Services,
    CloseWindow,
    BringAllToFront,
}
```

**Variants:**
- `None`
- `App`
- `Window`
- `Help`
- `About`
- `Settings`
- `Quit`
- `Hide`
- `HideOthers`
- `ShowAll`
- `Undo`
- `Redo`
- `Cut`
- `Copy`
- `Paste`
- `SelectAll`
- `Minimize`
- `Zoom`
- `ToggleFullscreen`
- `Services`: The menu that the system fills with the services that take what is selected (macOS).
- `CloseWindow`
- `BringAllToFront`

## MenuSource

- **Kind:** `type` | **Import:** `use eleganceui::prelude::MenuSource;` | **Crate:** `elg-ui`
- **Summary:** The menus an app gave, shared by the items that came from them.

```rust
pub type MenuSource = Rc<Vec<MenuBarItem>>;
```

## NumberBinding

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::NumberBinding;` | **Crate:** `elg-ui`
- **Summary:** A number of any type that a control edits, as one of f64.

```rust
pub struct NumberBinding { /* private fields */ }
```

## NumberInput

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::NumberInput;` | **Crate:** `elg-ui`
- **Summary:** A number that is typed, stepped with the arrows or Up and Down (Shift for ten steps), or scrubbed by dragging sideways on it while it is not being edited.
- **`elg!` DSL:** `NumberInput(impl IntoNumberBinding)`

```rust
pub struct NumberInput { /* private fields */ }
```

**Methods:**
- `pub fn new(value: impl IntoNumberBinding) -> Self` - A number input of a number of any type: `NumberInput(count)`. One of a whole number is set to whole numbers only, and shows no decimals.
- `pub fn min(self, min: impl IntoProp<f64>) -> Self` - The smallest number; there is none by default.
- `pub fn max(self, max: impl IntoProp<f64>) -> Self` - The largest number; there is none by default.
- `pub fn step(self, step: impl IntoProp<f64>) -> Self` - What the arrows, Up and Down (Shift for ten), and each few points scrubbed change it by; 1 by default.
- `pub fn decimals(self, decimals: impl IntoProp<i32>) -> Self` - The digits after the point; -1, the default, for as many as the number needs, up to 6.
- `pub fn format( self, format: impl Fn(f64) -> String + 'static, parse: impl Fn(&str) -> Option<f64> + 'static, ) -> Self` - The text of a number, and the number of a text (none for what is not one), for units for example.
- `pub fn formatter(self, format: impl Fn(f64) -> String + 'static) -> Self` - The text of a number, and the default way of reading a text back as a number: for a field that shows a number its own way and takes plain numbers.
- `pub fn parser(self, parse: impl Fn(&str) -> Option<f64> + 'static) -> Self` - The number of a text (none for what is not one), and the default way of writing a number: for a field that takes more than plain numbers and shows them as it does by default.
- `pub fn live(self, live: impl IntoProp<bool>) -> Self` - Applies each valid number in range as it is typed, and not when the field is left.
- `pub fn mixed(self, mixed: impl IntoProp<bool>) -> Self` - The number stands for several that differ, as the widths of all that is selected: it shows a dash, and a number that is typed is set, one that the value has already too. Until then there is no number to step or scrub from.
- `pub fn shows_buttons(self, shows: impl IntoProp<bool>) -> Self` - Whether the style shows the buttons of the steps; they are by default.
- `pub fn scrubs(self, scrubs: impl IntoProp<bool>) -> Self` - Whether dragging sideways on the field, while it is not being edited, changes the number; it does by default. A press that does not drag edits it.
- `pub fn style(self, style: impl NumberInputStyle) -> Self` - Overrides the style of this number input.

## NumberInputConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::NumberInputConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a NumberInputStyle draws a number input from: the field with the number, the two steps, and the state.

```rust
pub struct NumberInputConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn field(&self) -> View` - The text of the number, which a style places.
- `pub fn increment(&self)` - Steps the number up by one step.
- `pub fn decrement(&self)` - Steps it down.
- `pub fn can_increment(&self) -> bool` - Whether it is below the largest number. A tracked read.
- `pub fn can_decrement(&self) -> bool`
- `pub fn shows_buttons(&self) -> bool` - Whether the app wants the buttons of the steps shown.
- `pub fn is_mixed(&self) -> bool` - Whether it stands for several numbers that differ.
- `pub fn is_focused(&self) -> bool`
- `pub fn is_hovered(&self) -> bool`
- `pub fn is_enabled(&self) -> bool`

## NumberRange

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::NumberRange;` | **Crate:** `elg-ui`
- **Summary:** What holds the two ends of a range: a RangeInclusive, or a pair of the lowest and the highest.

```rust
pub trait NumberRange: Clone + 'static
```

**Methods:**
- `fn between(low: Self::Number, high: Self::Number) -> Self`
- `fn ends(&self) -> (Self::Number, Self::Number)`

## NumberRangeBinding

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::NumberRangeBinding;` | **Crate:** `elg-ui`
- **Summary:** The two ends of a range of numbers of any type that a control edits.

```rust
pub struct NumberRangeBinding { /* private fields */ }
```

## ParseDateError

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ParseDateError;` | **Crate:** `elg-core`
- **Summary:** A text that is not a day as Date writes it.

```rust
pub struct ParseDateError;
```

## Picker

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Picker;` | **Crate:** `elg-ui`
- **Summary:** One of several options.
- **`elg!` DSL:** `Picker(impl IntoBinding<T>, impl IntoIterator<Item = (T, L)>)`

```rust
pub struct Picker<T: 'static> { /* private fields */ }
```

**Methods:**
- `pub fn new<L: IntoLabel>( selection: impl IntoBinding<T>, options: impl IntoIterator<Item = (T, L)>, ) -> Self` - A picker of `options`, each a value and its label: a title, or any view.
- `pub fn style(self, style: impl PickerStyle) -> Self` - Overrides the style of this picker.

## PickerConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PickerConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a PickerStyle draws from: the labels of the options, which one is chosen, choosing one, and whether the picker is enabled.

```rust
pub struct PickerConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn labels(&self) -> &[View]` - The labels of the options, in order: texts or any views.
- `pub fn selected(&self) -> Option<usize>` - The index of the chosen option, or none while the value matches no option. A tracked read.
- `pub fn select(&self, index: usize)` - Chooses the option at `index`. An index past the last option chooses nothing.
- `pub fn is_enabled(&self) -> bool` - False inside `.disabled(true)`. A tracked read.

## PopoverConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PopoverConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a PopoverStyle draws a popover from.

```rust
pub struct PopoverConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn content(&self) -> View` - What the popover shows.
- `pub fn is_padded(&self) -> bool` - Whether the content has space around it. A tracked read.

## PopoverOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PopoverOptions;` | **Crate:** `elg-ui`
- **Summary:** How a popover is shown.

```rust
pub struct PopoverOptions {
    pub placement: FloatingPlacement,
    pub at: Option<Prop<Rect>>,
    pub boundary: FloatingBoundary,
    pub frame: FrameOptions,
    pub padded: Prop<bool>,
    pub dismiss: FloatingDismiss,
    pub motion: Option<PopupMotion>,
    pub style: Option<AnyPopoverStyle>,
}
```

**Fields:**
- `placement: FloatingPlacement`: Below the view, centred on it, and the opposite side when there is no room.
- `at: Option<Prop<Rect>>`: The place in the view that it is near instead of all of it.
- `boundary: FloatingBoundary`
- `frame: FrameOptions`: How large the content is, without the space around it.
- `padded: Prop<bool>`: Whether the content has space around it.
- `dismiss: FloatingDismiss`: What closes it, besides the app.
- `motion: Option<PopupMotion>`: What it does as it comes and goes; unset, what the style says, and `PopupMotion::none()` for none whatever the style says.
- `style: Option<AnyPopoverStyle>`: Optional style override for this popover; unset inherits `PopoverStyleKey`.

**Methods:**
- `pub fn placement( self, placement: impl FnOnce(FloatingPlacement) -> FloatingPlacement, ) -> Self` - Where it goes, as `placement` changes the placement it has.
- `pub fn edge(self, edge: impl Into<FloatingEdge>) -> Self` - The side of the view it is on.
- `pub fn alignment(self, alignment: impl Into<FloatingAlignment>) -> Self` - How it lines up with the view along that side.
- `pub fn overflow(self, overflow: impl Into<FloatingOverflow>) -> Self` - What it does when the room on that side runs out while it is open.
- `pub fn spacing(self, spacing: impl Number) -> Self` - The space between it and the view, in points.
- `pub fn offset(self, offset: impl Into<Point>) -> Self` - How far it is moved after it was placed, in points.
- `pub fn position(self, position: impl Into<Point>) -> Self` - Where its top leading corner is, in the view's coordinates, instead of at a side.
- `pub fn at(self, at: impl IntoProp<Rect>) -> Self` - The place in the view that it is near instead of all of it, from the top left corner of the view. It goes with a place that moves while it is open.
- `pub fn boundary(self, boundary: impl Into<FloatingBoundary>) -> Self` - Where it is drawn and kept within.
- `pub fn dismiss(self, dismiss: impl Into<FloatingDismiss>) -> Self` - What closes it. Where a press outside does not, the rest of the window stays usable while it is open.
- `pub fn motion(self, motion: PopupMotion) -> Self` - What it does as it comes and goes.
- `pub fn padded(self, padded: impl IntoProp<bool>) -> Self` - Whether the content has space around it.
- `pub fn style(self, style: impl PopoverStyle) -> Self` - Overrides the style of this popover.
- `pub fn width(self, width: impl IntoProp<Length>) -> Self` - How wide what it shows is, as in `frame`. What the style puts around that comes on top, for this and the others.
- `pub fn min_width(self, width: impl IntoProp<f32>) -> Self` - What it shows is at least this wide.
- `pub fn max_width(self, width: impl IntoProp<f32>) -> Self` - What it shows is at most this wide.
- `pub fn height(self, height: impl IntoProp<Length>) -> Self` - How high what it shows is, as in `frame`.
- `pub fn min_height(self, height: impl IntoProp<f32>) -> Self` - What it shows is at least this high.
- `pub fn max_height(self, height: impl IntoProp<f32>) -> Self` - What it shows is at most this high.

## Progress

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Progress;` | **Crate:** `elg-ui`
- **Summary:** How far along something is, or that it is busy.
- **`elg!` DSL:** `Progress()`, `Progress(impl IntoProp<f32>)`

```rust
pub struct Progress { /* private fields */ }
```

**Methods:**
- `pub fn new(fraction: impl IntoProp<f32>) -> Self` - A progress that is `fraction` of the way, from 0 to 1.
- `pub fn optional(fraction: impl IntoProp<Option<f32>>) -> Self` - A progress that is `fraction` of the way, or busy while that is none.
- `pub fn indeterminate() -> Self` - A progress that shows activity of unknown length.
- `pub fn style(self, style: impl ProgressStyle) -> Self` - Overrides the style of this progress indicator.

## ProgressConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ProgressConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a ProgressStyle draws from.

```rust
pub struct ProgressConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn fraction(&self) -> Option<f32>` - How far along it is, from 0 to 1; none while that is not known. A tracked read.
- `pub fn fraction_prop(&self) -> Prop<Option<f32>>` - The fraction as a prop, to give to what draws it.

## RangeSlider

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::RangeSlider;` | **Crate:** `elg-ui`
- **Summary:** A slider of two numbers, with a thumb for each: a RangeInclusive or a pair of numbers of any type.
- **`elg!` DSL:** `RangeSlider(impl IntoNumberRangeBinding)`

```rust
pub struct RangeSlider { /* private fields */ }
```

**Methods:**
- `pub fn new(range: impl IntoNumberRangeBinding) -> Self` - A range slider of a `RangeInclusive` or a pair of numbers of any type, from 0 to 1.
- `pub fn axis(self, axis: impl Into<Axis>) -> Self` - The direction it goes in; a vertical one has its smallest value at the bottom.
- `pub fn min(self, min: impl IntoProp<f64>) -> Self` - The value at the leading end, or at the bottom (defaults to `0.0`).
- `pub fn max(self, max: impl IntoProp<f64>) -> Self` - The value at the trailing end, or at the top (defaults to `1.0`).
- `pub fn step(self, step: impl IntoProp<f64>) -> Self` - The distance between the values it can take; 0 for any, which is 1 for whole numbers.
- `pub fn min_distance(self, distance: impl IntoProp<f64>) -> Self` - Minimum allowed gap between low and high values (defaults to `0.0`), which is rounded up for whole numbers.
- `pub fn on_editing_changed(self, action: impl FnMut(bool) + 'static) -> Self` - Called with `true` when dragging begins and `false` when it ends.
- `pub fn style(self, style: impl RangeSliderStyle) -> Self` - Overrides the style of this range slider.

## RangeSliderConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::RangeSliderConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a RangeSliderStyle draws its track, active fill, and thumbs from.

```rust
pub struct RangeSliderConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn low_fraction(&self) -> f32` - Leading thumb position in `0.0..=1.0`. A tracked read.
- `pub fn high_fraction(&self) -> f32` - Trailing thumb position in `0.0..=1.0`. A tracked read.
- `pub fn axis(&self) -> Axis` - The direction of the slider: from left to right, or from the bottom to the top.
- `pub fn active_thumb(&self) -> RangeThumb` - Which thumb currently owns keyboard/drag focus. A tracked read.
- `pub fn is_thumb_pressed(&self, thumb: RangeThumb) -> bool` - Whether `thumb` is currently being dragged. A tracked read.
- `pub fn is_pressed(&self) -> bool`
- `pub fn is_hovered(&self) -> bool`
- `pub fn is_focused(&self) -> bool`
- `pub fn is_enabled(&self) -> bool`

## RangeThumb

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::RangeThumb;` | **Crate:** `elg-ui`
- **Summary:** Which thumb of a RangeSlider is being interacted with.

```rust
pub enum RangeThumb {
    Low,
    High,
}
```

**Variants:**
- `Low`
- `High`

## RowConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::RowConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a style of rows draws a row from: its content, and its state.

```rust
pub struct RowConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn content(&self) -> View` - What the item of the list is.
- `pub fn axis(&self) -> Axis` - The axis of the stack: rows usually span across it.
- `pub fn is_selected(&self) -> bool`
- `pub fn is_hovered(&self) -> bool`
- `pub fn is_focused(&self) -> bool` - The row that keys act on, while the stack has keyboard focus.
- `pub fn is_enabled(&self) -> bool` - False inside `.disabled(true)`.

## SelectionController

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::SelectionController;` | **Crate:** `elg-ui`
- **Summary:** Connects a selectable stack (via SelectionOptions::controller) with a TextField or TextArea (via TextField::selection_controller or TextArea::selection_controller).

```rust
pub struct SelectionController { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self` - Creates an unbound controller to pass to a selectable stack and a text field.
- `pub fn is_attached(&self) -> bool` - Whether a mounted selectable stack is currently attached to this controller.
- `pub fn handle_key(&self, event: &KeyEvent) -> bool` - Routes Up, Down, Page Up, Page Down, and Enter to the attached selectable list. Returns `true` if the list consumed the key.
- `pub fn reveal_selected(&self)` - Scrolls the attached list's active or selected row into view, if any.

## SheetConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::SheetConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a SheetStyle draws a sheet from.

```rust
pub struct SheetConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn content(&self) -> View` - The content presented inside the sheet.
- `pub fn is_padded(&self) -> bool` - Whether the sheet wants standard inner padding. A tracked read.
- `pub fn dismiss_on_scrim(&self) -> bool` - Whether clicking outside the sheet card should dismiss it.
- `pub fn scrim(&self) -> Option<Color>` - Optional caller-provided scrim color override.
- `pub fn dismiss(&self)` - Dismisses the sheet by setting its presentation binding to `false`.

## SheetInFront

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::SheetInFront;` | **Crate:** `elg-ui`
- **Summary:** A sheet or an alert in front of what floated in its window before it opened.

```rust
pub struct SheetInFront {
    pub sheet: u64,
    pub leaving: bool,
}
```

**Fields:**
- `sheet: u64`: Its name in the layer, for `Inlay::under`.
- `leaving: bool`: It is closed, and drawn until its motion is over: nothing is its own any more.

## SheetOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::SheetOptions;` | **Crate:** `elg-ui`
- **Summary:** Options controlling how a modal sheet behaves and looks.

```rust
pub struct SheetOptions {
    pub dismiss_on_scrim: bool,
    pub dismiss_on_escape: bool,
    pub frame: FrameOptions,
    pub padded: Prop<bool>,
    pub scrim: Option<Color>,
    pub motion: Option<PopupMotion>,
    pub style: Option<AnySheetStyle>,
}
```

**Fields:**
- `dismiss_on_scrim: bool`: Whether clicking the dimmed backdrop outside the sheet closes it (default `true`).
- `dismiss_on_escape: bool`: Whether pressing Escape closes the sheet (default `true`).
- `frame: FrameOptions`: How large the content is, without the space around it.
- `padded: Prop<bool>`: Whether the default style adds inner padding around the sheet's content (default `true`).
- `scrim: Option<Color>`: Override color for the backdrop scrim, or `None` for the style default.
- `motion: Option<PopupMotion>`: Enter/exit motion; unset uses the style's default, and `PopupMotion::none()` disables it.
- `style: Option<AnySheetStyle>`: Optional style override for this sheet; unset inherits `SheetStyleKey`.

**Methods:**
- `pub fn dismiss_on_scrim(self, dismiss: bool) -> Self` - Whether clicking the dimmed backdrop closes the sheet.
- `pub fn dismiss_on_escape(self, dismiss: bool) -> Self` - Whether pressing Escape closes the sheet.
- `pub fn padded(self, padded: impl IntoProp<bool>) -> Self` - Whether the sheet style pads its content.
- `pub fn scrim(self, color: impl Into<Color>) -> Self` - Sets a custom backdrop scrim color.
- `pub fn motion(self, motion: PopupMotion) -> Self` - Sets the sheet's enter/exit motion.
- `pub fn style(self, style: impl SheetStyle) -> Self` - Overrides the style of this sheet.
- `pub fn width(self, width: impl IntoProp<Length>) -> Self` - How wide what it shows is, as in `frame`. What the style puts around that comes on top, for this and the others.
- `pub fn min_width(self, width: impl IntoProp<f32>) -> Self` - What it shows is at least this wide.
- `pub fn max_width(self, width: impl IntoProp<f32>) -> Self` - What it shows is at most this wide.
- `pub fn height(self, height: impl IntoProp<Length>) -> Self` - How high what it shows is, as in `frame`.
- `pub fn min_height(self, height: impl IntoProp<f32>) -> Self` - What it shows is at least this high.
- `pub fn max_height(self, height: impl IntoProp<f32>) -> Self` - What it shows is at most this high.

## Slider

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Slider;` | **Crate:** `elg-ui`
- **Summary:** A value in a range, picked by dragging a thumb along a track, or with the arrow keys, Page Up and Page Down, Home and End while it has focus.
- **`elg!` DSL:** `Slider(impl IntoNumberBinding)`

```rust
pub struct Slider { /* private fields */ }
```

**Methods:**
- `pub fn new(value: impl IntoNumberBinding) -> Self` - A slider of a number of any type, from 0 to 1.
- `pub fn axis(self, axis: impl Into<Axis>) -> Self` - The direction it goes in; a vertical one has its smallest value at the bottom.
- `pub fn min(self, min: impl IntoProp<f64>) -> Self` - The value at the leading end, or at the bottom.
- `pub fn max(self, max: impl IntoProp<f64>) -> Self` - The value at the trailing end, or at the top; one that is not above the smallest is the smallest plus 1.
- `pub fn step(self, step: impl IntoProp<f64>) -> Self` - The distance between the values it can take; 0 for any, which is 1 for a whole number.
- `pub fn on_editing_changed(self, action: impl FnMut(bool) + 'static) -> Self` - Called with true when a drag starts and with false when it ends, for example to do what is costly only once.
- `pub fn style(self, style: impl SliderStyle) -> Self` - Overrides the style of this slider.

## SliderConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::SliderConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a SliderStyle draws its parts from: where the value is and the state of the slider.

```rust
pub struct SliderConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn fraction(&self) -> f32` - Where the value is between the smallest and the largest, from 0 to 1.
- `pub fn axis(&self) -> Axis` - The direction of the slider: from left to right, or from the bottom to the top.
- `pub fn is_pressed(&self) -> bool` - Being dragged.
- `pub fn is_hovered(&self) -> bool`
- `pub fn is_enabled(&self) -> bool` - False inside `.disabled(true)`.
- `pub fn is_focused(&self) -> bool` - Has keyboard focus.

## SortOrder

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::SortOrder;` | **Crate:** `elg-ui`
- **Summary:** Column sort direction.

```rust
pub enum SortOrder {
    Ascending,
    Descending,
}
```

**Variants:**
- `Ascending`
- `Descending`

**Methods:**
- `pub fn toggled(self) -> Self` - Returns the opposite direction.

## Stepper

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Stepper;` | **Crate:** `elg-ui`
- **Summary:** A discrete increment/decrement control bound to a numeric value.
- **`elg!` DSL:** `Stepper(impl IntoNumberBinding)`, `Stepper(impl IntoLabel, impl IntoNumberBinding)`

```rust
pub struct Stepper { /* private fields */ }
```

**Methods:**
- `pub fn new(value: impl IntoNumberBinding) -> Self` - A stepper of a number of any type, without a label.
- `pub fn label(self, label: impl IntoLabel) -> Self` - Sets the label shown beside the stepper buttons.
- `pub fn min(self, min: impl Number) -> Self` - Sets the lower bound.
- `pub fn max(self, max: impl Number) -> Self` - Sets the upper bound.
- `pub fn range(self, range: RangeInclusive<impl Number>) -> Self` - Sets both minimum and maximum bounds from an inclusive range.
- `pub fn step(self, step: impl Number) -> Self` - Sets the increment/decrement amount (defaults to `1.0`), which is at least 1 for whole numbers.
- `pub fn wrap(self, wrap: bool) -> Self` - When true (and both `min` and `max` are set), stepping past one end wraps to the other. A number without negatives has 0 as its `min` when no other is set.
- `pub fn style(self, style: impl StepperStyle) -> Self` - Overrides the style of this stepper.

## StepperConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::StepperConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a StepperStyle draws a stepper from: its optional label, step actions, and bounds availability.

```rust
pub struct StepperConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn label(&self) -> Option<View>` - The optional label beside the step buttons.
- `pub fn increment(&self)` - Increases the value by one step.
- `pub fn decrement(&self)` - Decreases the value by one step.
- `pub fn can_increment(&self) -> bool` - Whether incrementing is currently allowed. A tracked read.
- `pub fn can_decrement(&self) -> bool` - Whether decrementing is currently allowed. A tracked read.
- `pub fn is_enabled(&self) -> bool` - False inside `.disabled(true)`. A tracked read.

## Submenu

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Submenu;` | **Crate:** `elg-ui`
- **Summary:** A row of a menu that opens a menu beside it: by a click, Enter, Space or Right, or after the pointer rests on it.
- **`elg!` DSL:** `Submenu(impl IntoLabel, impl Fn() -> V + 'static)`

```rust
pub struct Submenu { /* private fields */ }
```

**Methods:**
- `pub fn new(label: impl IntoLabel, menu: impl Fn() -> View + 'static) -> Self`

## Tab

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Tab;` | **Crate:** `elg-ui`
- **Summary:** A tab of a TabView: a value of its selection, a label, and the content that is shown while it is selected.
- **`elg!` DSL:** `Tab { children... }`, `Tab(impl PartialEq + 'static, impl IntoLabel)`

```rust
pub struct Tab<T: 'static> { /* private fields */ }
```

**Methods:**
- `pub fn new(value: T, label: impl IntoLabel) -> Self`
- `pub fn content(self, content: impl IntoView) -> Self` - Sets the content shown while this tab is selected.
- `pub fn on_close(self, close: impl FnMut() + 'static) -> Self` - What closes the tab (see `TabItem::on_close`).
- `pub fn style(self, style: impl TabStyle) -> Self` - Overrides the style of the bar for this tab.

## TabBar

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TabBar;` | **Crate:** `elg-ui`
- **Summary:** A bar of tabs over a selection.
- **`elg!` DSL:** `TabBar { children... }`, `TabBar(impl IntoBinding<T>)`, `TabBar()`

```rust
pub struct TabBar<T: 'static = ()> { /* private fields */ }
```

**Methods:**
- `pub fn of_routes() -> Self` - A bar of tabs that go to routes (`TabItem::to`).
- `pub fn new(selection: impl IntoBinding<T>) -> Self`
- `pub fn placement(self, placement: impl Into<TabPlacement>) -> Self` - The side of the content that the bar is on: tabs are side by side at the top and the bottom, and one below the other at the sides.
- `pub fn spacing(self, spacing: impl Number) -> Self` - The gap between what is in the bar.
- `pub fn min_tab_width(self, width: impl IntoProp<f32>) -> Self` - No tab is less wide than this; its label is in the middle of what is over.
- `pub fn max_tab_width(self, width: impl IntoProp<f32>) -> Self` - No tab is wider than this; a label that does not fit is cut off with an ellipsis.
- `pub fn fit(self, fit: impl Into<ScrollFit>) -> Self` - How the bar and what is in it share the room along it. By default (`ScrollFit::Hug`) it is only as long as what is in it; with `ScrollFit::Fill` it takes all that it is offered, also without a spacer.
- `pub fn item(self, item: impl IntoView) -> Self` - Appends a view: a tab, or anything that goes among them.
- `pub fn items(self, items: impl IntoIterator<Item = View>) -> Self` - Appends views: tabs, and anything that goes among them.
- `pub fn style(self, style: impl TabStyle) -> Self` - Overrides the style of the tabs and their bar.

## TabBarConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TabBarConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a TabStyle draws the bar from.

```rust
pub struct TabBarConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn tabs(&self) -> View` - The tabs and what is among them, which scroll where they are out of room.
- `pub fn placement(&self) -> TabPlacement` - The side of the content that the bar is on.
- `pub fn selected_id(&self) -> Option<ItemKey>` - The `id` of the selected tab. A tracked read.

## TabConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TabConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a TabStyle draws one tab from: its label, and its state.

```rust
pub struct TabConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn label(&self) -> View` - What the tab shows.
- `pub fn id(&self) -> ItemKey` - What tells the tab from every other, for `matched_geometry`; `TabBarConfiguration::selected_id` says that of the selected one.
- `pub fn is_selected(&self) -> bool` - Whether it is the selected one of its bar.
- `pub fn is_pressed(&self) -> bool` - Pressed, with the pointer still over it.
- `pub fn is_hovered(&self) -> bool`
- `pub fn is_focused(&self) -> bool` - Has keyboard focus.
- `pub fn is_enabled(&self) -> bool` - False inside `.disabled(true)`.
- `pub fn placement(&self) -> TabPlacement` - The side of the content that the bar is on.
- `pub fn is_limited(&self) -> bool` - Whether the bar says how wide its tabs can be. The body is offered the width that the tab comes to then, and has to fill it; what it is drawn from has its own width otherwise.
- `pub fn select(&self)` - Selects the tab, as a press on it does.
- `pub fn is_closable(&self) -> bool` - Whether the tab has an `on_close`.
- `pub fn close(&self)` - Does what closes the tab, if it can be closed: what a button for it does.

## TabItem

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TabItem;` | **Crate:** `elg-ui`
- **Summary:** A tab of a TabBar that stands for a value of its selection, or for a route of the router that the bar is in.
- **`elg!` DSL:** `TabItem { children... }`, `TabItem(impl PartialEq + 'static)`, `TabItem()`

```rust
pub struct TabItem { /* private fields */ }
```

**Methods:**
- `pub fn new<T: PartialEq + 'static>(value: T) -> Self`
- `pub fn to<R: Routable>(self, route: R) -> Self` - Has the tab go to `route`, as a `Link` does: it is selected while the router shows the route or a page below it, unless another tab of the bar is closer.
- `pub fn path(self, path: impl Into<UrlPath>) -> Self` - Has the tab go to a URL of the router, such as `"/settings?tab=audio"`.
- `pub fn replace(self, replace: bool) -> Self` - Whether a tab that goes to a route takes the place of the current history entry, for Back not to go through the tabs.
- `pub fn label(self, label: impl IntoLabel) -> Self` - What the tab shows: a title or any view.
- `pub fn on_close(self, close: impl FnMut() + 'static) -> Self` - What closes the tab, for one that can be closed: a middle click on it does it, and Delete while it has focus. The tab goes away when it is no longer among those of the bar. A style may draw a button for it (`TabConfiguration::is_closable`), as `CardTabStyle` does.
- `pub fn style(self, style: impl TabStyle) -> Self` - Overrides the style of the bar for this tab.

## Table

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Table;` | **Crate:** `elg-ui`
- **Summary:** A virtualized multi-column data table with sortable and resizable columns.
- **`elg!` DSL:** `Table { children... }`, `Table(impl IntoProp<Vec<T>>, impl Fn(&T) -> K + 'static)`

```rust
pub struct Table<T: Clone + PartialEq + 'static> { /* private fields */ }
```

**Methods:**
- `pub fn new<K: IntoItemKey>( items: impl IntoProp<Vec<T>>, id: impl Fn(&T) -> K + 'static, ) -> Self`
- `pub fn column(self, column: TableColumn<T>) -> Self` - Appends a `TableColumn`.
- `pub fn columns(self, views: impl IntoIterator<Item = View>) -> Self` - Extracts `TableColumn` children placed in a `Table(...) { ... }` block.
- `pub fn sort(self, sort: impl IntoBinding<Option<TableSort>>) -> Self` - Binds the active sort column and direction externally.
- `pub fn selection<S: Selection + Clone + 'static>(self, selection: S) -> Self` - Connects row selection (single `State<Option<K>>` or multi `State<BTreeSet<K>>`).
- `pub fn row_height(self, height: impl Number) -> Self` - Sets an explicit row height in points; unset sizes rows to their content.
- `pub fn separators(self, show: bool) -> Self` - Whether subtle horizontal hairlines are drawn between rows (default `true`).
- `pub fn style(self, style: impl TableStyle) -> Self` - Overrides the style of this table.

## TableColumn

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TableColumn;` | **Crate:** `elg-ui`
- **Summary:** One column specification of a Table.
- **`elg!` DSL:** `TableColumn(impl IntoLabel, impl Fn(&T) -> V + 'static)`

```rust
pub struct TableColumn<T: 'static> { /* private fields */ }
```

**Methods:**
- `pub fn new<V: IntoView>(title: impl IntoLabel, cell: impl Fn(&T) -> V + 'static) -> Self` - A column with a title, or any view in its header, and `cell` for each row.
- `pub fn width(self, width: impl IntoProp<Length>) -> Self` - How wide the column is until it is dragged: a number, `.fraction(0.5)` of the table, or `.fill`, the default, for an even share of what the other columns leave. `.hug` and `.ideal` come to its least width: a table does not make the rows that are out of sight, so nothing says how wide they would like to be.
- `pub fn min_width(self, width: impl IntoProp<f32>) -> Self` - No less wide than this, also when it is dragged: `48` unless set, and at least `24`.
- `pub fn max_width(self, width: impl IntoProp<f32>) -> Self` - No wider than this, also when it is dragged.
- `pub fn alignment(self, alignment: impl Into<HorizontalAlignment>) -> Self` - Horizontal alignment of header and cell contents within this column.
- `pub fn resizable(self, resizable: bool) -> Self` - Whether dragging this column's trailing header divider resizes it (default `true`).
- `pub fn sort_by(self, compare: impl Fn(&T, &T) -> Ordering + 'static) -> Self` - Enables clicking this column's header to sort rows using `compare`.

## TableConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TableConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a TableStyle draws a table from: the sticky header bar and the virtualized scrollable body.

```rust
pub struct TableConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn header(&self) -> View` - The column header bar with sort indicators and resize handles.
- `pub fn body(&self) -> View` - The virtualized scrollable rows body.

## TableSort

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TableSort;` | **Crate:** `elg-ui`
- **Summary:** Active sort state: which column index is sorted and in which direction.

```rust
pub struct TableSort {
    pub column: usize,
    pub order: SortOrder,
}
```

**Fields:**
- `column: usize`
- `order: SortOrder`

## TabPlacement

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::TabPlacement;` | **Crate:** `elg-ui`
- **Summary:** Which side of the content the tab bar is placed on.

```rust
pub enum TabPlacement {
    Top,
    Bottom,
    Leading,
    Trailing,
}
```

**Variants:**
- `Top`
- `Bottom`
- `Leading`
- `Trailing`

**Methods:**
- `pub fn is_horizontal(self) -> bool` - Whether tabs are laid out side-by-side in a horizontal bar.

## TabView

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TabView;` | **Crate:** `elg-ui`
- **Summary:** A TabBar with the content of the tab that is selected, which is the only one that is mounted.
- **`elg!` DSL:** `TabView { children... }`, `TabView(impl IntoBinding<T>)`

```rust
pub struct TabView<T: 'static> { /* private fields */ }
```

**Methods:**
- `pub fn new(selection: impl IntoBinding<T>) -> Self`
- `pub fn placement(self, placement: impl Into<TabPlacement>) -> Self` - Sets which side of the content the tab bar is placed on.
- `pub fn spacing(self, spacing: impl Number) -> Self` - The gap between what is in the bar.
- `pub fn min_tab_width(self, width: impl IntoProp<f32>) -> Self` - No tab is less wide than this (see `TabBar::min_tab_width`).
- `pub fn max_tab_width(self, width: impl IntoProp<f32>) -> Self` - No tab is wider than this (see `TabBar::max_tab_width`).
- `pub fn fit(self, fit: impl Into<ScrollFit>) -> Self` - How the bar and what is in it share the room along it. By default (`ScrollFit::Fill`) it is as long as the side of the content that it is on; with `ScrollFit::Hug` it is only as long as what is in it.
- `pub fn tab(self, value: T, label: impl IntoLabel, content: impl IntoView) -> Self` - Appends a tab with `value`, `label`, and `content`.
- `pub fn tabs(self, views: impl IntoIterator<Item = View>) -> Self` - Appends the views of the bar: `Tab`s, lists of them, and any other views to go among them.
- `pub fn style(self, style: impl TabStyle) -> Self` - Overrides the style of the tabs and their bar.

## TextArea

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TextArea;` | **Crate:** `elg-ui`
- **Summary:** Several lines of text that are edited, for notes and messages: it edits like a TextField, takes the height it is offered, and scrolls through longer text.
- **`elg!` DSL:** `TextArea(impl IntoProp<String>, impl IntoBinding<String>)`

```rust
pub struct TextArea { /* private fields */ }
```

**Methods:**
- `pub fn new(placeholder: impl IntoProp<String>, text: impl IntoBinding<String>) -> Self`
- `pub fn on_submit(self, action: impl FnMut() + 'static) -> Self`
- `pub fn read_only(self, read_only: impl IntoProp<bool>) -> Self` - Prevents editing while keeping the area focusable, selectable, and copyable.
- `pub fn selection(self, selection: impl IntoBinding<TextSelection>) -> Self` - Binds the caret and selection range (UTF-8 byte offsets) so code can read and control them.
- `pub fn min_lines(self, lines: impl IntoProp<usize>) -> Self` - It is at least this many lines high, also where it is offered less or the text has fewer. With `.frame(height: .hug, max_height: 200)` it grows with its text from there on.
- `pub fn max_length(self, max_length: impl IntoProp<usize>) -> Self` - Limits inserted text so the area holds at most `max_length` Unicode characters.
- `pub fn on_input_filter( self, filter: impl FnMut(&TextEdit<'_>) -> Option<String> + 'static, ) -> Self` - Validates or transforms inserted text before committing it to the buffer (typing, paste, and IME commits). Return `Some(text)` to accept (optionally transformed) or `None` to reject.
- `pub fn on_key(self, action: impl FnMut(&KeyEvent) -> bool + 'static) -> Self`
- `pub fn selection_controller(self, controller: SelectionController) -> Self` - Connects this text area to a selectable stack via `controller` so Up, Down, Page Up, Page Down, and Enter act on the list while the text area keeps focus and its caret.
- `pub fn format(self, format: impl Fn(&TextFormat) + 'static) -> Self` - As `TextField::format`.
- `pub fn popover_at<V: IntoView>( self, at: impl IntoBinding<Option<usize>>, content: impl Fn() -> V + 'static, ) -> Self` - As `TextField::popover_at`.
- `pub fn popover_at_with<V: IntoView>( self, at: impl IntoBinding<Option<usize>>, content: impl Fn() -> V + 'static, options: impl FnOnce(PopoverOptions) -> PopoverOptions, ) -> Self` - As `TextField::popover_at_with`.
- `pub fn geometry(self, geometry: TextGeometry) -> Self` - As `TextField::geometry`.
- `pub fn style(self, style: impl TextFieldStyle) -> Self` - Overrides the style of this text area.

## TextField

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TextField;` | **Crate:** `elg-ui`
- **Summary:** A line of text, or a few, that is edited.
- **`elg!` DSL:** `TextField(impl IntoProp<String>, impl IntoBinding<String>)`

```rust
pub struct TextField { /* private fields */ }
```

**Methods:**
- `pub fn new(placeholder: impl IntoProp<String>, text: impl IntoBinding<String>) -> Self` - A field that shows `placeholder` while it is empty.
- `pub fn on_submit(self, action: impl FnMut() + 'static) -> Self` - Runs `action` on Enter.
- `pub fn secure(self, secure: impl IntoProp<bool>) -> Self` - A secret, as a password is. The field is one line, and throws a usage error if it is given a line limit.
- `pub fn read_only(self, read_only: impl IntoProp<bool>) -> Self` - Prevents editing while keeping the field focusable, selectable, and copyable.
- `pub fn selection(self, selection: impl IntoBinding<TextSelection>) -> Self` - Binds the caret and selection range (UTF-8 byte offsets) so code can read and control them.
- `pub fn line_limit(self, lines: impl IntoProp<usize>) -> Self` - More than 1: the field wraps and grows up to this many lines, and then scrolls.
- `pub fn min_lines(self, lines: impl IntoProp<usize>) -> Self` - For a field with a `line_limit` over 1: it is at least this many lines high, also where the text has fewer, and never more than the limit.
- `pub fn max_length(self, max_length: impl IntoProp<usize>) -> Self` - Limits inserted text so the field holds at most `max_length` Unicode characters.
- `pub fn on_input_filter( self, filter: impl FnMut(&TextEdit<'_>) -> Option<String> + 'static, ) -> Self` - Validates or transforms inserted text before committing it to the buffer (typing, paste, and IME commits). Return `Some(text)` to accept (optionally transformed) or `None` to reject.
- `pub fn format(self, format: impl Fn(&TextFormat) + 'static) -> Self` - Has `format` say what is different about parts of the text: what is styled, and what a view is in the place of (`TextFormat`). It runs again when the text changes, or state that it reads, and the text stays what it is: what the binding holds, and what is copied. A secret is not formatted.
- `pub fn popover_at<V: IntoView>( self, at: impl IntoBinding<Option<usize>>, content: impl Fn() -> V + 'static, ) -> Self` - Shows what `content` makes in a panel at the place that `at` holds, a byte offset in the text, while it holds one: what a mention or a command is completed to, below its first character. The panel stays at the place as the text wraps and scrolls, and above it where there is no room below. A press outside, or Escape, sets `at` to `None`, and the field keeps focus.
- `pub fn popover_at_with<V: IntoView>( self, at: impl IntoBinding<Option<usize>>, content: impl Fn() -> V + 'static, options: impl FnOnce(PopoverOptions) -> PopoverOptions, ) -> Self` - The same, with the options that `options` sets on the defaults: `.popover_at(at, content, padded: false)` in `elg!`.
- `pub fn geometry(self, geometry: TextGeometry) -> Self` - A geometry to ask where the characters of the text are, and which one is at a point.
- `pub fn on_key(self, action: impl FnMut(&KeyEvent) -> bool + 'static) -> Self` - Sees the keys before the field does; one that it takes the field does not see, as for the arrows of a list of what the text completes to.
- `pub fn selection_controller(self, controller: SelectionController) -> Self` - Connects this field to a selectable stack via `controller`: while connected, Up, Down, Page Up, Page Down, and Enter act on the list while this field keeps keyboard focus and its caret, and screen readers receive the active row as `active_descendant`.
- `pub fn style(self, style: impl TextFieldStyle) -> Self` - Overrides the style of this text field.

## TextFieldConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TextFieldConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a TextFieldStyle draws a field from: the text, and the state of the field.

```rust
pub struct TextFieldConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn field(&self) -> View` - The editable text, which takes the font and the colours of where the style puts it.
- `pub fn is_focused(&self) -> bool` - Has keyboard focus.
- `pub fn is_hovered(&self) -> bool` - The pointer is over it.
- `pub fn is_enabled(&self) -> bool` - False inside `.disabled(true)`.
- `pub fn is_read_only(&self) -> bool` - True while `.read_only(true)` prevents edits.

## Toggle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Toggle;` | **Crate:** `elg-ui`
- **Summary:** An on and off control bound to a value: a click, or Space or Enter with focus, flips it.
- **`elg!` DSL:** `Toggle(impl IntoLabel, impl IntoBinding<bool>)`, `Toggle(impl IntoBinding<bool>)`

```rust
pub struct Toggle { /* private fields */ }
```

**Methods:**
- `pub fn new(label: impl IntoLabel, is_on: impl IntoBinding<bool>) -> Self`
- `pub fn unlabeled(is_on: impl IntoBinding<bool>) -> Self` - Just the switch.
- `pub fn style(self, style: impl ToggleStyle) -> Self` - Overrides the style of this toggle.

## ToggleConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ToggleConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a ToggleStyle draws a toggle from: its label, whether it is on, and its state.

```rust
pub struct ToggleConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn label(&self) -> Option<View>` - What the toggle shows beside the switch; none for a toggle without a label.
- `pub fn is_on(&self) -> bool`
- `pub fn toggle(&self)` - Flips it, with the animation of the style.
- `pub fn is_pressed(&self) -> bool` - Pressed, with the pointer still over it.
- `pub fn is_hovered(&self) -> bool`
- `pub fn is_enabled(&self) -> bool` - False inside `.disabled(true)`.
- `pub fn is_focused(&self) -> bool` - Has keyboard focus.

## TooltipConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TooltipConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a TooltipStyle draws a tooltip from.

```rust
pub struct TooltipConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn content(&self) -> View` - What the tooltip shows.

## TooltipOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TooltipOptions;` | **Crate:** `elg-ui`
- **Summary:** How a tooltip is shown.

```rust
pub struct TooltipOptions {
    pub placement: FloatingPlacement,
    pub at: Option<Prop<Rect>>,
    pub boundary: FloatingBoundary,
    pub delay: f64,
    pub motion: Option<PopupMotion>,
    pub style: Option<AnyTooltipStyle>,
}
```

**Fields:**
- `placement: FloatingPlacement`: Below the view, a little away from it, and above it when there is no room.
- `at: Option<Prop<Rect>>`: The place in the view that it is near instead of all of it.
- `boundary: FloatingBoundary`
- `delay: f64`: How long the pointer rests on the view before the tooltip shows, in seconds.
- `motion: Option<PopupMotion>`: What it does as it comes and goes; unset, what the style says, and `PopupMotion::none()` for none whatever the style says.
- `style: Option<AnyTooltipStyle>`: Optional style override for this tooltip; unset inherits `TooltipStyleKey`.

**Methods:**
- `pub fn placement( self, placement: impl FnOnce(FloatingPlacement) -> FloatingPlacement, ) -> Self` - Where it goes, as `placement` changes the placement it has.
- `pub fn edge(self, edge: impl Into<FloatingEdge>) -> Self` - The side of the view it is on.
- `pub fn alignment(self, alignment: impl Into<FloatingAlignment>) -> Self` - How it lines up with the view along that side.
- `pub fn overflow(self, overflow: impl Into<FloatingOverflow>) -> Self` - What it does when the room on that side runs out while it is open.
- `pub fn spacing(self, spacing: impl Number) -> Self` - The space between it and the view, in points.
- `pub fn offset(self, offset: impl Into<Point>) -> Self` - How far it is moved after it was placed, in points.
- `pub fn position(self, position: impl Into<Point>) -> Self` - Where its top leading corner is, in the view's coordinates, instead of at a side.
- `pub fn at(self, at: impl IntoProp<Rect>) -> Self` - The place in the view that it is near instead of all of it, from the top left corner of the view. It goes with a place that moves while it is open.
- `pub fn boundary(self, boundary: impl Into<FloatingBoundary>) -> Self` - Where it is drawn and kept within.
- `pub fn motion(self, motion: PopupMotion) -> Self` - What it does as it comes and goes.
- `pub fn delay(self, seconds: f64) -> Self` - How long the pointer rests on the view before the tooltip shows, in seconds.
- `pub fn style(self, style: impl TooltipStyle) -> Self` - Overrides the style of this tooltip.

## Weekday

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::Weekday;` | **Crate:** `elg-core`
- **Summary:** A day of the week.

```rust
pub enum Weekday {
    Monday,
    Tuesday,
    Wednesday,
    Thursday,
    Friday,
    Saturday,
    Sunday,
}
```

**Variants:**
- `Monday`
- `Tuesday`
- `Wednesday`
- `Thursday`
- `Friday`
- `Saturday`
- `Sunday`

**Methods:**
- `pub fn name(self) -> &'static str` - Its name in English.
- `pub fn add_days(self, days: i32) -> Self` - The day of the week that is `days` after this one, or before it where that is negative.

## WindowControls

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::WindowControls;` | **Crate:** `elg-ui`
- **Summary:** Which window controls show, and how they look.
- **`elg!` DSL:** `WindowControls()`

```rust
pub struct WindowControls { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn style(self, style: impl Into<WindowControlsStyle>) -> Self`
- `pub fn minimize(self, show: bool) -> Self` - Whether the minimize button shows.
- `pub fn maximize(self, show: bool) -> Self` - Whether the maximize and restore button shows. It is not hidden for a window that cannot be resized: say so.
