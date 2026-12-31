# Shapes, Gradients & Visual Effects

> Draw GPU-antialiased vector shapes and gradients, layer frosted glass backdrop blurs, stack drop and inner shadows, apply Transform2D matrices, blend modes, masks, and color filters.

Elegance renders vector shapes, multi-stop gradients, Gaussian and frosted-glass backdrop blurs, layered shadows, 2D affine transforms, blend modes, masks, and real-time color matrix filters directly on the GPU. Every effect accepts reactive values and interpolates smoothly at display refresh rates.

## Live Demo: GPU Effects Gallery

> **Live Example: Effects Gallery** (`cargo run -p eleganceui-examples --example effects-gallery`): Switch tabs to explore frosted glass backdrop blurs, color filters and blend modes, layered drop and inner shadows, gradients, masks, and interactive 2D transforms.

## Built-In & Custom Vector Shapes

Elegance provides geometric shape primitives that work both as standalone views (`.fill(...)`, `.stroke(...)`, `.stroke_border(...)`) and as clip or background geometry (`.clip_shape(...)`, `.background_in(...)`):

- `Rectangle()`, `RoundedRectangle(radius)` (also supports per-corner `CornerRadii` and `CornerStyle::Continuous`), `Circle()`, and `Capsule()`.
- `PathShape(path, PathShapeOptions { view_box, fill_rule })` for scaling a prebuilt `Path`.
- `CustomShape(|rect| -> Path)` when a silhouette depends on the view's laid-out `Rect`.

```rust
let diamond = CustomShape(|rect| {
    let mut p = Path::new();
    let cx = rect.x + rect.width * 0.5;
    let cy = rect.y + rect.height * 0.5;
    p.move_to(Point::new(cx, rect.y));
    p.line_to(Point::new(rect.x + rect.width, cy));
    p.line_to(Point::new(cx, rect.y + rect.height));
    p.line_to(Point::new(rect.x, cy));
    p.close();
    p
}, FillRule::NonZero);

elg! {
    HStack(spacing: 16) {
        RoundedRectangle(14, CornerStyle::Continuous)
            .fill(.surface_raised)
            .stroke_border(.accent, 2.0)
            .frame(72, 72)

        Circle()
            .trim(0.0, 0.72)
            .stroke_with(.accent, 5.0, |o| o.cap(LineCap::Round))
            .frame(64, 64)

        { diamond }
            .fill(Color::hex(0x6366F1))
            .frame(64, 64)
    }
}
```

Use `.stroke_border(...)` when you want the stroke inset inside the shape's bounds (preventing edge clipping against sibling frames), and `.trim(from, to)` to draw partial progress rings, dual-arc indicators, or animated path reveals.

### Advanced Strokes, Paint Order & Hairline Borders

Every `Shape` exposes fine-grained stroke builders via `ShapeExt`:

- `.stroke_styled(paint, style)` and `.stroke_border_styled(paint, style)` apply a reusable `StrokeStyle` (caps, joins, miter limit, dash pattern, double strokes).
- `.stroke_alignment(StrokeAlignment::Inside | Center | Outside)` and `.stroke_width(width)` adjust an existing stroke (supporting reactive widths and `BorderWidth::Hairline` for crisp 1-physical-pixel strokes).
- `.paint_order(StrokePaintOrder::BelowFill)` paints the stroke behind the fill so thick outlines never encroach on the shape's interior.

For arbitrary views (not just `Shape`), `StyleExt` offers matching border, outline, background, overlay, and mask helpers:

- **Borders and outlines:** `.border(paint, width)` and `.outline(paint, width)`, with the options of a stroke: `.border(.accent, 2, shape: RoundedRectangle(8), dash: [6.0, 4.0])`. `edges:` draws a border along some sides only, as in `.border(.outline, .hairline, edges: .bottom)`, and with rounded corners the line goes around those at its ends. A width of `.hairline` is one physical pixel.
- **Aligned layers & masks:** `.background_aligned(view, alignment)`, `.background_view_with(view, |o| ...)`, `.overlay_aligned(view, alignment)`, `.mask_aligned(view, alignment)`, and `.mask_with(mask, |o| ...)`.
- **Corner rounding:** `.corner_radius(12)`, with another radius for some corners (`.corner_radius(12, bottom: 0)`, `.corner_radius(0, top_left: 12)`), and `style: .continuous` for smooth continuous (squircle) corners without constructing a `RoundedRectangle`.

## Multi-Stop Gradients

