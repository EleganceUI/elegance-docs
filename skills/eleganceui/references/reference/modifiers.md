# Elegance UI: All View Modifiers

> Complete index of all 252 chained view modifiers in `eleganceui::prelude::*`, by family.
> Built-in views have every family. A component has the families it derives (`#[derive(ViewExt)]` for all of them), and always `Placement`.

## Layout, Padding & Frames

Spacing, fixed and flexible frames, aspect ratio, safe areas, and size or position observers.

- **`.aspect_ratio()`** (`LayoutExt`): Sizes the view at an aspect ratio: width divided by height, or with None that of the view's ideal size.
  `fn aspect_ratio(self, ratio: impl Number, mode: impl Into<ContentMode>) -> Out`
- **`.aspect_ratio_with()`** (`LayoutExt`): An aspect ratio as options say, where the ratio is the view's own (an image's) unless it is given: .aspect_ratio(mode: .fill) or .aspect_ratio(ratio: 1.5, mode: .fill).
  `fn aspect_ratio_with( self, options: impl FnOnce(AspectRatioOptions) -> AspectRatioOptions, ) -> Out`
- **`.container_relative_frame()`** (`LayoutExt`): Sizes the view along axes to match its enclosing container (or scroll viewport).
  `fn container_relative_frame(self, axes: impl Into<LayoutAxes>) -> Out`
- **`.container_relative_frame_with()`** (`LayoutExt`): Sizes the view along axes relative to its container (or scroll viewport), divided into columns or rows by options: .container_relative_frame(.horizontal, count: 3, spacing: 12).
  `fn container_relative_frame_with( self, axes: impl Into<LayoutAxes>, options: impl FnOnce(ContainerRelativeFrameOptions) -> ContainerRelativeFrameOptions, ) -> Out`
- **`.coordinate_space()`** (`LayoutExt`): Names the coordinate space of this view so descendants can query or observe frames relative to its top-left corner via CoordinateSpace::named or .on_geometry_change("name", ...).
  `fn coordinate_space(self, name: impl Into<Cow<'static, str>>) -> Out`
- **`.fixed_size()`** (`LayoutExt`): Proposes nothing on either axis, so the view takes its ideal size.
  `fn fixed_size(self) -> Out`
- **`.fixed_size_axes()`** (`LayoutExt`): Offers nothing on the chosen axes, so the view takes its ideal size there.
  `fn fixed_size_axes(self, horizontal: bool, vertical: bool) -> Out`
- **`.frame()`** (`LayoutExt`): A frame of fixed (or reactive) dimensions, with the content aligned in it.
  `fn frame(self, width: impl IntoProp<f32>, height: impl IntoProp<f32>) -> Out`
- **`.frame_flexible()`** (`LayoutExt`): A frame whose size is a range.
  `fn frame_flexible(self, options: FlexibleFrameOptions) -> Out`
- **`.frame_size()`** (`LayoutExt`): A frame of one fixed size that follows state, like frame but laid out again whenever the size changes: a panel or a window that is resized by dragging.
  `fn frame_size(self, size: impl IntoProp<Size>, alignment: impl Into<Alignment>) -> Out`
- **`.frame_with()`** (`LayoutExt`): A frame with options.
  `fn frame_with(self, options: impl FnOnce(FrameOptions) -> FrameOptions) -> Out`
- **`.ignores_safe_area()`** (`LayoutExt`): Zeroes out edges from SafeAreaInsetsKey for this view and its descendants so content can extend into those safe-area regions.
  `fn ignores_safe_area(self, edges: impl Into<Edges>) -> Out`
- **`.on_geometry_change()`** (`LayoutExt`): Calls action with the logical Rect of this view in space (in points) once placed, and again whenever its logical size or position in space changes across resizes, layout moves, or scroll offsets.
  `fn on_geometry_change( self, space: impl Into<CoordinateSpace>, action: impl FnMut(Rect) + 'static, ) -> Out`
- **`.on_geometry_change_of()`** (`LayoutExt`): Evaluates select against this view's logical GeometryProxy after layout and paint, calling action only when the returned value changes.
  `fn on_geometry_change_of<T: Clone + PartialEq + 'static>( self, select: impl Fn(GeometryProxy) -> T + 'static, action: impl FnMut(T) + 'static, ) -> Out`
- **`.on_size_change()`** (`LayoutExt`): Calls action with the size of the view in device pixels once it is laid out, and again when that size changes, as the view is resized or moved to a display of another scale.
  `fn on_size_change(self, action: impl FnMut(PixelSize) + 'static) -> Out`
- **`.padding()`** (`LayoutExt`): Space of length on every side.
  `fn padding(self, length: impl IntoProp<f32>) -> Out`
- **`.padding_edges()`** (`LayoutExt`): Space of length on the given edges.
  `fn padding_edges(self, edges: impl Into<Edges>, length: impl IntoProp<f32>) -> Out`
- **`.padding_insets()`** (`LayoutExt`): Space of the given size on each edge.
  `fn padding_insets(self, insets: impl IntoProp<EdgeInsets>) -> Out`
- **`.padding_with()`** (`LayoutExt`): Space on the sides that options sets.
  `fn padding_with(self, options: impl FnOnce(PaddingOptions) -> PaddingOptions) -> Out`
- **`.relative_frame()`** (`LayoutExt`): Sizes the view as fractions of its container's offered width and height, aligned at centre.
  `fn relative_frame(self, width: impl IntoProp<f32>, height: impl IntoProp<f32>) -> Out`
- **`.relative_frame_with()`** (`LayoutExt`): Sizes the view relative to its container as options say: .relative_frame(width: 0.5, alignment: .leading).
  `fn relative_frame_with( self, options: impl FnOnce(RelativeFrameOptions) -> RelativeFrameOptions, ) -> Out`
- **`.safe_area_padding()`** (`LayoutExt`): Adds padding matching the window's SafeAreaInsetsKey on edges and consumes those safe-area edges for descendants so nested safe-area padding does not double-pad.
  `fn safe_area_padding(self, edges: impl Into<Edges>) -> Out`

## Backgrounds, Borders, Blur & Visual Effects

Backgrounds, overlays, borders, masks, backdrop blur, opacity, clipping, shadows, transforms, filters, blend modes, tint, and redaction.

- **`.allows_hit_testing()`** (`StyleExt`): With false, the view and everything in it ignore the pointer.
  `fn allows_hit_testing(self, allows: bool) -> Out`
- **`.backdrop_blur()`** (`StyleExt`): A blurred copy of what is behind this view, in its frame and behind it, radius points soft: what a tint behind the view lets through.
  `fn backdrop_blur(self, radius: impl IntoProp<f32>) -> Out`
- **`.backdrop_blur_in()`** (`StyleExt`): The same in the shape given.
  `fn backdrop_blur_in( self, radius: impl IntoProp<f32>, shape: impl IntoShape, options: impl FnOnce(BackdropOptions) -> BackdropOptions, ) -> Out`
- **`.backdrop_blur_with()`** (`StyleExt`): The same, with the adjustments that options makes to the defaults: .backdrop_blur(30, saturation: 1.8) in elg!.
  `fn backdrop_blur_with( self, radius: impl IntoProp<f32>, options: impl FnOnce(BackdropOptions) -> BackdropOptions, ) -> Out`
- **`.background()`** (`StyleExt`): A fill behind this view.
  `fn background(self, style: impl IntoProp<ShapeStyle>) -> Out`
