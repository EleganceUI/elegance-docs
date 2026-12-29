# View Modifiers & Chaining

> Understand modifier order, named options, concrete vs. subtree control styling, modifier families, lifecycle hooks, conditional modifiers, and building reusable modifiers.

In Elegance, styling, layout sizing, visual effects, event handlers, lifecycle hooks, and accessibility metadata are all applied by chaining **view modifiers** onto any view. Every modifier wraps the view it is called on. On Elegance's own views it returns a `View`, and on a component it returns the component with the modifier around it. The modifiers come from a small set of traits, all re-exported in `eleganceui::prelude::*`.

## Why Modifier Order Matters

Because each modifier wraps the view produced by the step before it, **order changes both geometry and visuals**. Thinking in layers from the inside out makes every chain obvious.

### Padding vs. Background

```rust
elg! {
    HStack(spacing: 16) {
        // Padding INSIDE the background: a spacious button-like pill
        Text("Inner padding")
            .padding(horizontal: 16, vertical: 10)
            .background_in(.surface, RoundedRectangle(10))

        // Background INSIDE the padding: background hugs the text tightly,
        // and the 16pt padding acts like an outer margin
        Text("Outer margin")
            .background_in(.surface, RoundedRectangle(10))
            .padding(horizontal: 16, vertical: 10)
    }
}
```

### Corner Radius / Clipping vs. Shadows

Apply `.corner_radius(...)` or `.clip_shape(...)` **before** `.shadow(...)`. Placing a clip after a shadow clips off the shadow's soft blur outside the card bounds:

```rust
elg! {
    VStack(alignment: .leading, spacing: 8) {
        Text("Elevated Card").font(.headline)
        Text("Clip first, then cast the shadow.").foreground_style(.secondary)
    }
    .padding(16)
    .background(.surface)
    .corner_radius(12)
    .shadow(color: Color::BLACK.with_opacity(0.18), radius: 14, y: 6)
}
```

### Concrete Control `.style(...)` vs. Subtree `.control_style(...)`

Concrete controls (`Button`, `TextField`, `Toggle`, `Checkbox`, `Progress`, `Slider`, `Picker`) expose an inherent `.style(...)` method typed specifically to that control's style trait (such as `ButtonStyle` or `ProgressStyle`). Because general modifiers on a control return a type-erased `View`, **call `.style(...)` directly on the control first**:

```rust
elg! {
    VStack(spacing: 12) {
        // Correct: .style(...) is called on Button before .padding(...)
        Button("Publish", publish)
            .style(ProminentButtonStyle)
            .padding(top: 8)

        // Subtree-wide styling: applies to every matching control inside the HStack
        HStack(spacing: 8) {
            Button("Back", go_back)
            Button("Next", go_next)
        }
        .control_style(BorderedButtonStyle)
    }
}
```

Using `.style(...)` on the wrong control type (or passing a `CheckboxStyle` to a `Button`) fails at compile time. Use `.control_style(...)` on any container when you want every matching control in that subtree to inherit a consistent look.

## Named Options and `_with` Expansion

Many layout and visual modifiers accept either positional arguments for the common case or named options inside `elg!` (which expand to `.<modifier>_with(|options| ...)`):

```rust
elg! {
    Text("Hero Title")
        // Positional uniform padding vs. named edge options
        .padding(horizontal: 20, vertical: 12)
        // Flexible frame options
        .frame(width: .fill, min_width: 180, alignment: .leading)
        // Border with corner radius option
        .border(.outline, 1.0, corner_radius: 10)
        // Overlay positioned at a specific corner
        .overlay(
            Text("NEW").font(.caption2).padding(4).background_in(.accent, Capsule()),
            alignment: .top_trailing,
        )
}
```

Outside `elg!`, call the `_with` methods directly: `.frame_with(|f| f.width(Length::Fill).alignment(Alignment::LEADING))`.

## Modifier Families at a Glance

