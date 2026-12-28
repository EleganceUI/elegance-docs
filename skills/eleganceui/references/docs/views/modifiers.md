# View Modifiers & Chaining

> Understand modifier order, named options, concrete vs. subtree control styling, lifecycle hooks, conditional modifiers, and building reusable ViewModifier types.

In Elegance, styling, layout sizing, visual effects, event handlers, lifecycle hooks, and accessibility metadata are all applied by chaining **view modifiers** onto any view. Every modifier is a method on an extension trait implemented for `IntoView` (all re-exported in `eleganceui::prelude::*`) that wraps the receiver and returns a `View`.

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

Concrete controls (`Button`, `TextField`, `Toggle`, `Checkbox`, `Progress`, `Slider`, `Picker`) expose an inherent `.style(...)` method typed specifically to that control's style trait (such as `ButtonStyle` or `ProgressStyle`). Because general view modifiers return a type-erased `View`, **call `.style(...)` directly on the control first**:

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
        .frame(min_width: 180, max_width: .infinity, alignment: .leading)
        // Border with corner radius option
        .border(.outline, 1.0, corner_radius: 10)
        // Overlay positioned at a specific corner
        .overlay(
            Text("NEW").font(.caption2).padding(4).background_in(.accent, Capsule()),
            alignment: .top_trailing,
        )
}
```

Outside `elg!`, call the `_with` methods directly: `.frame_with(|f| f.max_width(f32::INFINITY).alignment(Alignment::LEADING))`.

## Modifier Categories at a Glance

Elegance groups its modifiers into focused extension traits, all in `eleganceui::prelude::*`:

- **Layout & sizing (`ViewExt`, `GridExt`, `PaneExt`, `ScrollExt`):** `.padding`, `.frame`, `.relative_frame`, `.container_relative_frame`, `.fixed_size`, `.aspect_ratio`, `.layout_priority`, `.safe_area_padding`, `.ignores_safe_area`, `.grid_cell_columns`, `.pane_size`, `.scroll_target`.
- **Backgrounds, borders & effects (`DecorationExt`, `BackdropExt`, `EffectsExt`, `RedactedExt`):** `.background`, `.background_in`, `.background_view`, `.overlay`, `.border`, `.hairline_border`, `.outline`, `.mask`, `.backdrop_blur`, `.opacity`, `.corner_radius`, `.clip_shape`, `.clipped`, `.shadow`, `.inner_shadow`, `.blur`, `.offset`, `.scale_effect`, `.rotation_effect`, `.skew_effect`, `.blend_mode`, `.z_index`, `.allows_hit_testing`, `.content_shape`.
- **Typography (`FontExt`, `TextExt`):** `.font`, `.font_weight`, `.foreground_style`, `.italic`, `.monospaced_digits`, `.line_limit`, `.line_spacing`, `.tracking`, `.underline`, `.strikethrough`.
- **Events & focus (`EventExt`, `FocusExt`, `DraggableExt`, `DropDestinationExt`, `DropExt`):** `.on_click`, `.on_double_click`, `.on_hover_change`, `.hovered`, `.on_pointer`, `.on_key`, `.on_command`, `.on_drag`, `.on_long_press`, `.disabled`, `.focused`, `.focusable`, `.focus_scope`, `.focus_trap`, `.pointer_style`.
- **Lifecycle, tasks & identity (`LifecycleExt`):** `.on_appear`, `.on_disappear`, `.on_change`, `.task`, `.task_id`, `.id`.
- **Themes, styles & environment (`ControlStyleExt`, `EnvironmentExt`, `TintExt`, `TokensExt`):** `.control_style`, `.theme`, `.color_scheme`, `.tint`, `.tokens`, `.environment`, `.layout_direction`, `.reduced_motion`.
- **Overlays & animations (`PopoverExt`, `SheetExt`, `AlertExt`, `TooltipExt`, `ContextMenuExt`, `TransitionExt`, `ImplicitAnimationExt`, `LayoutAnimationExt`, `KeyframeAnimatorExt`, `MatchedGeometryExt`):** `.popover`, `.sheet`, `.alert`, `.tooltip`, `.context_menu`, `.transition`, `.animation`, `.animates_layout`, `.keyframe_animator`, `.matched_geometry`.
- **Accessibility & geometry (`AccessibilityExt`, `SizeObserverExt`, `GeometryExt`):** `.accessibility_label`, `.accessibility_value`, `.accessibility_hint`, `.accessibility_role`, `.accessibility_live_region`, `.on_size_change`, `.on_geometry_change`.

Browse every modifier with full signatures in the [View Modifiers Reference](../../reference/modifiers.md).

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

When you want to attach a modifier only under a Rust condition without breaking a fluent chain, use `ViewExt::apply`:

```rust
let highlighted = true;

elg! {
    Text("Item")
        .padding(12)
        .apply(|view| {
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

### Composing Modifiers with `ViewModifier`

Whenever you repeat the same combination of padding, background, border, and shadow across components, extract it into a `ViewModifier`:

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

To call `.card_surface()` or `.outlined(color: .accent, radius: 10, width: 2)` directly on any view just like built-in modifiers, wrap it in an extension trait annotated with `#[elg_builder]`:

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

#[elg_builder]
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

#[elg_builder]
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

Now any file that imports `Outlined` can write `.outlined()` or `.outlined(color: .accent, radius: 12, width: 2)` inside `elg!` with full dot-shorthand support and IDE completion.

### Low-Level Modifier Protocols

When composing existing modifiers is not enough, Elegance also exposes four low-level modifier traits:

- **`LayoutModifier` (`.layout_modifier(...)`):** Custom measurement and child placement around a single child.
- **`DecorationModifier` (`.decoration_modifier(...)`):** Attach a background, overlay, or alpha mask sized to the content without affecting layout.
- **`EffectModifier` (`.effect_modifier(...)`):** Configure visual and hit-testing `Effects` directly on the element.
- **`EventModifier` (`.event_modifier(...)`):** Attach a stateful `EventHandler` per mounted view instance.

### Modifier Traits & Protocols

- [`ViewExt`](../../reference/modifiers.md) (trait): Core layout modifiers: padding, frames, aspect ratio, fixed size, and apply.
- [`DecorationExt`](../../reference/modifiers.md) (trait): Backgrounds, overlays, borders, outlines, and masks.
- [`EffectsExt`](../../reference/modifiers.md) (trait): Opacity, corner radius, clips, shadows, blur, transforms, and blend modes.
- [`LifecycleExt`](../../reference/modifiers.md) (trait): Mount/unmount callbacks, on_change observers, scoped tasks, and .id() identity.
- [`ControlStyleExt`](../../reference/modifiers.md) (trait): Applies a ControlStyle to matching controls across an entire view subtree.
- [`ViewModifier`](../../reference/dsl.md) (trait): Composable modifier protocol built from existing view modifiers.
- [`ViewModifierExt`](../../reference/modifiers.md) (trait): Applies a ViewModifier via .modifier(...).
- [`ModifierProtocolsExt`](../../reference/modifiers.md) (trait): Applies custom DecorationModifier, EffectModifier, and EventModifier types.

## Where to Go Next

Continue to [Custom Builders & Dot Shorthands](custom-dsl-builders.md) to learn how `#[derive(DotValues)]`, `#[elg_builder]`, `ElgNew`, and `ElgChildren` let your own components support child blocks and leading-dot enums.