- **`.background_aligned()`** (`StyleExt`): A view behind this one, sized to it and aligned.
  `fn background_aligned(self, view: impl IntoView, alignment: impl Into<Alignment>) -> Out`
- **`.background_in()`** (`StyleExt`): A fill in the shape behind this view.
  `fn background_in(self, style: impl IntoProp<ShapeStyle>, shape: impl IntoShape) -> Out`
- **`.background_view()`** (`StyleExt`): A view behind this one, sized to it and centred.
  `fn background_view(self, view: impl IntoView) -> Out`
- **`.background_view_with()`** (`StyleExt`): A view behind this one, placed as options say: .background_view(view, alignment: .top).
  `fn background_view_with( self, view: impl IntoView, options: impl FnOnce(DecorationOptions) -> DecorationOptions, ) -> Out`
- **`.blend_mode()`** (`StyleExt`): How what the view draws combines with what is behind it.
  `fn blend_mode(self, mode: impl Into<BlendMode>) -> Out`
- **`.blur()`** (`StyleExt`): Blurs what the view draws with a Gaussian of radius points.
  `fn blur(self, radius: impl IntoProp<f32>) -> Out`
- **`.blur_with()`** (`StyleExt`): The same, with options on how the edges are blurred.
  `fn blur_with( self, radius: impl IntoProp<f32>, options: impl FnOnce(BlurOptions) -> BlurOptions, ) -> Out`
- **`.border()`** (`StyleExt`): A line of width inside the edge of this view (logical points or BorderWidth::Hairline).
  `fn border( self, style: impl IntoProp<ShapeStyle>, width: impl IntoProp<BorderWidth>, ) -> Out`
- **`.border_edges()`** (`StyleExt`): Draws borders along the selected edges inside this view's bounds without overlapping at corners.
  `fn border_edges( self, edges: impl Into<Edges>, style: impl IntoProp<ShapeStyle>, width: impl IntoProp<BorderWidth>, ) -> Out`
- **`.border_in()`** (`StyleExt`): A line of width inside the edge of shape over this view (logical points or BorderWidth::Hairline).
  `fn border_in( self, style: impl IntoProp<ShapeStyle>, width: impl IntoProp<BorderWidth>, shape: impl IntoShape, ) -> Out`
- **`.border_styled()`** (`StyleExt`): A styled border (dashed, dotted, double, etc.) inside the edge of this view.
  `fn border_styled(self, style: impl IntoProp<ShapeStyle>, stroke: StrokeStyle) -> Out`
- **`.border_styled_in()`** (`StyleExt`): A styled border inside the edge of shape over this view.
  `fn border_styled_in( self, style: impl IntoProp<ShapeStyle>, stroke: StrokeStyle, shape: impl IntoShape, ) -> Out`
- **`.border_styled_with()`** (`StyleExt`): A styled border configured with options: .border_styled(.accent, StrokeStyle::dashed(2.0, 6.0, 4.0), corner_radius: 8) in elg!.
  `fn border_styled_with( self, style: impl IntoProp<ShapeStyle>, stroke: StrokeStyle, options: impl FnOnce(BorderOptions) -> BorderOptions, ) -> Out`
- **`.border_with()`** (`StyleExt`): A border configured with options: .border(.accent, 2, shape: RoundedRectangle(8), dash: [6.0, 4.0]) in elg!.
  `fn border_with( self, style: impl IntoProp<ShapeStyle>, width: impl IntoProp<BorderWidth>, options: impl FnOnce(BorderOptions) -> BorderOptions, ) -> Out`
- **`.brightness()`** (`StyleExt`): Adds amount to each colour: -1 is black, 0 unchanged, 1 white.
  `fn brightness(self, amount: impl IntoProp<f32>) -> Out`
- **`.clip_shape()`** (`StyleExt`): Draws and takes hits only inside shape, which fills the view's bounds.
  `fn clip_shape(self, shape: impl IntoShape) -> Out`
- **`.clipped()`** (`StyleExt`): Clips to the bounds.
  `fn clipped(self) -> Out`
- **`.color_filter()`** (`StyleExt`): Adjusts the colours of what the view draws.
  `fn color_filter(self, filter: ColorFilter) -> Out`
- **`.color_invert()`** (`StyleExt`): Inverts the colours.
  `fn color_invert(self) -> Out`
- **`.color_invert_amount()`** (`StyleExt`): Inverts the colours by amount: 0 is unchanged, 1 inverted.
  `fn color_invert_amount(self, amount: impl IntoProp<f32>) -> Out`
- **`.color_multiply()`** (`StyleExt`): Multiplies every pixel, its alpha too, by color: tints what is white and darkens the rest.
  `fn color_multiply(self, color: impl IntoProp<Color>) -> Out`
- **`.compositing_group()`** (`StyleExt`): Draws what is inside as one image first, and combines that: blend modes inside blend with each other only.
  `fn compositing_group(self) -> Out`
- **`.content_shape()`** (`StyleExt`): Takes hits where shape, which fills the view's bounds, is instead of where the content draws.
  `fn content_shape(self, shape: impl IntoShape) -> Out`
- **`.continuous_corner_radius()`** (`StyleExt`): Clips to a rounded rectangle with continuous (squircle) corner smoothing.
  `fn continuous_corner_radius(self, radius: impl Number) -> Out`
- **`.contrast()`** (`StyleExt`): 0 is flat gray, 1 unchanged, more is more contrast.
  `fn contrast(self, amount: impl IntoProp<f32>) -> Out`
- **`.corner_radii()`** (`StyleExt`): Clips to a rounded rectangle with per-corner radii (or a uniform radius / reactive prop).
  `fn corner_radii(self, radii: impl IntoProp<CornerRadii>) -> Out`
- **`.corner_radii_with()`** (`StyleExt`): Clips to a rounded rectangle with the corners that options round: .corner_radii(top_left: 12, top_right: 12).
  `fn corner_radii_with( self, options: impl FnOnce(CornerRadiiOptions) -> CornerRadiiOptions, ) -> Out`
- **`.corner_radius()`** (`StyleExt`): Clips to a rounded rectangle with a uniform radius, per-corner CornerRadii, or a reactive prop producing either.
  `fn corner_radius(self, radii: impl IntoProp<CornerRadii>) -> Out`
- **`.flip_horizontal()`** (`StyleExt`): Mirrors what the view draws horizontally about its centre.
  `fn flip_horizontal(self) -> Out`
- **`.flip_vertical()`** (`StyleExt`): Mirrors what the view draws vertically about its centre.
  `fn flip_vertical(self) -> Out`
- **`.grayscale()`** (`StyleExt`): 0 is unchanged, 1 fully gray.
  `fn grayscale(self, amount: impl IntoProp<f32>) -> Out`
- **`.hairline_border()`** (`StyleExt`): A crisp 1-physical-pixel border inside the edge of this view.
  `fn hairline_border(self, style: impl IntoProp<ShapeStyle>) -> Out`
- **`.hairline_border_edges()`** (`StyleExt`): Draws crisp 1-physical-pixel hairline borders along the selected edges inside this view's bounds.
  `fn hairline_border_edges( self, edges: impl Into<Edges>, style: impl IntoProp<ShapeStyle>, ) -> Out`
- **`.hit_test_transformed()`** (`StyleExt`): Enables or disables transform-aware hit testing for transformed views in this subtree.
  `fn hit_test_transformed(self, enabled: impl IntoProp<bool>) -> Out`