Elegance groups its modifiers into ten **families**. Each is a trait in `eleganceui::prelude::*`, and a derive of the same name that gives the family to a component:

- **Layout & sizing (`LayoutExt`):** `.padding`, `.frame`, `.container_relative_frame`, `.aspect_ratio`, `.safe_area_padding`, `.ignores_safe_area`, `.on_size_change`, `.on_geometry_change`.
- **Backgrounds, borders & effects (`StyleExt`):** `.background`, `.background_in`, `.background_view`, `.overlay`, `.border`, `.hairline_border`, `.outline`, `.mask`, `.backdrop_blur`, `.opacity`, `.corner_radius`, `.clip_shape`, `.clipped`, `.shadow`, `.inner_shadow`, `.blur`, `.offset`, `.scale_effect`, `.rotation_effect`, `.skew_effect`, `.blend_mode`, `.allows_hit_testing`, `.content_shape`, `.tint`, `.redacted`.
- **Typography (`TextExt`):** `.font`, `.font_weight`, `.foreground_style`, `.italic`, `.monospaced_digits`, `.line_limit`, `.line_spacing`, `.tracking`, `.underline`, `.strikethrough`.
- **Events, focus & drag-and-drop (`EventExt`):** `.on_click`, `.on_double_click`, `.on_hover_change`, `.hovered`, `.on_pointer`, `.on_key`, `.on_command`, `.on_drag`, `.on_long_press`, `.disabled`, `.focused`, `.focusable`, `.focus_scope`, `.focus_trap`, `.pointer_style`, `.draggable`, `.drop_destination`, `.on_drop`, `.selection`.
- **Overlays (`OverlayExt`):** `.popover`, `.menu`, `.sheet`, `.alert`, `.tooltip`, `.context_menu`, `.floating`.
- **Animation (`AnimationExt`):** `.animation`, `.animates_layout`, `.keyframe_animator`, `.matched_geometry`.
- **Themes, styles & environment (`EnvironmentExt`):** `.control_style`, `.theme`, `.color_scheme`, `.tokens`, `.environment`, `.layout_direction`, `.reduced_motion`.
- **Lifecycle & tasks (`LifecycleExt`):** `.on_appear`, `.on_disappear`, `.on_change`, `.task`, `.task_id`.
- **Accessibility (`AccessibilityExt`):** `.accessibility_label`, `.accessibility_value`, `.accessibility_hint`, `.accessibility_role`, `.accessibility_live_region`.
- **Your own modifiers (`ModifierExt`):** `.modifier`, `.modifiers`, `.apply`, `.layout_modifier`.

`ViewExt` stands for all ten at once.

One more trait, **`Placement`**, holds what a view says to the one it is in: `.id`, `.transition`, `.z_index`, `.layout_priority`, `.grid_cell_columns`, `.pane_size`, `.pane_visible`, `.scroll_target`, and `.layout_value`. Every view and every component has it.

Browse every modifier with full signatures in the [View Modifiers Reference](../../reference/modifiers.md).

> **INFO: Your own components choose their modifiers**
> Elegance's own views have every family. A component has the ones it derives: `#[derive(ViewExt)]` for all of them, `#[derive(LayoutExt, EventExt)]` for some, and `#[ext(only(...))]` for single modifiers. See [Modifiers on Your Components](components.md#modifiers-on-your-components).

## Lifecycle Hooks and Conditional Modifiers

### Observing Mount, Unmount, and Value Changes

`LifecycleExt` attaches reactive side effects to the lifetime of a specific mounted view:

```rust
#[component]
fn SearchPanel(query: State<String>, results: State<Vec<String>>) -> impl IntoView {
    elg! {
        VStack(alignment: .leading, spacing: 10) {
            TextField("Search...", query)
            Text("Matches: {results.read().len()}")
        }
        .on_appear(|| {
            // Runs once after the view mounts, inside its scope
        })
        .on_disappear(|| {
            // Runs once when the view unmounts
        })
        .on_change(query, move |_old, new_query| {
            // Runs on the UI thread whenever `query` changes
            if new_query.is_empty() {
                results.set(Vec::new());
            }
        }, initial: true)
    }
}
```

