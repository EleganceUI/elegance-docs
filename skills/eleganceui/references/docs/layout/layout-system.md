# Understanding the Layout System

> Learn Elegance's single-pass layout protocol, how ProposedSize flows from parent to child, how sizing and frame modifiers compose, and how target and drawn frames interact.

Once you understand the single rule behind Elegance's layout engine, every container and sizing modifier becomes predictable. There is no global constraint solver, no CSS cascade, and no hidden multi-pass negotiation. Every view participates in the same three-step conversation.

## The Three-Step Layout Protocol

During a layout pass, sizes and positions are resolved from the window root downward:

1. **Parent proposes a size (`ProposedSize`):** The parent offers each child a suggested `width: Option<f32>` and `height: Option<f32>` in logical points.
2. **Child chooses its own `Size`:** The child measures itself against that proposal and returns the exact `Size` it wants. A parent can suggest dimensions, and a child always has the final say over its own size.
3. **Parent places the child:** The parent positions the child at a `Point` inside the parent's coordinate space using the container's alignment rules.

```text
Window (800 x 600)
  └── offers ProposedSize { width: Some(800), height: Some(600) }
        └── Padding(24) offers Some(752) x Some(552)
              └── Text("Hello") returns its measured Size (e.g. 42 x 20)
        └── Padding(24) returns 90 x 68
  └── Window centers or aligns child inside 800 x 600
```

## Reading a `ProposedSize`

A `ProposedSize` has two optional coordinates (`width: Option<f32>` and `height: Option<f32>`). Different values carry specific meanings across the framework:

- **`Some(length)` (finite):** "Here is the exact space I have available along this axis."
- **`None` (`ProposedSize::unspecified()`):** "Tell me your natural, ideal size along this axis." Scroll views propose `None` along their scrolling axis, and `.fixed_size()` replaces a finite proposal with `None`.
- **`Some(0.0)` (`ProposedSize::zero()`):** "Tell me your minimum possible size."
- **`Some(f32::INFINITY)` (`ProposedSize::infinite()`):** "Tell me your maximum possible size."

### Hugging vs. Expanding Views

Every built-in view falls into one of two sizing instincts when offered finite space:

- **Content-hugging views** (`Text`, `Button`, `Image`, `Toggle`, `Checkbox`, `VStack`, `HStack`) take only as much space as their content needs, wrapping or clamping when the proposal is smaller than their ideal size.
- **Space-filling views** (`Rectangle`, `RoundedRectangle`, `Circle`, `ScrollView`, `GeometryReader`, and views with `.frame(max_width: .infinity)`) accept all finite space offered by their parent.
- **`Spacer`** expands along the main axis of its enclosing `HStack` or `VStack` and has zero cross-axis thickness.

This is why a `VStack` inside a window stays centered at its content's natural size until you explicitly tell it to expand with `.frame(max_width: .infinity, max_height: .infinity, alignment: .top_leading)`.

## Sizing & Frame Modifiers (`LayoutExt`)

Modifiers wrap a view and intercept the `ProposedSize` before forwarding it to their child, then report a modified `Size` back to the parent.

### Fixed and Flexible Frames (`.frame`)

Use `.frame` to clamp, pin, or expand a view:

```rust
elg! {
    VStack(alignment: .leading, spacing: 12) {
        // Exact fixed size:
        RoundedRectangle(8)
            .fill(.accent)
            .frame(width: 120, height: 36)

        // Expand horizontally to fill parent, align content to leading edge:
        Text("Section Header")
            .font(.headline)
            .frame(max_width: .infinity, alignment: .leading)

        // Clamp within a responsive min/max range:
        // (ArticleBody derives LayoutExt)
        ArticleBody()
            .frame(min_width: 320, max_width: 680)
    }
}
```

### Padding (`.padding`)

`.padding` subtracts insets from the parent's `ProposedSize` before measuring the child, then adds those insets back to the returned size:

```rust
elg! {
    Text("Status: Online")
        .padding(horizontal: 12, vertical: 6)
        .background_in(.surface, RoundedRectangle(8))
}
```

You can pass a single uniform value (`.padding(16)`), axis pairs (`.padding(horizontal: 16, vertical: 8)`), individual edges (`.padding(top: 12, leading: 16)`), or an `EdgeInsets` value via `.padding_insets(...)`.

### Fractional & Proportional Sizing

- **`.frame_size(size, alignment)` / `.frame_flexible(FlexibleFrameOptions)`**: explicit Rust-side helpers when you already have a `Size` or `FlexibleFrameOptions` struct instead of named `elg!` `.frame(...)` arguments.
- **`.relative_frame(width: 0.5)` / `.relative_frame_with(|o| ...)`**: sizes a view to a fraction (`0.0..=1.0`) of the parent's offered width or height.
- **`.container_relative_frame(.horizontal, count: 3, span: 1, spacing: 12)` / `.container_relative_frame_with(axes, |o| ...)`**: divides the enclosing container (or scroll viewport) into equal columns or rows, ideal for paging carousels and responsive cards.
- **`.aspect_ratio(16.0 / 9.0, .fit)` / `.aspect_ratio_with(|o| ...)`**: preserves a width-to-height ratio using `ContentMode::Fit` or `ContentMode::Fill`.
- **`.fixed_size()`** (or `.fixed_size_axes(true, false)`): ignores finite proposals along the chosen axes so text or controls render at their ideal size without wrapping or truncating.
- **`.layout_priority(1.0)`** (in `Placement`): tells stacks and split views to allocate space to this child before siblings with lower priority (default is `0.0`).