- **`.hue_rotation()`** (`StyleExt`): Turns each hue around the colour wheel by degrees.
  `fn hue_rotation(self, degrees: impl IntoProp<f32>) -> Out`
- **`.inner_shadow()`** (`StyleExt`): A shadow inside the shape of what the view draws, from its edges inward.
  `fn inner_shadow(self, shadow: impl IntoProp<Shadow>) -> Out`
- **`.inner_shadow_with()`** (`StyleExt`): An inner shadow as options say, from the default one.
  `fn inner_shadow_with(self, options: impl FnOnce(ShadowOptions) -> ShadowOptions) -> Out`
- **`.luminance_to_alpha()`** (`StyleExt`): Makes brightness opacity: white stays and black goes.
  `fn luminance_to_alpha(self) -> Out`
- **`.mask()`** (`StyleExt`): Shows this view only where mask is opaque.
  `fn mask<Kind>(self, mask: impl IntoMask<Kind>) -> Out`
- **`.mask_aligned()`** (`StyleExt`): Shows this view only where mask, sized to it and aligned, is opaque.
  `fn mask_aligned(self, mask: impl IntoView, alignment: impl Into<Alignment>) -> Out`
- **`.mask_with()`** (`StyleExt`): A mask placed as options say.
  `fn mask_with<Kind>( self, mask: impl IntoMask<Kind>, options: impl FnOnce(DecorationOptions) -> DecorationOptions, ) -> Out`
- **`.offset()`** (`StyleExt`): Moves what is drawn, and where it is hit, without moving the layout.
  `fn offset(self, x: impl IntoProp<f32>, y: impl IntoProp<f32>) -> Out`
- **`.opacity()`** (`StyleExt`): Fades the view and what it draws, 0 to 1.
  `fn opacity(self, opacity: impl IntoProp<f32>) -> Out`
- **`.outline()`** (`StyleExt`): An outline of width drawn outside this view's bounds without shifting layout.
  `fn outline( self, style: impl IntoProp<ShapeStyle>, width: impl IntoProp<BorderWidth>, ) -> Out`
- **`.outline_styled()`** (`StyleExt`): A styled outline drawn outside this view's bounds without shifting layout.
  `fn outline_styled(self, style: impl IntoProp<ShapeStyle>, stroke: StrokeStyle) -> Out`
- **`.outline_styled_with()`** (`StyleExt`): A styled outline configured with options: .outline_styled(.accent, StrokeStyle::dashed(2.0, 6.0, 4.0), offset: 4) in elg!.
  `fn outline_styled_with( self, style: impl IntoProp<ShapeStyle>, stroke: StrokeStyle, options: impl FnOnce(OutlineOptions) -> OutlineOptions, ) -> Out`
- **`.outline_with()`** (`StyleExt`): An outline configured with options: .outline(.accent, 2, offset: 4, corner_radius: 8) in elg!.
  `fn outline_with( self, style: impl IntoProp<ShapeStyle>, width: impl IntoProp<BorderWidth>, options: impl FnOnce(OutlineOptions) -> OutlineOptions, ) -> Out`
- **`.overlay()`** (`StyleExt`): A view in front of this one, sized to it and centred.
  `fn overlay(self, view: impl IntoView) -> Out`
- **`.overlay_aligned()`** (`StyleExt`): A view in front of this one, sized to it and aligned.
  `fn overlay_aligned(self, view: impl IntoView, alignment: impl Into<Alignment>) -> Out`
- **`.overlay_with()`** (`StyleExt`): A view in front of this one, placed as options say.
  `fn overlay_with( self, view: impl IntoView, options: impl FnOnce(DecorationOptions) -> DecorationOptions, ) -> Out`
- **`.redacted()`** (`StyleExt`): Renders text and standard controls inside this view as rounded skeleton placeholders while redacted is true, preserving their measured layout and disabling interaction.
  `fn redacted(self, redacted: impl IntoProp<bool>) -> Out`
- **`.redaction_style()`** (`StyleExt`): Sets the fill style (colour or gradient) used by redacted placeholders inside this view.
  `fn redaction_style(self, style: impl IntoProp<ShapeStyle>) -> Out`
- **`.rotation_effect()`** (`StyleExt`): Turns what the view draws by degrees clockwise about its centre, without changing its layout or where it is hit.
  `fn rotation_effect(self, degrees: impl IntoProp<f32>) -> Out`
- **`.rotation_effect_with()`** (`StyleExt`): The same, about the point options say.
  `fn rotation_effect_with( self, degrees: impl IntoProp<f32>, options: impl FnOnce(AnchorOptions) -> AnchorOptions, ) -> Out`
- **`.saturation()`** (`StyleExt`): 0 is gray, 1 unchanged, more is more vivid.
  `fn saturation(self, amount: impl IntoProp<f32>) -> Out`
- **`.scale_effect()`** (`StyleExt`): Scales what the view draws by scale on both axes about its centre, without changing its layout or where it is hit.
  `fn scale_effect(self, scale: impl IntoProp<f32>) -> Out`
- **`.scale_effect_with()`** (`StyleExt`): The same, about the point options say.
  `fn scale_effect_with( self, scale: impl IntoProp<f32>, options: impl FnOnce(AnchorOptions) -> AnchorOptions, ) -> Out`
- **`.scale_effect_xy()`** (`StyleExt`): Scales by x across and y down.
  `fn scale_effect_xy(self, x: impl IntoProp<f32>, y: impl IntoProp<f32>) -> Out`
- **`.scale_effect_xy_with()`** (`StyleExt`): View modifier from StyleExt.
  `fn scale_effect_xy_with( self, x: impl IntoProp<f32>, y: impl IntoProp<f32>, options: impl FnOnce(AnchorOptions) -> AnchorOptions, ) -> Out`
- **`.sepia()`** (`StyleExt`): 0 is unchanged, 1 fully sepia.
  `fn sepia(self, amount: impl IntoProp<f32>) -> Out`
- **`.shadow()`** (`StyleExt`): A shadow of the shape of what the view draws.
  `fn shadow(self, shadow: impl IntoProp<Shadow>) -> Out`
- **`.shadow_with()`** (`StyleExt`): A shadow as options say, from the default one: .shadow(radius: 4, y: 2).
  `fn shadow_with(self, options: impl FnOnce(ShadowOptions) -> ShadowOptions) -> Out`
- **`.skew_effect()`** (`StyleExt`): Skews (shears) what the view draws by x_degrees horizontally and y_degrees vertically about its centre, without changing its layout or where it is hit.
  `fn skew_effect( self, x_degrees: impl IntoProp<f32>, y_degrees: impl IntoProp<f32>, ) -> Out`
- **`.skew_effect_with()`** (`StyleExt`): The same, about the point options say.
  `fn skew_effect_with( self, x_degrees: impl IntoProp<f32>, y_degrees: impl IntoProp<f32>, options: impl FnOnce(AnchorOptions) -> AnchorOptions, ) -> Out`
- **`.skew_x()`** (`StyleExt`): Skews what the view draws horizontally by degrees about its centre.
  `fn skew_x(self, degrees: impl IntoProp<f32>) -> Out`
- **`.skew_y()`** (`StyleExt`): Skews what the view draws vertically by degrees about its centre.
  `fn skew_y(self, degrees: impl IntoProp<f32>) -> Out`
- **`.tint()`** (`StyleExt`): The accent colour of the controls inside, which is the accent of the theme unless set.
  `fn tint(self, color: impl IntoProp<Color>) -> Out`