`.on_change(...)`, `.task_id(...)`, and `.id(...)` accept any `ObservedValue`: `State<T>`, `Computed<T>`, `Binding<T>`, `Signal<T>`, `Prop<T>`, plain literals, or `Watch(|| ...)` when you want to observe an arbitrary reactive expression closure.

### Applying a Modifier Conditionally with `.apply(...)`

When you want to attach a modifier only under a Rust condition without breaking a fluent chain, use `.apply(...)` from `ModifierExt`:

```rust
let highlighted = true;

elg! {
    Text("Item")
        .padding(12)
        .apply(move |view| {
            if highlighted {
                view.background_in(.accent, RoundedRectangle(8))
                    .foreground_style(.on_accent)
            } else {
                view.background_in(.surface, RoundedRectangle(8))
            }
        })
}
```

> **INFO: Prefer reactive props over .apply(...) when toggling dynamically**
> `.apply(...)` runs once when the view is constructed. If a style toggles in response to live `State<bool>`, prefer reactive props (like `.opacity(move || ...)` or `Prop::from_environment(...)`) so the element updates in place without rebuilding.

## Writing Your Own Reusable Modifiers

### Sharing a Look with `ViewModifiers`

When several views need the same chain, build it once as a `ViewModifiers` value and put it on each of them with `.modifiers(...)`:

```rust
use eleganceui::prelude::*;

fn members() -> View {
    let panel = ViewModifiers::new()
        .padding(16.0)
        .background_in(ThemeColor::Surface, RoundedRectangle(12.0));

    elg! {
        VStack(spacing: 12) {
            Text("Ada").modifiers(panel.clone())
            Text("Grace").modifiers(panel)
        }
    }
    .into_view()
}
```

A `ViewModifiers` has every family itself, so anything you can chain onto a view you can chain onto it, and it applies its modifiers in the order you gave them.

