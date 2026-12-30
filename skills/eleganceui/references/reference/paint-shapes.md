# Elegance API Reference: Shapes, Paint & Geometry

> Vector shapes, colors, gradients, blend modes, points, rectangles, alignments, and transforms.
> 77 public symbols.

## Alignment

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Alignment;` | **Crate:** `elg-geometry`
- **Summary:** Where a view sits inside the space it is given.

```rust
pub struct Alignment {
    pub horizontal: HorizontalAlignment,
    pub vertical: VerticalAlignment,
}
```

**Fields:**
- `horizontal: HorizontalAlignment`: The horizontal part.
- `vertical: VerticalAlignment`: The vertical part.

**Methods:**
- `pub const fn new(horizontal: HorizontalAlignment, vertical: VerticalAlignment) -> Self` - An alignment from its two parts.

## AnchorOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AnchorOptions;` | **Crate:** `elg-ui`
- **Summary:** Where a rotation or a scale is about, in unit coordinates of the view's frame.

```rust
pub struct AnchorOptions {
    pub anchor: UnitPoint,
    pub hit_test_transformed: Option<bool>,
}
```

**Fields:**
- `anchor: UnitPoint`
- `hit_test_transformed: Option<bool>`: Overrides `HitTestTransformedKey` for this transform when `Some`.

**Methods:**
- `pub fn anchor(self, anchor: impl Into<UnitPoint>) -> Self`
- `pub fn hit_test_transformed(self, enabled: bool) -> Self` - Enables or disables transform-aware hit testing for this transform.

## AngularGradient

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AngularGradient;` | **Crate:** `elg-paint`
- **Summary:** Colours that change with the angle around a centre, clockwise on screen.

```rust
pub struct AngularGradient {
    pub stops: Stops,
    pub center: UnitPoint,
    pub start_angle: f32,
    pub end_angle: f32,
    pub spread: SpreadMode,
    pub color_space: ColorSpace,
}
```

**Fields:**
- `stops: Stops`: The colours.
- `center: UnitPoint`: The centre.
- `start_angle: f32`: The angle at location 0, in degrees.
- `end_angle: f32`: The angle at location 1, in degrees.
- `spread: SpreadMode`: How positions outside 0 to 1 are mapped.
- `color_space: ColorSpace`: Colour space used to blend adjacent stops.

**Methods:**
- `pub fn new( stops: impl Into<Stops>, center: UnitPoint, start_angle: f32, end_angle: f32, ) -> Self` - A gradient of `stops` around `center`, from `start_angle` to `end_angle` in degrees.
- `pub fn colors(colors: impl IntoIterator<Item = Color>) -> Self` - Evenly spaced colours, a full turn around the centre.
- `pub fn angles(self, start: f32, end: f32) -> Self` - The same gradient from `start` to `end` degrees.
- `pub fn spread(self, spread: impl Into<SpreadMode>) -> Self` - The same gradient with `spread` outside 0 to 1.
- `pub fn color_space(self, color_space: impl Into<ColorSpace>) -> Self` - The same gradient blending stops in `color_space`.

## Axis

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::Axis;` | **Crate:** `elg-geometry`
- **Summary:** A layout direction.

```rust
pub enum Axis {
    Horizontal,
    Vertical,
}
```

**Variants:**
- `Horizontal`: Left to right.
- `Vertical`: Top to bottom.

## BackdropFill

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::BackdropFill;` | **Crate:** `elg-paint`
- **Summary:** A blurred copy of what is behind the shape, optionally adjusted.

```rust
pub struct BackdropFill {
    pub blur: f32,
    pub saturation: f32,
    pub brightness: f32,
    pub noise: f32,
    pub tint: Color,
}
```

**Fields:**
- `blur: f32`: Blur radius in points.
- `saturation: f32`: Saturation, 1 for none.
- `brightness: f32`: Added brightness, 0 for none.
- `noise: f32`: Film-grain amount, 0 for none.
- `tint: Color`: What a renderer that draws fewer effects fills the shape with instead of a blur: the theme's background colour in the window's colour scheme. The view layer sets it.

## BackdropOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::BackdropOptions;` | **Crate:** `elg-ui`
- **Summary:** How a backdrop blur adjusts what it blurs.

```rust
pub struct BackdropOptions {
    pub saturation: Prop<f32>,
    pub brightness: Prop<f32>,
    pub noise: Prop<f32>,
}
```

**Fields:**
- `saturation: Prop<f32>`: 1 leaves the colours as they are, 0 is grey, above 1 is more vivid.
- `brightness: Prop<f32>`: Added to the brightness, 0 for none.
- `noise: Prop<f32>`: How much film grain is added, 0 for none.

**Methods:**
- `pub fn saturation(self, saturation: impl IntoProp<f32>) -> Self` - 1 leaves the colours as they are, 0 is grey, above 1 is more vivid.
- `pub fn brightness(self, brightness: impl IntoProp<f32>) -> Self` - Added to the brightness, 0 for none.
- `pub fn noise(self, noise: impl IntoProp<f32>) -> Self` - How much film grain is added, 0 for none.

## BlendMode

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::BlendMode;` | **Crate:** `elg-paint`
- **Summary:** How a layer combines with what is behind it.

```rust
pub enum BlendMode {
    Normal,
    Multiply,
    Darken,
    ColorBurn,
    PlusDarker,
    Screen,
    Lighten,
    ColorDodge,
    PlusLighter,
    Overlay,
    SoftLight,
    HardLight,
    Difference,
    Exclusion,
    Hue,
    Saturation,
    Color,
    Luminosity,
}
```

**Variants:**
- `Normal`: Plain source-over.
- `Multiply`: Multiply.
- `Darken`: Darken.
- `ColorBurn`: Colour burn.
- `PlusDarker`: Plus darker.
- `Screen`: Screen.
- `Lighten`: Lighten.
- `ColorDodge`: Colour dodge.
- `PlusLighter`: Plus lighter.
- `Overlay`: Overlay.
- `SoftLight`: Soft light.
- `HardLight`: Hard light.
- `Difference`: Difference.
- `Exclusion`: Exclusion.
- `Hue`: Hue.
- `Saturation`: Saturation.
- `Color`: Colour.
- `Luminosity`: Luminosity.

## BlurOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::BlurOptions;` | **Crate:** `elg-ui`
- **Summary:** How a blur treats the edges of what it blurs.

```rust
pub struct BlurOptions {
    pub opaque: bool,
}
```

**Fields:**
- `opaque: bool`: The content fills its bounds, so its edges stay sharp and do not fade out.

**Methods:**
- `pub fn opaque(self, opaque: bool) -> Self`

## BorderOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::BorderOptions;` | **Crate:** `elg-ui`
- **Summary:** Options for a border on a view: .border(.accent, 2, shape: RoundedRectangle(8), dash: [6.0, 4.0], cap: .round) or .border(.outline, .hairline, edges: .bottom) in elg!.

```rust
pub struct BorderOptions {
    pub shape: Shape,
    pub edges: Edges,
    pub style: Option<StrokeStyle>,
    pub cap: Option<LineCap>,
    pub join: Option<LineJoin>,
    pub miter_limit: Option<f32>,
    pub dash: Option<Vec<f32>>,
    pub dash_phase: Option<Prop<f32>>,
    pub alignment: StrokeAlignment,
    pub double: Option<bool>,
}
```

**Fields:**
- `shape: Shape`
- `edges: Edges`: The sides that it is along, with the rounded corners at their ends. A shape that is a path has none, and its line goes all around.
- `style: Option<StrokeStyle>`: Its width is that of the border instead.
- `cap: Option<LineCap>`
- `join: Option<LineJoin>`
- `miter_limit: Option<f32>`
- `dash: Option<Vec<f32>>`
- `dash_phase: Option<Prop<f32>>`
- `alignment: StrokeAlignment`
- `double: Option<bool>`

**Methods:**
- `pub fn shape(self, shape: impl IntoShape) -> Self`
- `pub fn edges(self, edges: impl Into<Edges>) -> Self`
- `pub fn corner_radius(self, radius: impl Number) -> Self`
- `pub fn style(self, style: StrokeStyle) -> Self`
- `pub fn cap(self, cap: impl Into<LineCap>) -> Self`
- `pub fn join(self, join: impl Into<LineJoin>) -> Self`
- `pub fn miter_limit(self, limit: impl Number) -> Self`
- `pub fn dash(self, pattern: impl Into<Vec<f32>>) -> Self`
- `pub fn dash_phase(self, phase: impl IntoProp<f32>) -> Self`
- `pub fn alignment(self, alignment: impl Into<StrokeAlignment>) -> Self`
- `pub fn double(self, double: bool) -> Self`