- **`.transform_effect()`** (`StyleExt`): Applies a 2D affine transform to what the view draws about its centre, without changing its layout or where it is hit.
  `fn transform_effect(self, transform: impl IntoProp<Transform2D>) -> Out`
- **`.transform_effect_with()`** (`StyleExt`): The same, about the point options say.
  `fn transform_effect_with( self, transform: impl IntoProp<Transform2D>, options: impl FnOnce(AnchorOptions) -> AnchorOptions, ) -> Out`
- **`.unredacted()`** (`StyleExt`): Opts this view and its descendants out of an enclosing redacted modifier so they render normally.
  `fn unredacted(self) -> Out`

## Typography & Foreground

Fonts, weights, foreground styles, italics, line spacing, line limits, tracking, underlines, strikethrough, and text effects.

- **`.dynamic_type_scale()`** (`TextExt`): Scales font sizes of Text and TextField views in this subtree by scale (defaults to 1.0).
  `fn dynamic_type_scale(self, scale: impl IntoProp<f32>) -> Out`
- **`.font()`** (`TextExt`): The font of the text inside, unless it is given another.
  `fn font(self, font: impl IntoProp<Font>) -> Out`
- **`.font_feature()`** (`TextExt`): Enables or configures an OpenType feature on text inside.
  `fn font_feature(self, feature: impl IntoProp<FontFeature>) -> Out`
- **`.font_features()`** (`TextExt`): Configures multiple OpenType features on text inside.
  `fn font_features(self, features: impl IntoProp<Vec<FontFeature>>) -> Out`
- **`.font_weight()`** (`TextExt`): The weight of the font inside, which keeps its size and family.
  `fn font_weight(self, weight: impl IntoProp<Weight>) -> Out`
- **`.foreground_style()`** (`TextExt`): The fill style (colour, gradient, or backdrop) of the text and shapes inside that have none of their own.
  `fn foreground_style(self, style: impl IntoProp<ShapeStyle>) -> Out`
- **`.italic()`** (`TextExt`): Sets whether the font inside is slanted (italic), keeping its family, size, and weight.
  `fn italic(self, italic: impl IntoProp<bool>) -> Out`
- **`.line_height()`** (`TextExt`): Explicit line box height in points, vertically centered with symmetric half-leading.
  `fn line_height(self, height: impl IntoProp<f32>) -> Out`
- **`.line_height_multiple()`** (`TextExt`): Multiplier applied to the font's natural line height, with symmetric half-leading.
  `fn line_height_multiple(self, multiple: impl IntoProp<f32>) -> Out`
- **`.line_limit()`** (`TextExt`): Maximum number of lines to show (0 means no limit).
  `fn line_limit(self, lines: impl IntoProp<usize>) -> Out`
- **`.line_spacing()`** (`TextExt`): Extra vertical space between consecutive lines, in points.
  `fn line_spacing(self, spacing: impl IntoProp<f32>) -> Out`
- **`.monospaced_digits()`** (`TextExt`): Uses tabular (equal-width) figures (tnum = 1) for text inside.
  `fn monospaced_digits(self) -> Out`
- **`.multiline_text_alignment()`** (`TextExt`): Horizontal alignment of lines within multi-line text.
  `fn multiline_text_alignment(self, alignment: impl IntoProp<TextAlignment>) -> Out`
- **`.strikethrough()`** (`TextExt`): Draws a strikethrough line across text while strikethrough is true.
  `fn strikethrough(self, strikethrough: impl IntoProp<bool>) -> Out`
- **`.text_outline()`** (`TextExt`): Alias for text_stroke.
  `fn text_outline(self, color: impl IntoProp<Color>, width: impl IntoProp<f32>) -> Out`
- **`.text_scale()`** (`TextExt`): Alias for dynamic_type_scale.
  `fn text_scale(self, scale: impl IntoProp<f32>) -> Out`
- **`.text_shadow()`** (`TextExt`): Draws a shadow behind text glyphs.
  `fn text_shadow(self, shadow: impl IntoProp<TextShadow>) -> Out`
- **`.text_shadow_with()`** (`TextExt`): Draws a shadow behind text glyphs configured from TextShadowOptions.
  `fn text_shadow_with( self, options: impl FnOnce(TextShadowOptions) -> TextShadowOptions, ) -> Out`
- **`.text_stroke()`** (`TextExt`): Draws an outline of color and width points around text glyphs.
  `fn text_stroke(self, color: impl IntoProp<Color>, width: impl IntoProp<f32>) -> Out`
- **`.tracking()`** (`TextExt`): Extra horizontal space between character clusters, in points.
  `fn tracking(self, tracking: impl IntoProp<f32>) -> Out`
- **`.truncation_mode()`** (`TextExt`): Where an ellipsis is placed when text exceeds its line limit or maximum height.
  `fn truncation_mode(self, mode: impl IntoProp<TruncationMode>) -> Out`
- **`.underline()`** (`TextExt`): Draws an underline beneath text while underline is true.
  `fn underline(self, underline: impl IntoProp<bool>) -> Out`

## Events, Gestures, Focus & Drag-and-Drop

Clicks, hover state, pointer and keyboard handlers, gestures, focus scopes and rings, row selection, cursors, window dragging, and OS or in-app drag-and-drop.

- **`.disabled()`** (`EventExt`): With true, the view and what is inside it hear no presses, keys or text, and keyboard focus leaves them.
  `fn disabled(self, disabled: impl IntoProp<bool>) -> Out`
- **`.draggable()`** (`EventExt`): Makes the view draggable with a cloneable payload value.
  `fn draggable<T: Clone + 'static>(self, payload: T) -> Out`
- **`.draggable_from()`** (`EventExt`): Makes the view draggable with a payload produced lazily when the drag starts.
  `fn draggable_from<T: 'static>(self, payload: impl Fn() -> T + 'static) -> Out`
- **`.draggable_from_with()`** (`EventExt`): Makes the view draggable with a lazy payload and the options that options sets on the defaults.
  `fn draggable_from_with<T: 'static>( self, payload: impl Fn() -> T + 'static, options: impl FnOnce(DraggableOptions) -> DraggableOptions, ) -> Out`
- **`.draggable_with()`** (`EventExt`): Makes the view draggable with payload and the options that options sets on the defaults: .draggable(item_id, preview: || ..., dragging: is_dragging) in elg!.
  `fn draggable_with<T: Clone + 'static>( self, payload: T, options: impl FnOnce(DraggableOptions) -> DraggableOptions, ) -> Out`
- **`.drop_destination()`** (`EventExt`): Accepts in-app drags carrying a payload of type T.
  `fn drop_destination<T: 'static>( self, on_drop: impl FnMut(T, Point) -> bool + 'static, ) -> Out`
- **`.drop_destination_with()`** (`EventExt`): Accepts in-app drags carrying a payload of type T, with the options that options sets on the defaults: .drop_destination(|id: usize, at| ..., is_targeted: hovered) in elg!.
  `fn drop_destination_with<T: 'static>( self, on_drop: impl FnMut(T, Point) -> bool + 'static, options: impl FnOnce(DropDestinationOptions<T>) -> DropDestinationOptions<T>, ) -> Out`
- **`.focus_ring()`** (`EventExt`): Overrides focus ring styling for this view and its descendants, merging any set fields over the outer FocusRingStyle.
  `fn focus_ring(self, style: impl IntoProp<FocusRingStyle>) -> Out`
