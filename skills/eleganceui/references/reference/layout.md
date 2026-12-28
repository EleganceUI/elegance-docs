# Elegance API Reference: Layout, Navigation & Routing

> Stacks, wrapping flows, grids, scroll views, lazy containers, split views, navigation stacks, and URL-path routing.
> 97 public symbols.

## aligned_position

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::aligned_position;` | **Crate:** `elg-ui`
- **Summary:** Where a view of size goes in container so that it is aligned there (left-to-right).

```rust
pub fn aligned_position(container: Rect, size: Size, alignment: Alignment) -> Point
```

## aligned_position_in

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::aligned_position_in;` | **Crate:** `elg-ui`
- **Summary:** Where a view of size goes in container so that it is aligned there for direction.

```rust
pub fn aligned_position_in(
    container: Rect,
    size: Size,
    alignment: Alignment,
    direction: LayoutDirection,
) -> Point
```

## AspectRatioOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AspectRatioOptions;` | **Crate:** `elg-ui`
- **Summary:** An aspect ratio and what fills the space with it: with no ratio, that of the view's ideal size.

```rust
pub struct AspectRatioOptions {
    pub ratio: Option<f32>,
    pub mode: ContentMode,
}
```

**Fields:**
- `ratio: Option<f32>`
- `mode: ContentMode`

**Methods:**
- `pub fn ratio(self, ratio: impl Number) -> Self` - Width divided by height.
- `pub fn mode(self, mode: impl Into<ContentMode>) -> Self`

## bind_navigation_stack

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::bind_navigation_stack;` | **Crate:** `elg-ui`
- **Summary:** Bridges a URL Navigator with a NavigationStack's Binding<Vec<R>>.

```rust
pub fn bind_navigation_stack<R: Routable>(
    navigator: Navigator,
    root: R,
    path: impl IntoBinding<Vec<R>>,
)
```

## Cached

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Cached;` | **Crate:** `eleganceui`
- **Summary:** Wraps a CachedLayout for (Cached(MyLayout { .. })) { children } in elg!.
- **`elg!` DSL:** `Cached { children... }`

```rust
pub struct Cached<L: CachedLayout>(pub L);
```