### Core Layout Modifiers

| Option | Type | Description |
| --- | --- | --- |
| `.padding(...)` | `f32 \| PaddingOptions \| EdgeInsets` | Insets a view on all sides, by horizontal/vertical axis, or on individual logical edges. |
| `.frame(...)` | `width, height, min_*, ideal_*, max_*, alignment` | Pins fixed dimensions or clamps flexible min/max bounds and aligns content inside the frame. |
| `.relative_frame(...)` | `width / height fraction (0.0..=1.0)` | Proposes a fractional share of the offered container size. |
| `.container_relative_frame(...)` | `LayoutAxes, count, span, spacing, alignment` | Divides the enclosing container or scroll viewport into equal tracks. |
| `.aspect_ratio(ratio, mode)` | `f32, .fit \| .fill` | Constrains a view to a target width-to-height proportion. |
| `.fixed_size() / .fixed_size_axes(h, v)` | `bool, bool` | Lets a view take its ideal size instead of compressing or wrapping to fit the parent. |
| `.layout_priority(p)` | `f32` | Raises or lowers a child priority when a stack distributes constrained space. |

## Modifier Order Matters

Because each modifier wraps the view directly above it, changing the order of `.padding`, `.frame`, and `.background_in` changes the resulting geometry:

```rust
// Padding INSIDE the card background (the card pill grows around the text):
let roomy_pill = elg! {
    Text("Deploy")
        .padding(horizontal: 16, vertical: 8)
        .background_in(.accent, RoundedRectangle(8))
};

// Padding OUTSIDE the card background (adds outer margin around a tight pill):
let tight_pill = elg! {
    Text("Deploy")
        .background_in(.accent, RoundedRectangle(8))
        .padding(horizontal: 16, vertical: 8)
};
```

`.background`, `.background_in`, `.background_view`, and `.overlay` never change the layout size of the view they decorate. They measure against the primary view's resolved size and draw behind or in front of it.

> **TIP: Debugging unexpected sizes**
> When a view looks smaller or larger than expected, temporarily add `.border(.danger, 1)` right after the modifier you want to inspect, or open the built-in inspector (`F7` / `Ctrl+F12` in debug builds) to see each element's measured frame.

## Target Frames vs. Drawn Frames

Every mounted element in Elegance maintains two rectangles:

- **Target frame (`target_of`):** the final position and size computed by the layout pass.
- **Drawn frame (`frame_of`):** where the element currently appears on screen while a layout animation is moving it toward its target.

Layout passes always measure and place using target frames so animations never feed back into layout calculations. Painting and pointer hit-testing use drawn frames, so moving buttons stay clickable right where your eye sees them.

Similarly, views leaving the screen with `.transition(...)` stay attached as exiting children until their exit animation finishes: layout skips them so siblings slide immediately into their new spots, while painting keeps drawing them until they fade out.

## Next Steps

- Build vertical, horizontal, layered, and wrapping layouts in [Stacks, Spacers & Flows](stacks-and-flows.md).
- Arrange responsive cards and tabular data in [Adaptive & Structured Grids](grids.md).
- Browse the full modifier reference in [View Modifiers & Chaining](../views/modifiers.md) and the [All View Modifiers directory](../../reference/modifiers.md).

### Layout Foundation APIs

- [`ProposedSize`](../../reference/paint-shapes.md) (struct): Optional width and height offered by a parent to a child during measurement.
- [`LayoutExt`](../../reference/modifiers.md) (trait): Core layout modifiers: .padding, .frame, .relative_frame, .aspect_ratio, and .fixed_size.
- [`Placement`](../../reference/modifiers.md) (trait): What a view says to its parent, such as .layout_priority and .grid_cell_columns.
- [`StyleExt`](../../reference/modifiers.md) (trait): Non-sizing decoration modifiers: .background, .background_in, .overlay, and .border.
- [`Alignment`](../../reference/paint-shapes.md) (struct): 2D horizontal and vertical alignment inside an offered space.
- [`HorizontalAlignment`](../../reference/paint-shapes.md) (enum): Leading, Center, or Trailing horizontal alignment.
- [`VerticalAlignment`](../../reference/paint-shapes.md) (enum): Top, Center, Bottom, FirstTextBaseline, or LastTextBaseline vertical alignment.
- [`EdgeInsets`](../../reference/paint-shapes.md) (struct): Logical top, bottom, leading, and trailing inset lengths.