- **`.focus_ring_with()`** (`EventExt`): Overrides focus ring styling with customized FocusRingStyle builder options: .focus_ring(color: ..., width: ..., offset: ..., corner_radius: ...) in elg!.
  `fn focus_ring_with(self, style: impl FnOnce(FocusRingStyle) -> FocusRingStyle) -> Out`
- **`.focus_scope()`** (`EventExt`): Marks this view subtree as a focus scope: provides a FocusHandle via FocusScopeKey and restores previous focus on unmount if focus is inside the scope.
  `fn focus_scope(self) -> Out`
- **`.focus_scope_with()`** (`EventExt`): Marks this view subtree as a focus scope with customized FocusScopeOptions.
  `fn focus_scope_with( self, options: impl FnOnce(FocusScopeOptions) -> FocusScopeOptions, ) -> Out`
- **`.focus_trap()`** (`EventExt`): Traps Tab / Shift+Tab traversal inside this view while active is true, moving focus into the subtree on activation and restoring previous focus on deactivation or dismissal.
  `fn focus_trap(self, active: impl IntoProp<bool>) -> Out`
- **`.focus_trap_with()`** (`EventExt`): Traps Tab / Shift+Tab traversal inside this view while active is true, with customized FocusTrapOptions.
  `fn focus_trap_with( self, active: impl IntoProp<bool>, options: impl FnOnce(FocusTrapOptions) -> FocusTrapOptions, ) -> Out`
- **`.focus_visible()`** (`EventExt`): Tracks whether keyboard focus is inside this view and should show a focus ring (true for Tab or programmatic keyboard focus, false for pointer clicks or when unfocused).
  `fn focus_visible(self, is_visible: impl IntoBinding<bool>) -> Out`
- **`.focusable()`** (`EventExt`): Whether the view can take keyboard focus.
  `fn focusable(self, focusable: bool) -> Out`
- **`.focused()`** (`EventExt`): Follows whether keyboard focus is inside the view: is_focused is set to true when it moves in and to false when it moves out, and setting it to true puts focus on the first view inside that can take it, with the focus ring, and to false takes focus away.
  `fn focused(self, is_focused: Binding<bool>) -> Out`
- **`.hover_delay()`** (`EventExt`): How long the pointer rests on the views inside, and the handler of this view if it is given before, for them to hear that it entered or left.
  `fn hover_delay(self, delay: HoverDelay) -> Out`
- **`.hover_delay_with()`** (`EventExt`): The same, with the delay that delay makes of the default: .hover_delay(enter: 0.4) in elg!.
  `fn hover_delay_with(self, delay: impl FnOnce(HoverDelay) -> HoverDelay) -> Out`
- **`.hovered()`** (`EventExt`): Keeps is_hovered in step with whether the pointer is over the view, after the hover delay.
  `fn hovered(self, is_hovered: impl IntoBinding<bool>) -> Out`
- **`.key_context()`** (`EventExt`): What the KeyContext of a binding knows the view by, with spaces between the words: Pane right.
  `fn key_context(self, words: impl IntoProp<String>) -> Out`
- **`.on_activate()`** (`EventExt`): Runs action on a click, or on Space or Enter with focus, while the view is enabled.
  `fn on_activate(self, action: impl FnMut() + 'static) -> Out`
- **`.on_click()`** (`EventExt`): Runs action when the left button is pressed and released inside the view.
  `fn on_click(self, action: impl FnMut(&ClickEvent) + 'static) -> Out`
- **`.on_click_with()`** (`EventExt`): Runs action for the clicks that options say.
  `fn on_click_with( self, action: impl FnMut(&ClickEvent) + 'static, options: impl FnOnce(ClickOptions) -> ClickOptions, ) -> Out`
- **`.on_command()`** (`EventExt`): Runs action for command, which a key that a Keymap has for it asks for, while the view or something inside it has focus.
  `fn on_command(self, command: impl Into<String>, action: impl FnMut() + 'static) -> Out`
- **`.on_commands()`** (`EventExt`): The same for any command.
  `fn on_commands(self, action: impl FnMut(&str) -> bool + 'static) -> Out`
- **`.on_double_click()`** (`EventExt`): Runs action on the second click, and lets the first one go on to the views outside.
  `fn on_double_click(self, action: impl FnMut(&ClickEvent) + 'static) -> Out`
- **`.on_drag()`** (`EventExt`): Runs action as the pointer drags over the view, from the first 4 points.
  `fn on_drag(self, action: impl FnMut(&DragEvent) + 'static) -> Out`
- **`.on_drop()`** (`EventExt`): Takes what is dragged from outside the app and dropped on the view: the innermost view under the pointer that takes that kind of drop gets it, unless it is disabled.
  `fn on_drop(self, options: DropOptions) -> Out`
- **`.on_drop_with()`** (`EventExt`): Takes drops configured on [DropOptions]: written .on_drop(is_targeted: hovering, files: ..) in elg!.
  `fn on_drop_with(self, options: impl FnOnce(DropOptions) -> DropOptions) -> Out`
- **`.on_hover_change()`** (`EventExt`): Tells action whether the pointer is over the view, after the hover delay.
  `fn on_hover_change(self, action: impl FnMut(bool) + 'static) -> Out`
- **`.on_hover_position()`** (`EventExt`): Reports the pointer's local position while hovering over the view, and None when the pointer exits, without consuming clicks, drags, or other pointer events.
  `fn on_hover_position(self, action: impl FnMut(Option<Point>) + 'static) -> Out`
- **`.on_key()`** (`EventExt`): Key presses and releases, while the view or something inside it has focus.
  `fn on_key(self, action: impl FnMut(&KeyEvent) -> bool + 'static) -> Out`
- **`.on_key_capture()`** (`EventExt`): View modifier from EventExt.
  `fn on_key_capture(self, action: impl FnMut(&KeyEvent) -> bool + 'static) -> Out`
- **`.on_key_press()`** (`EventExt`): Runs action each time key goes down, which it takes.
  `fn on_key_press(self, key: impl Into<Key>, action: impl FnMut() + 'static) -> Out`
- **`.on_key_press_capture()`** (`EventExt`): View modifier from EventExt.
  `fn on_key_press_capture( self, key: impl Into<Key>, action: impl FnMut() + 'static, ) -> Out`
- **`.on_long_press()`** (`EventExt`): Runs action when a press on the view has been held for half a second.
  `fn on_long_press(self, action: impl FnMut() + 'static) -> Out`
- **`.on_magnify()`** (`EventExt`): Runs action as a pinch over the view goes on.
  `fn on_magnify(self, action: impl FnMut(&MagnifyEvent) + 'static) -> Out`
- **`.on_pointer()`** (`EventExt`): Pointer events, with locations from the top left corner of the view.
  `fn on_pointer(self, action: impl FnMut(&PointerEvent) -> bool + 'static) -> Out`
- **`.on_pointer_capture()`** (`EventExt`): The same, heard before the handlers of the views inside this one.
  `fn on_pointer_capture(self, action: impl FnMut(&PointerEvent) -> bool + 'static) -> Out`
- **`.on_pointer_enter()`** (`EventExt`): Runs action as the pointer enters the view, without the hover delay.
  `fn on_pointer_enter(self, action: impl FnMut() + 'static) -> Out`
- **`.on_pointer_leave()`** (`EventExt`): Runs action as the pointer leaves the view, without the hover delay.
  `fn on_pointer_leave(self, action: impl FnMut() + 'static) -> Out`
- **`.on_rotate()`** (`EventExt`): Runs action as a twist over the view goes on.
  `fn on_rotate(self, action: impl FnMut(&RotateEvent) + 'static) -> Out`