All four gradient types (`LinearGradient`, `RadialGradient`, `AngularGradient`, and `EllipticalGradient`) implement `Into<ShapeStyle>`, so you can pass them to `.fill(...)`, `.background(...)`, `.foreground_style(...)`, or `.stroke(...)`. For smoother transitions across complementary hues, set `.color_space(ColorSpace::Oklab)` or `ColorSpace::Oklch`:

```rust
let stops = vec![
    GradientStop::new(Color::hex(0x38BDF8), 0.0),
    GradientStop::new(Color::hex(0x6366F1), 0.55),
    GradientStop::new(Color::hex(0xEC4899), 1.0),
];

elg! {
    HStack(spacing: 16) {
        RoundedRectangle(14)
            .fill(
                LinearGradient::new(stops, UnitPoint::TOP_LEADING, UnitPoint::BOTTOM_TRAILING)
                    .color_space(ColorSpace::Oklab)
            )
            .frame(140, 72)

        Circle()
            .fill(AngularGradient::colors([
                Color::hex(0x38BDF8),
                Color::hex(0xA855F7),
                Color::hex(0xF97316),
                Color::hex(0x38BDF8),
            ]))
            .frame(72, 72)

        RoundedRectangle(14)
            .fill(RadialGradient::colors([
                Color::hex(0xFDE047),
                Color::hex(0xEA580C),
            ]))
            .frame(72, 72)
    }
}
```

## Frosted Glass (`.backdrop_blur_in`)

Create adaptive frosted glass panels by combining one of the `ThemeColor::Glass*` surface tints with `.backdrop_blur(...)`, `.backdrop_blur_with(radius, |o| ...)`, or `.backdrop_blur_in(...)` and a `ThemeBlur` radius (`Xs` through `Xxxl`) or an explicit `f32` blur radius. Optional `saturation` boosts vibrant backgrounds behind the glass, while a touch of `noise` reduces gradient banding:

```rust
elg! {
    VStack(alignment: .leading, spacing: 4) {
        Text("Now Playing").font(.caption).foreground_style(.secondary)
        Text("Midnight City").font(.headline)
    }
    .padding(16)
    .background_in(ThemeColor::GlassRegular, RoundedRectangle(16))
    .backdrop_blur_in(ThemeBlur::Xl, RoundedRectangle(16), |o| {
        o.saturation(1.8).noise(0.02)
    })
    .border(Color::WHITE.with_opacity(0.18), 1, shape: RoundedRectangle(16))
}
```

## Layered Drop Shadows & Inner Shadows

Stack multiple `.shadow_with(...)` calls on a single view to combine a crisp contact shadow with a soft ambient glow, or carve recessed wells with `.inner_shadow_with(...)`:

```rust
elg! {
    HStack(spacing: 24) {
        RoundedRectangle(16)
            .fill(.surface)
            .frame(120, 76)
            .shadow_with(|s| s.color(Color::BLACK.with_opacity(0.18)).radius(3).y(1))
            .shadow_with(|s| s.color(Color::BLACK.with_opacity(0.14)).radius(24).y(12).spread(-2))

        RoundedRectangle(16)
            .fill(.surface_raised)
            .frame(120, 76)
            .inner_shadow_with(|s| s.color(Color::BLACK.with_opacity(0.28)).radius(10).y(3))
    }
}
```

## 2D Affine Transforms (`Transform2D`)

Transform modifiers rotate, scale (`.scale_effect`, `.scale_effect_with`, `.scale_effect_xy`, `.scale_effect_xy_with`), skew (`.skew_x`, `.skew_y`, `.skew_effect`, `.skew_effect_with`), flip (`.flip_horizontal`, `.flip_vertical`), or apply an arbitrary `Transform2D` matrix visually around an anchor (default `UnitPoint::CENTER`) **without altering sibling layout**:

```rust
let tilted = State::new(false);

elg! {
    HStack(spacing: 20) {
        RoundedRectangle(12)
            .fill(.accent)
            .frame(72, 56)
            .skew_x(move || if tilted.get() { -18.0 } else { 18.0 })
            .on_click(move |_| {
                with_animation(Animation::spring(0.42, 0.8), move || tilted.toggle());
            })

        Text("REFLECT").font(.headline).flip_horizontal()

        RoundedRectangle(12)
            .fill(Color::hex(0x7B5BFF))
            .frame(72, 56)
            .transform_effect(
                Transform2D::scale(1.1, 0.95)
                    .skewed(12.0, -6.0)
                    .rotated(-10.0)
            )
    }
}
```