## BorderWidth

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::BorderWidth;` | **Crate:** `elg-geometry`
- **Summary:** The thickness of a border or rule: a fixed number of logical points, or a single physical device pixel (Hairline) that resolves to 1.0 / scale at the display's scale factor.

```rust
pub enum BorderWidth {
    Points(f32),
    Hairline,
}
```

**Variants:**
- `Points(f32)`: A thickness in logical points.
- `Hairline`: Exactly one physical pixel at the active display scale factor (`1.0 / scale`).

**Methods:**
- `pub const fn points(width: f32) -> Self` - A border width in logical points.
- `pub const fn is_hairline(self) -> bool` - Whether this width is a physical-pixel hairline.
- `pub fn resolve(self, scale: f32) -> f32` - Resolves the width to logical points at `scale` pixels per point.

## canvas

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::canvas;` | **Crate:** `elg-ui`
- **Summary:** Immediate-mode drawing: draw runs each time the canvas is drawn, with its laid-out frame, and only then.

```rust
pub fn canvas(draw: impl Fn(&mut GraphicsContext) + 'static) -> View
```

## Canvas

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Canvas;` | **Crate:** `eleganceui`
- **Summary:** Canvas { |context| ... } of the DSL: a view that draws with a closure.
- **`elg!` DSL:** `Canvas(impl Fn(&mut GraphicsContext) + 'static)`

```rust
pub struct Canvas { /* private fields */ }
```

## Capsule

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Capsule;` | **Crate:** `elg-ui`
- **Summary:** A rectangle with fully rounded ends.
- **`elg!` DSL:** `Capsule()`

```rust
pub struct Capsule;
```

## Circle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Circle;` | **Crate:** `elg-ui`
- **Summary:** The largest circle that fits.
- **`elg!` DSL:** `Circle()`

```rust
pub struct Circle;
```

## Color

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Color;` | **Crate:** `elg-paint`
- **Summary:** A colour in sRGB with straight (not premultiplied) alpha.

```rust
pub struct Color {
    pub r: f32,
    pub g: f32,
    pub b: f32,
    pub a: f32,
}
```

**Fields:**
- `r: f32`: Red.
- `g: f32`: Green.
- `b: f32`: Blue.
- `a: f32`: Opacity.

**Methods:**
- `pub const fn new(r: f32, g: f32, b: f32, a: f32) -> Self` - A colour from all four channels.
- `pub const fn rgb(r: f32, g: f32, b: f32) -> Self` - An opaque colour.
- `pub fn hex(rgb: u32) -> Self` - An opaque colour from `0xRRGGBB`.
- `pub fn hex_with_alpha(rgb: u32, alpha: f32) -> Self` - A colour from `0xRRGGBB` and an opacity.
- `pub const fn with_alpha(self, a: f32) -> Self` - The same colour with its opacity replaced.
- `pub fn with_opacity(self, factor: f32) -> Self` - The same colour with its opacity multiplied by `factor`.
- `pub fn mix(self, other: Color, t: f32) -> Color` - Blends toward `other` by `t`, channel by channel in sRGB, alpha included.
- `pub fn mix_in(self, other: Color, t: f32, space: ColorSpace) -> Color` - Blends toward `other` by `t` in `space`.
- `pub fn to_linear_premultiplied(self) -> [f32; 4]` - `[r, g, b, a]` in linear light with the colour channels multiplied by alpha. This is what the renderer blends with.
- `pub fn premultiplied_srgb(self) -> [f32; 4]` - The colour channels multiplied by alpha, still sRGB-encoded.
- `pub fn clamped(self) -> Color` - The same colour with every channel limited to 0 to 1 and NaN counted as 0.

## ColorFilter

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::ColorFilter;` | **Crate:** `elg-ui`
- **Summary:** A colour adjustment of what a view draws, on straight sRGB values as CSS filter functions are.

```rust
pub enum ColorFilter {
    Brightness(Prop<f32>),
    Contrast(Prop<f32>),
    Saturation(Prop<f32>),
    Grayscale(Prop<f32>),
    HueRotation(Prop<f32>),
    Sepia(Prop<f32>),
    Invert(Prop<f32>),
    Multiply(Prop<Color>),
    LuminanceToAlpha,
}
```

**Variants:**
- `Brightness(Prop<f32>)`: Adds the amount to each channel: -1 is black, 0 unchanged, 1 white.
- `Contrast(Prop<f32>)`: 0 is flat gray, 1 unchanged, more is more contrast.
- `Saturation(Prop<f32>)`: 0 is gray, 1 unchanged, more is more vivid.
- `Grayscale(Prop<f32>)`: 0 is unchanged, 1 fully gray.
- `HueRotation(Prop<f32>)`: Turns each hue around the colour wheel, in degrees.
- `Sepia(Prop<f32>)`: 0 is unchanged, 1 fully sepia.
- `Invert(Prop<f32>)`: 0 is unchanged, 1 inverted.
- `Multiply(Prop<Color>)`: Multiplies every pixel, its alpha too, by the colour.
- `LuminanceToAlpha`: Brightness becomes opacity: white stays, black goes.

## ColorMatrix

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ColorMatrix;` | **Crate:** `elg-paint`
- **Summary:** A colour filter.

```rust
pub struct ColorMatrix(pub [f32; 20]);
```

**Methods:**
- `pub fn brightness(amount: f32) -> Self` - Adds `amount` to each colour channel.
- `pub fn contrast(amount: f32) -> Self` - Scales colours around mid-gray by `amount`.
- `pub fn saturation(s: f32) -> Self` - Scales saturation: 1 leaves colours as they are, 0 is gray.
- `pub fn grayscale(amount: f32) -> Self` - Mixes toward gray by `amount` (0 to 1).
- `pub fn hue_rotation(degrees: f32) -> Self` - Rotates hues by `degrees`.
- `pub fn sepia(amount: f32) -> Self` - Mixes toward a sepia tone by `amount` (0 to 1).
- `pub fn invert(amount: f32) -> Self` - Mixes toward the inverted colours by `amount` (0 to 1).
- `pub fn multiply(color: Color) -> Self` - Multiplies each channel by the matching channel of `color`.
- `pub fn luminance_to_alpha() -> Self` - Turns luminance into alpha and clears the colour.
- `pub fn apply(&self, c: Color) -> Color` - Applies the filter to a straight sRGB colour; the result is limited to 0 to 1.

## ColorSpace

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::ColorSpace;` | **Crate:** `elg-paint`
- **Summary:** Colour space used when blending colours or interpolating gradient stops.

```rust
pub enum ColorSpace {
    Srgb,
    Oklab,
    Oklch,
}
```

**Variants:**
- `Srgb`: Channel-by-channel sRGB.
- `Oklab`: Perceptually uniform Oklab (Cartesian L, a, b).
- `Oklch`: Perceptually uniform Oklch (polar L, C, h with shortest-arc hue).

## CornerRadii

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::CornerRadii;` | **Crate:** `elg-geometry`
- **Summary:** The radius of each corner of a rounded rectangle.

```rust
pub struct CornerRadii {
    pub top_left: f32,
    pub top_right: f32,
    pub bottom_right: f32,
    pub bottom_left: f32,
}
```

**Fields:**
- `top_left: f32`: Top-left radius.
- `top_right: f32`: Top-right radius.
- `bottom_right: f32`: Bottom-right radius.
- `bottom_left: f32`: Bottom-left radius.

**Methods:**
- `pub const fn new( top_left: f32, top_right: f32, bottom_right: f32, bottom_left: f32, ) -> Self` - A radius for each corner, clockwise from top-left.
- `pub const fn all(radius: f32) -> Self` - The same radius on every corner.

## CornerRadiusOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::CornerRadiusOptions;` | **Crate:** `elg-ui`
- **Summary:** The curve of rounded corners, and the corners that have another radius than the rest: .corner_radius(12, bottom: 0) or .corner_radius(12, style: .continuous).

```rust
pub struct CornerRadiusOptions {
    pub style: CornerStyle,
    pub top_left: Option<Prop<f32>>,
    pub top_right: Option<Prop<f32>>,
    pub bottom_right: Option<Prop<f32>>,
    pub bottom_left: Option<Prop<f32>>,
}
```

**Fields:**
- `style: CornerStyle`
- `top_left: Option<Prop<f32>>`
- `top_right: Option<Prop<f32>>`
- `bottom_right: Option<Prop<f32>>`
- `bottom_left: Option<Prop<f32>>`

**Methods:**
- `pub fn style(self, style: impl Into<CornerStyle>) -> Self` - How the corners curve into the edges: as a circle, or continuous, as those of the shapes of macOS and iOS.
- `pub fn top_left(self, radius: impl IntoProp<f32>) -> Self`
- `pub fn top_right(self, radius: impl IntoProp<f32>) -> Self`
- `pub fn bottom_right(self, radius: impl IntoProp<f32>) -> Self`
- `pub fn bottom_left(self, radius: impl IntoProp<f32>) -> Self`
- `pub fn top(self, radius: impl IntoProp<f32>) -> Self` - Top-left and top-right corners.
- `pub fn bottom(self, radius: impl IntoProp<f32>) -> Self` - Bottom-left and bottom-right corners.
- `pub fn leading(self, radius: impl IntoProp<f32>) -> Self` - Top-left and bottom-left corners.
- `pub fn trailing(self, radius: impl IntoProp<f32>) -> Self` - Top-right and bottom-right corners.

## CornerStyle

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::CornerStyle;` | **Crate:** `elg-geometry`
- **Summary:** How the corners of a rounded rectangle curve into its straight edges.

```rust
pub enum CornerStyle {
    Circular,
    Continuous,
}
```

**Variants:**
- `Circular`: Quarter-circle arcs meeting the straight edges with tangent (G1) continuity.
- `Continuous`: Smooth superellipse-inspired curves (squircles) meeting the straight edges with curvature (G2) continuity.

## CustomShape

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::CustomShape;` | **Crate:** `eleganceui`
- **Summary:** CustomShape(draw, .non_zero) of the DSL: a shape whose path is made again for each size, which is a Shape.
- **`elg!` DSL:** `CustomShape(impl Fn(Rect) -> Path + 'static)`, `CustomShape(impl Fn(Rect) -> Path + 'static, impl Into<FillRule>)`

```rust
pub struct CustomShape { /* private fields */ }
```

## DecorationModifier

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::DecorationModifier;` | **Crate:** `elg-ui`
- **Summary:** A modifier of an app's own that adds a second view, sized to the content: it is offered exactly the size of the content, and does not affect layout.

```rust
pub trait DecorationModifier: 'static
```

**Methods:**
- `fn decoration(&self) -> View` - The second view. Made each time the modified view is mounted.
- `fn placement(&self) -> DecorationPlacement`
- `fn alignment(&self) -> Alignment` - Where the second view sits when its size differs from the content's.

## DecorationOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DecorationOptions;` | **Crate:** `elg-ui`
- **Summary:** Where a view that is added to another is, in the space of it.

```rust
pub struct DecorationOptions {
    pub alignment: Alignment,
}
```

**Fields:**
- `alignment: Alignment`

**Methods:**
- `pub fn alignment(self, alignment: impl Into<Alignment>) -> Self`

## DecorationPlacement

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::DecorationPlacement;` | **Crate:** `elg-ui`
- **Summary:** Where the view of a DecorationModifier goes.

```rust
pub enum DecorationPlacement {
    Behind,
    InFront,
    Mask,
}
```

**Variants:**
- `Behind`: Behind the content: hits go to the content first.
- `InFront`: In front of the content: hits go to the decoration first.
- `Mask`: Not drawn: its alpha limits the content to where it is.

## EdgeInsets

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::EdgeInsets;` | **Crate:** `elg-geometry`
- **Summary:** Space on each side.

```rust
pub struct EdgeInsets {
    pub top: f32,
    pub leading: f32,
    pub bottom: f32,
    pub trailing: f32,
}
```

**Fields:**
- `top: f32`: Top inset.
- `leading: f32`: Leading inset.
- `bottom: f32`: Bottom inset.
- `trailing: f32`: Trailing inset.

**Methods:**
- `pub const fn all(length: f32) -> Self` - The same inset on every side.
- `pub const fn symmetric(horizontal: f32, vertical: f32) -> Self` - `horizontal` on leading and trailing, `vertical` on top and bottom.
- `pub const fn left(self, direction: LayoutDirection) -> f32` - The physical left inset for `direction`.
- `pub const fn right(self, direction: LayoutDirection) -> f32` - The physical right inset for `direction`.

## Edges

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Edges;` | **Crate:** `elg-geometry`
- **Summary:** A set of sides of a view.

```rust
pub struct Edges(/* private */);
```

**Methods:**
- `pub const fn contains(self, other: Self) -> bool` - Whether the two sets share any side.

## EffectModifier

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::EffectModifier;` | **Crate:** `elg-ui`
- **Summary:** A modifier of an app's own that changes how its content is drawn and hit tested, and not its layout.

```rust
pub trait EffectModifier: 'static
```

**Methods:**
- `fn apply(&self, effects: &mut Effects)` - Sets the effects it applies, in `effects`, which has none. Called each time the modified view is mounted; each effect modifier has its own, so chained ones apply one after the other.

## Effects

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Effects;` | **Crate:** `elg-ui`
- **Summary:** What one effect modifier asks for.

```rust
pub struct Effects {
    pub clip_shape: Option<Shape>,
    pub corner_radii: Option<Prop<CornerRadii>>,
    pub corner_style: CornerStyle,
    pub content_shape: Option<Shape>,
    pub ignores_hits: bool,
    pub offset: Option<(Prop<f32>, Prop<f32>)>,
    pub z_index: Option<Prop<f32>>,
    pub opacity: Option<Prop<f32>>,
    pub shadow: Option<Prop<Shadow>>,
    pub inner_shadow: Option<Prop<Shadow>>,
    pub blur: Option<(Prop<f32>, bool)>,
    pub color_filter: Option<ColorFilter>,
    pub blend_mode: Option<BlendMode>,
    pub compositing_group: bool,
    pub rotation: Option<Prop<f32>>,
    pub scale: Option<(Prop<f32>, Prop<f32>)>,
    pub skew: Option<(Prop<f32>, Prop<f32>)>,
    pub transform: Option<Prop<Transform2D>>,
    pub anchor: UnitPoint,
    pub hit_test_transformed: Option<bool>,
}
```

**Fields:**
- `clip_shape: Option<Shape>`
- `corner_radii: Option<Prop<CornerRadii>>`: Clips to a rounded rectangle whose corner radii can be uniform, per-corner, or reactive.
- `corner_style: CornerStyle`: How those corners curve into the edges.
- `content_shape: Option<Shape>`
- `ignores_hits: bool`: False: the view and everything in it ignore the pointer.
- `offset: Option<(Prop<f32>, Prop<f32>)>`: Moves what is drawn, and where it is hit, right and down, without affecting layout.
- `z_index: Option<Prop<f32>>`
- `opacity: Option<Prop<f32>>`
- `shadow: Option<Prop<Shadow>>`
- `inner_shadow: Option<Prop<Shadow>>`
- `blur: Option<(Prop<f32>, bool)>`: The radius in points, and whether the content fills its bounds, so that blurred edges stay sharp.
- `color_filter: Option<ColorFilter>`
- `blend_mode: Option<BlendMode>`
- `compositing_group: bool`
- `rotation: Option<Prop<f32>>`
- `scale: Option<(Prop<f32>, Prop<f32>)>`
- `skew: Option<(Prop<f32>, Prop<f32>)>`
- `transform: Option<Prop<Transform2D>>`
- `anchor: UnitPoint`: What rotation, scale, skew, and transform turn about.
- `hit_test_transformed: Option<bool>`: Per-effect override for transform-aware hit testing; `None` inherits `HitTestTransformedKey`.

## EllipticalGradient

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::EllipticalGradient;` | **Crate:** `elg-paint`
- **Summary:** Like RadialGradient, but the distances are fractions of the shape's width and height, so the rings are ellipses.

```rust
pub struct EllipticalGradient {
    pub stops: Stops,
    pub center: UnitPoint,
    pub start_radius: f32,
    pub end_radius: f32,
    pub spread: SpreadMode,
    pub color_space: ColorSpace,
}
```

**Fields:**
- `stops: Stops`: The colours.
- `center: UnitPoint`: The centre.
- `start_radius: f32`: The distance at location 0, as a fraction of the size.
- `end_radius: f32`: The distance at location 1, as a fraction of the size.
- `spread: SpreadMode`: How positions outside 0 to 1 are mapped.
- `color_space: ColorSpace`: Colour space used to blend adjacent stops.

**Methods:**
- `pub fn new( stops: impl Into<Stops>, center: UnitPoint, start_radius: f32, end_radius: f32, ) -> Self` - A gradient of `stops` around `center`, from `start_radius` to `end_radius` as fractions of the size of what is filled.
- `pub fn colors(colors: impl IntoIterator<Item = Color>) -> Self` - Evenly spaced colours from the centre out to the edges.
- `pub fn spread(self, spread: impl Into<SpreadMode>) -> Self` - The same gradient with `spread` outside 0 to 1.
- `pub fn color_space(self, color_space: impl Into<ColorSpace>) -> Self` - The same gradient blending stops in `color_space`.

## FillLayer

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FillLayer;` | **Crate:** `elg-ui`
- **Summary:** One layer of a fill token: a colour drawn over the layers below it, at an opacity that multiplies the colour's own alpha.

```rust
pub struct FillLayer {
    pub color: Color,
    pub opacity: f32,
}
```

**Fields:**
- `color: Color`
- `opacity: f32`: From 0 to 1.

**Methods:**
- `pub fn new(color: Color, opacity: f32) -> Self`

## FillMask

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FillMask;` | **Crate:** `elg-ui`
- **Summary:** The kind of a mask that is a fill.

```rust
pub struct FillMask;
```

## FillRule

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::FillRule;` | **Crate:** `elg-geometry`
- **Summary:** How overlapping or self-crossing outlines decide what is inside.

```rust
pub enum FillRule {
    NonZero,
    EvenOdd,
}
```

**Variants:**
- `NonZero`: Inside when the outline winds around the point at all.
- `EvenOdd`: Inside when a ray from the point crosses the outline an odd number of times.

## GradientStop

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::GradientStop;` | **Crate:** `elg-paint`
- **Summary:** A colour at a position along a gradient, location running 0 to 1.

```rust
pub struct GradientStop {
    pub color: Color,
    pub location: f32,
}
```

**Fields:**
- `color: Color`: The colour at `location`.
- `location: f32`: Where along the gradient, 0 to 1.

**Methods:**
- `pub const fn new(color: Color, location: f32) -> Self` - A stop of `color` at `location`.

## GraphicsContext

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::GraphicsContext;` | **Crate:** `elg-ui`
- **Summary:** Where the drawing of a canvas goes: its commands, in points from the top left corner of the canvas.

```rust
pub struct GraphicsContext { /* private fields */ }
```

**Methods:**
- `pub fn size(&self) -> Size` - The area to draw in, in points: the size of the canvas.
- `pub fn scale(&self) -> f32` - Pixels to a point.
- `pub fn time() -> f64` - The time of the frame, in seconds: the same for everything drawn in it.
- `pub fn request_frame(&mut self)` - Asks for another frame after this one, to draw again. Ask in each drawing for as long as the drawing should go on moving.
- `pub fn fill_rect(&mut self, rect: Rect, color: Color)` - A rectangle filled with `color`.
- `pub fn fill_rounded_rect(&mut self, rect: Rect, radii: CornerRadii, color: Color)` - A rectangle with rounded corners, each at most half its shorter side, filled with `color`.
- `pub fn stroke_rect(&mut self, rect: Rect, color: Color, width: f32)` - A line of `width` points inside the edge of a rectangle. A width below nothing is none.
- `pub fn stroke_rounded_rect( &mut self, rect: Rect, radii: CornerRadii, color: Color, width: f32, )` - The same for a rectangle with rounded corners.
- `pub fn draw_rect( &mut self, rect: Rect, radii: CornerRadii, fill: ShapeStyle, border: Color, border_width: f32, )` - A rectangle filled and given a line inside its edge, as one: `Color::CLEAR` for none. Nothing is drawn for one with no width or height.
- `pub fn fill_path(&mut self, path: &Path, fill: impl Into<ShapeStyle>, rule: FillRule)` - The inside of `path`, filled with a colour or a gradient. Every subpath counts as closed. A gradient is spread across the box of the path.
- `pub fn stroke_path( &mut self, path: &Path, paint: impl Into<ShapeStyle>, style: &StrokeStyle, )` - A line along `path`, with the caps, joins and dashes of `style`.
- `pub fn push_clip(&mut self, rect: Rect, radii: CornerRadii)` - What is drawn from now on, until the matching `pop_clip`, is cut to the rectangle. They nest.
- `pub fn pop_clip(&mut self)` - Ends the clip that was pushed last. Does nothing when the innermost open scope is not a clip.
- `pub fn push_transform(&mut self, transform: Transform2D)` - Transforms everything drawn until the matching `pop_transform` by `transform`, in the canvas's local coordinates (origin at the top-left corner). Scopes nest with each other and with `push_clip`.
- `pub fn pop_transform(&mut self)` - Ends the transform pushed last. Does nothing when the innermost open scope is not a transform.
- `pub fn with_transform(&mut self, transform: Transform2D, draw: impl FnOnce(&mut Self))` - Runs `draw` with `transform` pushed and automatically popped afterward.

## HorizontalAlignment

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::HorizontalAlignment;` | **Crate:** `elg-geometry`
- **Summary:** A horizontal position within a space.

```rust
pub enum HorizontalAlignment {
    Leading,
    Center,
    Trailing,
}
```

**Variants:**
- `Leading`: The leading edge.
- `Center`: The middle.
- `Trailing`: The trailing edge.

**Methods:**
- `pub const fn fraction_in(self, direction: LayoutDirection) -> f32` - Fraction across the horizontal axis (0.0 is physical left, 1.0 is physical right) in `direction`.

## IntoMask

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::IntoMask;` | **Crate:** `elg-ui`
- **Summary:** What can mask a view: a view, or a colour or gradient that fills the frame.

```rust
pub trait IntoMask<Kind>
```

**Methods:**
- `fn into_mask(self) -> View` - The view that masks.

## IntoRadii

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::IntoRadii;` | **Crate:** `elg-ui`
- **Summary:** What is a rounding of the corners of a rectangle: one radius for all of them, or the radius of each.

```rust
pub trait IntoRadii
```

**Methods:**
- `fn into_radii(self) -> CornerRadii`

## IntoShape

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::IntoShape;` | **Crate:** `elg-ui`
- **Summary:** What can be made into a shape: shapes, and the plain ones named by a type.

```rust
pub trait IntoShape
```

**Methods:**
- `fn into_shape(self) -> Shape`

## LayerTransform

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::LayerTransform;` | **Crate:** `elg-paint`
- **Summary:** A 2-by-2 matrix applied to a layer around a pivot, in the coordinates the layer's bounds use: x' = a x + c y, y' = b x + d y.

```rust
pub struct LayerTransform {
    pub a: f32,
    pub b: f32,
    pub c: f32,
    pub d: f32,
    pub pivot: Point,
}
```

**Fields:**
- `a: f32`: Matrix entry `a`.
- `b: f32`: Matrix entry `b`.
- `c: f32`: Matrix entry `c`.
- `d: f32`: Matrix entry `d`.
- `pivot: Point`: The point that stays where it is.

**Methods:**
- `pub fn rotate_scale(degrees: f32, sx: f32, sy: f32, pivot: Point) -> Self` - A rotation by `degrees` clockwise on screen, combined with a scale, about `pivot`.
- `pub fn skew(x_degrees: f32, y_degrees: f32, pivot: Point) -> Self` - A skew (shear) by `x_degrees` along X and `y_degrees` along Y, about `pivot`.
- `pub fn from_transform(transform: Transform2D, pivot: Point) -> Self` - A layer transform from the linear 2x2 part of `transform`, applied about `pivot`.
- `pub fn to_transform(&self) -> Transform2D` - The equivalent affine `Transform2D` about `pivot`.
- `pub fn is_finite(&self) -> bool` - Whether every entry and the pivot are finite.
- `pub fn determinant(&self) -> f32` - The determinant of the linear 2x2 matrix (`a * d - b * c`).
- `pub fn apply(&self, point: Point) -> Point` - Where `point` goes.
- `pub fn apply_rect(&self, rect: Rect) -> Rect` - The axis-aligned bounding box of `rect`'s four transformed corners.
- `pub fn invert(&self) -> Option<Self>` - The inverse transform about the same `pivot`, or `None` if singular or non-finite.
- `pub fn invert_point(&self, point: Point) -> Option<Point>` - Maps `point` back through the inverse of this transform, if invertible.

## LayoutDirection

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::LayoutDirection;` | **Crate:** `elg-geometry`
- **Summary:** The horizontal reading and layout direction of a user interface.

```rust
pub enum LayoutDirection {
    LeftToRight,
    RightToLeft,
}
```

**Variants:**
- `LeftToRight`: Leading is left and trailing is right.
- `RightToLeft`: Leading is right and trailing is left.

**Methods:**
- `pub const fn is_rtl(self) -> bool` - Whether this direction is right-to-left.

## LinearGradient

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::LinearGradient;` | **Crate:** `elg-paint`
- **Summary:** Colours that change along a line between two points.

```rust
pub struct LinearGradient {
    pub stops: Stops,
    pub start: UnitPoint,
    pub end: UnitPoint,
    pub spread: SpreadMode,
    pub color_space: ColorSpace,
}
```

**Fields:**
- `stops: Stops`: The colours.
- `start: UnitPoint`: Where location 0 is.
- `end: UnitPoint`: Where location 1 is.
- `spread: SpreadMode`: How positions outside 0 to 1 are mapped.
- `color_space: ColorSpace`: Colour space used to blend adjacent stops.

**Methods:**
- `pub fn new(stops: impl Into<Stops>, start: UnitPoint, end: UnitPoint) -> Self` - A gradient of `stops` from `start` to `end`.
- `pub fn angle(degrees: f32, stops: impl Into<Stops>) -> Self` - A gradient of `stops` oriented by CSS `degrees`: `0` runs bottom-to-top, `90` left-to-right, `180` top-to-bottom, and `270` right-to-left, with endpoints projected to the unit corners.
- `pub fn colors(colors: impl IntoIterator<Item = Color>) -> Self` - Evenly spaced colours, from the top to the bottom.
- `pub fn from_to(self, start: impl Into<UnitPoint>, end: impl Into<UnitPoint>) -> Self` - The same gradient from `start` to `end`.
- `pub fn with_angle(self, degrees: f32) -> Self` - The same gradient oriented by CSS `degrees`.
- `pub fn spread(self, spread: impl Into<SpreadMode>) -> Self` - The same gradient with `spread` outside 0 to 1.
- `pub fn color_space(self, color_space: impl Into<ColorSpace>) -> Self` - The same gradient blending stops in `color_space`.

## LineCap

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::LineCap;` | **Crate:** `elg-geometry`
- **Summary:** How the ends of open subpaths and dashes look.

```rust
pub enum LineCap {
    Butt,
    Round,
    Square,
}
```

**Variants:**
- `Butt`: Flat, ending at the point.
- `Round`: A half disc past the point.
- `Square`: A half square past the point.

## LineJoin

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::LineJoin;` | **Crate:** `elg-geometry`
- **Summary:** How two segments meet.

```rust
pub enum LineJoin {
    Miter,
    Round,
    Bevel,
}
```

**Variants:**
- `Miter`: A pointed corner, limited by the miter limit.
- `Round`
- `Bevel`

## OutlineOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::OutlineOptions;` | **Crate:** `elg-ui`
- **Summary:** Options for an outline drawn outside a view's layout bounds without shifting layout: .outline(.accent, 2, offset: 4, corner_radius: 8) in elg!.

```rust
pub struct OutlineOptions {
    pub offset: Prop<f32>,
    pub shape: Shape,
    pub style: Option<StrokeStyle>,
    pub cap: Option<LineCap>,
    pub join: Option<LineJoin>,
    pub miter_limit: Option<f32>,
    pub dash: Option<Vec<f32>>,
    pub dash_phase: Option<Prop<f32>>,
    pub double: Option<bool>,
}
```

**Fields:**
- `offset: Prop<f32>`: Gap between the view's edge and the outline, in points (CSS `outline-offset`).
- `shape: Shape`: Shape the outline follows (default: rectangle).
- `style: Option<StrokeStyle>`: Its width is that of the outline instead.
- `cap: Option<LineCap>`
- `join: Option<LineJoin>`
- `miter_limit: Option<f32>`
- `dash: Option<Vec<f32>>`
- `dash_phase: Option<Prop<f32>>`
- `double: Option<bool>`

**Methods:**
- `pub fn offset(self, offset: impl IntoProp<f32>) -> Self`
- `pub fn shape(self, shape: impl IntoShape) -> Self`
- `pub fn corner_radius(self, radius: impl Number) -> Self`
- `pub fn style(self, style: StrokeStyle) -> Self`
- `pub fn cap(self, cap: impl Into<LineCap>) -> Self`
- `pub fn join(self, join: impl Into<LineJoin>) -> Self`
- `pub fn miter_limit(self, limit: impl Number) -> Self`
- `pub fn dash(self, pattern: impl Into<Vec<f32>>) -> Self`
- `pub fn dash_phase(self, phase: impl IntoProp<f32>) -> Self`
- `pub fn double(self, double: bool) -> Self`

## Path

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Path;` | **Crate:** `elg-geometry`
- **Summary:** A sequence of lines and curves.

```rust
pub struct Path { /* private fields */ }
```

**Methods:**
- `pub fn flatten(&self, tolerance: f32) -> Vec<Polyline>` - Replaces curves with lines that stay within `tolerance` of them.
- `pub fn bounds(&self) -> Rect` - The smallest rectangle that holds the path, measured on the flattened curve. Control points that the curve does not reach are not included. Empty for an empty path.
- `pub fn contains(&self, point: Point, rule: FillRule) -> bool` - Whether `point` is inside the filled path. Every subpath counts as closed, and subpaths with fewer than three vertices enclose nothing.
- `pub fn stroked(&self, style: &StrokeStyle, tolerance: f32) -> Path` - The outline of this path drawn with `style`, as a path to fill with the non-zero rule. Empty when the width is zero or less.
- `pub fn svg(data: &str) -> Result<Path, Error>` - Parses SVG path data (`M`, `L`, `H`, `V`, `C`, `S`, `Q`, `T`, `A` and `Z`, absolute or relative) into a path.
- `pub fn length(&self) -> f32` - The approximate total arc length of all segments in this path.
- `pub fn trimmed(&self, from: f32, to: f32) -> Path` - Returns the sub-path spanning normalized arc-length fractions `from` to `to`.
- `pub fn new() -> Self` - An empty path.
- `pub fn is_empty(&self) -> bool` - Whether nothing has been added.
- `pub fn current_point(&self) -> Point` - The current point: where the next line or curve starts.
- `pub fn segments(&self) -> impl Iterator<Item = Segment> + '_` - The steps of the path, in order.
- `pub fn move_to(&mut self, to: Point) -> &mut Self` - Starts a new subpath at `to`.
- `pub fn line_to(&mut self, to: Point) -> &mut Self` - Draws a straight line to `to`.
- `pub fn quad_to(&mut self, control: Point, to: Point) -> &mut Self` - Draws a quadratic curve to `to`, bent toward `control`.
- `pub fn cubic_to(&mut self, control1: Point, control2: Point, to: Point) -> &mut Self` - Draws a cubic curve to `to`, bent toward the two control points.
- `pub fn close(&mut self) -> &mut Self` - Closes the open subpath. The current point returns to the subpath's start. Does nothing when no subpath is open.
- `pub fn arc_to( &mut self, rx: f32, ry: f32, rotation_degrees: f32, large_arc: bool, sweep: bool, to: Point, ) -> &mut Self` - Draws an elliptical arc to `to`, as an SVG `A` command does: radii, the x-axis rotation in degrees, and the large-arc and sweep flags choose which of the four arcs is meant.
- `pub fn add_rect(&mut self, rect: Rect) -> &mut Self` - Adds a closed rectangle, clockwise on screen from its top-left corner.
- `pub fn add_rounded_rect(&mut self, rect: Rect, radius: f32) -> &mut Self` - Adds a closed rectangle with rounded corners. The radius is limited to half the shorter side; a radius of zero or less adds a plain rectangle.
- `pub fn add_continuous_rounded_rect(&mut self, rect: Rect, radius: f32) -> &mut Self` - Adds a closed rectangle with continuous (G2-smooth squircle) corners.
- `pub fn add_rounded_rect_radii( &mut self, rect: Rect, radii: CornerRadii, style: CornerStyle, ) -> &mut Self` - Adds a closed rectangle with per-corner radii and the chosen `crate::CornerStyle`.
- `pub fn add_ellipse(&mut self, rect: Rect) -> &mut Self` - Adds a closed ellipse that fills `rect`, clockwise on screen from its rightmost point.
- `pub fn add_circle(&mut self, center: Point, radius: f32) -> &mut Self` - Adds a closed circle.
- `pub fn add_path(&mut self, other: &Path) -> &mut Self` - Appends the subpaths of `other`. The current point and open state become `other`'s, and no move joins the two. Appending an empty path changes nothing.
- `pub fn transformed(&self, sx: f32, sy: f32, dx: f32, dy: f32) -> Path` - A copy scaled by `(sx, sy)` and then moved by `(dx, dy)`. A negative scale mirrors the path and reverses its winding.
- `pub fn transform(&self, transform: Transform2D) -> Path` - A copy with every control point mapped through `transform`.

## PathShape

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PathShape;` | **Crate:** `eleganceui`
- **Summary:** PathShape(path, options) of the DSL: a vector path, which is a Shape.
- **`elg!` DSL:** `PathShape(Path, PathShapeOptions)`

```rust
pub struct PathShape { /* private fields */ }
```

## PathShapeOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PathShapeOptions;` | **Crate:** `elg-ui`
- **Summary:** Options of a shape made of a path.

```rust
pub struct PathShapeOptions {
    pub view_box: Option<Rect>,
    pub fill_rule: FillRule,
}
```

**Fields:**
- `view_box: Option<Rect>`: The path's own coordinate box, as in SVG: the path is scaled to fit the frame, keeping its aspect ratio, and centred. Without it, coordinates are points from the frame's corner. A box with no width or height counts as none.
- `fill_rule: FillRule`: Which points the outline encloses.

## PixelSize

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PixelSize;` | **Crate:** `elg-geometry`
- **Summary:** A size in whole pixels.

```rust
pub struct PixelSize {
    pub width: u32,
    pub height: u32,
}
```

**Fields:**
- `width: u32`
- `height: u32`

## Point

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Point;` | **Crate:** `elg-geometry`
- **Summary:** A position.

```rust
pub struct Point {
    pub x: f32,
    pub y: f32,
}
```

**Fields:**
- `x: f32`
- `y: f32`

**Methods:**
- `pub const fn new(x: f32, y: f32) -> Self` - A point at `(x, y)`.

## Polyline

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Polyline;` | **Crate:** `elg-geometry`
- **Summary:** A path flattened to straight lines.

```rust
pub struct Polyline {
    pub points: Vec<Point>,
    pub closed: bool,
}
```

**Fields:**
- `points: Vec<Point>`: The vertices, in order.
- `closed: bool`: Whether the subpath was closed. A closed polyline does not repeat its first point.

## ProposedSize

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ProposedSize;` | **Crate:** `elg-geometry`
- **Summary:** The size a parent offers a child.

```rust
pub struct ProposedSize {
    pub width: Option<f32>,
    pub height: Option<f32>,
}
```

**Fields:**
- `width: Option<f32>`: The offered width, if any.
- `height: Option<f32>`: The offered height, if any.

**Methods:**
- `pub const fn unspecified() -> Self` - Nothing offered: the child takes its ideal size.
- `pub const fn zero() -> Self` - Zero offered on both sides: the child takes its minimum size.
- `pub const fn infinite() -> Self` - An unbounded offer: the child takes its maximum size.
- `pub fn replacing_unspecified(&self, fallback: Size) -> Size` - The offer with each missing side taken from `fallback`.

## RadialGradient

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::RadialGradient;` | **Crate:** `elg-paint`
- **Summary:** Colours that change with the distance from a centre, in points.

```rust
pub struct RadialGradient {
    pub stops: Stops,
    pub center: UnitPoint,
    pub start_radius: f32,
    pub end_radius: f32,
    pub spread: SpreadMode,
    pub color_space: ColorSpace,
}
```

**Fields:**
- `stops: Stops`: The colours.
- `center: UnitPoint`: The centre.
- `start_radius: f32`: The distance at location 0, in points.
- `end_radius: f32`: The distance at location 1, in points.
- `spread: SpreadMode`: How positions outside 0 to 1 are mapped.
- `color_space: ColorSpace`: Colour space used to blend adjacent stops.

**Methods:**
- `pub fn new( stops: impl Into<Stops>, center: UnitPoint, start_radius: f32, end_radius: f32, ) -> Self` - A gradient of `stops` around `center`, from `start_radius` to `end_radius` points.
- `pub fn colors(colors: impl IntoIterator<Item = Color>) -> Self` - Evenly spaced colours from the centre out to 100 points.
- `pub fn spread(self, spread: impl Into<SpreadMode>) -> Self` - The same gradient with `spread` outside 0 to 1.
- `pub fn color_space(self, color_space: impl Into<ColorSpace>) -> Self` - The same gradient blending stops in `color_space`.

## Rect

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Rect;` | **Crate:** `elg-geometry`
- **Summary:** An axis-aligned rectangle.

```rust
pub struct Rect {
    pub x: f32,
    pub y: f32,
    pub width: f32,
    pub height: f32,
}
```

**Fields:**
- `x: f32`: Left edge.
- `y: f32`: Top edge.
- `width: f32`
- `height: f32`

**Methods:**
- `pub const fn new(x: f32, y: f32, width: f32, height: f32) -> Self` - A rectangle with its top-left corner at `(x, y)`.
- `pub fn min_x(&self) -> f32` - The left edge.
- `pub fn min_y(&self) -> f32` - The top edge.
- `pub fn max_x(&self) -> f32` - The right edge.
- `pub fn max_y(&self) -> f32` - The bottom edge.
- `pub fn center(&self) -> Point` - The middle of the rectangle.
- `pub fn size(&self) -> Size` - The width and height.
- `pub fn is_empty(&self) -> bool` - Whether the rectangle covers no area.
- `pub fn area(&self) -> f32` - The area, 0 for an empty rectangle.
- `pub fn union(&self, other: Rect) -> Rect` - The smallest rectangle holding both. An empty rectangle contributes nothing.
- `pub fn intersection(&self, other: Rect) -> Rect` - The area both cover, or an empty rectangle when they do not overlap.
- `pub fn intersects(&self, other: Rect) -> bool` - Whether the two overlap by some area.
- `pub fn outset(&self, amount: f32) -> Rect` - Grows every edge outward by `amount`; a negative amount shrinks, stopping at empty.
- `pub fn translated(&self, dx: f32, dy: f32) -> Rect` - Moves the rectangle.
- `pub fn inset(&self, amount: f32) -> Rect` - Moves every edge in by `amount`. The origin always moves; a size that would go negative stops at zero.

## Rectangle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Rectangle;` | **Crate:** `elg-ui`
- **Summary:** A rectangle that fills its frame.
- **`elg!` DSL:** `Rectangle()`

```rust
pub struct Rectangle;
```

## RoundedRectangle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::RoundedRectangle;` | **Crate:** `eleganceui`
- **Summary:** RoundedRectangle(8) of the DSL: a rectangle with rounded corners, with one radius or one for each corner, which is a Shape.
- **`elg!` DSL:** `RoundedRectangle(impl IntoRadii)`, `RoundedRectangle(impl IntoRadii, impl Into<CornerStyle>)`

```rust
pub struct RoundedRectangle { /* private fields */ }
```

## SafeAreaInsets

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::SafeAreaInsets;` | **Crate:** `elg-geometry`
- **Summary:** Physical safe-area insets of a window in logical points (for notches, rounded corners, title bars, or system overlays).

```rust
pub struct SafeAreaInsets {
    pub top: f32,
    pub bottom: f32,
    pub left: f32,
    pub right: f32,
}
```

**Fields:**
- `top: f32`: Inset from the top edge.
- `bottom: f32`: Inset from the bottom edge.
- `left: f32`: Inset from the physical left edge.
- `right: f32`: Inset from the physical right edge.

**Methods:**
- `pub const fn new(top: f32, left: f32, bottom: f32, right: f32) -> Self` - Safe-area insets from physical edges `(top, left, bottom, right)`.
- `pub fn is_zero(self) -> bool` - Whether every inset is zero (or non-positive after sanitization).
- `pub fn sanitized(self) -> Self` - Clamps non-finite and negative insets to zero.
- `pub fn to_edge_insets(self, direction: LayoutDirection) -> EdgeInsets` - Converts these physical insets into directional `EdgeInsets` for `direction`.
- `pub fn masked(self, edges: Edges, direction: LayoutDirection) -> Self` - Keeps only the insets corresponding to `edges` in `direction`, zeroing the rest.
- `pub fn ignoring(self, edges: Edges, direction: LayoutDirection) -> Self` - Zeroes out the insets corresponding to `edges` in `direction`, keeping the rest.

## Segment

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::Segment;` | **Crate:** `elg-geometry`
- **Summary:** One drawing step of a Path.

```rust
pub enum Segment {
    Move(Point),
    Line(Point),
    Quad(Point, Point),
    Cubic(Point, Point, Point),
    Close,
}
```

**Variants:**
- `Move(Point)`: Starts a new subpath.
- `Line(Point)`: A straight line to the point.
- `Quad(Point, Point)`: A quadratic curve: control point, then end point.
- `Cubic(Point, Point, Point)`: A cubic curve: two control points, then end point.
- `Close`: Closes the subpath with a line back to its start.

## Shadow

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Shadow;` | **Crate:** `elg-paint`
- **Summary:** A drop or inner shadow.

```rust
pub struct Shadow {
    pub color: Color,
    pub radius: f32,
    pub x: f32,
    pub y: f32,
    pub spread: f32,
}
```

**Fields:**
- `color: Color`: The shadow colour.
- `radius: f32`: Blur radius in points; the Gaussian's sigma is half of it.
- `x: f32`: Horizontal offset in points.
- `y: f32`: Vertical offset in points.
- `spread: f32`: How far the shadow grows beyond the shape, in points.

**Methods:**
- `pub const fn new(color: Color, radius: f32, x: f32, y: f32, spread: f32) -> Self` - A shadow with the given colour, blur radius, offset, and spread.

## ShadowOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ShadowOptions;` | **Crate:** `elg-ui`
- **Summary:** A shadow that is made by naming what is not the default.

```rust
pub struct ShadowOptions {
    pub shadow: Shadow,
}
```

**Fields:**
- `shadow: Shadow`

**Methods:**
- `pub fn color(self, color: impl Into<Color>) -> Self`
- `pub fn radius(self, radius: impl Number) -> Self` - The blur radius, in points.
- `pub fn x(self, x: impl Number) -> Self`
- `pub fn y(self, y: impl Number) -> Self`
- `pub fn spread(self, spread: impl Number) -> Self` - How far it grows beyond the shape, in points.

## Shape

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Shape;` | **Crate:** `elg-ui`
- **Summary:** A shape that fills the frame it is given: the whole proposal, and 10 points in a dimension the proposal leaves open.

```rust
pub struct Shape { /* private fields */ }
```

**Methods:**
- `pub fn rectangle() -> Self`
- `pub fn rounded_rectangle(radius: f32) -> Self` - A rectangle with the same rounding on every corner, at most half its shorter side.
- `pub fn continuous_rounded_rectangle(radius: f32) -> Self` - A rectangle with continuous (squircle) rounding on every corner.
- `pub fn rounded_rectangle_radii(radii: CornerRadii) -> Self` - A rectangle with a radius for each corner, each at most half its shorter side.
- `pub fn rounded_rectangle_with_style(radii: CornerRadii, style: CornerStyle) -> Self` - A rectangle with per-corner radii and the chosen `CornerStyle`.
- `pub fn corner_style(self, style: impl Into<CornerStyle>) -> Self` - Chooses how a rounded rectangle's corners curve into its straight edges.
- `pub fn capsule() -> Self` - A rectangle with fully rounded ends along its shorter side.
- `pub fn circle() -> Self` - The largest circle that fits, centred.
- `pub fn path(path: Path, options: PathShapeOptions) -> Self` - A vector path. Every subpath counts as closed for filling.
- `pub fn custom(path: impl Fn(Rect) -> Path + 'static, fill_rule: FillRule) -> Self` - A shape whose path depends on its frame, made again for each size. `path` is given the frame as a rectangle at the origin and returns the path in points from the frame's corner.
- `pub fn fill(self, style: impl IntoProp<ShapeStyle>) -> Self` - Fills the shape, instead of any fill before. A shape with neither fill nor stroke takes the foreground; one with a stroke is not filled unless asked to be.
- `pub fn trim(self, from: impl IntoProp<f32>, to: impl IntoProp<f32>) -> Self` - Keeps only the arc-length fraction from `from` to `to` (each in `0.0..=1.0`) of the shape's outline. Both bounds may be reactive and animated.
- `pub fn stroke( self, paint: impl IntoProp<ShapeStyle>, width: impl IntoProp<BorderWidth>, ) -> Self` - A line of `width` along the edge, half of it outside (logical points or `BorderWidth::Hairline`).
- `pub fn stroke_with( self, paint: impl IntoProp<ShapeStyle>, width: impl IntoProp<BorderWidth>, options: impl FnOnce(StrokeOptions) -> StrokeOptions, ) -> Self` - A line of `width` configured with `options`: `Circle().stroke(.accent, 4, alignment: .outside, paint_order: .below_fill)` in `elg!`.
- `pub fn stroke_styled(self, paint: impl IntoProp<ShapeStyle>, style: StrokeStyle) -> Self` - A line with caps, joins, dashes, and alignment given by `style`.
- `pub fn stroke_border( self, paint: impl IntoProp<ShapeStyle>, width: impl IntoProp<BorderWidth>, ) -> Self` - A line of `width` inside the edge (logical points or `BorderWidth::Hairline`).
- `pub fn stroke_border_styled( self, paint: impl IntoProp<ShapeStyle>, style: StrokeStyle, ) -> Self` - A styled line inside the edge, keeping caps, joins, dashes, and double settings from `style`.
- `pub fn stroke_alignment(self, alignment: impl Into<StrokeAlignment>) -> Self` - Sets where the stroke sits relative to the outline (`Inside`, `Center`, or `Outside`).
- `pub fn stroke_width(self, width: impl IntoProp<BorderWidth>) -> Self` - Sets a reactive or animated stroke width (logical points or `BorderWidth::Hairline`) on an existing stroke.
- `pub fn dash_phase(self, phase: impl IntoProp<f32>) -> Self` - Sets a reactive or animated dash phase in points on an existing stroke.
- `pub fn paint_order(self, order: impl Into<StrokePaintOrder>) -> Self` - Sets whether the stroke paints above or below the shape's fill.

## ShapeStyle

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::ShapeStyle;` | **Crate:** `elg-paint`
- **Summary:** What a shape is filled with.

```rust
pub enum ShapeStyle {
    Color(Color),
    Linear(LinearGradient),
    Radial(RadialGradient),
    Elliptical(EllipticalGradient),
    Angular(AngularGradient),
    Backdrop(BackdropFill),
}
```

**Variants:**
- `Color(Color)`: A single colour.
- `Linear(LinearGradient)`: A linear gradient.
- `Radial(RadialGradient)`: A radial gradient.
- `Elliptical(EllipticalGradient)`: An elliptical gradient.
- `Angular(AngularGradient)`: An angular gradient.
- `Backdrop(BackdropFill)`: A blurred backdrop.

## Size

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Size;` | **Crate:** `elg-geometry`
- **Summary:** A width and a height.

```rust
pub struct Size {
    pub width: f32,
    pub height: f32,
}
```

**Fields:**
- `width: f32`
- `height: f32`

**Methods:**
- `pub const fn new(width: f32, height: f32) -> Self` - A size of `width` by `height`.

## SpreadMode

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::SpreadMode;` | **Crate:** `elg-paint`
- **Summary:** How a gradient maps positions outside the 0 to 1 stop range.

```rust
pub enum SpreadMode {
    Pad,
    Repeat,
    Reflect,
}
```

**Variants:**
- `Pad`: Extends the first and last stop colours past the ends.
- `Repeat`: Repeats the 0 to 1 gradient pattern.
- `Reflect`: Mirrors the 0 to 1 gradient pattern back and forth.

**Methods:**
- `pub fn apply(self, t: f32) -> f32` - Maps an unclamped gradient position into `0.0..=1.0` according to this spread mode.

## Stops

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Stops;` | **Crate:** `elg-paint`
- **Summary:** Colours along a gradient.

```rust
pub struct Stops(pub Vec<GradientStop>);
```

**Methods:**
- `pub fn of(colors: impl IntoIterator<Item = Color>) -> Self` - Evenly spaced stops from any number of colours.
- `pub fn evenly(colors: &[Color]) -> Self` - Evenly spaced stops from `colors`.
- `pub fn sorted(&self) -> Vec<GradientStop>` - The stops ordered by location, with NaN locations treated as 0.
- `pub fn linear_premultiplied_at(&self, t: f32) -> [f32; 4]` - The colour at `t` as `[r, g, b, a]` in linear light, premultiplied. Stops are mixed in premultiplied sRGB, which is how CSS gradients behave. `t` outside 0 to 1 gives the end colours; no stops give transparent.
- `pub fn linear_premultiplied_at_in( &self, t: f32, spread: SpreadMode, space: ColorSpace, ) -> [f32; 4]` - The colour at `t` as `[r, g, b, a]` in linear light, premultiplied, after applying `spread` and interpolating between adjacent stops in `space`.

## StrokeAlignment

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::StrokeAlignment;` | **Crate:** `elg-geometry`
- **Summary:** Where a stroke sits relative to a path's outline.

```rust
pub enum StrokeAlignment {
    Center,
    Inside,
    Outside,
}
```

**Variants:**
- `Center`: Centered on the outline: half inside, half outside.
- `Inside`: Entirely inside a closed outline. Open subpaths fall back to `Center`.
- `Outside`: Entirely outside a closed outline. Open subpaths fall back to `Center`.

## StrokeOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::StrokeOptions;` | **Crate:** `elg-ui`
- **Summary:** Extra stroke settings passed by name in elg!: Circle().stroke(.accent, 4, alignment: .outside, paint_order: .below_fill, cap: .round).

```rust
pub struct StrokeOptions {
    pub cap: Option<LineCap>,
    pub join: Option<LineJoin>,
    pub miter_limit: Option<f32>,
    pub dash: Option<Vec<f32>>,
    pub dash_phase: Option<Prop<f32>>,
    pub alignment: Option<StrokeAlignment>,
    pub paint_order: Option<StrokePaintOrder>,
    pub double: Option<bool>,
}
```

**Fields:**
- `cap: Option<LineCap>`
- `join: Option<LineJoin>`
- `miter_limit: Option<f32>`
- `dash: Option<Vec<f32>>`
- `dash_phase: Option<Prop<f32>>`
- `alignment: Option<StrokeAlignment>`
- `paint_order: Option<StrokePaintOrder>`
- `double: Option<bool>`

**Methods:**
- `pub fn cap(self, cap: impl Into<LineCap>) -> Self`
- `pub fn join(self, join: impl Into<LineJoin>) -> Self`
- `pub fn miter_limit(self, limit: impl Number) -> Self`
- `pub fn dash(self, pattern: impl Into<Vec<f32>>) -> Self`
- `pub fn dash_phase(self, phase: impl IntoProp<f32>) -> Self`
- `pub fn alignment(self, alignment: impl Into<StrokeAlignment>) -> Self`
- `pub fn paint_order(self, order: impl Into<StrokePaintOrder>) -> Self`
- `pub fn double(self, double: bool) -> Self`

## StrokePaintOrder

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::StrokePaintOrder;` | **Crate:** `elg-ui`
- **Summary:** The order in which a shape's fill and stroke are painted, matching CSS paint-order.

```rust
pub enum StrokePaintOrder {
    AboveFill,
    BelowFill,
}
```

**Variants:**
- `AboveFill`: Draw the fill first, then the stroke on top (the default).
- `BelowFill`: Draw the stroke first, then the fill on top so thick strokes never encroach on the fill.

## StrokeStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::StrokeStyle;` | **Crate:** `elg-geometry`
- **Summary:** The look of a stroked outline.

```rust
pub struct StrokeStyle {
    pub width: f32,
    pub cap: LineCap,
    pub join: LineJoin,
    pub miter_limit: f32,
    pub dash: Vec<f32>,
    pub dash_phase: f32,
    pub alignment: StrokeAlignment,
    pub double: bool,
}
```

**Fields:**
- `width: f32`: Line width. Zero or less strokes nothing.
- `cap: LineCap`
- `join: LineJoin`: The corner style.
- `miter_limit: f32`: How far a miter may reach, as a multiple of half the width, before it falls back to a bevel.
- `dash: Vec<f32>`: Alternating drawn and skipped lengths. Empty draws a solid line.
- `dash_phase: f32`: How far into the dash pattern the line starts.
- `alignment: StrokeAlignment`: Where the stroke sits relative to a closed outline.
- `double: bool`: Whether the stroke is split into two parallel bands (CSS `double` border): two lines of one-third the width separated by a one-third gap.

**Methods:**
- `pub fn solid(width: f32) -> Self` - A solid stroke of `width` points.
- `pub fn dashed(width: f32, dash: f32, gap: f32) -> Self` - A dashed stroke of `width` points with drawn segments of `dash` points and skips of `gap` points.
- `pub fn dotted(width: f32, gap: f32) -> Self` - A dotted stroke with round caps: circular dots of diameter `width` separated by `gap` points of clear space.
- `pub fn double(width: f32) -> Self` - A double stroke (CSS `double` border): two parallel bands of one-third `width` separated by a one-third gap.
- `pub fn width(self, width: f32) -> Self` - Sets the stroke width in points.
- `pub fn cap(self, cap: impl Into<LineCap>) -> Self` - Sets the line cap style for open ends and dashes.
- `pub fn join(self, join: impl Into<LineJoin>) -> Self` - Sets the line join style for corners.
- `pub fn miter_limit(self, limit: f32) -> Self` - Sets the miter limit as a multiple of half the stroke width.
- `pub fn dash(self, pattern: impl Into<Vec<f32>>) -> Self` - Sets the alternating drawn and skipped lengths.
- `pub fn dash_phase(self, phase: f32) -> Self` - Sets how far into the dash pattern the stroke starts.
- `pub fn alignment(self, alignment: impl Into<StrokeAlignment>) -> Self` - Sets where the stroke sits relative to a closed outline.
- `pub fn is_double(self, double: bool) -> Self` - Enables or disables a CSS-style double stroke.

## TextDecoration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TextDecoration;` | **Crate:** `elg-paint`
- **Summary:** A line under text or through it.

```rust
pub struct TextDecoration {
    pub color: Option<Color>,
    pub style: StrokeStyle,
}
```

**Fields:**
- `color: Option<Color>`: The color of the line; none is that of the text.
- `style: StrokeStyle`: How thick it is, and its dashes: a solid line of one point by default.

## TextShadow

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TextShadow;` | **Crate:** `elg-paint`
- **Summary:** A shadow drawn behind glyphs of text.

```rust
pub struct TextShadow {
    pub color: Color,
    pub radius: f32,
    pub x: f32,
    pub y: f32,
}
```

**Fields:**
- `color: Color`: The shadow colour.
- `radius: f32`: Blur radius in points; 0 draws a sharp shadow.
- `x: f32`: Horizontal offset in points.
- `y: f32`: Vertical offset in points.

**Methods:**
- `pub const fn new(color: Color, radius: f32, x: f32, y: f32) -> Self` - A text shadow with `color`, blur `radius`, and offset `(x, y)` in points.

## TextShadowOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TextShadowOptions;` | **Crate:** `elg-ui`
- **Summary:** A text shadow made by naming what differs from the default.

```rust
pub struct TextShadowOptions {
    pub shadow: TextShadow,
}
```

**Fields:**
- `shadow: TextShadow`

**Methods:**
- `pub fn color(self, color: impl Into<Color>) -> Self`
- `pub fn radius(self, radius: impl Number) -> Self` - The blur radius, in points.
- `pub fn x(self, x: impl Number) -> Self`
- `pub fn y(self, y: impl Number) -> Self`

## TextStroke

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TextStroke;` | **Crate:** `elg-paint`
- **Summary:** An outline drawn around the glyphs of text.

```rust
pub struct TextStroke {
    pub color: Color,
    pub width: f32,
}
```

**Fields:**
- `color: Color`: The outline colour.
- `width: f32`: The outline width in points.

**Methods:**
- `pub const fn new(color: Color, width: f32) -> Self` - A text outline in `color` with `width` in points.

## Transform2D

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Transform2D;` | **Crate:** `elg-geometry`
- **Summary:** A 2D affine transform:

```rust
pub struct Transform2D {
    pub a: f32,
    pub b: f32,
    pub c: f32,
    pub d: f32,
    pub tx: f32,
    pub ty: f32,
}
```

**Fields:**
- `a: f32`
- `b: f32`
- `c: f32`
- `d: f32`
- `tx: f32`
- `ty: f32`

**Methods:**
- `pub const fn identity() -> Self` - The identity transform.
- `pub const fn from_matrix(a: f32, b: f32, c: f32, d: f32, tx: f32, ty: f32) -> Self` - A transform from raw matrix components: `x' = a*x + c*y + tx`, `y' = b*x + d*y + ty`.
- `pub fn translation(dx: f32, dy: f32) -> Self` - Translates points by `(dx, dy)`.
- `pub fn rotation(degrees: f32) -> Self` - Rotates points clockwise on screen by `degrees`.
- `pub fn scale(sx: f32, sy: f32) -> Self` - Scales points by `sx` horizontally and `sy` vertically.
- `pub fn uniform_scale(scale: f32) -> Self` - Scales points uniformly by `scale` on both axes.
- `pub fn skew(x_degrees: f32, y_degrees: f32) -> Self` - Skews (shears) points by `x_degrees` along the X axis and `y_degrees` along the Y axis: `x' = x + tan(x_degrees) * y`, `y' = tan(y_degrees) * x + y`.
- `pub const fn flip_horizontal() -> Self` - Mirrors points horizontally across the Y axis.
- `pub const fn flip_vertical() -> Self` - Mirrors points vertically across the X axis.
- `pub fn then(self, next: Self) -> Self` - Applies `self` first, then `next` (`next * self`).
- `pub fn translated(self, dx: f32, dy: f32) -> Self` - Applies `self`, then translates by `(dx, dy)`.
- `pub fn rotated(self, degrees: f32) -> Self` - Applies `self`, then rotates clockwise by `degrees`.
- `pub fn scaled(self, sx: f32, sy: f32) -> Self` - Applies `self`, then scales by `(sx, sy)`.
- `pub fn skewed(self, x_degrees: f32, y_degrees: f32) -> Self` - Applies `self`, then skews by `(x_degrees, y_degrees)`.
- `pub fn is_finite(self) -> bool` - Whether every entry is finite.
- `pub fn is_identity(self) -> bool` - Whether this is the exact identity transform.
- `pub fn determinant(self) -> f32` - The determinant of the linear 2x2 part (`a * d - b * c`).
- `pub fn invert(self) -> Option<Self>` - The inverse transform, or `None` if this transform is singular or non-finite.
- `pub fn apply_point(self, point: Point) -> Point` - Transforms a single point.
- `pub fn apply_rect(self, rect: Rect) -> Rect` - The axis-aligned bounding box of `rect`'s four transformed corners.

## UnitPoint

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::UnitPoint;` | **Crate:** `elg-paint`
- **Summary:** A position relative to the bounds of the shape being filled: (0, 0) is the top-leading corner and (1, 1) the bottom-trailing one.

```rust
pub struct UnitPoint {
    pub x: f32,
    pub y: f32,
}
```

**Fields:**
- `x: f32`: Horizontal fraction, 0 at the leading edge.
- `y: f32`: Vertical fraction, 0 at the top edge.

**Methods:**
- `pub const fn new(x: f32, y: f32) -> Self` - A point from its two fractions.
- `pub fn resolve(self, bounds: Rect) -> Point` - The point inside `bounds`.

## VerticalAlignment

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::VerticalAlignment;` | **Crate:** `elg-geometry`
- **Summary:** A vertical position within a space.

```rust
pub enum VerticalAlignment {
    Top,
    Center,
    Bottom,
    FirstTextBaseline,
    LastTextBaseline,
}
```

**Variants:**
- `Top`: The top edge.
- `Center`: The middle.
- `Bottom`: The bottom edge.
- `FirstTextBaseline`: The baseline of the first line of text, falling back to the bottom edge.
- `LastTextBaseline`: The baseline of the last line of text, falling back to the bottom edge.

## ViewMask

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ViewMask;` | **Crate:** `elg-ui`
- **Summary:** The kind of a mask that is a view.

```rust
pub struct ViewMask;
```