- **`.on_scroll()`** (`EventExt`): Wheel and touch pad scrolling, with locations from the top left corner of the view.
  `fn on_scroll(self, action: impl FnMut(&ScrollEvent) -> bool + 'static) -> Out`
- **`.on_scroll_capture()`** (`EventExt`): View modifier from EventExt.
  `fn on_scroll_capture(self, action: impl FnMut(&ScrollEvent) -> bool + 'static) -> Out`
- **`.on_text_input()`** (`EventExt`): Text typed while the view has focus.
  `fn on_text_input(self, action: impl FnMut(&TextInputEvent) -> bool + 'static) -> Out`
- **`.on_text_input_capture()`** (`EventExt`): The same, heard before the views inside this one, which this one does not make focusable.
  `fn on_text_input_capture( self, action: impl FnMut(&TextInputEvent) -> bool + 'static, ) -> Out`
- **`.on_two_finger_double_tap()`** (`EventExt`): Runs action with where the pointer is when two fingers tap twice.
  `fn on_two_finger_double_tap(self, action: impl FnMut(Point) + 'static) -> Out`
- **`.plain_shortcuts()`** (`EventExt`): With true, shortcuts with no modifiers work while one is in a view for text, as those of the normal mode of vim do.
  `fn plain_shortcuts(self, on: impl IntoProp<bool>) -> Out`
- **`.pointer_style()`** (`EventExt`): The shape of the pointer over the view.
  `fn pointer_style(self, style: impl IntoProp<PointerStyle>) -> Out`
- **`.recognize()`** (`EventExt`): Recognizes gesture on the view: it watches the presses on it and takes one over when it recognizes it.
  `fn recognize(self, gesture: impl Gesture) -> Out`
- **`.recognize_with()`** (`EventExt`): The same, saying how the gesture competes with others for a press, which a drag or a long press may be asked and the others ignore.
  `fn recognize_with( self, gesture: impl Gesture, options: impl FnOnce(GestureOptions) -> GestureOptions, ) -> Out`
- **`.selection()`** (`EventExt`): Puts the selection in selection, by the keys of the ForEach: with an Option<K> one row can be selected, with a BTreeSet<K> any number, by Ctrl or Cmd with a click, by Shift with a click, and by Ctrl or Cmd with A.
  `fn selection<S: Selection>(self, selection: S) -> Out`
- **`.selection_with()`** (`EventExt`): The same, with the options that options makes: on_activate is called with the key of the row that Enter or a double click activates, row_style overrides the row style, and controller connects the list to a text field that drives it while keeping focus.
  `fn selection_with<S: Selection>( self, selection: S, options: impl FnOnce(SelectionOptions<S::Key>) -> SelectionOptions<S::Key>, ) -> Out`
- **`.window_drag_area()`** (`EventExt`): With true, pressing on the view moves the window.
  `fn window_drag_area(self, enabled: bool) -> Out`
- **`.with_handler()`** (`EventExt`): A view with a handler of your own, made for each mount.
  `fn with_handler<H: EventHandler + 'static>(self, make: impl Fn() -> H + 'static) -> Out`

## Overlays, Popovers, Sheets & Menus

Anchored popovers, window-modal sheets, confirmation alerts, tooltips, context menus, and floating panels.

- **`.alert()`** (`OverlayExt`): Presents a modal alert with title, message, and actions while is_presented is true.
  `fn alert( self, is_presented: impl IntoBinding<bool>, title: impl IntoProp<String>, message: impl IntoProp<String>, actions: impl IntoIterator<Item = AlertAction>, ) -> Out`
- **`.alert_with()`** (`OverlayExt`): Presents a modal alert with customized AlertOptions.
  `fn alert_with( self, is_presented: impl IntoBinding<bool>, title: impl IntoProp<String>, options: impl FnOnce(AlertOptions) -> AlertOptions, ) -> Out`
- **`.context_menu()`** (`OverlayExt`): Shows menu at the pointer when the right button is released over this view, or below it when the Menu key or Shift+F10 is pressed while it has focus.
  `fn context_menu(self, menu: impl Fn() -> View + 'static) -> Out`
- **`.context_menu_with()`** (`OverlayExt`): The same, with the options that options sets on the defaults.
  `fn context_menu_with( self, menu: impl Fn() -> View + 'static, options: impl FnOnce(ContextMenuOptions) -> ContextMenuOptions, ) -> Out`
- **`.floating()`** (`OverlayExt`): Shows what content makes near this view, above the views of the window, while is_presented is true.
  `fn floating( self, is_presented: impl IntoBinding<bool>, content: impl Fn() -> View + 'static, options: FloatingOptions, ) -> Out`
- **`.floating_container()`** (`OverlayExt`): What floats inside this view with the boundary Container is above what this view holds and under the views outside it, kept within it and cut to it, and moves with it when it scrolls or moves.
  `fn floating_container(self) -> Out`
- **`.floating_with()`** (`OverlayExt`): The same, with the options that options sets on the defaults.
  `fn floating_with( self, is_presented: impl IntoBinding<bool>, content: impl Fn() -> View + 'static, options: impl FnOnce(FloatingOptions) -> FloatingOptions, ) -> Out`
- **`.popover()`** (`OverlayExt`): Shows what content makes in a panel near this view while is_presented is true.
  `fn popover<V: IntoView>( self, is_presented: impl IntoBinding<bool>, content: impl Fn() -> V + 'static, ) -> Out`
- **`.popover_with()`** (`OverlayExt`): The same, with the options that options sets on the defaults: .popover(shown, content, edge: .trailing) in elg!.
  `fn popover_with<V: IntoView>( self, is_presented: impl IntoBinding<bool>, content: impl Fn() -> V + 'static, options: impl FnOnce(PopoverOptions) -> PopoverOptions, ) -> Out`
- **`.sheet()`** (`OverlayExt`): Presents content as a window-modal sheet while is_presented is true.
  `fn sheet<V: IntoView>( self, is_presented: impl IntoBinding<bool>, content: impl Fn() -> V + 'static, ) -> Out`
- **`.sheet_with()`** (`OverlayExt`): Presents content as a window-modal sheet with customized SheetOptions.
  `fn sheet_with<V: IntoView>( self, is_presented: impl IntoBinding<bool>, content: impl Fn() -> V + 'static, options: impl FnOnce(SheetOptions) -> SheetOptions, ) -> Out`
- **`.tooltip()`** (`OverlayExt`): Shows a text near this view while the pointer rests on it, static or reactive: .tooltip("Settings").
  `fn tooltip(self, text: impl IntoProp<String>) -> Out`
- **`.tooltip_view()`** (`OverlayExt`): Shows what content makes near this view while the pointer rests on it, with the options that options sets on the defaults.
  `fn tooltip_view<V: IntoView>( self, content: impl Fn() -> V + 'static, options: impl FnOnce(TooltipOptions) -> TooltipOptions, ) -> Out`
- **`.tooltip_with()`** (`OverlayExt`): The same, with the options that options sets on the defaults: .tooltip("Settings", delay: 0.3) in elg!.
  `fn tooltip_with( self, text: impl IntoProp<String>, options: impl FnOnce(TooltipOptions) -> TooltipOptions, ) -> Out`

## Animation & Matched Geometry

Implicit property animations, layout animations, keyframe timelines, and matched geometry.