Use `Transform2D` whenever you need explicit composition order (`.then(...)`, `.translated(...)`, `.rotated(...)`, `.scaled(...)`, `.skewed(...)`), matrix inversion (`.invert()`), or transformed vector paths (`path.transform(matrix)`).

> **TIP: Hit testing on transformed views**
> By default, pointer hit testing operates in the view's untransformed layout bounds. If you rotate or scale an interactive button significantly and want clicks to match the transformed silhouette, chain `.hit_test_transformed(true)` or configure it in `.rotation_effect_with(...)` / `.transform_effect_with(...)`.

## Color Filters, Blend Modes, and Masks

Apply real-time color matrix filters (`.grayscale`, `.sepia`, `.hue_rotation`, `.saturation`, `.contrast`, `.brightness`, `.color_invert`, `.color_invert_amount`, `.color_multiply`, `.luminance_to_alpha`, or a custom `.color_filter(ColorFilter::Matrix(ColorMatrix::...))`), composite overlapping layers with `.blend_mode(BlendMode::...)`, and clip complex alpha silhouettes with `.mask(...)`, `.mask_aligned(...)`, or `.mask_with(...)`:

```rust
elg! {
    ZStack {
        Rectangle()
            .fill(
                LinearGradient::colors([Color::hex(0x38BDF8), Color::hex(0xEC4899)])
                    .from_to(UnitPoint::LEADING, UnitPoint::TRAILING),
            )
            .frame(220, 64)
            .mask(
                Text("ELEGANCE")
                    .font(Font::inter(38.0, .bold))
            )
    }
}
```

When adjusting `.opacity(...)` on a group of overlapping children, add `.compositing_group()` before `.opacity(...)` so children flatten together first rather than revealing overlapping seams underneath.

### Key Visual Effect Modifiers

| Option | Type | Description |
| --- | --- | --- |
| `.backdrop_blur_in(radius, shape, \|o\| ...)` | `ThemeBlur \| f32, Shape` | Blurs content behind the view inside a shape, with optional saturation, brightness, and film noise. |
| `.blur(radius) / .blur_with(radius, \|o\| ...)` | `impl IntoProp<f32>` | Applies a GPU Gaussian blur to the view and its descendants (opaque(true) clamps edge alpha). |
| `.shadow_with(\|s\| ...) / .inner_shadow_with(\|s\| ...)` | `ShadowOptions` | Adds stackable drop shadows or inset shadows with color, radius, x/y offset, and spread. |
| `.rotation_effect / .scale_effect / .skew_x / .transform_effect` | `impl IntoProp<f32 \| Transform2D>` | Visual 2D transforms around an anchor without reflowing neighboring layout. |
| `.blend_mode(mode) / .compositing_group()` | `BlendMode` | Composites with Multiply, Screen, Overlay, SoftLight, Difference, Hue, Luminosity, and more. |
| `.mask(view) / .clip_shape(shape)` | `impl IntoMask / impl IntoShape` | Uses arbitrary view alpha channels as a mask or clips geometry to any vector shape. |
| `.grayscale / .sepia / .hue_rotation / .saturation / .contrast / .brightness` | `impl IntoProp<f32>` | Animatable GPU color-matrix adjustments. |

### Shapes & Effects APIs

- [`Shape`](../../reference/paint-shapes.md) (struct): Vector shape view supporting fills, strokes, inset borders, and path trimming.
- [`ShapeExt`](../../reference/modifiers.md) (trait): Fill, trim, stroke, and stroke_border builders for built-in and custom shapes.
- [`CustomShape`](../../reference/paint-shapes.md) (struct): Procedural shape computed from its laid-out Rect.
- [`LinearGradient`](../../reference/paint-shapes.md) (struct): Multi-stop linear gradient between two UnitPoints.
- [`AngularGradient`](../../reference/paint-shapes.md) (struct): Conic sweep gradient around a center UnitPoint.
- [`EllipticalGradient`](../../reference/paint-shapes.md) (struct): Fractional-radius elliptical gradient around a center UnitPoint.
- [`ColorFilter`](../../reference/paint-shapes.md) (enum): Custom GPU color filter including ColorMatrix transforms.
- [`StyleExt`](../../reference/modifiers.md) (trait): The family with transforms, shadows, Gaussian and backdrop blur, blend modes, and color filters.
- [`Transform2D`](../../reference/paint-shapes.md) (struct): Composable 2D affine matrix with inversion and path transformation.
- [`BlendMode`](../../reference/paint-shapes.md) (enum): Porter-Duff and separable GPU compositing blend modes.