## CachedLayout

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::CachedLayout;` | **Crate:** `elg-ui`
- **Summary:** A layout with a cache of its own: a value that it makes from its children once and keeps, so that measuring and placing, and the passes after, need not work it out again.

```rust
pub trait CachedLayout: 'static
```

**Methods:**
- `fn make_cache(&self, layout: &mut Layout<'_>, children: &[LayoutChild]) -> Self::Cache` - Makes the cache from the children.
- `fn update_cache( &self, cache: &mut Self::Cache, layout: &mut Layout<'_>, children: &[LayoutChild], )` - Brings the cache up to date with the children, which have changed. Makes it again unless the layout can do better.
- `fn size_that_fits( &self, layout: &mut Layout<'_>, proposal: ProposedSize, children: &[LayoutChild], cache: &mut Self::Cache, ) -> Size` - The size the layout takes for `proposal`. What it answers is kept for each proposal like that of a `ContainerLayout`.
- `fn place_children( &self, layout: &mut Layout<'_>, bounds: Rect, proposal: ProposedSize, children: &[LayoutChild], cache: &mut Self::Cache, )` - Places every child with `LayoutChild::place`. `bounds` has the size reported for `proposal`.
- `fn text_baseline( &self, _layout: &mut Layout<'_>, _proposal: ProposedSize, _children: &[LayoutChild], _cache: &mut Self::Cache, _last: bool, ) -> Option<f32>` - Distance from this container's top edge to its first (`last == false`) or last (`last == true`) text baseline when laid out with `proposal`, or `None` when none applies.
- `fn spacer_axis(&self) -> Option<Axis>` - The axis along which spacers among the children expand.
- `fn inspect_name(&self) -> String` - The name that a tool that shows the tree gives the view of this layout.
- `fn inspect(&self, _out: &mut Inspection)` - Reports layout-specific properties, badges, and container guides for the inspector.
- `fn has_rows(&self) -> bool` - Whether the cells of a list among the children are rows (see `ContainerLayout::has_rows`).
- `fn same_as(&self, _other: &dyn Any) -> bool` - Whether this layout lays out as `other`, a layout of any kind, does: what keeps the elements of a view that is laid out by it (`ViewNode::same_as`). False unless it is known.
- `fn view(self, children: Vec<View>) -> View where Self: Sized,` - A view that arranges `children` with this layout.

## ContainerLayout

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::ContainerLayout;` | **Crate:** `elg-ui`
- **Summary:** Arranges the children of a view: what size they take together, and where each goes.

```rust
pub trait ContainerLayout: 'static
```

**Methods:**
- `fn size_that_fits( &self, layout: &mut Layout<'_>, proposal: ProposedSize, children: &[LayoutChild], ) -> Size` - The size the layout takes for `proposal`. Called with different proposals, and may ask the children as often as it needs: what they answer is kept.
- `fn place_children( &self, layout: &mut Layout<'_>, bounds: Rect, proposal: ProposedSize, children: &[LayoutChild], )` - Places every child with `LayoutChild::place`. `bounds` has the size reported for `proposal`.
- `fn text_baseline( &self, _layout: &mut Layout<'_>, _proposal: ProposedSize, _children: &[LayoutChild], _last: bool, ) -> Option<f32>` - Distance from this container's top edge to its first (`last == false`) or last (`last == true`) text baseline when laid out with `proposal`, or `None` when none applies.
- `fn spacer_axis(&self) -> Option<Axis>` - The axis along which spacers among the children expand. Stacks have one.
- `fn inspect_name(&self) -> String` - The name that a tool that shows the tree gives the view of this layout: that of its type, without its path and the word "Layout" it ends with.
- `fn inspect(&self, _out: &mut Inspection)` - Reports layout-specific properties, badges, and container guides for the inspector.
- `fn has_rows(&self) -> bool` - Whether the cells of a list among the children are the rows that a selection is of. Only stacks have rows: the cells of a grid, or of a layout of your own, are not rows, and are not given the look of one.
- `fn same_as(&self, _other: &dyn Any) -> bool` - Whether this layout lays out as `other`, a layout of any kind, does: what keeps the elements of a view that is laid out by it (`ViewNode::same_as`). False unless it is known.
- `fn view(self, children: Vec<View>) -> View where Self: Sized,` - A view that arranges `children` with this layout.

## ContainerRelativeFrameOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ContainerRelativeFrameOptions;` | **Crate:** `elg-ui`
- **Summary:** Options for dividing a container (or scroll viewport) along axes into equal columns or rows: .container_relative_frame(.horizontal, count: 3, span: 1, spacing: 12).

```rust
pub struct ContainerRelativeFrameOptions {
    pub count: u32,
    pub span: u32,
    pub spacing: f32,
    pub alignment: Alignment,
}
```

**Fields:**
- `count: u32`: Total equal divisions across the container (at least 1).
- `span: u32`: Number of divisions this view spans (at least 1).
- `spacing: f32`: Gap between adjacent divisions, in points.
- `alignment: Alignment`: Alignment of the content inside the computed frame.

**Methods:**
- `pub fn count(self, count: u32) -> Self`
- `pub fn span(self, span: u32) -> Self`
- `pub fn spacing(self, spacing: impl Number) -> Self`
- `pub fn alignment(self, alignment: impl Into<Alignment>) -> Self`

## CoordinateSpace

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::CoordinateSpace;` | **Crate:** `elg-ui`
- **Summary:** A coordinate space in which a view's logical geometry can be expressed, in points.

```rust
pub enum CoordinateSpace {
    Local,
    Window,
    Named(Cow<'static, str>),
}
```

**Variants:**
- `Local`: The view's own bounds, with origin `(0, 0)`.
- `Window`: The window's logical coordinate space, after scroll and effect offsets.
- `Named(Cow<'static, str>)`: The coordinate space of the nearest ancestor (or self) tagged with `.coordinate_space(name)`. Falls back to `Window` if no ancestor carries that name.

**Methods:**
- `pub fn named(name: impl Into<Cow<'static, str>>) -> Self` - A named coordinate space.

## DEFAULT_STACK_SPACING

- **Kind:** `constant` | **Import:** `use eleganceui::prelude::DEFAULT_STACK_SPACING;` | **Crate:** `elg-ui`
- **Summary:** The space between the children of a stack, and between grid tracks, when none is given.

```rust

```

## EmptyView

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::EmptyView;` | **Crate:** `eleganceui`
- **Summary:** EmptyView() of the DSL: a view that shows nothing.
- **`elg!` DSL:** `EmptyView()`

```rust
pub struct EmptyView { /* private fields */ }
```

## FlexibleFrameOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FlexibleFrameOptions;` | **Crate:** `elg-ui`
- **Summary:** A frame whose size is a range: the offer clamped to the bounds, and a bound that is not set taken from the content.

```rust
pub struct FlexibleFrameOptions {
    pub min_width: Option<Prop<f32>>,
    pub ideal_width: Option<Prop<f32>>,
    pub max_width: Option<Prop<f32>>,
    pub min_height: Option<Prop<f32>>,
    pub ideal_height: Option<Prop<f32>>,
    pub max_height: Option<Prop<f32>>,
    pub alignment: Alignment,
}
```

**Fields:**
- `min_width: Option<Prop<f32>>`
- `ideal_width: Option<Prop<f32>>`
- `max_width: Option<Prop<f32>>`
- `min_height: Option<Prop<f32>>`
- `ideal_height: Option<Prop<f32>>`
- `max_height: Option<Prop<f32>>`
- `alignment: Alignment`

**Methods:**
- `pub fn min_width(self, width: impl IntoProp<f32>) -> Self`
- `pub fn ideal_width(self, width: impl IntoProp<f32>) -> Self`
- `pub fn max_width(self, width: impl IntoProp<f32>) -> Self`
- `pub fn min_height(self, height: impl IntoProp<f32>) -> Self`
- `pub fn ideal_height(self, height: impl IntoProp<f32>) -> Self`
- `pub fn max_height(self, height: impl IntoProp<f32>) -> Self`
- `pub fn alignment(self, alignment: impl Into<Alignment>) -> Self`

## FloatingAlignment

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::FloatingAlignment;` | **Crate:** `elg-ui`
- **Summary:** Where floating content is along the side of its anchor it is put on.

```rust
pub enum FloatingAlignment {
    Start,
    Center,
    End,
}
```

**Variants:**
- `Start`: Its start is at the start of the anchor.
- `Center`
- `End`: Its end is at the end of the anchor.

## FloatingBoundary

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::FloatingBoundary;` | **Crate:** `elg-ui`
- **Summary:** Where floating content is drawn, and kept within.

```rust
pub enum FloatingBoundary {
    Screen,
    Window,
    Container,
}
```

**Variants:**
- `Screen`: A window of its own, which can reach past the window of the app. Floating content is drawn in the window, as `Window` does, until windows of their own are made.
- `Window`: Inside the window, above its content, and kept within it.
- `Container`: Inside the nearest view marked `floating_container`, or else the window: above what that view holds, under the views outside it, kept within it and clipped to it.

## FloatingDismiss

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FloatingDismiss;` | **Crate:** `elg-ui`
- **Summary:** What closes floating content.

```rust
pub struct FloatingDismiss {
    pub outside_click: bool,
    pub escape: bool,
    pub out_of_sight: bool,
}
```

**Fields:**
- `outside_click: bool`: A press outside closes it. While it is open it takes the pointer: presses elsewhere only close it. When off, the window stays usable.
- `escape: bool`: Escape closes it, unless a focused view handles the key first.
- `out_of_sight: bool`: It closes once nothing of the view that it is near is in sight, as when that is scrolled away. Opened for a view that is out of sight, it stays until that was seen.

## FloatingEdge

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::FloatingEdge;` | **Crate:** `elg-ui`
- **Summary:** The side of its anchor that floating content is put on.

```rust
pub enum FloatingEdge {
    Bottom,
    Top,
    Trailing,
    Leading,
}
```

**Variants:**
- `Bottom`
- `Top`
- `Trailing`
- `Leading`

## FloatingLayer

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FloatingLayer;` | **Crate:** `elg-ui`
- **Summary:** The layer of a window, as the views in it reach it.

```rust
pub struct FloatingLayer(/* private */);
```

**Methods:**
- `pub fn of_window(tree: &TreeRef, root: ElementId) -> Option<Self>` - The layer of the window whose content is under `root`, as `window_layer` made it.
- `pub fn next(&self) -> u64` - The name that what is shown next in the layer gets. What has this name or a later one is in front of what is there now.
- `pub fn sheet_since(&self, since: u64) -> Option<SheetInFront>` - The first sheet or alert that opened in the window since `since` (`next` of then) and is still drawn. It says that it is leaving only if none of the others is open either.
- `pub fn set_inlays(&self, inlays: Vec<Inlay>)` - Draws `inlays` from the next frame on, in place of those before.

## FloatingOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FloatingOptions;` | **Crate:** `elg-ui`
- **Summary:** How floating content is shown.

```rust
pub struct FloatingOptions {
    pub placement: FloatingPlacement,
    pub boundary: FloatingBoundary,
    pub dismiss: FloatingDismiss,
    pub motion: Option<PopupMotion>,
}
```

**Fields:**
- `placement: FloatingPlacement`
- `boundary: FloatingBoundary`
- `dismiss: FloatingDismiss`
- `motion: Option<PopupMotion>`: What it does as it comes and goes; none: it is there at once and goes at once.

**Methods:**
- `pub fn placement( self, placement: impl FnOnce(FloatingPlacement) -> FloatingPlacement, ) -> Self` - Where it goes, as `placement` changes the placement it has.
- `pub fn edge(self, edge: impl Into<FloatingEdge>) -> Self` - The side of the view it is on.
- `pub fn alignment(self, alignment: impl Into<FloatingAlignment>) -> Self` - How it lines up with the view along that side.
- `pub fn overflow(self, overflow: impl Into<FloatingOverflow>) -> Self` - What it does when the room on that side runs out while it is open.
- `pub fn spacing(self, spacing: impl Number) -> Self` - The space between it and the view, in points.
- `pub fn offset(self, offset: impl Into<Point>) -> Self` - How far it is moved after it was placed, in points.
- `pub fn position(self, position: impl Into<Point>) -> Self` - Where its top leading corner is, in the view's coordinates, instead of at a side.
- `pub fn boundary(self, boundary: impl Into<FloatingBoundary>) -> Self` - Where it is drawn and kept within.
- `pub fn motion(self, motion: PopupMotion) -> Self` - What it does as it comes and goes.
- `pub fn dismiss(self, dismiss: FloatingDismiss) -> Self` - What dismisses it.

## FloatingOverflow

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::FloatingOverflow;` | **Crate:** `elg-ui`
- **Summary:** What floating content does while it is open and there is no room left for it on its side of the anchor, because the anchor moved or it grew.

```rust
pub enum FloatingOverflow {
    Clamp,
    Flip,
}
```

**Variants:**
- `Clamp`: It stops at the edge of the area, over the anchor if it has to, and does not jump.
- `Flip`: It goes to the opposite side, or the other end of the anchor, if it fits there: for what must not cover the anchor, such as suggestions for what is being typed in it.

## FloatingPlacement

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FloatingPlacement;` | **Crate:** `elg-ui`
- **Summary:** Where floating content goes.

```rust
pub struct FloatingPlacement {
    pub edge: FloatingEdge,
    pub alignment: FloatingAlignment,
    pub overflow: FloatingOverflow,
    pub spacing: f32,
    pub offset: Point,
    pub position: Option<Point>,
}
```

**Fields:**
- `edge: FloatingEdge`: The side of the anchor it is on, and the opposite one when there is no room as it opens.
- `alignment: FloatingAlignment`
- `overflow: FloatingOverflow`: What it does when the room on that side runs out while it is open.
- `spacing: f32`: The space between it and the anchor; negative for overlapping it.
- `offset: Point`: How far it is moved after it was placed.
- `position: Option<Point>`: Where its leading top corner is, in the anchor's coordinates, instead of at an edge.

**Methods:**
- `pub fn edge(self, edge: impl Into<FloatingEdge>) -> Self` - The side of the view it is on.
- `pub fn alignment(self, alignment: impl Into<FloatingAlignment>) -> Self` - How it lines up with the view along that side.
- `pub fn overflow(self, overflow: impl Into<FloatingOverflow>) -> Self` - What it does when the room on that side runs out while it is open.
- `pub fn spacing(self, spacing: impl Number) -> Self` - The space between it and the view, in points; negative, they overlap.
- `pub fn offset(self, offset: impl Into<Point>) -> Self` - How far it is moved after it was placed, in points.
- `pub fn position(self, position: impl Into<Point>) -> Self` - Where its top leading corner is, in the view's coordinates, instead of at a side.

## FloatingSide

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FloatingSide;` | **Crate:** `elg-ui`
- **Summary:** The side of its anchor that floating content is on while it is open.

```rust
pub struct FloatingSide { /* private fields */ }
```

**Methods:**
- `pub fn place( &mut self, size: Size, anchor: Rect, placement: &FloatingPlacement, area: Rect, ) -> Point` - Where content of `size` goes by `anchor`, inside `area`: the first time that it has a size as `place_floating` says, which chooses the side, and from then on by that side. What else `placement` says can change while the content is open.

## ForEach

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ForEach;` | **Crate:** `elg-ui`
- **Summary:** A list of views, one for each item of a list that can change.
- **`elg!` DSL:** `ForEach(impl IntoItems)`

```rust
pub struct ForEach { /* private fields */ }
```

**Methods:**
- `pub fn new<T, K, V>( items: impl IntoProp<Vec<T>>, key: impl Fn(&T) -> K + 'static, content: impl Fn(&T) -> V + 'static, ) -> Self where T: Clone + PartialEq + 'static, K: IntoItemKey, V: IntoView,` - A view for each item, as `content` makes it. An item is kept while its key is in the list and its value is equal to what it was, or the view `content` makes of its new value is the same as the one it made (`View::same_as`); one whose view changed is made again.
- `pub fn signals<T, K, V>( items: impl IntoProp<Vec<T>>, key: impl Fn(&T) -> K + 'static, content: impl Fn(Signal<T>) -> V + 'static, ) -> Self where T: Clone + PartialEq + 'static, K: IntoItemKey, V: IntoView,` - A view for each key, which follows its item: the view is made once and kept while the key is in the list, and `content` is given a signal of the item that changes with it.

## FrameOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FrameOptions;` | **Crate:** `elg-ui`
- **Summary:** What a frame of fixed dimensions is made of: set dimensions are the frame's and what the content is offered, unset ones follow the content.

```rust
pub struct FrameOptions {
    pub width: Option<Prop<f32>>,
    pub height: Option<Prop<f32>>,
    pub alignment: Alignment,
    pub min_width: Option<Prop<f32>>,
    pub ideal_width: Option<Prop<f32>>,
    pub max_width: Option<Prop<f32>>,
    pub min_height: Option<Prop<f32>>,
    pub ideal_height: Option<Prop<f32>>,
    pub max_height: Option<Prop<f32>>,
}
```

**Fields:**
- `width: Option<Prop<f32>>`
- `height: Option<Prop<f32>>`
- `alignment: Alignment`
- `min_width: Option<Prop<f32>>`
- `ideal_width: Option<Prop<f32>>`
- `max_width: Option<Prop<f32>>`
- `min_height: Option<Prop<f32>>`
- `ideal_height: Option<Prop<f32>>`
- `max_height: Option<Prop<f32>>`

**Methods:**
- `pub fn width(self, width: impl IntoProp<f32>) -> Self`
- `pub fn height(self, height: impl IntoProp<f32>) -> Self`
- `pub fn alignment(self, alignment: impl Into<Alignment>) -> Self`
- `pub fn min_width(self, width: impl IntoProp<f32>) -> Self` - At least this wide.
- `pub fn ideal_width(self, width: impl IntoProp<f32>) -> Self` - The width taken where nothing is offered.
- `pub fn max_width(self, width: impl IntoProp<f32>) -> Self` - At most this wide; `.infinity` fills what is offered.
- `pub fn min_height(self, height: impl IntoProp<f32>) -> Self`
- `pub fn ideal_height(self, height: impl IntoProp<f32>) -> Self`
- `pub fn max_height(self, height: impl IntoProp<f32>) -> Self`

## GeometryProxy

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::GeometryProxy;` | **Crate:** `elg-ui`
- **Summary:** Reactive logical geometry handle for a view, given to GeometryReader and GeometryExt::on_geometry_change_of.

```rust
pub struct GeometryProxy { /* private fields */ }
```

**Methods:**
- `pub fn size(self) -> Size` - The logical size of the view, in points.
- `pub fn frame(self, space: impl Into<CoordinateSpace>) -> Rect` - The logical rectangle of the view, in points, expressed in `space`.

## GeometryReader

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::GeometryReader;` | **Crate:** `elg-ui`
- **Summary:** A container that reads its own offered logical geometry and exposes it reactively to its content via a GeometryProxy.
- **`elg!` DSL:** `GeometryReader()`, `GeometryReader(impl Fn(GeometryProxy) -> V + 'static)`

```rust
pub struct GeometryReader { /* private fields */ }
```

**Methods:**
- `pub fn new<V: IntoView>(content: impl Fn(GeometryProxy) -> V + 'static) -> Self` - Creates a geometry reader whose `content` builds a child view using the reader's reactive `GeometryProxy`.

## Grid

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Grid;` | **Crate:** `elg-ui`
- **Summary:** A table: its GridRows are rows, and a column is as wide as its widest cell.
- **`elg!` DSL:** `Grid()`, `Grid { children... }`

```rust
pub struct Grid { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn alignment(self, alignment: impl Into<Alignment>) -> Self` - Where a cell sits in its place, unless the cell, its column or its row says otherwise.
- `pub fn horizontal_spacing(self, spacing: impl Number) -> Self` - The space between columns, instead of the default.
- `pub fn vertical_spacing(self, spacing: impl Number) -> Self` - The space between rows, instead of the default.
- `pub fn child(self, child: impl IntoView) -> Self` - Adds a row, or a view across the whole width, after the others.
- `pub fn children(self, children: impl IntoIterator<Item = View>) -> Self` - Adds views after the others.

## grid_tracks_length

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::grid_tracks_length;` | **Crate:** `elg-ui`
- **Summary:** The space all of tracks take, with the spacing between them.

```rust
pub fn grid_tracks_length(tracks: &[GridTrack]) -> f32
```

## GridCell

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::GridCell;` | **Crate:** `elg-ui`
- **Summary:** What a grid reads of a view that is a cell of it.

```rust
pub struct GridCell {
    pub columns: Option<usize>,
    pub alignment: Option<Alignment>,
    pub column_alignment: Option<HorizontalAlignment>,
    /* private fields */
}
```

**Fields:**
- `columns: Option<usize>`: How many columns the cell spans, at least 1. Unset: one.
- `alignment: Option<Alignment>`: Where the view sits in its cell. Unset: what the column, the row and the grid say.
- `column_alignment: Option<HorizontalAlignment>`: Where the views of a column sit in it, read from the first view of the column that says.

## GridItem

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::GridItem;` | **Crate:** `elg-ui`
- **Summary:** How a column of a vertical grid, or a row of a horizontal one, is sized.

```rust
pub struct GridItem {
    pub kind: GridKind,
    pub minimum: f32,
    pub maximum: f32,
    pub spacing: Option<f32>,
    pub alignment: Option<Alignment>,
}
```

**Fields:**
- `kind: GridKind`
- `minimum: f32`: The smallest size in points: the size of a fixed track, and of a flexible or adaptive one when the grid has no length to share, which is its ideal size.
- `maximum: f32`: The largest size in points, for flexible and adaptive tracks.
- `spacing: Option<f32>`: The space after this track, between its tracks too for an adaptive item. Unset: the grid's.
- `alignment: Option<Alignment>`: Where views sit in this track's cells. Unset: the grid's.

**Methods:**
- `pub fn fixed(size: impl Number) -> Self` - A track of exactly `size` points.
- `pub fn flexible() -> Self` - A track that takes an equal share of the space the fixed tracks leave, at least 10 points; limit it with `minimum` and `maximum`.
- `pub fn flexible_between(minimum: impl Number, maximum: impl Number) -> Self` - A flexible track within `minimum` and `maximum`.
- `pub fn adaptive(minimum: impl Number) -> Self` - As many tracks as fit in an equal share of the space, each at least `minimum` points (one squeezed track if not even one fits), but at most 10,000: past that they are wider. With no length to share, one track of `minimum`.
- `pub fn adaptive_between(minimum: impl Number, maximum: impl Number) -> Self` - The same, with the tracks at most `maximum` points.
- `pub fn minimum(self, minimum: impl Number) -> Self` - The same item with its smallest size changed.
- `pub fn maximum(self, maximum: impl Number) -> Self` - The same item with its largest size changed.
- `pub fn spacing(self, spacing: impl Number) -> Self` - The same item with `spacing` after its track.
- `pub fn alignment(self, alignment: impl Into<Alignment>) -> Self` - The same item with the views of its cells at `alignment`.

## GridKind

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::GridKind;` | **Crate:** `elg-ui`
- **Summary:** How an item of a grid takes its size.

```rust
pub enum GridKind {
    Fixed,
    Flexible,
    Adaptive,
}
```

**Variants:**
- `Fixed`: Exactly `minimum` points.
- `Flexible`: A share of the space, within `minimum` and `maximum`.
- `Adaptive`: As many tracks as fit in its share, each within `minimum` and `maximum`.

## GridRow

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::GridRow;` | **Crate:** `elg-ui`
- **Summary:** A row of a [Grid]: its views are the cells.
- **`elg!` DSL:** `GridRow()`, `GridRow { children... }`

```rust
pub struct GridRow { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn alignment(self, alignment: impl Into<VerticalAlignment>) -> Self` - Where the cells sit in the height of the row, instead of where the grid says.
- `pub fn child(self, cell: impl IntoView) -> Self` - Adds a cell after the others.
- `pub fn children(self, cells: impl IntoIterator<Item = View>) -> Self` - Adds cells after the others.

## GridTrack

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::GridTrack;` | **Crate:** `elg-ui`
- **Summary:** One resolved track: its size, the space after it, and the alignment of its cells if it has one.

```rust
pub struct GridTrack {
    pub size: f32,
    pub spacing: f32,
    pub alignment: Option<Alignment>,
}
```

**Fields:**
- `size: f32`: The size across the track, in points.
- `spacing: f32`: The space after the track, in points; unused after the last.
- `alignment: Option<Alignment>`: Where views sit in its cells. Unset: the grid's.

## Group

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Group;` | **Crate:** `elg-ui`
- **Summary:** A view that holds others, in order: they are laid out as in a vertical stack.

```rust
pub struct Group;
```

**Methods:**
- `pub fn of(children: Vec<View>) -> View`

## GuardHandle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::GuardHandle;` | **Crate:** `elg-ui`
- **Summary:** Handle returned by Navigator::on_before_navigate that can explicitly unregister the guard.

```rust
pub struct GuardHandle { /* private fields */ }
```

**Methods:**
- `pub fn remove(&self)` - Unregisters the navigation guard immediately.

## HFlow

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::HFlow;` | **Crate:** `elg-ui`
- **Summary:** Children left to right, wrapping onto new rows when they exceed the available width.
- **`elg!` DSL:** `HFlow()`, `HFlow { children... }`

```rust
pub struct HFlow { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn child(self, child: impl IntoView) -> Self` - Adds a child, after those already added.
- `pub fn children(self, children: impl IntoIterator<Item = impl IntoView>) -> Self` - Adds children, in order.
- `pub fn alignment(self, alignment: impl Into<VerticalAlignment>) -> Self` - Where shorter children sit vertically within each row.
- `pub fn line_alignment(self, alignment: impl Into<HorizontalAlignment>) -> Self` - Where narrower rows sit horizontally within the container width.
- `pub fn spacing(self, spacing: impl Number) -> Self` - The horizontal gap between children in the same row.
- `pub fn line_spacing(self, spacing: impl Number) -> Self` - The vertical gap between wrapped rows.

## HFlowLayout

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::HFlowLayout;` | **Crate:** `elg-ui`
- **Summary:** The layout of children placed left to right, wrapping onto new rows when a row runs out of width.

```rust
pub struct HFlowLayout {
    pub alignment: VerticalAlignment,
    pub line_alignment: HorizontalAlignment,
    pub spacing: Option<f32>,
    pub line_spacing: Option<f32>,
}
```

**Fields:**
- `alignment: VerticalAlignment`: Where shorter children go within their row.
- `line_alignment: HorizontalAlignment`: Where narrower rows go across the container width.
- `spacing: Option<f32>`: The horizontal gap between children in a row, or the default when unset.
- `line_spacing: Option<f32>`: The vertical gap between rows, defaulting to `spacing`.

## HGrid

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::HGrid;` | **Crate:** `elg-ui`
- **Summary:** Children in rows, a column after the other: the rows are the tracks, and the column is as wide as its widest cell.
- **`elg!` DSL:** `HGrid(impl IntoIterator<Item = GridItem>)`, `HGrid { children... }`

```rust
pub struct HGrid { /* private fields */ }
```

**Methods:**
- `pub fn new(items: impl IntoIterator<Item = GridItem>) -> Self` - A grid with rows of the sizes of `items`, and one flexible one with none.
- `pub fn alignment(self, alignment: impl Into<Alignment>) -> Self` - Where a view sits in its cell, unless the track or the view says otherwise.
- `pub fn spacing(self, spacing: impl Number) -> Self` - The space between lines, and between tracks that have none of their own.
- `pub fn child(self, child: impl IntoView) -> Self` - Adds a view after the others.
- `pub fn children(self, children: impl IntoIterator<Item = View>) -> Self` - Adds views after the others.

## HSplitView

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::HSplitView;` | **Crate:** `elg-ui`
- **Summary:** Panes from left to right, with a divider between each two that can be dragged.
- **`elg!` DSL:** `HSplitView()`, `HSplitView { children... }`

```rust
pub struct HSplitView { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn pane(self, pane: impl IntoView) -> Self` - Adds a pane after the others.
- `pub fn options(self, options: SplitViewOptions) -> Self`
- `pub fn dividers( self, options: impl FnOnce(SplitViewOptions) -> SplitViewOptions, ) -> Self` - How the dividers look: `.dividers(|o| o.divider(Color::CLEAR).thickness(0))`.

## HStack

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::HStack;` | **Crate:** `elg-ui`
- **Summary:** Children left to right.
- **`elg!` DSL:** `HStack()`, `HStack { children... }`

```rust
pub struct HStack { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn child(self, child: impl IntoView) -> Self` - Adds a child, after those already added.
- `pub fn children(self, children: impl IntoIterator<Item = impl IntoView>) -> Self` - Adds children, in order.
- `pub fn alignment(self, alignment: impl Into<VerticalAlignment>) -> Self` - Where shorter children go across the stack.
- `pub fn spacing(self, spacing: impl Number) -> Self` - The gap between children, instead of the default.

## HStackLayout

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::HStackLayout;` | **Crate:** `elg-ui`
- **Summary:** The layout of a horizontal stack: children left to right.

```rust
pub struct HStackLayout {
    pub alignment: VerticalAlignment,
    pub spacing: Option<f32>,
}
```

**Fields:**
- `alignment: VerticalAlignment`: Where shorter children go across the stack.
- `spacing: Option<f32>`: The gap between children; unset: the default, and none next to a spacer.

## If

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::If;` | **Crate:** `elg-ui`
- **Summary:** One of two views, by a condition.
- **`elg!` DSL:** `If(impl IntoProp<bool>, impl IntoView)`, `If(impl IntoProp<bool>, impl IntoView, impl IntoView)`

```rust
pub struct If { /* private fields */ }
```

**Methods:**
- `pub fn new(condition: impl IntoProp<bool>, then: impl IntoView) -> Self` - `then` while `condition` is true, and nothing while it is not.
- `pub fn otherwise(self, view: impl IntoView) -> Self` - What is shown while the condition is false.

## Layout

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Layout;` | **Crate:** `elg-ui`
- **Summary:** One layout pass over a tree.

```rust
pub struct Layout<'a> { /* private fields */ }
```

**Methods:**
- `pub fn layout_direction(&self) -> LayoutDirection` - Horizontal layout direction of the element currently being laid out.
- `pub fn request_sync(&mut self, id: ElementId)` - Asks for `id` to be synced when the layout is over: it has children to make or end.
- `pub fn item_offset(&mut self, id: ElementId, key: &ItemKey) -> Option<(Axis, f32)>` - Where the item `key` of a list inside the element is along the list, if one has it.
- `pub fn children(&self, id: ElementId) -> Vec<ElementId>` - The children of an element, in order.
- `pub fn layout_children(&self, id: ElementId) -> Vec<ElementId>` - The children of an element as a layout around them sees them: those it shows now, with what is flattened (an empty view, which takes no place) replaced by what is inside it.
- `pub fn frame_of(&self, id: ElementId) -> Rect` - Where the element is drawn now; empty for one that was never placed. While a layout that moved it is animated, that is on the way to `target_of`.
- `pub fn target_of(&self, id: ElementId) -> Rect` - Where the element was last placed to be, whatever it is drawn at now.
- `pub fn is_moving(&self, id: ElementId) -> bool` - Whether the element is still on its way to where it was placed.
- `pub fn parent_of(&self, id: ElementId) -> Option<ElementId>` - What the element is inside.
- `pub fn exit_finished(&self, id: ElementId) -> bool` - Whether the element is a transition that was removed and has finished leaving.
- `pub fn contains(&self, id: ElementId) -> bool` - Whether the element is still in the tree.
- `pub fn needs_arrange(&self, id: ElementId) -> bool` - Whether something in the element changed since it was last laid out, and the next layout is to lay it out again.
- `pub fn drawn_shift(&self, id: ElementId) -> Point` - How far what is drawn inside the element is from where it was laid out: the offsets of the elements above it, as `TreeRef::drawn_shift` gives them.
- `pub fn hit_test( &mut self, id: ElementId, point: Point, path: &mut Vec<ElementId>, ) -> bool` - Whether `point` hits the element or something inside it; `path` gains what it hits.
- `pub fn paint(&mut self, id: ElementId, list: &mut DisplayList)` - Adds what the element draws to `list`.
- `pub fn paint_exiting(&mut self, id: ElementId, list: &mut DisplayList)` - Paints what is on its way out of the lists inside the element, which a layout that paints its own children does not otherwise reach, and asks for what is over to be removed.
- `pub fn paint_order(&mut self, id: ElementId) -> Vec<ElementId>` - The children of the element as a layout around them sees them, back to front: by z-index, and in the order they are in where that is the same.
- `pub fn z_index(&mut self, id: ElementId) -> f32` - Where the element is in front of or behind the others of its parent.
- `pub fn layout_priority(&mut self, id: ElementId) -> f32` - How much room a stack gives the element before others: higher first.
- `pub fn pane_size(&mut self, id: ElementId) -> Option<Binding<Option<f32>>>` - The size that the view in `id`'s place keeps as a pane of a split view; see `ElementKind::pane_size`.
- `pub fn pane_visible(&mut self, id: ElementId) -> Option<Binding<bool>>` - Whether the view in `id`'s place shows as a pane of a split view; see `ElementKind::pane_visible`.
- `pub fn grid_cell(&mut self, id: ElementId) -> GridCell` - What a grid reads of the view in `id`'s place; see `ElementKind::grid_cell`.
- `pub fn is_spacer(&mut self, id: ElementId) -> bool` - Whether the element is flexible space.
- `pub fn text_baseline( &mut self, id: ElementId, proposal: ProposedSize, last: bool, ) -> Option<f32>` - Distance from `id`'s top edge to its first (`last == false`) or last (`last == true`) text baseline when laid out with `proposal`, or `None` when it has no text baseline.
- `pub fn size_that_fits(&mut self, id: ElementId, proposal: ProposedSize) -> Size` - The size the element takes for `proposal`: what it said before for the same proposal, or else what it measures now. An element that is gone takes none.
- `pub fn place(&mut self, id: ElementId, position: Point, proposal: ProposedSize)` - Sizes the element for `proposal`, puts it at `position` and places what is inside it. An element that was placed there with that proposal, and that nothing inside changed since, is left as it is.

## LayoutAxes

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::LayoutAxes;` | **Crate:** `elg-ui`
- **Summary:** Which axes a responsive layout modifier or container constrains.

```rust
pub enum LayoutAxes {
    Horizontal,
    Vertical,
    Both,
}
```

**Variants:**
- `Horizontal`: Horizontal axis only.
- `Vertical`: Vertical axis only.
- `Both`: Both horizontal and vertical axes.

**Methods:**
- `pub const fn contains_horizontal(self) -> bool`
- `pub const fn contains_vertical(self) -> bool`

## LayoutChild

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::LayoutChild;` | **Crate:** `elg-ui`
- **Summary:** The view a modifier wraps, as the modifier sees it.

```rust
pub struct LayoutChild(/* private */);
```

**Methods:**
- `pub fn value<K: LayoutKey>(&self, layout: &Layout<'_>) -> K::Value` - What the child said for `K`, or its default.
- `pub fn layout_priority(&self, layout: &mut Layout<'_>) -> f32` - How much room a stack gives the view before others: higher first.
- `pub fn is_spacer(&self, layout: &mut Layout<'_>) -> bool` - Whether the view is flexible space.
- `pub fn size_that_fits(&self, layout: &mut Layout<'_>, proposal: ProposedSize) -> Size` - The size the view takes for `proposal`.
- `pub fn place(&self, layout: &mut Layout<'_>, position: Point, proposal: ProposedSize)` - Puts the view at `position`, offered `proposal`.
- `pub fn text_baseline( &self, layout: &mut Layout<'_>, proposal: ProposedSize, last: bool, ) -> Option<f32>` - Distance from this child's top edge to its first (`last == false`) or last (`last == true`) text baseline for `proposal`, or `None` when it has no text baseline.

## LayoutGuideKind

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::LayoutGuideKind;` | **Crate:** `elg-ui`
- **Summary:** Container layout metadata used to draw live stack or grid guides over the inspected window.

```rust
pub enum LayoutGuideKind {
    Stack { axis: Axis, spacing: f32 },
    Grid { h_spacing: f32, v_spacing: f32 },
}
```

**Variants:**
- `Stack { axis: Axis, spacing: f32 }`
- `Grid { h_spacing: f32, v_spacing: f32 }`

## LayoutLayer

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::LayoutLayer;` | **Crate:** `elg-ui`
- **Summary:** One persistent layout layer in a route's stacked layout chain (outermost at index 0).

```rust
pub struct LayoutLayer {
    pub id: &'static str,
    pub view: View,
}
```

**Fields:**
- `id: &'static str`: Stable identity of this layout layer (for example `std::any::type_name::<RootLayout>()`).
- `view: View`: Layout view for the current route. The layout renders `Slot()` where the next layer down (or the leaf route view) should mount.

**Methods:**
- `pub fn new(id: &'static str, view: impl IntoView) -> Self` - Constructs a layout layer with a stable `id` and its `view`.

## LayoutModifier

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::LayoutModifier;` | **Crate:** `elg-ui`
- **Summary:** Takes part in layout, wrapping one view (padding, frame, ...).

```rust
pub trait LayoutModifier: 'static
```

**Methods:**
- `fn inspect_name(&self) -> String` - The name that a tool that shows the tree gives the view of this modifier: that of its type, without its path and the word "Modifier" it ends with.
- `fn inspect(&self, _out: &mut Inspection)` - Reports modifier-specific properties and metrics for the inspector.
- `fn same_as(&self, _other: &dyn Any) -> bool` - Whether this modifier lays out as `other`, a modifier of any kind, does: what keeps the elements of a view that it modifies (`ViewNode::same_as`). False unless it is known.
- `fn size_that_fits( &self, layout: &mut Layout<'_>, proposal: ProposedSize, content: LayoutChild, ) -> Size` - The size of the modified view for `proposal`, usually from measuring `content`.
- `fn place( &self, layout: &mut Layout<'_>, bounds: Rect, proposal: ProposedSize, content: LayoutChild, )` - Places `content` within `bounds`, which has the size this modifier reported for `proposal`.
- `fn layout_priority(&self) -> Option<f32>` - A priority of its own for the modified view, which otherwise has its content's.
- `fn pane_size(&self) -> Option<Binding<Option<f32>>>` - The size that the modified view keeps as a pane of a split view, which otherwise is its content's.
- `fn pane_visible(&self) -> Option<Binding<bool>>` - Whether the modified view shows as a pane of a split view, which otherwise is its content's.
- `fn grid_cell(&self) -> Option<GridCell>` - What a grid reads of the view that it adds to what its content has.
- `fn text_baseline( &self, layout: &mut Layout<'_>, proposal: ProposedSize, content: LayoutChild, last: bool, ) -> Option<f32>` - Distance from this modified view's top edge to its first (`last == false`) or last (`last == true`) text baseline for `proposal`, or `None` when it has none.

## LayoutStack

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::LayoutStack;` | **Crate:** `elg-ui`
- **Summary:** Ordered layout stack for a matched route, plus whether ancestor layouts from enclosing #[child] parent enums should be cleared (#[layout(none)] / #[layout(reset_to: ...)]).

```rust
pub struct LayoutStack {
    pub reset: bool,
    pub layers: Vec<LayoutLayer>,
}
```

**Fields:**
- `reset: bool`: When `true`, enclosing parent layouts are discarded before applying `layers`.
- `layers: Vec<LayoutLayer>`: Layout layers contributed by this route, outermost first.

**Methods:**
- `pub fn empty() -> Self` - An empty layout stack that inherits enclosing ancestor layouts.
- `pub fn new(layers: Vec<LayoutLayer>) -> Self` - A layout stack that inherits enclosing ancestor layouts and appends `layers`.
- `pub fn reset(layers: Vec<LayoutLayer>) -> Self` - A layout stack that clears all enclosing ancestor layouts (`#[layout(none)]` when `layers` is empty, or `#[layout(reset_to: ...)]` when `layers` is non-empty).
- `pub fn with_ancestors(self, ancestors: Vec<LayoutLayer>) -> Self` - Prepends `ancestors` ahead of `self.layers`, unless `self.reset` is `true` in which case `ancestors` are discarded.

## LazyHStack

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::LazyHStack;` | **Crate:** `elg-ui`
- **Summary:** Like a horizontal stack of a list, but only the views of the items in or near the visible part of the scroll view around are made; the sizes of the rest are estimated from those seen.
- **`elg!` DSL:** `LazyHStack()`

```rust
pub struct LazyHStack(/* private */);
```

**Methods:**
- `pub fn new(list: ForEach) -> Self` - A stack of the views of the items of `list`.
- `pub fn spacing(self, spacing: impl Number) -> Self` - The space between the items; 8 points by default.
- `pub fn separators(self, separators: StackSeparators) -> Self` - Lines between the items.
- `pub fn alignment(self, alignment: VerticalAlignment) -> Self` - Where an item is in the room across the stack, where it is not as wide.
- `pub fn pinned_headers(self, is_header: impl Fn(&ItemKey) -> bool + 'static) -> Self` - Pins items whose keys match `is_header` to the leading edge of an enclosing `ScrollView` while their section is in sight, pushing each header out smoothly when the next matching header approaches.

## LazyVStack

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::LazyVStack;` | **Crate:** `elg-ui`
- **Summary:** Like a vertical stack of a list, but only the views of the items in or near the visible part of the scroll view around are made; the sizes of the rest are estimated from those seen.
- **`elg!` DSL:** `LazyVStack()`

```rust
pub struct LazyVStack(/* private */);
```

**Methods:**
- `pub fn new(list: ForEach) -> Self` - A stack of the views of the items of `list`.
- `pub fn spacing(self, spacing: impl Number) -> Self` - The space between the items; 8 points by default.
- `pub fn separators(self, separators: StackSeparators) -> Self` - Lines between the items.
- `pub fn alignment(self, alignment: HorizontalAlignment) -> Self` - Where an item is in the room across the stack, where it is not as wide.
- `pub fn pinned_headers(self, is_header: impl Fn(&ItemKey) -> bool + 'static) -> Self` - Pins items whose keys match `is_header` to the leading edge of an enclosing `ScrollView` while their section is in sight, pushing each header out smoothly when the next matching header approaches.

## MAX_PATH_SEGMENTS

- **Kind:** `constant` | **Import:** `use eleganceui::prelude::MAX_PATH_SEGMENTS;` | **Crate:** `elg-ui`
- **Summary:** Maximum number of path segments retained by UrlPath::parse.

```rust

```

## MAX_QUERY_PARAMS

- **Kind:** `constant` | **Import:** `use eleganceui::prelude::MAX_QUERY_PARAMS;` | **Crate:** `elg-ui`
- **Summary:** Maximum number of query key-value pairs retained by UrlPath::parse.

```rust

```

## MAX_URL_LENGTH

- **Kind:** `constant` | **Import:** `use eleganceui::prelude::MAX_URL_LENGTH;` | **Crate:** `elg-ui`
- **Summary:** Maximum input URL length accepted by UrlPath::parse (bytes).

```rust

```

## NavigateAnswer

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::NavigateAnswer;` | **Crate:** `elg-ui`
- **Summary:** What a navigation guard returns from Navigator::on_before_navigate or Router::on_before_navigate.

```rust
pub enum NavigateAnswer {
    Proceed,
    Stay,
    Redirect(UrlPath),
}
```

**Variants:**
- `Proceed`: Allow the navigation to proceed immediately.
- `Stay`: Stay on the current route. The guard may keep the `NavigateRequest` and call `NavigateRequest::proceed` later (for example after an async confirmation dialog).
- `Redirect(UrlPath)`: Cancel the requested navigation and redirect to another URL instead.

**Methods:**
- `pub fn redirect<R: Routable>(route: R) -> Self` - Redirects to a typed `Routable` route.

## NavigateRequest

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::NavigateRequest;` | **Crate:** `elg-ui`
- **Summary:** Pending navigation passed to an on_before_navigate guard.

```rust
pub struct NavigateRequest { /* private fields */ }
```

**Methods:**
- `pub fn from(&self) -> &UrlPath` - The URL currently mounted before this navigation.
- `pub fn to(&self) -> &UrlPath` - The destination URL being navigated to.
- `pub fn from_route<R: Routable>(&self) -> Option<R>` - Parses `from` as a typed route `R`.
- `pub fn to_route<R: Routable>(&self) -> Option<R>` - Parses `to` as a typed route `R`.
- `pub fn direction(&self) -> NavigationDirection` - The direction of the pending navigation.
- `pub fn proceed(&self)` - Commits the held navigation without asking guards again. Calling more than once is a no-op.

## NavigationDirection

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::NavigationDirection;` | **Crate:** `elg-ui`
- **Summary:** Direction of a router navigation, exposed on Slot for direction-aware transitions.

```rust
pub enum NavigationDirection {
    Forward,
    Back,
    Replace,
}
```

**Variants:**
- `Forward`: Pushed a new route or stepped forward in history.
- `Back`: Stepped backward in history.
- `Replace`: Replaced the current route in place (or initial mount).

## NavigationGuard

- **Kind:** `type` | **Import:** `use eleganceui::prelude::NavigationGuard;` | **Crate:** `elg-ui`
- **Summary:** Navigation guard callback type.

```rust
pub type NavigationGuard = Rc<dyn Fn(&NavigateRequest) -> NavigateAnswer>;
```

## NavigationSplitView

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::NavigationSplitView;` | **Crate:** `elg-ui`
- **Summary:** A sidebar and a detail side by side, or a sidebar, a content column and a detail, in resizable columns.
- **`elg!` DSL:** `NavigationSplitView()`, `NavigationSplitView { children... }`

```rust
pub struct NavigationSplitView { /* private fields */ }
```

**Methods:**
- `pub fn new(sidebar: impl IntoView, detail: impl IntoView) -> Self` - A sidebar and a detail.
- `pub fn three_column( sidebar: impl IntoView, content: impl IntoView, detail: impl IntoView, ) -> Self` - A sidebar, a content column and a detail.
- `pub fn columns(self, columns: Vec<View>) -> Self` - The columns, from the sidebar: two or three, or showing it is a usage error.
- `pub fn options(self, options: NavigationSplitViewOptions) -> Self` - All the options at once.
- `pub fn sidebar_visible(self, visible: impl IntoBinding<bool>) -> Self` - Shows the sidebar while `visible` is true and hides it, with the other columns taking its width, while it is false. Dragging the sidebar divider well below its least width closes the sidebar and writes `visible`; reopening restores its previous width.
- `pub fn sidebar_transition(self, transition: impl Into<Transition>) -> Self` - How the sidebar comes and goes: by default it slides out to the leading edge and the other columns take its width.
- `pub fn sidebar_background(self, style: impl IntoProp<ShapeStyle>) -> Self` - What is behind the sidebar; clear for nothing.
- `pub fn sidebar_width(self, width: ColumnWidth) -> Self`
- `pub fn content_width(self, width: ColumnWidth) -> Self` - For the form with three columns only.
- `pub fn detail_width(self, width: ColumnWidth) -> Self` - An ideal width of 0 is the rest of the width.
- `pub fn dividers( self, options: impl FnOnce(SplitViewOptions) -> SplitViewOptions, ) -> Self` - How the dividers look: `.dividers(|o| o.divider(Color::CLEAR).thickness(0))`.

## NavigationSplitViewOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::NavigationSplitViewOptions;` | **Crate:** `elg-ui`
- **Summary:** How a navigation split view is made.

```rust
pub struct NavigationSplitViewOptions {
    pub sidebar_visible: Option<Binding<bool>>,
    pub sidebar_transition: Transition,
    pub sidebar_background: Prop<ShapeStyle>,
    pub sidebar_width: ColumnWidth,
    pub content_width: ColumnWidth,
    pub detail_width: ColumnWidth,
    pub dividers: SplitViewOptions,
}
```

**Fields:**
- `sidebar_visible: Option<Binding<bool>>`: Whether the sidebar shows; unset, it always does. When set, dragging the sidebar divider well below the sidebar's least width closes it, dragging back opens it again, and reopening restores its previous width.
- `sidebar_transition: Transition`: How the sidebar comes and goes, when `sidebar_visible` changes inside `with_animation`: by default it slides out to the leading edge and in from it.
- `sidebar_background: Prop<ShapeStyle>`: What is behind the sidebar; clear for nothing.
- `sidebar_width: ColumnWidth`
- `content_width: ColumnWidth`: Only for the form with three columns.
- `detail_width: ColumnWidth`: An ideal width of 0 is the rest of the width.
- `dividers: SplitViewOptions`

## NavigationStack

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::NavigationStack;` | **Crate:** `elg-ui`
- **Summary:** A root view and the pages that a path of routes puts on it.
- **`elg!` DSL:** `NavigationStack(impl IntoBinding<Vec<R>>, impl IntoView, impl Fn(&R) -> W + 'static)`, `NavigationStack(impl IntoBinding<Vec<R>>)`, `NavigationStack { children... }`

```rust
pub struct NavigationStack<Route: 'static> { /* private fields */ }
```

**Methods:**
- `pub fn new<V: IntoView>( path: impl IntoBinding<Vec<Route>>, root: impl IntoView, destination: impl Fn(&Route) -> V + 'static, ) -> Self`
- `pub fn with_path(path: impl IntoBinding<Vec<Route>>) -> Self` - A stack with an empty root and no pages yet: `root` and `destination` give them, and showing it without a destination is a usage error.
- `pub fn root(self, root: impl IntoView) -> Self`
- `pub fn destination<V: IntoView>( self, destination: impl Fn(&Route) -> V + 'static, ) -> Self` - The page for a route.
- `pub fn root_title(self, title: impl IntoProp<String>) -> Self` - The title of the root, for the style: a bar shows it, and on the back button once a page is pushed. Static or reactive.
- `pub fn title(self, title: impl Fn(&Route) -> String + 'static) -> Self` - The title of a pushed page, by its route.
- `pub fn transition(self, transition: impl Into<PageTransition>) -> Self`
- `pub fn animation(self, animation: Option<Animation>) -> Self` - For pushes and pops that are not made inside `with_animation`; `None` for at once.
- `pub fn back_gestures(self, enabled: bool) -> Self` - Whether Alt+Left, and a swipe of two fingers to the right on a touch pad, go back.
- `pub fn options(self, options: NavigationStackOptions<Route>) -> Self`
- `pub fn style(self, style: impl NavigationStackStyle) -> Self` - Overrides the style of this navigation stack.

## NavigationStackConfiguration

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::NavigationStackConfiguration;` | **Crate:** `elg-ui`
- **Summary:** What a NavigationStackStyle draws a navigation stack from.

```rust
pub struct NavigationStackConfiguration { /* private fields */ }
```

**Methods:**
- `pub fn pages(&self) -> View` - The pages, the one that shows being the top.
- `pub fn titles(&self) -> Vec<String>` - The title of the root, and then of each page that is pushed.
- `pub fn can_go_back(&self) -> bool` - Whether there is a page to go back from.
- `pub fn back(&self)` - Goes back one page.

## NavigationStackOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::NavigationStackOptions;` | **Crate:** `elg-ui`
- **Summary:** How a navigation stack is made.

```rust
pub struct NavigationStackOptions<Route> {
    pub root_title: Prop<String>,
    pub title: Option<RouteTitle<Route>>,
    pub transition: PageTransition,
    pub animation: Option<Animation>,
    pub back_gestures: bool,
}
```

**Fields:**
- `root_title: Prop<String>`: The title of the root.
- `title: Option<RouteTitle<Route>>`: The title of a page by its route; without it the titles of pages are empty.
- `transition: PageTransition`
- `animation: Option<Animation>`: How pages come and go, unless the change is made inside `with_animation`; `None` for at once.
- `back_gestures: bool`: Alt+Left goes back, and so does a swipe of two fingers to the right on a touch pad.

## Navigator

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Navigator;` | **Crate:** `elg-ui`
- **Summary:** Reactive handle to the nearest enclosing Router, retrieved via Environment::<RouterKey>::new().get().

```rust
pub struct Navigator { /* private fields */ }
```

**Methods:**
- `pub fn none() -> Self` - A disconnected navigator whose methods are safe no-ops.
- `pub fn is_connected(&self) -> bool` - Whether this navigator is attached to a live `Router`.
- `pub fn push<R: Routable>(&self, route: R)` - Pushes a typed route onto the history stack.
- `pub fn replace<R: Routable>(&self, route: R)` - Replaces the current history entry with `route` without adding a Back step.
- `pub fn push_url(&self, url: impl Into<UrlPath>)` - Pushes a raw or parsed URL onto the history stack.
- `pub fn replace_url(&self, url: impl Into<UrlPath>)` - Replaces the current history entry with a raw or parsed URL.
- `pub fn back(&self) -> bool` - Steps backward one entry in history if possible.
- `pub fn forward(&self) -> bool` - Steps forward one entry in history if possible.
- `pub fn current_url(&self) -> UrlPath` - The current `UrlPath`. This is a tracked reactive read.
- `pub fn current<R: Routable>(&self) -> Option<R>` - The current URL parsed as typed route `R`. This is a tracked reactive read.
- `pub fn can_go_back(&self) -> bool` - Whether `back` can step backward. Tracked reactive read.
- `pub fn can_go_forward(&self) -> bool` - Whether `forward` can step forward. Tracked reactive read.
- `pub fn direction(&self) -> NavigationDirection` - Direction of the most recent navigation.
- `pub fn is_active<R: Routable>(&self, route: &R) -> bool` - Whether `route` matches the currently active route. Tracked reactive read.
- `pub fn is_path_active<R: Routable>(&self, route: &R) -> bool` - Whether the current URL has the same path segments as `route` (ignoring query and hash). Tracked reactive read.
- `pub fn is_url_active(&self, url: &UrlPath) -> bool` - Whether the current URL matches `url` (same path segments, and any query parameters specified in `url` match). Tracked reactive read.
- `pub fn query(&self, key: &str) -> Option<String>` - Reads the first value of query parameter `key` on the current URL. Tracked reactive read.
- `pub fn query_all(&self, key: &str) -> Vec<String>` - Reads all values of query parameter `key` on the current URL. Tracked reactive read.
- `pub fn replace_query(&self, key: impl Into<String>, value: impl Into<String>)` - Replaces query parameter `key` with `value` in place without adding a Back history entry and without remounting the active view.
- `pub fn push_query(&self, key: impl Into<String>, value: impl Into<String>)` - Updates query parameter `key` to `value` and pushes a new history entry, updating the active view in place without remounting.
- `pub fn replace_query_all<I, S>(&self, key: impl Into<String>, values: I) where I: IntoIterator<Item = S>, S: Into<String>,` - Replaces all occurrences of query parameter `key` with `values` in place without adding a Back history entry.
- `pub fn push_query_all<I, S>(&self, key: impl Into<String>, values: I) where I: IntoIterator<Item = S>, S: Into<String>,` - Replaces all occurrences of query parameter `key` with `values` and pushes a new history entry.
- `pub fn remove_query(&self, key: &str)` - Removes all occurrences of query parameter `key` in place without adding a Back history entry.
- `pub fn push_remove_query(&self, key: &str)` - Removes all occurrences of query parameter `key` and pushes a new history entry.
- `pub fn on_before_navigate( &self, guard: impl Fn(&NavigateRequest) -> NavigateAnswer + 'static, ) -> GuardHandle` - Registers a navigation guard invoked before navigations commit.
- `pub fn external_url(&self, app_url: &str) -> String` - Resolves an application-relative URL into its external URL (including `base_path` or `#` prefix in hash mode).
- `pub fn open_in_new_target(&self, app_url: &str)` - Opens an application-relative URL in a new target (new tab on Web, or the router's new-window handler on Desktop).
- `pub fn sync_stack<R: Routable>(&self, root: R, path: impl IntoBinding<Vec<R>>)` - Bridges this router with a `NavigationStack`'s `Binding<Vec<R>>` so pushes, pops, and swipe-back gestures stay synchronized with URLs.

## PaddingOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PaddingOptions;` | **Crate:** `elg-ui`
- **Summary:** How the padding of a view is made of its sides, for .padding(top: 8, horizontal: 12).

```rust
pub struct PaddingOptions {
    pub insets: EdgeInsets,
}
```

**Fields:**
- `insets: EdgeInsets`

**Methods:**
- `pub fn top(self, length: impl Number) -> Self`
- `pub fn leading(self, length: impl Number) -> Self`
- `pub fn bottom(self, length: impl Number) -> Self`
- `pub fn trailing(self, length: impl Number) -> Self`
- `pub fn horizontal(self, length: impl Number) -> Self` - Leading and trailing.
- `pub fn vertical(self, length: impl Number) -> Self` - Top and bottom.
- `pub fn all(self, length: impl Number) -> Self` - Every side.

## PageTransition

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::PageTransition;` | **Crate:** `elg-ui`
- **Summary:** How a page comes in and goes out.

```rust
pub enum PageTransition {
    Slide,
    Fade,
    None,
}
```

**Variants:**
- `Slide`: A page slides in from the trailing edge over the one below, which moves a little.
- `Fade`
- `None`: At once.

## place_floating

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::place_floating;` | **Crate:** `elg-ui`
- **Summary:** Where content of size goes by anchor, inside area.

```rust
pub fn place_floating(
    size: Size,
    anchor: Rect,
    placement: &FloatingPlacement,
    area: Rect,
) -> Point
```

## RelativeFrameOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::RelativeFrameOptions;` | **Crate:** `elg-ui`
- **Summary:** Options for fractional sizing relative to the offered container size: .relative_frame(width: 0.5, alignment: .leading).

```rust
pub struct RelativeFrameOptions {
    pub width: Option<Prop<f32>>,
    pub height: Option<Prop<f32>>,
    pub alignment: Alignment,
}
```

**Fields:**
- `width: Option<Prop<f32>>`: Fraction of the container's offered width (e.g. `0.5` for 50%).
- `height: Option<Prop<f32>>`: Fraction of the container's offered height (e.g. `0.5` for 50%).
- `alignment: Alignment`: Alignment of the content inside the computed frame.

**Methods:**
- `pub fn width(self, fraction: impl IntoProp<f32>) -> Self`
- `pub fn height(self, fraction: impl IntoProp<f32>) -> Self`
- `pub fn alignment(self, alignment: impl Into<Alignment>) -> Self`

## resolve_grid_tracks

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::resolve_grid_tracks;` | **Crate:** `elg-ui`
- **Summary:** The tracks items make in length points.

```rust
pub fn resolve_grid_tracks(
    items: &[GridItem],
    length: Option<f32>,
    spacing: Option<f32>,
) -> Vec<GridTrack>
```

## Routable

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::Routable;` | **Crate:** `elg-ui`
- **Summary:** Bidirectional mapping between a UrlPath and a strongly-typed Rust route, along with its stacked layouts, leaf view, optional window/tab title, and optional redirect.

```rust
pub trait Routable: Clone + PartialEq + 'static
```

**Methods:**
- `fn from_url(url: &UrlPath) -> Option<Self>` - Parses `url` into a route, or returns `None` if no route matches.
- `fn to_url(&self) -> UrlPath` - Formats this route back into its canonical `UrlPath`.
- `fn render(&self) -> View` - Renders the leaf view for this route (used when `Router<R>()` has no render block override).
- `fn layout_stack(&self) -> LayoutStack` - Returns the stacked layout chain wrapping this route (outermost first) and whether enclosing layouts should be reset.
- `fn title(&self) -> Option<String>` - Optional window or browser tab title for this route.
- `fn redirect(&self) -> Option<UrlPath>` - Optional redirect target URL. When `Some`, `Router` redirects to the returned URL (up to a safety hop limit to prevent redirect loops).
- `fn route_key(&self) -> &'static str` - Stable screen identifier for the matched route variant (used to distinguish in-place query/hash updates on the same route from screen swaps).
- `fn is_active_for(&self, current: &Self) -> bool` - Whether `self` should be considered active when `current` is the active route (used by `Navigator::is_active` and `LinkConfiguration::is_active`).

## RouteParam

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::RouteParam;` | **Crate:** `elg-ui`
- **Summary:** Single path-segment or query-value parameter codec used by #[derive(Route)].

```rust
pub trait RouteParam: Sized
```

**Methods:**
- `fn from_param(value: &str) -> Option<Self>`
- `fn to_param(&self) -> String`

## Router

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Router;` | **Crate:** `elg-ui`
- **Summary:** Declarative URL-path router for a typed Routable route enum (or UntypedRoute).
- **`elg!` DSL:** `Router()`

```rust
pub struct Router<R: Routable = UntypedRoute> { /* private fields */ }
```

**Methods:**
- `pub fn untyped() -> Self` - Creates an untyped router backed directly by `UntypedRoute` / `UrlPath`.
- `pub fn new() -> Self` - Creates a router for route type `R` using `HistoryMode::Path` by default.
- `pub fn mode(self, mode: HistoryMode) -> Self` - Sets the `HistoryMode` (`Path` with optional `base_path`, or `Hash`).
- `pub fn base_path(self, base_path: impl Into<String>) -> Self` - Configures `HistoryMode::Path` rooted under `base_path` (for subpath web deployments).
- `pub fn hash_mode(self) -> Self` - Configures `HistoryMode::Hash` (`#/...`) for static hosts without SPA fallback.
- `pub fn initial_url(self, url: impl Into<String>) -> Self` - Sets the initial URL on Desktop (and default in-memory history). On Web, `window.location` is always authoritative.
- `pub fn history(self, backend: Rc<dyn HistoryBackend>) -> Self` - Injects an explicit `HistoryBackend` (for example a seeded `MemoryHistory` in tests or a shared backend driven from `App::on_open_urls`).
- `pub fn render<V: IntoView>(self, render: impl Fn(&R) -> V + 'static) -> Self` - Overrides leaf view rendering with a custom closure (useful when closing over local parent state or when routes omit `view:` in `#[derive(Route)]`).
- `pub fn fallback<V: IntoView>(self, fallback: impl Fn(&UrlPath) -> V + 'static) -> Self` - Sets the fallback view shown when an incoming URL does not match any variant of `R`.
- `pub fn on_before_navigate( self, guard: impl Fn(&NavigateRequest) -> NavigateAnswer + 'static, ) -> Self` - Registers a router-level navigation guard invoked before navigations commit.
- `pub fn sync_title(self, sync: bool) -> Self` - Controls whether route titles (`Routable::title`) automatically sync with the window / browser tab title (default `true`).
- `pub fn title_template(self, template: impl Fn(&str) -> String + 'static) -> Self` - Formats route titles before applying them to the window (for example `|title| format!("{title} - Elegance")`).
- `pub fn keyboard_shortcuts(self, enabled: bool) -> Self` - Enables or disables OS Back/Forward keyboard shortcuts (`Alt+Left`/`Alt+Right`, and `Cmd+[/]` on Apple platforms). Default `true`.
- `pub fn mouse_navigation(self, enabled: bool) -> Self` - Enables or disables mouse Back/Forward buttons (`PointerButton::Back`/`Forward`). Default `true`.
- `pub fn deep_links(self, enabled: bool) -> Self` - Controls whether incoming OS deep-link URLs (`App::on_open_urls` via `DeepLinkKey`) are automatically routed when this window is active (default `true`).
- `pub fn transition(self, transition: impl Into<Transition>) -> Self` - Sets the default `Transition` on the router's root `Slot` (depth 0).
- `pub fn transition_for( self, builder: impl Fn(NavigationDirection) -> Transition + 'static, ) -> Self` - Sets a direction-aware transition builder on the router's root `Slot` (depth 0).
- `pub fn animation(self, animation: impl Into<Animation>) -> Self` - Sets the default `Animation` on the router's root `Slot` (depth 0).
- `pub fn on_open_in_new_window(self, handler: impl Fn(&str) + 'static) -> Self` - Sets a custom handler invoked when a user modifier-clicks (`Cmd+Click`/`Ctrl+Click`/middle click) a `Link::to` inside this router (for example to open a new window on Desktop).

## RouteRestParam

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::RouteRestParam;` | **Crate:** `elg-ui`
- **Summary:** Catch-all rest segment codec (/..rest) used by #[derive(Route)].

```rust
pub trait RouteRestParam: Sized
```

**Methods:**
- `fn from_rest(segments: &[String]) -> Option<Self>`
- `fn to_rest(&self) -> Vec<String>`

## RouteTitle

- **Kind:** `type` | **Import:** `use eleganceui::prelude::RouteTitle;` | **Crate:** `elg-ui`
- **Summary:** How the title of a page is made from its route.

```rust
pub type RouteTitle<Route> = Rc<dyn Fn(&Route) -> String>;
```

## ScrollAxes

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::ScrollAxes;` | **Crate:** `elg-ui`
- **Summary:** Which ways a scroll view scrolls.

```rust
pub enum ScrollAxes {
    Vertical,
    Horizontal,
    Both,
}
```

**Variants:**
- `Vertical`
- `Horizontal`
- `Both`

## ScrollMetrics

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ScrollMetrics;` | **Crate:** `elg-ui`
- **Summary:** Snapshot of a ScrollView's live offset, velocity, viewport, content size, and phase.

```rust
pub struct ScrollMetrics {
    pub offset: Point,
    pub velocity: Point,
    pub viewport_size: Size,
    pub content_size: Size,
    pub phase: ScrollPhase,
}
```

**Fields:**
- `offset: Point`: Current drawn scroll offset in points (may extend past `0..=max` during rubber-band overscroll).
- `velocity: Point`: Current scroll velocity in points per second along each axis.
- `viewport_size: Size`: Current viewport size in points.
- `content_size: Size`: Current laid-out content size in points.
- `phase: ScrollPhase`: Current scroll motion phase.

## ScrollPhase

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::ScrollPhase;` | **Crate:** `elg-ui`
- **Summary:** The current motion phase of a ScrollView.

```rust
pub enum ScrollPhase {
    Idle,
    Dragging,
    Coasting,
    Bouncing,
}
```

**Variants:**
- `Idle`: Not scrolling or animating.
- `Dragging`: Actively driven by direct user input (touch drag, scrollbar drag, or trackpad gesture).
- `Coasting`: Gliding, decelerating, or settling onto a snap target after input ended.
- `Bouncing`: Overscrolled past content bounds and springing back toward valid bounds.

## ScrollPosition

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ScrollPosition;` | **Crate:** `elg-ui`
- **Summary:** Scrolls a scroll view from code, and says where it is: make one, give it to the scroll view, and call it from event handlers.

```rust
pub struct ScrollPosition { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn scroll_to_top(&self, animated: bool)` - Scrolls to the top, keeping the horizontal offset. It is done in the next layout of the scroll view; before it is built, in its first.
- `pub fn scroll_to(&self, key: impl IntoItemKey)` - Scrolls the item of a lazy list inside it, which has this key, to the top, without gliding. Nothing happens if no list inside has the key.
- `pub fn scroll_to_end(&self, animated: bool)` - Scrolls to the end, keeping the horizontal offset.
- `pub fn scroll_to_offset(&self, offset: Point, animated: bool)` - Scrolls so that `offset` of the content, in points from its top left corner, is at the top left of the view, or as near to that as it scrolls. What a lazy list above it has not made yet is as long as the list estimates: to come back to a row of one, use `scroll_to`.
- `pub fn offset(&self) -> Point` - How far the scroll view is scrolled, in points; while it glides, where it will come to rest. Reading it depends on it. It is zero until the scroll view is laid out, and stays as it was once that is gone.
- `pub fn visual_offset(&self) -> Point` - The live drawn scroll offset in points, including animated glide progress and rubber-band overscroll past content bounds. Reading it subscribes to updates.
- `pub fn phase(&self) -> ScrollPhase` - The current motion phase of the scroll view. Reading it subscribes to updates.
- `pub fn velocity(&self) -> Point` - The current scroll velocity in points per second along each axis. Reading it subscribes to updates.

## ScrollSnapBehavior

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::ScrollSnapBehavior;` | **Crate:** `elg-ui`
- **Summary:** How a ScrollView snaps its resting offset after scrolling ends.

```rust
pub enum ScrollSnapBehavior {
    None,
    Paging,
    Step(f32),
    ViewAligned,
    Custom(Rc<dyn Fn(ScrollSnapRequest) -> Point>),
}
```

**Variants:**
- `None`: Free scrolling with no snap alignment.
- `Paging`: Snaps to whole multiples of the viewport size along each scrollable axis.
- `Step(f32)`: Snaps to fixed multiples of the given step size (in points) along each scrollable axis.
- `ViewAligned`: Snaps to leading edges of child items, or descendants marked with `.scroll_target()`.
- `Custom(Rc<dyn Fn(ScrollSnapRequest) -> Point>)`: Chooses a custom target offset from the projected resting state.

**Methods:**
- `pub fn custom(choose: impl Fn(ScrollSnapRequest) -> Point + 'static) -> Self` - Creates a custom snap behavior backed by `choose`.

## ScrollSnapRequest

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ScrollSnapRequest;` | **Crate:** `elg-ui`
- **Summary:** Inputs passed to a custom snap callback when choosing a resting scroll offset.

```rust
pub struct ScrollSnapRequest {
    pub current_offset: Point,
    pub projected_offset: Point,
    pub velocity: Point,
    pub viewport_size: Size,
    pub content_size: Size,
}
```

**Fields:**
- `current_offset: Point`: Current scroll offset when snapping is evaluated.
- `projected_offset: Point`: Projected natural resting offset from momentum decay or scroll delta.
- `velocity: Point`: Release velocity in points per second (zero for wheel or static release).
- `viewport_size: Size`: Size of the scroll viewport in points.
- `content_size: Size`: Size of the laid-out scroll content in points.

## ScrollView

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ScrollView;` | **Crate:** `elg-ui`
- **Summary:** Content that is shown through a window of its own, which is all the room that the scroll view is offered: the content has its ideal size along the axes that scroll, and what is offered across.
- **`elg!` DSL:** `ScrollView()`, `ScrollView(impl IntoView)`, `ScrollView { children... }`

```rust
pub struct ScrollView { /* private fields */ }
```

**Methods:**
- `pub fn new(content: impl IntoView) -> Self` - A scroll view that scrolls up and down.
- `pub fn content(self, content: impl IntoView) -> Self` - What it scrolls, instead of what it was made with.
- `pub fn axes(self, axes: impl Into<ScrollAxes>) -> Self`
- `pub fn shows_indicators(self, shows: impl IntoProp<bool>) -> Self` - Whether scroll bars show, while it scrolls or the pointer is over it; they do by default.
- `pub fn sticks_to_end(self, sticks: impl IntoProp<bool>) -> Self` - For logs: it starts at the end, and while it is scrolled to the end it stays there as the content grows, without animating. Scrolled back, it stays where it is.
- `pub fn position(self, position: ScrollPosition) -> Self` - A position to scroll it from code with.
- `pub fn snap_behavior(self, behavior: impl Into<ScrollSnapBehavior>) -> Self` - How the scroll view snaps its resting offset after wheel, trackpad, touch, or bar scrolling.
- `pub fn on_scroll_phase_change( self, action: impl FnMut(ScrollPhase, ScrollPhase) + 'static, ) -> Self` - Runs `action` with `(previous_phase, new_phase)` whenever the scroll motion phase changes.
- `pub fn on_scroll_change(self, action: impl FnMut(&ScrollMetrics) + 'static) -> Self` - Runs `action` with live scroll metrics whenever the drawn offset, velocity, or phase changes.

## Section

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Section;` | **Crate:** `elg-ui`
- **Summary:** A grouped section of views with an optional header and footer.
- **`elg!` DSL:** `Section()`, `Section { children... }`

```rust
pub struct Section { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self` - An empty vertical section with no header or footer.
- `pub fn with_header(header: impl IntoView, content: impl IntoView) -> Self` - A vertical section with a header and a single content view.
- `pub fn header(self, header: impl IntoView) -> Self` - Sets the section header placed before its content.
- `pub fn footer(self, footer: impl IntoView) -> Self` - Sets the section footer placed after its content.
- `pub fn child(self, child: impl IntoView) -> Self` - Appends a child view to the section body.
- `pub fn children(self, children: impl IntoIterator<Item = impl IntoView>) -> Self` - Appends multiple child views to the section body.
- `pub fn spacing(self, spacing: impl Number) -> Self` - The gap between the header, content views, and footer.
- `pub fn alignment(self, alignment: impl Into<Alignment>) -> Self` - Cross-axis alignment of the section's views.
- `pub fn axis(self, axis: impl Into<Axis>) -> Self` - The axis along which the section arranges its header, content, and footer.
- `pub fn pinned_header(self, pinned: impl IntoProp<bool>) -> Self` - Pins the header to the leading edge of an enclosing `ScrollView` while the section is in sight.

## Separator

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Separator;` | **Crate:** `elg-ui`
- **Summary:** A thin line between groups: a horizontal one is as wide as it is offered, as in a vertical stack or a menu, and a vertical one is as tall as it is offered, as in a horizontal stack.
- **`elg!` DSL:** `Separator()`, `Separator(impl Into<Axis>)`

```rust
pub struct Separator { /* private fields */ }
```

**Methods:**
- `pub fn horizontal() -> Self`
- `pub fn vertical() -> Self`
- `pub fn color(self, color: impl IntoProp<Color>) -> Self` - The colour of the line, instead of the outline of the theme.
- `pub fn thickness(self, thickness: impl Number) -> Self` - The thickness of the line, in points.
- `pub fn inset(self, inset: impl Number) -> Self` - Left clear at both ends of the line.

## Slot

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Slot;` | **Crate:** `elg-ui`
- **Summary:** Placeholder rendered inside a route layout where the next layout layer or active leaf route mounts.
- **`elg!` DSL:** `Slot()`

```rust
pub struct Slot { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self` - Creates a route outlet with no default transition (views swap immediately unless a view sets `.transition(...)` inside `with_animation(...)`).
- `pub fn transition(self, transition: impl Into<Transition>) -> Self` - Sets the default `Transition` for routes swapping inside this slot.
- `pub fn transition_for( self, builder: impl Fn(NavigationDirection) -> Transition + 'static, ) -> Self` - Sets a direction-aware transition builder called with `NavigationDirection` on each swap.
- `pub fn animation(self, animation: impl Into<Animation>) -> Self` - Sets the default `Animation` used when routes swap inside this slot (overridden by an active `with_animation(...)` transaction).

## Spacer

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Spacer;` | **Crate:** `elg-ui`
- **Summary:** Flexible space that grows along the axis of the stack it is in.
- **`elg!` DSL:** `Spacer()`

```rust
pub struct Spacer { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self` - A spacer of at least the default stack spacing.
- `pub fn min_length(self, min_length: impl Number) -> Self` - The shortest it gets.

## SplitViewOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::SplitViewOptions;` | **Crate:** `elg-ui`
- **Summary:** How the dividers of a split view look.

```rust
pub struct SplitViewOptions {
    pub divider: Prop<Color>,
    pub active_divider: Option<Prop<Color>>,
    pub thickness: f32,
    pub active_thickness: f32,
}
```

**Fields:**
- `divider: Prop<Color>`: The colour of the line.
- `active_divider: Option<Prop<Color>>`: The colour while the pointer is on it or it is dragged: the tint unless set.
- `thickness: f32`: The width of the line; below nothing is none.
- `active_thickness: f32`: The width of the line drawn over it while the pointer is on it or it is dragged.

**Methods:**
- `pub fn divider(self, color: impl IntoProp<Color>) -> Self` - The colour of the line.
- `pub fn active_divider(self, color: impl IntoProp<Color>) -> Self` - The colour while the pointer is on it or it is dragged.
- `pub fn thickness(self, thickness: impl Number) -> Self` - The width of the line, in points.
- `pub fn active_thickness(self, thickness: impl Number) -> Self` - The width of the line drawn over it while the pointer is on it or it is dragged.

## StackSeparators

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::StackSeparators;` | **Crate:** `elg-ui`
- **Summary:** The lines between the items of a lazy stack.

```rust
pub struct StackSeparators { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn color(self, color: impl IntoProp<Color>) -> Self` - The colour of the lines, instead of the outline of the theme.
- `pub fn inset(self, inset: impl Number) -> Self` - Left clear at the leading end of each line.
- `pub fn thickness(self, thickness: impl Number) -> Self`

## UntypedRoute

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::UntypedRoute;` | **Crate:** `elg-ui`
- **Summary:** Untyped Routable wrapper around a raw UrlPath for dynamic or ad-hoc routing without defining a typed route enum.

```rust
pub struct UntypedRoute(pub UrlPath);
```

**Methods:**
- `pub fn new(url: impl Into<UrlPath>) -> Self`
- `pub fn url(&self) -> &UrlPath`

## UrlPath

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::UrlPath;` | **Crate:** `elg-ui`
- **Summary:** A parsed, normalized application URL consisting of decoded path segments, multi-valued query parameters, and an optional hash fragment.

```rust
pub struct UrlPath { /* private fields */ }
```

**Methods:**
- `pub fn root() -> Self` - The root URL (`/`).
- `pub fn new( segments: Vec<String>, query: Vec<(String, String)>, hash: Option<String>, ) -> Self` - Creates a `UrlPath` from already-decoded parts.
- `pub fn from_segments<I, S>(segments: I) -> Self where I: IntoIterator<Item = S>, S: Into<String>,` - Creates a `UrlPath` from decoded path segments with empty query and no hash.
- `pub fn parse(input: &str) -> Self` - Parses any URL or path string without panicking.
- `pub fn segments(&self) -> &[String]` - Decoded path segments (empty slice for root `/`).
- `pub fn path(&self) -> String` - Canonical percent-encoded path portion (for example `/channels/general`, or `/` for root).
- `pub fn query_pairs(&self) -> &[(String, String)]` - All decoded query parameters in order, preserving repeated keys.
- `pub fn query(&self, key: &str) -> Option<&str>` - First value for query parameter `key`, if present.
- `pub fn query_all(&self, key: &str) -> Vec<&str>` - All values for query parameter `key` in order (for repeated params like `?tag=a&tag=b`).
- `pub fn has_query(&self, key: &str) -> bool` - Whether query parameter `key` is present.
- `pub fn hash(&self) -> Option<&str>` - Decoded hash fragment (without the leading `#`), if present.
- `pub fn same_path(&self, other: &Self) -> bool` - Whether `self` and `other` have identical path segments (ignoring query and hash).
- `pub fn with_query(self, key: impl Into<String>, value: impl Into<String>) -> Self` - Returns a copy with `key` set to a single `value` (replacing any prior occurrences of `key`).
- `pub fn with_query_values<I, S>(self, key: impl Into<String>, values: I) -> Self where I: IntoIterator<Item = S>, S: Into<String>,` - Returns a copy with all occurrences of `key` replaced by `values`.
- `pub fn append_query(self, key: impl Into<String>, value: impl Into<String>) -> Self` - Returns a copy with an additional `(key, value)` query parameter appended (preserving any existing entries with the same `key`).
- `pub fn without_query(self, key: &str) -> Self` - Returns a copy with all occurrences of `key` removed from the query string.
- `pub fn with_hash(self, hash: Option<String>) -> Self` - Returns a copy with the hash fragment set (or cleared when `None` or empty).
- `pub fn push_segment(&mut self, segment: impl Into<String>)` - Appends a decoded path segment in place.
- `pub fn push_query_pair(&mut self, key: impl Into<String>, value: impl Into<String>)` - Appends a `(key, value)` query pair in place.
- `pub fn set_hash(&mut self, hash: Option<String>)` - Sets or clears the hash fragment in place.
- `pub fn strip_prefix_segments(&self, prefix_len: usize) -> Self` - Creates a sub-path by stripping the first `prefix_len` path segments while retaining the query parameters and hash fragment (used by `#[nest]` + `#[child]` route matching).

## VFlow

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::VFlow;` | **Crate:** `elg-ui`
- **Summary:** Children top to bottom, wrapping onto new columns when they exceed the available height.
- **`elg!` DSL:** `VFlow()`, `VFlow { children... }`

```rust
pub struct VFlow { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn child(self, child: impl IntoView) -> Self` - Adds a child, after those already added.
- `pub fn children(self, children: impl IntoIterator<Item = impl IntoView>) -> Self` - Adds children, in order.
- `pub fn alignment(self, alignment: impl Into<HorizontalAlignment>) -> Self` - Where narrower children sit horizontally within each column.
- `pub fn line_alignment(self, alignment: impl Into<VerticalAlignment>) -> Self` - Where shorter columns sit vertically within the container height.
- `pub fn spacing(self, spacing: impl Number) -> Self` - The vertical gap between children in the same column.
- `pub fn line_spacing(self, spacing: impl Number) -> Self` - The horizontal gap between wrapped columns.

## VFlowLayout

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::VFlowLayout;` | **Crate:** `elg-ui`
- **Summary:** The layout of children placed top to bottom, wrapping onto new columns when a column runs out of height.

```rust
pub struct VFlowLayout {
    pub alignment: HorizontalAlignment,
    pub line_alignment: VerticalAlignment,
    pub spacing: Option<f32>,
    pub line_spacing: Option<f32>,
}
```

**Fields:**
- `alignment: HorizontalAlignment`: Where narrower children go within their column.
- `line_alignment: VerticalAlignment`: Where shorter columns go across the container height.
- `spacing: Option<f32>`: The vertical gap between children in a column, or the default when unset.
- `line_spacing: Option<f32>`: The horizontal gap between columns, defaulting to `spacing`.

## VGrid

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::VGrid;` | **Crate:** `elg-ui`
- **Summary:** Children in columns, a row after the other: the columns are the tracks, and the row is as tall as its tallest cell.
- **`elg!` DSL:** `VGrid(impl IntoIterator<Item = GridItem>)`, `VGrid { children... }`

```rust
pub struct VGrid { /* private fields */ }
```

**Methods:**
- `pub fn new(items: impl IntoIterator<Item = GridItem>) -> Self` - A grid with columns of the sizes of `items`, and one flexible one with none.
- `pub fn alignment(self, alignment: impl Into<Alignment>) -> Self` - Where a view sits in its cell, unless the track or the view says otherwise.
- `pub fn spacing(self, spacing: impl Number) -> Self` - The space between lines, and between tracks that have none of their own.
- `pub fn child(self, child: impl IntoView) -> Self` - Adds a view after the others.
- `pub fn children(self, children: impl IntoIterator<Item = View>) -> Self` - Adds views after the others.

## ViewThatFits

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ViewThatFits;` | **Crate:** `elg-ui`
- **Summary:** Displays the first child view whose ideal size fits within the offered space along axes.
- **`elg!` DSL:** `ViewThatFits()`, `ViewThatFits(impl Into<LayoutAxes>)`, `ViewThatFits { children... }`

```rust
pub struct ViewThatFits { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self` - Creates an empty `ViewThatFits` checking both horizontal and vertical axes.
- `pub fn in_axes(axes: impl Into<LayoutAxes>) -> Self` - Creates a `ViewThatFits` constrained along `axes`.
- `pub fn axes(self, axes: impl Into<LayoutAxes>) -> Self` - Sets which axes are checked for fitting (`.horizontal`, `.vertical`, or `.both`).
- `pub fn child(self, child: impl IntoView) -> Self` - Adds one candidate child view.
- `pub fn children(self, children: impl IntoIterator<Item = impl IntoView>) -> Self` - Adds candidate child views in preference order.

## VSplitView

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::VSplitView;` | **Crate:** `elg-ui`
- **Summary:** Panes from top to bottom: like HSplitView, turned.
- **`elg!` DSL:** `VSplitView()`, `VSplitView { children... }`

```rust
pub struct VSplitView { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn pane(self, pane: impl IntoView) -> Self` - Adds a pane after the others.
- `pub fn options(self, options: SplitViewOptions) -> Self`
- `pub fn dividers( self, options: impl FnOnce(SplitViewOptions) -> SplitViewOptions, ) -> Self` - How the dividers look: `.dividers(|o| o.divider(Color::CLEAR).thickness(0))`.

## VStack

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::VStack;` | **Crate:** `elg-ui`
- **Summary:** Children top to bottom.
- **`elg!` DSL:** `VStack()`, `VStack { children... }`

```rust
pub struct VStack { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn child(self, child: impl IntoView) -> Self` - Adds a child, after those already added.
- `pub fn children(self, children: impl IntoIterator<Item = impl IntoView>) -> Self` - Adds children, in order.
- `pub fn alignment(self, alignment: impl Into<HorizontalAlignment>) -> Self` - Where narrower children go across the stack.
- `pub fn spacing(self, spacing: impl Number) -> Self` - The gap between children, instead of the default.

## VStackLayout

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::VStackLayout;` | **Crate:** `elg-ui`
- **Summary:** The layout of a vertical stack: children top to bottom.

```rust
pub struct VStackLayout {
    pub alignment: HorizontalAlignment,
    pub spacing: Option<f32>,
}
```

**Fields:**
- `alignment: HorizontalAlignment`: Where narrower children go across the stack.
- `spacing: Option<f32>`: The gap between children; unset: the default, and none next to a spacer.

## ZStack

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ZStack;` | **Crate:** `elg-ui`
- **Summary:** Children on top of each other, the first at the back.
- **`elg!` DSL:** `ZStack()`, `ZStack { children... }`

```rust
pub struct ZStack { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn child(self, child: impl IntoView) -> Self` - Adds a child, after those already added.
- `pub fn children(self, children: impl IntoIterator<Item = impl IntoView>) -> Self` - Adds children, in order.
- `pub fn alignment(self, alignment: impl Into<Alignment>) -> Self` - Where each child goes in the stack.

## ZStackLayout

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ZStackLayout;` | **Crate:** `elg-ui`
- **Summary:** The layout of children on top of each other, later ones in front.

```rust
pub struct ZStackLayout {
    pub alignment: Alignment,
}
```

**Fields:**
- `alignment: Alignment`: Where each child goes in the stack.