- **`.animates_layout()`** (`AnimationExt`): With false, this view and what is inside it are placed at once when the layout around them is animated; what they do by themselves, as transitions and offsets, still animates.
  `fn animates_layout(self, animates: bool) -> Out`
- **`.animation()`** (`AnimationExt`): When watching (a State, a Binding, or Watch(|| value)) changes, what is placed somewhere else by that update inside this view moves there with animation, and the opacity, offset, blur, filters, rotation, scale, fills, strokes and text colours bound inside it glide to their new values, with no with_animation around the change.
  `fn animation( self, animation: impl Into<Animation>, watching: impl AnimationValue + Clone, ) -> Out`
- **`.keyframe_animator()`** (`AnimationExt`): Plays timeline once on mount.
  `fn keyframe_animator(self, timeline: KeyframeTimeline) -> Out`
- **`.keyframe_animator_on()`** (`AnimationExt`): Replays timeline from the start whenever trigger changes.
  `fn keyframe_animator_on( self, timeline: KeyframeTimeline, trigger: impl AnimationValue + Clone, ) -> Out`
- **`.keyframe_animator_on_with()`** (`AnimationExt`): Replays timeline from the start whenever trigger changes, with custom options.
  `fn keyframe_animator_on_with( self, timeline: KeyframeTimeline, trigger: impl AnimationValue + Clone, options: impl FnOnce(KeyframeAnimatorOptions) -> KeyframeAnimatorOptions, ) -> Out`
- **`.keyframe_animator_when()`** (`AnimationExt`): Plays timeline while active is true and resets to neutral when false.
  `fn keyframe_animator_when( self, timeline: KeyframeTimeline, active: impl IntoProp<bool>, ) -> Out`
- **`.keyframe_animator_when_with()`** (`AnimationExt`): Plays timeline while active is true with custom options.
  `fn keyframe_animator_when_with( self, timeline: KeyframeTimeline, active: impl IntoProp<bool>, options: impl FnOnce(KeyframeAnimatorOptions) -> KeyframeAnimatorOptions, ) -> Out`
- **`.keyframe_animator_with()`** (`AnimationExt`): Plays timeline on mount with custom KeyframeAnimatorOptions.
  `fn keyframe_animator_with( self, timeline: KeyframeTimeline, options: impl FnOnce(KeyframeAnimatorOptions) -> KeyframeAnimatorOptions, ) -> Out`
- **`.matched_geometry()`** (`AnimationExt`): Matches this view's geometry with other views sharing id in namespace using the default options (MatchedGeometryProperties::Frame, UnitPoint::CENTER, is_source: true).
  `fn matched_geometry( self, id: impl IntoProp<ItemKey>, namespace: impl Into<Namespace>, ) -> Out`
- **`.matched_geometry_with()`** (`AnimationExt`): Matches this view's geometry with customized MatchedGeometryOptions.
  `fn matched_geometry_with( self, id: impl IntoProp<ItemKey>, namespace: impl Into<Namespace>, options: impl FnOnce(MatchedGeometryOptions) -> MatchedGeometryOptions, ) -> Out`

## Control Styling, Themes & Environment

Subtree-wide control styles, themes, color schemes, design tokens, link handlers, and environment values.

- **`.color_scheme()`** (`EnvironmentExt`): Draws this view and everything inside it in scheme, light or dark, whatever the views around it are in.
  `fn color_scheme(self, scheme: impl IntoProp<ColorScheme>) -> Out`
- **`.control_style()`** (`EnvironmentExt`): Sets a control or surface style for matching views inside this subtree.
  `fn control_style(self, style: impl ControlStyle + Clone) -> Out`
- **`.environment()`** (`EnvironmentExt`): Sets K for this view and everything inside it.
  `fn environment<K: EnvironmentKey>(self, value: impl IntoProp<K::Value>) -> Out`
- **`.environment_modifier()`** (`EnvironmentExt`): Applies a modifier of the app's own that changes the environment of this view.
  `fn environment_modifier(self, modifier: impl EnvironmentModifier) -> Out`
- **`.layout_direction()`** (`EnvironmentExt`): Sets the horizontal layout and reading direction for this view and everything inside it.
  `fn layout_direction(self, direction: impl IntoProp<LayoutDirection>) -> Out`
- **`.open_in_new_window_handler()`** (`EnvironmentExt`): Overrides how modifier-clicked router links (Cmd+Click, Ctrl+Click, middle-click on Link::to) open a destination URL in a new window on Desktop.
  `fn open_in_new_window_handler(self, handler: impl Fn(&str) + 'static) -> Out`
- **`.open_url_handler()`** (`EnvironmentExt`): Overrides how Link::url opens URLs inside this view subtree.
  `fn open_url_handler(self, handler: impl Fn(&str) + 'static) -> Out`
- **`.reduced_motion()`** (`EnvironmentExt`): Sets whether reduced motion is active for this view and everything inside it.
  `fn reduced_motion(self, reduced: impl IntoProp<bool>) -> Out`
- **`.safe_area_insets()`** (`EnvironmentExt`): Overrides the safe-area insets reported to this view and everything inside it.
  `fn safe_area_insets(self, insets: impl IntoProp<SafeAreaInsets>) -> Out`
- **`.theme()`** (`EnvironmentExt`): Sets the Theme for this view and everything inside it.
  `fn theme(self, theme: impl IntoProp<Theme>) -> Out`
- **`.tokens()`** (`EnvironmentExt`): Replaces tokens for this view and what is inside it: each token of set has the value it gives, the others keep theirs, and the nearest replacement applies.
  `fn tokens(self, set: impl IntoProp<TokenSet>) -> Out`

## Lifecycle & Tasks

Mount and unmount callbacks, reactive value observers, and scoped async tasks.

- **`.on_appear()`** (`LifecycleExt`): Runs action after the update that added the view, before that update is drawn, as the view's own: timers and effects it starts end with the view.
  `fn on_appear(self, action: impl FnMut() + 'static) -> Out`
- **`.on_change()`** (`LifecycleExt`): Runs action(old, new) on the UI thread whenever value changes while this view is mounted.
  `fn on_change<V: ObservedValue>( self, value: V, action: impl FnMut(V::Value, V::Value) + 'static, ) -> Out`
- **`.on_change_with()`** (`LifecycleExt`): Like on_change, with OnChangeOptions (for example initial: true to fire once on mount).
  `fn on_change_with<V: ObservedValue>( self, value: V, action: impl FnMut(V::Value, V::Value) + 'static, options: impl FnOnce(OnChangeOptions) -> OnChangeOptions, ) -> Out`
- **`.on_disappear()`** (`LifecycleExt`): Runs action once the view is gone: when its branch or item ended, or its window closed.
  `fn on_disappear(self, action: impl FnMut() + 'static) -> Out`
- **`.task()`** (`LifecycleExt`): Starts a view-scoped task when the view appears and cancels it automatically when the view disappears.
  `fn task(self, work: impl FnMut(TaskContext) + 'static) -> Out`
- **`.task_id()`** (`LifecycleExt`): Like task, cancelling the active execution and starting a new one whenever key changes while the view is mounted.
  `fn task_id<V: ObservedValue>( self, key: V, work: impl FnMut(TaskContext) + 'static, ) -> Out`

## Accessibility

Screen reader labels, values, hints, roles, live regions, and custom actions.

- **`.accessibility_action()`** (`AccessibilityExt`): What a click on the view does, for a view that is a control of its own making.
  `fn accessibility_action(self, action: impl FnMut() + 'static) -> Out`