A component that derives no modifier families can take one as an ordinary prop, which callers set like any other: `MemberCard(look: panel)`. On a component that derives families, a `ViewModifiers` prop is where the modifiers that callers chain onto the component arrive, so callers cannot set it. [Putting Modifiers Where You Want Them](components.md#putting-modifiers-where-you-want-them) shows that use.

### Composing Modifiers with `ViewModifier`

When a shared look has parameters of its own, such as a corner radius, extract it into a `ViewModifier`:

```rust
use eleganceui::prelude::*;

pub struct CardSurface {
    pub radius: f32,
}

impl ViewModifier for CardSurface {
    fn body(&self, content: View) -> View {
        elg! {
            content
                .padding(16)
                .background_in(.surface, RoundedRectangle(self.radius))
                .border_in(.outline, 1.0, RoundedRectangle(self.radius))
        }
    }
}

// Usage on any view:
// elg! { Text("Summary").modifier(CardSurface { radius: 12.0 }) }
```

### Turning a `ViewModifier` into an Extension Trait

To call `.card_surface()` or `.outlined(color: .accent, radius: 10, width: 2)` directly on any view just like built-in modifiers, wrap it in an extension trait. `#[component]` on the trait and on the options lets `elg!` look up shorthands like `.accent` in the types that their methods take:

```rust
use eleganceui::prelude::*;

#[derive(Clone, Copy)]
pub struct Outline {
    color: ThemeColor,
    radius: f32,
    width: f32,
}

impl Default for Outline {
    fn default() -> Self {
        Self { color: ThemeColor::Outline, radius: 8.0, width: 1.0 }
    }
}

#[component]
impl Outline {
    pub fn color(mut self, color: ThemeColor) -> Self { self.color = color; self }
    pub fn radius(mut self, radius: impl Number) -> Self { self.radius = radius.to_f32(); self }
    pub fn width(mut self, width: impl Number) -> Self { self.width = width.to_f32(); self }
}

impl ViewModifier for Outline {
    fn body(&self, content: View) -> View {
        content.overlay(RoundedRectangle(self.radius).stroke_border(self.color, self.width))
    }
}

#[component]
pub trait Outlined: IntoView + Sized {
    fn outlined_with(self, options: impl FnOnce(Outline) -> Outline) -> View {
        self.into_view().modifier(options(Outline::default()))
    }
    fn outlined(self) -> View {
        self.outlined_with(|o| o)
    }
}

impl<V: IntoView> Outlined for V {}
```

The trait is implemented for every `V: IntoView`, so it reaches all views and components, including those that derive nothing. That is why its methods start with `self.into_view()`: a bare `IntoView` has no modifiers of its own.

Now any file that imports `Outlined` can write `.outlined()` or `.outlined(color: .accent, radius: 12, width: 2)` inside `elg!` with full dot-shorthand support and IDE completion.

### Low-Level Modifier Protocols

When composing existing modifiers is not enough, Elegance also exposes four low-level modifier traits:

- **`LayoutModifier` (`.layout_modifier(...)`):** Custom measurement and child placement around a single child, [laid out again](../layout/adaptive-and-custom-layouts.md#layouts-that-read-state) when state that it reads changes.
- **`DecorationModifier` (`.decoration_modifier(...)`):** Attach a background, overlay, or alpha mask sized to the content without affecting layout.
- **`EffectModifier` (`.effect_modifier(...)`):** Configure visual and hit-testing `Effects` directly on the element.
- **`EventModifier` (`.event_modifier(...)`):** Attach a stateful `EventHandler` per mounted view instance.

### Modifier Traits & Protocols

- [`ViewExt`](../../reference/modifiers.md) (trait): Every family of modifiers. Derive it to give a component all of them.
- [`LayoutExt`](../../reference/modifiers.md) (trait): Padding, frames, aspect ratio, safe areas, and geometry observers.
- [`StyleExt`](../../reference/modifiers.md) (trait): Backgrounds, overlays, borders, masks, clips, shadows, filters, transforms, and tint.
- [`TextExt`](../../reference/modifiers.md) (trait): Fonts, foreground styles, line limits, spacing, and text decorations.
- [`EventExt`](../../reference/modifiers.md) (trait): Clicks, hover, keys, gestures, focus, drag and drop, and row selection.
- [`OverlayExt`](../../reference/modifiers.md) (trait): Popovers, menus, sheets, alerts, tooltips, context menus, and floating content.
- [`AnimationExt`](../../reference/modifiers.md) (trait): Implicit and layout animations, keyframes, and matched geometry.
- [`EnvironmentExt`](../../reference/modifiers.md) (trait): Environment values, themes, tokens, and subtree-wide control styles.
- [`LifecycleExt`](../../reference/modifiers.md) (trait): Mount/unmount callbacks, on_change observers, and scoped tasks.
- [`AccessibilityExt`](../../reference/modifiers.md) (trait): Screen reader labels, values, hints, roles, live regions, and actions.
- [`ModifierExt`](../../reference/modifiers.md) (trait): Applies your own modifiers: ViewModifier, ViewModifiers, functions, and the low-level protocols.
- [`Placement`](../../reference/modifiers.md) (trait): What a view says to its parent: grid cell, pane size, priority, z-order, .id() identity, and transitions.
- [`ViewModifiers`](../../reference/dsl.md) (struct): A chain of modifiers as a value, applied with .modifiers(...).
- [`ViewModifier`](../../reference/dsl.md) (trait): Composable modifier protocol built from existing view modifiers.

## Where to Go Next

Continue to [Custom Builders & Dot Shorthands](custom-dsl-builders.md) to learn how `#[derive(DotValues)]`, `#[component(constructor)]`, `ElgNew`, and `ChildrenExt` let your own components support child blocks and leading-dot enums.