- **`.accessibility_element()`** (`AccessibilityExt`): The view and what is inside it are one thing, named by the text inside.
  `fn accessibility_element(self) -> Out`
- **`.accessibility_hidden()`** (`AccessibilityExt`): Leaves the view, and what is inside it, out: it only decorates.
  `fn accessibility_hidden(self, hidden: bool) -> Out`
- **`.accessibility_hint()`** (`AccessibilityExt`): What using the view does, where its name does not say.
  `fn accessibility_hint(self, hint: impl IntoProp<String>) -> Out`
- **`.accessibility_label()`** (`AccessibilityExt`): The name of the view, instead of what its text says.
  `fn accessibility_label(self, label: impl IntoProp<String>) -> Out`
- **`.accessibility_live_region()`** (`AccessibilityExt`): Marks the view as a live region so screen readers announce changes without moving focus.
  `fn accessibility_live_region(self, live: impl IntoProp<LiveRegion>) -> Out`
- **`.accessibility_role()`** (`AccessibilityExt`): What the view is.
  `fn accessibility_role(self, role: impl Into<AccessRole>) -> Out`
- **`.accessibility_value()`** (`AccessibilityExt`): What the view holds, such as a number as text.
  `fn accessibility_value(self, value: impl IntoProp<String>) -> Out`

## Custom Modifier Composition

Apply your own ViewModifier types, a ViewModifiers value, inline functions, and low-level modifier protocols.

- **`.apply()`** (`ModifierExt`): Hands the view so far to modifier, and goes on from what it returns: a modifier of your own, written as a function, that can be put anywhere in a chain.
  `fn apply(self, modifier: impl ModifierFn) -> Out`
- **`.decoration_modifier()`** (`ModifierExt`): Applies a modifier that adds a second view.
  `fn decoration_modifier(self, modifier: impl DecorationModifier) -> Out`
- **`.effect_modifier()`** (`ModifierExt`): Applies a modifier that changes how the view is drawn and hit.
  `fn effect_modifier(self, modifier: impl EffectModifier) -> Out`
- **`.event_modifier()`** (`ModifierExt`): Applies a modifier that handles the events of the view.
  `fn event_modifier(self, modifier: impl EventModifier) -> Out`
- **`.layout_modifier()`** (`ModifierExt`): A modifier of your own that takes part in layout.
  `fn layout_modifier(self, modifier: impl LayoutModifier) -> Out`
- **`.modifier()`** (`ModifierExt`): Applies modifier to this view.
  `fn modifier(self, modifier: impl ViewModifier) -> Out`
- **`.modifiers()`** (`ModifierExt`): Puts modifiers on the view, in the order they were given: a look that several views share as one value.
  `fn modifiers(self, modifiers: ViewModifiers) -> Out`

## Placement in the Parent

What a view says to the one it is in: grid cells, split panes, scroll snap targets, layout priority, z-order, identity, and transitions. Every component has these without deriving them.

- **`.grid_cell_alignment()`** (`Placement`): Where the view sits in its cell, instead of what the column, the row and the grid say.
  `fn grid_cell_alignment(self, alignment: impl Into<Alignment>) -> Out`
- **`.grid_cell_columns()`** (`Placement`): Makes the view a cell of that many columns of a Grid, at least one.
  `fn grid_cell_columns(self, count: usize) -> Out`
- **`.grid_column_alignment()`** (`Placement`): Where the views of the column of this one sit in it, unless a view says otherwise.
  `fn grid_column_alignment(self, alignment: impl Into<HorizontalAlignment>) -> Out`
- **`.id()`** (`Placement`): Explicitly keys this view by key: changing key tears down its scope and state, remounts it fresh, and runs any active enter/exit transitions.
  `fn id<V: ObservedValue>(self, key: V) -> Out`
- **`.layout_priority()`** (`Placement`): Stacks give views of higher priority room first.
  `fn layout_priority(self, priority: impl Number) -> Out`
- **`.layout_value()`** (`Placement`): Says value for K to the layout this view is a child of, which reads it with LayoutChild::value.
  `fn layout_value<K: LayoutKey>(self, value: K::Value) -> Out`
- **`.pane_size()`** (`Placement`): The size of the view as a pane of an HSplitView (its width) or a VSplitView (its height), in points.
  `fn pane_size(self, size: impl IntoBinding<Option<f32>>) -> Out`
- **`.pane_visible()`** (`Placement`): Whether the view shows as a pane of an HSplitView or a VSplitView, making it closable by dragging a divider beside it well below its least size.
  `fn pane_visible(self, visible: impl IntoBinding<bool>) -> Out`
- **`.scroll_target()`** (`Placement`): Marks this view as an explicit snap alignment boundary for enclosing ScrollViews configured with ScrollSnapBehavior::ViewAligned.
  `fn scroll_target(self) -> Out`
- **`.transition()`** (`Placement`): How this view comes in and goes out of a view that changes, inside with_animation.
  `fn transition(self, transition: impl Into<Transition>) -> Out`
- **`.z_index()`** (`Placement`): Where the view is among its siblings: higher is in front.
  `fn z_index(self, z: impl IntoProp<f32>) -> Out`

## Shape Fills & Strokes

Fills, strokes, inset borders, and trimming for shapes such as Rectangle, Circle, and CustomShape.

- **`.dash_phase()`** (`ShapeExt`): View modifier from ShapeExt.
  `fn dash_phase(self, phase: impl IntoProp<f32>) -> Shape`
- **`.fill()`** (`ShapeExt`): View modifier from ShapeExt.
  `fn fill(self, style: impl IntoProp<ShapeStyle>) -> Shape`
- **`.paint_order()`** (`ShapeExt`): View modifier from ShapeExt.
  `fn paint_order(self, order: impl Into<StrokePaintOrder>) -> Shape`
- **`.stroke()`** (`ShapeExt`): View modifier from ShapeExt.
  `fn stroke( self, paint: impl IntoProp<ShapeStyle>, width: impl IntoProp<BorderWidth>, ) -> Shape`
- **`.stroke_alignment()`** (`ShapeExt`): View modifier from ShapeExt.
  `fn stroke_alignment(self, alignment: impl Into<StrokeAlignment>) -> Shape`
- **`.stroke_border()`** (`ShapeExt`): View modifier from ShapeExt.
  `fn stroke_border( self, paint: impl IntoProp<ShapeStyle>, width: impl IntoProp<BorderWidth>, ) -> Shape`
- **`.stroke_border_styled()`** (`ShapeExt`): View modifier from ShapeExt.
  `fn stroke_border_styled( self, paint: impl IntoProp<ShapeStyle>, style: StrokeStyle, ) -> Shape`
- **`.stroke_styled()`** (`ShapeExt`): View modifier from ShapeExt.
  `fn stroke_styled(self, paint: impl IntoProp<ShapeStyle>, style: StrokeStyle) -> Shape`
- **`.stroke_width()`** (`ShapeExt`): View modifier from ShapeExt.
  `fn stroke_width(self, width: impl IntoProp<BorderWidth>) -> Shape`
- **`.stroke_with()`** (`ShapeExt`): View modifier from ShapeExt.
  `fn stroke_with( self, paint: impl IntoProp<ShapeStyle>, width: impl IntoProp<BorderWidth>, options: impl FnOnce(StrokeOptions) -> StrokeOptions, ) -> Shape`
- **`.trim()`** (`ShapeExt`): View modifier from ShapeExt.
  `fn trim(self, from: impl IntoProp<f32>, to: impl IntoProp<f32>) -> Shape`
