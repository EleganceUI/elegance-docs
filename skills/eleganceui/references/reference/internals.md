# Elegance API Reference: Tree & Extension Internals

> Low-level element tree, display list, popup host, and inspection APIs for custom elements and backends.
> 108 public symbols.

## access_id

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::access_id;` | **Crate:** `elg-ui`
- **Summary:** A number that names an element for as long as it lives: the window is 1, and elements are told apart from it.

```rust
pub fn access_id(element: ElementId) -> u64
```

## AccessNode

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AccessNode;` | **Crate:** `elg-platform`
- **Summary:** A node of the tree: an element, or the window.

```rust
pub struct AccessNode {
    pub id: u64,
    pub info: AccessibilityInfo,
    pub bounds: Rect,
    pub children: Vec<u64>,
}
```

**Fields:**
- `id: u64`: The same for as long as the element lives, and no other element of the process has it.
- `info: AccessibilityInfo`
- `bounds: Rect`: Where it is in the window, in points.
- `children: Vec<u64>`

## AccessTarget

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AccessTarget;` | **Crate:** `elg-ui`
- **Summary:** What can be done for a node besides what its element does.

```rust
pub struct AccessTarget {
    pub action: Option<Rc<dyn Fn()>>,
    pub disabled: bool,
}
```

**Fields:**
- `action: Option<Rc<dyn Fn()>>`: What a click does where the view has an action of its own.
- `disabled: bool`: A click does nothing: a disabled control, or an action of a disabled view.

## AccessTree

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AccessTree;` | **Crate:** `elg-ui`
- **Summary:** The tree for one window, as it was when it was built.

```rust
pub struct AccessTree {
    pub nodes: Vec<AccessNode>,
    pub focus: u64,
    pub targets: HashMap<u64, AccessTarget>,
}
```

**Fields:**
- `nodes: Vec<AccessNode>`: The window first, then the rest, each after what is inside it.
- `focus: u64`: The node with focus, or the window.
- `targets: HashMap<u64, AccessTarget>`: One for each node that was added; valid until the tree is built again.

**Methods:**
- `pub fn snapshot(&self) -> AccessSnapshot` - What the platform is given: the nodes and the focus.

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

## begin_transaction

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::begin_transaction;` | **Crate:** `elg-reactive`
- **Summary:** Starts a transaction: effects scheduled by writes made until end_transaction carry transaction and run with it as current_transaction.

```rust
pub fn begin_transaction(transaction: Option<Transaction>) -> Option<Transaction>
```

## BoxMetrics

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::BoxMetrics;` | **Crate:** `elg-ui`
- **Summary:** Structured box-model and transform metrics reported by an element for the inspector's Layout and Properties panels.

```rust
pub struct BoxMetrics {
    pub padding: Option<EdgeInsets>,
    pub border_width: Option<f32>,
    pub corner_radii: Option<CornerRadii>,
    pub offset: Option<Point>,
    pub scale: Option<(f32, f32)>,
    pub rotation_deg: Option<f32>,
    pub opacity: Option<f32>,
    pub guide: Option<LayoutGuideKind>,
}
```

**Fields:**
- `padding: Option<EdgeInsets>`
- `border_width: Option<f32>`
- `corner_radii: Option<CornerRadii>`
- `offset: Option<Point>`
- `scale: Option<(f32, f32)>`
- `rotation_deg: Option<f32>`
- `opacity: Option<f32>`
- `guide: Option<LayoutGuideKind>`

## build_accessibility_tree

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::build_accessibility_tree;` | **Crate:** `elg-ui`
- **Summary:** The tree of the window: the window with title and size, and what is in root, with focused, the element with focus, as the node that has it or the nearest around it.

```rust
pub fn build_accessibility_tree(
    tree: &TreeRef,
    root: ElementId,
    title: &str,
    size: Size,
    focused: Option<ElementId>,
) -> AccessTree
```

## build_frame

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::build_frame;` | **Crate:** `elg-ui`
- **Summary:** Lays out root in a window of size points, centred at the size it measured, and paints it at scale pixels to a point, on background.

```rust
pub fn build_frame(
    tree: &TreeRef,
    root: ElementId,
    size: Size,
    scale: f32,
    background: Color,
) -> Frame
```

## cached_container

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::cached_container;` | **Crate:** `elg-ui`
- **Summary:** A view that arranges children with a layout that has a cache.

```rust
pub fn cached_container(layout: impl CachedLayout, children: Vec<View>) -> View
```

## cancel_all_timers

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::cancel_all_timers;` | **Crate:** `elg-reactive`
- **Summary:** Stops every timer.

```rust
pub fn cancel_all_timers()
```

## Change

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::Change;` | **Crate:** `elg-ui`
- **Summary:** What changing a property of an element asks for.

```rust
pub enum Change {
    None,
    Paint,
    Layout,
    LayoutSnapping,
}
```

**Variants:**
- `None`: Nothing that is kept needs to be made again.
- `Paint`: What it draws is different, so a frame is needed; layout is as it was.
- `Layout`: Its size, or where its children go, may be different: sizes kept for it and what is above it are dropped, and the next layout visits them.
- `LayoutSnapping`: The same, and the place it moves to is not glided to: for content that cannot morph, as text whose characters changed.

## clear_lifecycle_actions

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::clear_lifecycle_actions;` | **Crate:** `elg-reactive`
- **Summary:** Drops the queued lifecycle actions unrun.

```rust
pub fn clear_lifecycle_actions()
```

## ColorScheme

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::ColorScheme;` | **Crate:** `elg-ui`
- **Summary:** Whether colours come from the light or the dark set.

```rust
pub enum ColorScheme {
    Light,
    Dark,
}
```

**Variants:**
- `Light`
- `Dark`

## container

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::container;` | **Crate:** `elg-ui`
- **Summary:** A view that arranges children with layout.

```rust
pub fn container(layout: impl ContainerLayout, children: Vec<View>) -> View
```

## CookiesCallback

- **Kind:** `type` | **Import:** `use eleganceui::prelude::CookiesCallback;` | **Crate:** `elg-platform`
- **Summary:** Callback invoked on the UI thread with cookies queried via WebViewInstance::get_cookies.

```rust
pub type CookiesCallback = Box<dyn FnOnce(Result<Vec<WebViewCookie>, WebViewError>)>;
```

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

## current_animation

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::current_animation;` | **Crate:** `elg-animation`
- **Summary:** The animation the running effect was scheduled with, if any.

```rust
pub fn current_animation() -> Option<Rc<Animation>>
```

## current_scope_ref

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::current_scope_ref;` | **Crate:** `elg-reactive`
- **Summary:** The scope that is current, if there is one.

```rust
pub fn current_scope_ref() -> Option<ScopeRef>
```

## current_transaction

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::current_transaction;` | **Crate:** `elg-reactive`
- **Summary:** The transaction of the effect that is running, if it was scheduled inside one.

```rust
pub fn current_transaction() -> Option<Transaction>
```

## current_update

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::current_update;` | **Crate:** `elg-reactive`
- **Summary:** The number of the current update: one frame's flushes share it, and end_update ends it.

```rust
pub fn current_update() -> u64
```

## CustomProtocolHandler

- **Kind:** `type` | **Import:** `use eleganceui::prelude::CustomProtocolHandler;` | **Crate:** `elg-platform`
- **Summary:** Handler registered for a custom protocol scheme.

```rust
pub type CustomProtocolHandler = Rc<dyn Fn(&WebViewRequest) -> WebViewResponse>;
```

## default_format

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::default_format;` | **Crate:** `elg-ui`
- **Summary:** The text for value with decimals digits after the point, or as many as it needs, up to 6, for none.

```rust
pub fn default_format(value: f64, decimals: Option<usize>) -> String
```

## default_parse

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::default_parse;` | **Crate:** `elg-ui`
- **Summary:** The number that text is, ignoring spaces and tabs around it; none for what is not a finite number.

```rust
pub fn default_parse(text: &str) -> Option<f64>
```

## DeferEffects

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DeferEffects;` | **Crate:** `elg-reactive`
- **Summary:** Holds back flushes while it lives, like a batch that never flushes when it ends.

```rust
pub struct DeferEffects(/* private */);
```

**Methods:**
- `pub fn new() -> Self` - Starts deferring flushes.

## DETAIL_LIMIT

- **Kind:** `constant` | **Import:** `use eleganceui::prelude::DETAIL_LIMIT;` | **Crate:** `elg-ui`
- **Summary:** The longest detail a row has, in characters.

```rust
pub const DETAIL_LIMIT: usize = 48;
```

## detail_of

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::detail_of;` | **Crate:** `elg-ui`
- **Summary:** text as a detail: up to DETAIL_LIMIT characters, with "…" where it was cut, and on one line.

```rust
pub fn detail_of(text: &str) -> String
```

## DispatchGuard

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DispatchGuard;` | **Crate:** `elg-ui`
- **Summary:** While it lives, removals wait.

```rust
pub struct DispatchGuard { /* private fields */ }
```

## DisplayList

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DisplayList;` | **Crate:** `elg-ui`
- **Summary:** The commands of one frame, in logical points, and what is known about them while they are made.

```rust
pub struct DisplayList {
    pub scale: f32,
    pub commands: Vec<Command>,
    pub animating: bool,
    pub wake_at: Option<f64>,
    /* private fields */
}
```

**Fields:**
- `scale: f32`: Pixels to a point.
- `commands: Vec<Command>`
- `animating: bool`: Something is mid-animation: the window needs another frame.
- `wake_at: Option<f64>`: When the window needs a frame next, as of a caret that blinks, though nothing else changes.

**Methods:**
- `pub fn new(scale: f32) -> Self`
- `pub fn wake_at(&mut self, time: f64)` - Asks for a frame at `time`, in seconds; the earliest of the requests counts.

## edit_key

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::edit_key;` | **Crate:** `elg-ui`
- **Summary:** The key that an item of a role gives the view with focus: what editing is done with.

```rust
pub fn edit_key(role: MenuRole) -> Option<KeyboardShortcut>
```

## element_of_access_id

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::element_of_access_id;` | **Crate:** `elg-ui`
- **Summary:** The element a number names, if it is live and within root's subtree.

```rust
pub fn element_of_access_id(
    id: u64,
    tree: &TreeRef,
    root: ElementId,
) -> Option<ElementId>
```

## ElementId

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ElementId;` | **Crate:** `elg-ui`
- **Summary:** Names an element.

```rust
pub struct ElementId { /* private fields */ }
```

**Methods:**
- `pub fn number(self) -> u64` - A number that is the element's and no other that is, or was, in the tree.

## ElementKind

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::ElementKind;` | **Crate:** `elg-ui`
- **Summary:** What an element is and does.

```rust
pub trait ElementKind: Any
```

**Methods:**
- `fn name(&self) -> &'static str`
- `fn measure( &mut self, _layout: &mut Layout<'_>, _element: ElementId, _proposal: ProposedSize, ) -> Size` - The size the element takes for `proposal`. Asked through `Layout::size_that_fits`, which remembers the answer until the layout of the element or of something inside it is invalidated.
- `fn wrapped_child(&self, _layout: &Layout<'_>, _element: ElementId) -> Option<ElementId>` - If this element transparently wraps a single child without altering its layout proposal or position, returns that child so propagated layout queries (`z_index`, `layout_priority`, `pane_size`, `pane_visible`, `grid_cell`, `is_spacer`, `text_baseline`) forward automatically.
- `fn text_baseline( &mut self, layout: &mut Layout<'_>, element: ElementId, proposal: ProposedSize, last: bool, ) -> Option<f32>` - Distance from this element's top edge to its first (`last == false`) or last (`last == true`) text baseline when laid out with `proposal`, or `None` when it has none.
- `fn layout_priority(&mut self, layout: &mut Layout<'_>, element: ElementId) -> f32` - How much a stack gives this element room before others: higher first.
- `fn pane_size(&mut self, layout: &mut Layout<'_>, element: ElementId) -> Option<PaneSize>` - The size that the view in this place keeps as a pane of a split view, where it was given one. An element that wraps a view says what the view does.
- `fn pane_visible( &mut self, layout: &mut Layout<'_>, element: ElementId, ) -> Option<Binding<bool>>` - Whether the view in this place shows as a pane of a split view, where it was made closable. An element that wraps a view says what the view does.
- `fn grid_cell(&mut self, layout: &mut Layout<'_>, element: ElementId) -> GridCell` - What a grid reads of the view in this place: how many columns it spans, how it is aligned in its cell, and which row it is of. An element that wraps a view says what the view does.
- `fn paint( &mut self, _layout: &mut Layout<'_>, _element: ElementId, _list: &mut DisplayList, )` - Adds what the element draws, and what is inside it, to `list`.
- `fn hit( &mut self, _layout: &mut Layout<'_>, _element: ElementId, _point: Point, _path: &mut Vec<ElementId>, ) -> bool` - Whether `point` hits this element or something inside it. On a hit `path` has gained the element and what is under the point, outermost first; on a miss it is as it was.
- `fn z_index(&mut self, layout: &mut Layout<'_>, element: ElementId) -> f32` - Where the element is in front of or behind the others of its parent: higher is in front.
- `fn is_hidden(&self) -> bool` - Whether this element hides its subtree from layout, accessibility, and focus (as `when(false, ...)` does).
- `fn is_spacer(&mut self, layout: &mut Layout<'_>, element: ElementId) -> bool` - Whether this element is flexible space, which stacks give no default gap next to and fill last.
- `fn flattened_by_layouts(&self) -> bool` - Whether a layout around this element leaves it out and sees what is inside it instead, as `Layout::layout_children` does: it takes no space and no gap.
- `fn is_container(&self) -> bool` - Whether the element places any number of views by each other, as a stack does, however many it has now: what is pinned in it stays in it.
- `fn flows_in_text(&self) -> bool` - Whether the text of the one child of this element flows and wraps with what is written around it where the element is in a `Text`, as that of a link does. Only for an element that draws nothing around its child, and gives it the size it is offered itself.
- `fn event_binding(&self) -> Option<EventBinding>` - The handler of events the element has, if it has one.
- `fn allows_hit_testing(&self) -> bool` - Whether hit testing visits this element and its subtree.
- `fn clips_hit_testing(&self) -> bool` - Whether hit testing clips this element's subtree to its drawn frame.
- `fn clips_drawing(&self) -> bool` - Whether what is in this element is drawn only within its frame.
- `fn hit_order(&self, children: Vec<ElementId>) -> Vec<ElementId>` - Which of its `children` hit testing visits, what is behind the others first.
- `fn fills_hit_frame(&self) -> bool` - Whether this element, with nothing inside it, takes hits across its drawn frame, and not only on a line in it (as a shape with a stroke and no fill does).
- `fn covers_hit_frame(&self) -> bool` - Whether this element itself takes hits across its whole drawn frame even when its children have gaps (as `content_shape` does).
- `fn drag_region_role(&self) -> DragRegionRole` - How this element contributes to or carves out window drag regions.
- `fn accessibility(&self, _info: &mut AccessibilityInfo)` - What the element is to a screen reader: its role, its name, its value and what it can do. The default is nothing, which makes it transparent: what is inside is seen in its place. Runs inside a borrow of the tree, so it must only read what the element keeps, without tracking.
- `fn accessibility_action( &mut self, _action: &AccessibilityAction, ) -> Option<Box<dyn FnOnce()>>` - What a screen reader asked of the element, if it does it: the work to do, which runs outside the borrow of the tree, as app code does.
- `fn is_about_the_first(&self) -> bool` - Whether the element is about its first child, and the others only go with that: they decorate it, or are shown above it.
- `fn exiting_children(&self) -> Vec<ElementId>` - The children that are on their way out: still drawn, where they were, but not part of the layout and not hit. A layout around a flattened element leaves them out.
- `fn active_children(&self, children: &[ElementId]) -> Vec<ElementId>` - The children of this element that are currently active for focus and accessibility. Defaults to all children except those in `exiting_children`.
- `fn exit_finished(&self) -> Option<bool>` - For a transition: whether it was removed and has finished leaving. None for any other element.
- `fn accessibility_spec(&self) -> Option<&AccessibilitySpec>` - What the `accessibility_*` modifiers set, for an element that holds them.
- `fn item_range(&self, _key: &ItemKey) -> Option<ItemRange>` - Where the item `key` of a lazy list is along the list, if the element is one that has it.
- `fn item_element(&self, _key: &ItemKey) -> Option<ElementId>` - The element of the item `key`, if this is a list that makes all of its items and has it.
- `fn is_scroll_target(&self) -> bool` - Whether this element was explicitly marked as a scroll snap target (`.scroll_target()`).
- `fn snap_nearest( &self, _axis: Axis, _local_projected: f32, _local_current: f32, _step_dir: i8, ) -> Option<f32>` - For a virtualized container along `axis`, returns the nearest item leading offset to `local_projected` (or the next/previous offset relative to `local_current` when `step_dir` is `+1` or `-1`), in the container's own content coordinates.
- `fn lists(&self) -> Vec<ElementId>` - The lists inside that make their rows by what shows, which are laid out again when it changes.
- `fn reveal(&mut self, _rect: Rect) -> bool` - Brings `rect`, a place of something inside the element as it is drawn now and in the space that the element is laid out in, into sight, by scrolling. Returns whether anything moved.
- `fn inspect(&self, _out: &mut Inspection)` - What a tool that shows the tree is told of the element, besides its name: a detail, and properties. Runs inside a borrow of the tree, so it must only read what the element keeps, without tracking.
- `fn content_offset(&self) -> Point` - How far what is inside the element is drawn, and hit, from where it was laid out.
- `fn map_hit_point(&self, _frame: Rect, point: Point) -> Option<Point>` - Maps `point` from this element's parent coordinates into the coordinates its children are laid out and hit-tested in, or `None` when the inverse mapping is singular.
- `fn scrolls_content(&self) -> bool` - Whether `content_offset` is how far the user scrolled what is inside the element.
- `fn layout_invalidated(&mut self)` - The sizes kept for the element were dropped: it, or something inside it, changed. Runs inside a borrow of the tree, so it must only set what the element remembers.
- `fn arrange( &mut self, _layout: &mut Layout<'_>, _element: ElementId, _bounds: Rect, _proposal: ProposedSize, )` - Places the children of the element. `bounds` is where the element was placed.

## enclosing_animation

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::enclosing_animation;` | **Crate:** `elg-animation`
- **Summary:** The animation around what is asked for now, for what is done later and not by an effect: that of the with_animation it is asked in, or of the effect that asks for it.

```rust
pub fn enclosing_animation() -> Option<Rc<Animation>>
```

## end_transaction

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::end_transaction;` | **Crate:** `elg-reactive`
- **Summary:** Ends a transaction, restoring the one begin_transaction returned.

```rust
pub fn end_transaction(previous: Option<Transaction>)
```

## end_update

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::end_update;` | **Crate:** `elg-reactive`
- **Summary:** Ends the current update, after a frame's layout.

```rust
pub fn end_update()
```

## EvalResultCallback

- **Kind:** `type` | **Import:** `use eleganceui::prelude::EvalResultCallback;` | **Crate:** `elg-platform`
- **Summary:** Callback invoked on the UI thread with the result of WebViewInstance::eval_js_result.

```rust
pub type EvalResultCallback = Box<dyn FnOnce(Result<String, WebViewError>)>;
```

## find_menu_item

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::find_menu_item;` | **Crate:** `elg-ui`
- **Summary:** The item of menus that has id.

```rust
pub fn find_menu_item(menus: &[MenuBarItem], id: u32) -> Option<&MenuBarItem>
```

## flush_effects

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::flush_effects;` | **Crate:** `elg-reactive`
- **Summary:** Runs the scheduled effects now, unless a batch, a running effect or computed value, or another flush forbids it, in which case they stay scheduled.

```rust
pub fn flush_effects()
```

## Frame

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Frame;` | **Crate:** `elg-ui`
- **Summary:** What a frame made, and whether the window needs another one because something animates.

```rust
pub struct Frame {
    pub scene: Scene,
    pub animating: bool,
    pub wake_at: Option<f64>,
}
```

**Fields:**
- `scene: Scene`
- `animating: bool`
- `wake_at: Option<f64>`: When the window needs a frame, though nothing animates: a caret blinks.

## frame_time

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::frame_time;` | **Crate:** `elg-animation`
- **Summary:** The time of the frame being built, in seconds.

```rust
pub fn frame_time() -> f64
```

## grid_tracks_length

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::grid_tracks_length;` | **Crate:** `elg-ui`
- **Summary:** The space all of tracks take, with the spacing between them.

```rust
pub fn grid_tracks_length(tracks: &[GridTrack]) -> f32
```

## has_lifecycle_actions

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::has_lifecycle_actions;` | **Crate:** `elg-reactive`
- **Summary:** Whether any lifecycle action is queued.

```rust
pub fn has_lifecycle_actions() -> bool
```

## has_scheduled_effects

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::has_scheduled_effects;` | **Crate:** `elg-reactive`
- **Summary:** Whether any effect is scheduled to run.

```rust
pub fn has_scheduled_effects() -> bool
```

## has_scope

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::has_scope;` | **Crate:** `elg-reactive`
- **Summary:** Whether a scope is current.

```rust
pub fn has_scope() -> bool
```

## Inlay

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Inlay;` | **Crate:** `elg-ui`
- **Summary:** What the layer of a window draws that is not in its tree: content with a window of its own, while it is shown in this one.

```rust
pub struct Inlay {
    pub under: Option<u64>,
    pub commands: Rc<[Command]>,
}
```

**Fields:**
- `under: Option<u64>`: The sheet that it is drawn under (`SheetInFront::sheet`); none to be in front of everything.
- `commands: Rc<[Command]>`: In the points of the window.

**Methods:**
- `pub fn new(under: Option<u64>, commands: Vec<Command>, origin: Point) -> Self` - `commands`, made as if they were at the corner of a window, with that corner at `origin`.

## InspectBadges

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::InspectBadges;` | **Crate:** `elg-ui`
- **Summary:** Category badges shown on rows in the inspector tree and usable as quick filters.

```rust
pub struct InspectBadges {
    pub stack: bool,
    pub grid: bool,
    pub scroll: bool,
    pub clip: bool,
    pub layer: bool,
    pub interactive: bool,
    pub animating: bool,
    pub leaving: bool,
}
```

**Fields:**
- `stack: bool`
- `grid: bool`
- `scroll: bool`
- `clip: bool`
- `layer: bool`
- `interactive: bool`
- `animating: bool`
- `leaving: bool`

## InspectedTree

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::InspectedTree;` | **Crate:** `elg-ui`
- **Summary:** A tree that is looked at: it is not kept alive by it.

```rust
pub struct InspectedTree { /* private fields */ }
```

**Methods:**
- `pub fn new(tree: &TreeRef, root: ElementId) -> Self`
- `pub fn alive(&self) -> bool` - Whether the tree is still there.
- `pub fn len(&self) -> usize` - How many elements the tree has.
- `pub fn is_empty(&self) -> bool`
- `pub fn revisions(&self) -> (u64, u64)` - Monotonic `(structure_revision, layout_revision)` counters of the underlying tree so tools can detect changes in O(1) without polling.
- `pub fn children(&self, id: ElementId) -> Vec<ElementId>` - Direct children of `id` in the inspected tree.
- `pub fn accessibility_snapshot(&self, title: &str, size: Size) -> Option<AccessSnapshot>` - Accessibility snapshot of the inspected window for the Accessibility tab.
- `pub fn window_frame_of_access_id(&self, access_id: u64) -> Option<Rect>` - Window-coordinate frame of the element backing `access_id`, if any.
- `pub fn rows(&self) -> Vec<InspectRow>` - Every element, an element before what is in it.
- `pub fn pick(&self, point: Point) -> Option<ElementId>` - The innermost element that a point of the window hits, if there is one. Only elements that can be hit are found: what is not drawn over, a gap in a padding or a plain container, is not.
- `pub fn window_frame(&self, id: ElementId) -> Option<Rect>` - Where the element is drawn, in the coordinates of the window.
- `pub fn ancestors(&self, id: ElementId) -> Vec<ElementId>` - The elements above this one, the root first.

## Inspection

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Inspection;` | **Crate:** `elg-ui`
- **Summary:** What an element says of itself.

```rust
pub struct Inspection {
    pub name: String,
    pub detail: String,
    pub properties: Vec<(&'static str, String)>,
    pub badges: InspectBadges,
    pub metrics: BoxMetrics,
    pub swatches: Vec<(&'static str, Color)>,
}
```

**Fields:**
- `name: String`: What it is: the name of its view.
- `detail: String`: One line that tells it from the others of its kind: the text of a text.
- `properties: Vec<(&'static str, String)>`: What else there is to know, as names and values.
- `badges: InspectBadges`: Category badges shown inline on the tree row.
- `metrics: BoxMetrics`: Structured box-model, transform, and container layout metrics.
- `swatches: Vec<(&'static str, Color)>`: Named colour values rendered with live swatches in the Properties panel.

**Methods:**
- `pub fn property(&mut self, name: &'static str, value: impl ToString)`
- `pub fn swatch(&mut self, name: &'static str, color: Color)`

## InspectRow

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::InspectRow;` | **Crate:** `elg-ui`
- **Summary:** One element of an inspected tree, in the order a tree is read: an element, then what is in it.

```rust
pub struct InspectRow {
    pub id: ElementId,
    pub key: u64,
    pub depth: usize,
    pub children: usize,
    pub info: Inspection,
    pub frame: Option<Rect>,
    pub target_frame: Option<Rect>,
    pub proposal: Option<ProposedSize>,
}
```

**Fields:**
- `id: ElementId`
- `key: u64`: A number that is the element's and no other's, for a list of rows to be keyed by.
- `depth: usize`: How far below the root it is.
- `children: usize`: How many elements are directly in it, those that are leaving included.
- `info: Inspection`
- `frame: Option<Rect>`: Where it is drawn, in the coordinates of the window, scrolls and all; none if it was never placed.
- `target_frame: Option<Rect>`: Where its layout placed it to end up (differs from `frame` while an animated layout glides).
- `proposal: Option<ProposedSize>`: What its layout was last asked for.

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

## IntoQueryValues

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::IntoQueryValues;` | **Crate:** `elg-ui`
- **Summary:** What a query parameter is set to: one value ("date"), several (["ui", "gpu"] or a Vec), or one that there may not be (an Option), where None removes the parameter.

```rust
pub trait IntoQueryValues
```

**Methods:**
- `fn into_query_values(self) -> Vec<String>`

## ItemRange

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ItemRange;` | **Crate:** `elg-ui`
- **Summary:** Where an item of a lazy list is along it, in points.

```rust
pub struct ItemRange {
    pub axis: Axis,
    pub start: f32,
    pub length: f32,
    pub is_measured: bool,
}
```

**Fields:**
- `axis: Axis`: The direction in which the list goes.
- `start: f32`: From the start of the list to that of the item.
- `length: f32`: How much room the item takes along the list.
- `is_measured: bool`: Whether the item was measured; its length is an estimate where it was not.

## keyframe_tracks_from_views

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::keyframe_tracks_from_views;` | **Crate:** `elg-ui`
- **Summary:** Extracts PropertyTracks built as KeyframeTrack views inside elg! { KeyframeTimeline { ... } }.

```rust
pub fn keyframe_tracks_from_views(
    views: impl IntoIterator<Item = View>,
) -> Vec<PropertyTrack>
```

## layout_animation

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::layout_animation;` | **Crate:** `elg-animation`
- **Summary:** The animation that layout changes in this frame run with, if any.

```rust
pub fn layout_animation() -> Option<Rc<Animation>>
```

## LayoutAnimationScope

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::LayoutAnimationScope;` | **Crate:** `elg-animation`
- **Summary:** Makes animation the layout animation until dropped, then restores the previous one.

```rust
pub struct LayoutAnimationScope { /* private fields */ }
```

**Methods:**
- `pub fn new(animation: Option<Rc<Animation>>) -> Self` - Sets the layout animation for the guard's lifetime.

## linear_premultiplied_to_srgb

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::linear_premultiplied_to_srgb;` | **Crate:** `elg-paint`
- **Summary:** Converts a linear premultiplied colour back to straight sRGB.

```rust
pub fn linear_premultiplied_to_srgb([r, g, b, a]: [f32; 4]) -> Color
```

## linear_to_srgb

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::linear_to_srgb;` | **Crate:** `elg-paint`
- **Summary:** Converts a linear-light channel (0 to 1) to its sRGB encoding.

```rust
pub fn linear_to_srgb(c: f32) -> f32
```

## LowerContext

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::LowerContext;` | **Crate:** `elg-ui`
- **Summary:** What mounting a view needs to know: the tree it goes into and the environment where it is placed.

```rust
pub struct LowerContext { /* private fields */ }
```

**Methods:**
- `pub fn bind_as<K: ElementKind, T: Clone + 'static>( &self, id: ElementId, name: &'static str, prop: Prop<T>, apply: impl Fn(&mut K, T) -> Change + 'static, )` - Like `bind`, and the binding is kept with the element under `name`, so that a view of its kind that updates it in place gives it a new prop (`rebind`).
- `pub fn bind_animated_as<K: ElementKind, T: Clone + 'static>( &self, id: ElementId, name: &'static str, prop: Prop<T>, apply: impl Fn(&mut K, T, Option<&Animation>) -> Change + 'static, )` - Like `bind_animated`, and the binding is kept with the element under `name` (see `bind_as`).
- `pub fn rebind<K: ElementKind, T: Clone + PartialEq + 'static>( &self, id: ElementId, name: &'static str, prop: Prop<T>, ) -> bool` - Gives the property that the element binds under `name` (with `bind_as`) the prop `prop`. False where the element has no such binding, of a property of type `T` of an element of kind `K`.
- `pub fn new(tree: TreeRef, environment: EnvironmentValues) -> Self`
- `pub fn spacer_axis(&self) -> Option<Axis>` - The axis a spacer made here grows along: that of the stack it is directly inside.
- `pub fn with_spacer_axis(&self, axis: Option<Axis>) -> Self` - The same context for the children of a stack that lays out along `axis`.
- `pub fn tree(&self) -> &TreeRef`
- `pub fn environment(&self) -> &EnvironmentValues`
- `pub fn with_environment(&self, environment: EnvironmentValues) -> Self` - The same context for content placed in `environment`.
- `pub fn bind<K: ElementKind, T: Clone + 'static>( &self, id: ElementId, prop: Prop<T>, apply: impl Fn(&mut K, T) -> Change + 'static, )` - Ties a property of the element, which is of kind `K`, to `prop`: `apply` sets it now, and again whenever the prop is reactive and what it reads changes, and says what that asks for. The prop is read outside the tree's borrow, and nothing is done for an element that has gone.
- `pub fn bind_animated<K: ElementKind, T: Clone + 'static>( &self, id: ElementId, prop: Prop<T>, apply: impl Fn(&mut K, T, Option<&Animation>) -> Change + 'static, )` - Like `bind`, for a property that can glide: `apply` is given the animation that the change is in, if there is one: that of the `with_animation` the change was made in, or else that of an implicit `.animation` around the element whose watched value changed in the same update. The first value is where the element starts and is never animated, so a view made inside an animation does not slide in from nothing.

## menu_bar_view

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::menu_bar_view;` | **Crate:** `elg-ui`
- **Summary:** The bar across the top of a window: a button for each menu, which opens it.

```rust
pub fn menu_bar_view(
    menus: Prop<Vec<MenuItemShown>>,
    command: Rc<dyn Fn(&MenuSource, u32)>,
    checked: Rc<dyn Fn(u32) -> bool>,
) -> View
```

## Mount

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Mount;` | **Crate:** `elg-ui`
- **Summary:** A view mounted in a tree.

```rust
pub struct Mount { /* private fields */ }
```

**Methods:**
- `pub fn new(tree: &TreeRef, view: &View, environment: EnvironmentValues) -> Self` - Mounts `view` in `tree`, in `environment`.
- `pub fn root(&self) -> ElementId`

## next_timer_due

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::next_timer_due;` | **Crate:** `elg-reactive`
- **Summary:** The earliest time a timer is due, if any timer has a finite one.

```rust
pub fn next_timer_due() -> Option<f64>
```

## NumberBinding

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::NumberBinding;` | **Crate:** `elg-ui`
- **Summary:** A number of any type that a control edits, as one of f64.

```rust
pub struct NumberBinding { /* private fields */ }
```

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

## open_transaction

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::open_transaction;` | **Crate:** `elg-reactive`
- **Summary:** The transaction that a write made now is in: that of the open begin_transaction, if any.

```rust
pub fn open_transaction() -> Option<Transaction>
```

## OpenedFrom

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::OpenedFrom;` | **Crate:** `elg-ui`
- **Summary:** The view that opened a popup.

```rust
pub struct OpenedFrom(/* private */);
```

## OpenInNewWindowHandler

- **Kind:** `type` | **Import:** `use eleganceui::prelude::OpenInNewWindowHandler;` | **Crate:** `elg-ui`
- **Summary:** Environment key providing a custom handler for opening a route URL in a new window on Desktop (triggered by Cmd/Ctrl+click or middle-click on Link::to).

```rust
pub type OpenInNewWindowHandler = Rc<dyn Fn(&str)>;
```

## OpenUrlHandler

- **Kind:** `type` | **Import:** `use eleganceui::prelude::OpenUrlHandler;` | **Crate:** `elg-ui`
- **Summary:** Custom URL opener installed via OpenUrlKey or EnvironmentExt::open_url_handler.

```rust
pub type OpenUrlHandler = Rc<dyn Fn(&str)>;
```

## PaneSize

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PaneSize;` | **Crate:** `elg-ui`
- **Summary:** What a view says about its size as a pane of a split view: see Placement::pane_size_with.

```rust
pub struct PaneSize {
    pub size: Binding<Option<f32>>,
    pub limits: PaneSizeOptions,
}
```

**Fields:**
- `size: Binding<Option<f32>>`: The size it has, and none for its ideal one.
- `limits: PaneSizeOptions`

## perform_access_request

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::perform_access_request;` | **Crate:** `elg-ui`
- **Summary:** Does what a screen reader asked of a node of tree, which was built from the elements under root.

```rust
pub fn perform_access_request(
    elements: &TreeRef,
    root: ElementId,
    focus: &FocusManager,
    tree: &AccessTree,
    target: u64,
    action: &AccessibilityAction,
) -> bool
```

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

## PopupExit

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PopupExit;` | **Crate:** `elg-ui`
- **Summary:** How the content of a popup goes, which the host waits for before it takes the window away.

```rust
pub struct PopupExit(/* private */);
```

**Methods:**
- `pub fn start(&self) -> bool` - The content starts to go. False where it has no motion, and the window is to go at once.
- `pub fn is_over(&self) -> bool` - Whether the content, which `started` to go, has gone.

## PopupHost

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::PopupHost;` | **Crate:** `elg-ui`
- **Summary:** What hosts floating content in windows of its own: the app.

```rust
pub trait PopupHost
```

**Methods:**
- `fn open(&self, request: PopupRequest) -> u64` - Shows `request` in a window, when the app next turns, and names it.
- `fn close(&self, popup: u64)` - Takes the popup away, once its content has `gone`.
- `fn move_to(&self, popup: u64, anchor: Rect)` - Where what the popup is near is now, as it is drawn.
- `fn close_menus(&self, from_level: i32)` - Closes the menus at `from_level` and deeper, deepest first, as the user does: what asked for each is told.

## PopupMotion

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PopupMotion;` | **Crate:** `elg-ui`
- **Summary:** How floating content comes in and goes out: what it does, and how long it takes.

```rust
pub struct PopupMotion {
    pub transition: Transition,
    pub animation: Animation,
    /* private fields */
}
```

**Fields:**
- `transition: Transition`
- `animation: Animation`

**Methods:**
- `pub fn new(transition: Transition, animation: Animation) -> Self`
- `pub fn none() -> Self` - No motion: the popup is there at once and goes at once, whatever its style says.
- `pub fn animates(&self) -> bool` - Whether it moves anything.

## PopupRequest

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PopupRequest;` | **Crate:** `elg-ui`
- **Summary:** Content that is to float in a window of its own.

```rust
pub struct PopupRequest {
    pub tooltip: bool,
    pub menu: bool,
    pub level: i32,
    pub placement: FloatingPlacement,
    pub anchor: Rect,
    pub content: Rc<dyn Fn(&EnvironmentValues) -> View>,
    pub environment: EnvironmentValues,
    pub dismiss: FloatingDismiss,
    pub leaves_keys: bool,
    pub starts_at_first: bool,
    pub exit: PopupExit,
    pub since: u64,
    pub on_close: Rc<dyn Fn()>,
}
```

**Fields:**
- `tooltip: bool`: A tooltip, which only shows something: the window system may treat it differently.
- `menu: bool`: A menu: it is modal, which closes the menus beside and below it as it opens and, with the others, when a press lands elsewhere, and it is given the keys.
- `level: i32`: How deep it is among menus: 0 for one opened from a button, 1 for its submenu.
- `placement: FloatingPlacement`
- `anchor: Rect`: What it is near, in the logical points of the window that asks, as it is drawn.
- `content: Rc<dyn Fn(&EnvironmentValues) -> View>`: Makes the content, where the environment is the one it is made in.
- `environment: EnvironmentValues`: The environment of the view that asks, which the content is made in.
- `dismiss: FloatingDismiss`
- `leaves_keys: bool`: It belongs to a text that goes on being written: keys and text are for the window near it, also when a press outside closes it.
- `starts_at_first: bool`: A menu that was opened with the keys: the first item that can be chosen has focus from the start.
- `exit: PopupExit`: How the content goes as the host takes the popup away. It comes in with its motion by itself.
- `since: u64`: What `FloatingLayer::next` said in the window as it was asked for: a sheet that opens there later is in front of it.
- `on_close: Rc<dyn Fn()>`: Called when the user closes it, by a press outside it or by Escape. It is not called when the view closes it with `PopupHost::close`.

## queue_lifecycle_action

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::queue_lifecycle_action;` | **Crate:** `elg-reactive`
- **Summary:** Queues an on_appear or on_disappear action for the next run_lifecycle_actions.

```rust
pub fn queue_lifecycle_action(action: impl FnOnce() + 'static)
```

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

## resolve_menus

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::resolve_menus;` | **Crate:** `elg-ui`
- **Summary:** The menus as they are shown: what is only for macOS and has nothing to do elsewhere is left out, roles have their titles and shortcuts, and elsewhere the items of the app menu join the first menu, ahead of its own.

```rust
pub fn resolve_menus(menus: &MenuSource, macos: bool) -> Vec<MenuItemShown>
```

## run_due_timers

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::run_due_timers;` | **Crate:** `elg-reactive`
- **Summary:** Runs the timers that are due at now, earliest first.

```rust
pub fn run_due_timers(now: f64) -> bool
```

## run_lifecycle_actions

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::run_lifecycle_actions;` | **Crate:** `elg-reactive`
- **Summary:** Runs the queued lifecycle actions, including ones that actions queue.

```rust
pub fn run_lifecycle_actions() -> bool
```

## set_effects_waker

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::set_effects_waker;` | **Crate:** `elg-reactive`
- **Summary:** Installs a function called when the first effect is scheduled while none was.

```rust
pub fn set_effects_waker(waker: Option<Rc<dyn Fn()>>)
```

## set_frame_time

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::set_frame_time;` | **Crate:** `elg-animation`
- **Summary:** Sets the time of the frame being built.

```rust
pub fn set_frame_time(seconds: f64)
```

## start_effect

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::start_effect;` | **Crate:** `elg-reactive`
- **Summary:** Like effect.

```rust
pub fn start_effect(f: impl FnMut() + 'static, priority: bool)
```

## StorageEntriesCallback

- **Kind:** `type` | **Import:** `use eleganceui::prelude::StorageEntriesCallback;` | **Crate:** `elg-platform`
- **Summary:** Callback invoked on the UI thread with storage entries queried via WebViewInstance::storage_entries.

```rust
pub type StorageEntriesCallback = Box<dyn FnOnce(Result<Vec<(String, String)>, WebViewError>)>;
```

## StorageGetCallback

- **Kind:** `type` | **Import:** `use eleganceui::prelude::StorageGetCallback;` | **Crate:** `elg-platform`
- **Summary:** Callback invoked on the UI thread with a storage value queried via WebViewInstance::storage_get.

```rust
pub type StorageGetCallback = Box<dyn FnOnce(Result<Option<String>, WebViewError>)>;
```

## StorageKeysCallback

- **Kind:** `type` | **Import:** `use eleganceui::prelude::StorageKeysCallback;` | **Crate:** `elg-platform`
- **Summary:** Callback invoked on the UI thread with storage keys queried via WebViewInstance::storage_keys.

```rust
pub type StorageKeysCallback = Box<dyn FnOnce(Result<Vec<String>, WebViewError>)>;
```

## take_flush_animation

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::take_flush_animation;` | **Crate:** `elg-animation`
- **Summary:** The latest animation an effect ran with since the last call, and forgets it.

```rust
pub fn take_flush_animation() -> Option<Rc<Animation>>
```

## take_flush_transaction

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::take_flush_transaction;` | **Crate:** `elg-reactive`
- **Summary:** The latest transaction an effect ran with since the last call, and forgets it.

```rust
pub fn take_flush_transaction() -> Option<Transaction>
```

## TextDecorationOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TextDecorationOptions;` | **Crate:** `elg-ui`
- **Summary:** How a line under text or through it looks, as TextExt::underline_with and TextExt::strikethrough_with take it.

```rust
pub struct TextDecorationOptions { /* private fields */ }
```

**Methods:**
- `pub fn color(self, color: impl IntoProp<Color>) -> Self` - The color of the line; by default that of the text.
- `pub fn style(self, style: impl Into<StrokeStyle>) -> Self` - How thick the line is, and its dashes, dots or two lines: one solid line of a point by default.

## TextGeometry

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TextGeometry;` | **Crate:** `elg-ui`
- **Summary:** Says where the characters of an input are: make one, give it to a TextField or a TextArea, and ask it from event handlers.

```rust
pub struct TextGeometry { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn rect_at(&self, byte: usize) -> Option<Rect>` - Where the character at `byte` of the text is in the window, also where it is scrolled out of sight: as high as its line, and with no width at the end of a line. A view in the text is one character. `None` while no input that is laid out has this.
- `pub fn byte_at(&self, point: Point) -> Option<usize>` - The place in the text that is nearest to `point` of the window, as a byte offset: where a press there puts the caret. `None` while no input that is laid out has this.

## Tree

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Tree;` | **Crate:** `elg-ui`
- **Summary:** The arena.

```rust
pub struct Tree { /* private fields */ }
```

## TreeRef

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TreeRef;` | **Crate:** `elg-ui`
- **Summary:** The tree of a window, shared by what mounts into it and what acts on it.

```rust
pub struct TreeRef(/* private */);
```

**Methods:**
- `pub fn notify_geometry(&self)` - Notifies logical geometry observers whose observed geometry changed since the last notification. Called automatically after layout settles and after paint.
- `pub fn notify_render_size(&self, scale: f32)` - Tells the observers of the sizes of their views at `scale` device pixels to the point: those that were placed, and whose size in pixels is not what they were told. A scale that is not positive tells nothing.
- `pub fn new() -> Self`
- `pub fn downgrade(&self) -> WeakTreeRef`
- `pub fn insert(&self, kind: impl ElementKind) -> ElementId` - Adds an element that has no parent yet.
- `pub fn accessibility_action(&self, id: ElementId, action: &AccessibilityAction) -> bool` - Does what a screen reader asked of the element; false when it is gone or cannot.
- `pub fn inspect_rows(&self, root: ElementId) -> Vec<InspectRow>` - Every element under `root`, `root` included, an element before what is in it, with its frame in the window and what its layout was last asked. What is leaving comes after what stays, and says so.
- `pub fn revisions(&self) -> (u64, u64)` - Monotonic `(structure_revision, layout_revision)` counters of the tree.
- `pub fn contains(&self, id: ElementId) -> bool` - Whether the element is still in the tree.
- `pub fn len(&self) -> usize` - How many elements the tree has.
- `pub fn is_empty(&self) -> bool`
- `pub fn parent(&self, id: ElementId) -> Option<ElementId>`
- `pub fn children(&self, id: ElementId) -> Vec<ElementId>` - The children of the element, in order; none for one that is gone.
- `pub fn name(&self, id: ElementId) -> Option<&'static str>` - What kind the element is; `None` for one that is gone.
- `pub fn attach(&self, parent: ElementId, child: ElementId)` - Makes `child` the last child of `parent`. Does nothing when either is gone or `child` already has a parent.
- `pub fn tick_frame(&self) -> bool` - Advances all registered frame-clock elements for the current `frame_time()`. Returns whether any element updated reactive state so callers can flush effects before layout.
- `pub fn run_syncs(&self) -> bool` - Does what the elements that asked in the last layout want done, outside it. Returns whether any did, in which case the layout is to be done again.
- `pub fn place_settled(&self, root: ElementId, position: Point, proposal: ProposedSize)` - Lays `root` out for `proposal` at `position`, and again while elements that make their children as they are laid out ask to, up to a few times.
- `pub fn with_kind_mut<K: ElementKind, R>( &self, id: ElementId, f: impl FnOnce(&mut K) -> R, ) -> Option<R>` - Changes the element of kind `K` with `f`, and returns what `f` returns. `None` when the element is gone or is of another kind.
- `pub fn update_kind<K: ElementKind>( &self, id: ElementId, f: impl FnOnce(&mut K) -> Change, ) -> Option<()>` - Changes the element of kind `K` with `f`, and does what the change asks for. `None` when the element is gone or is of another kind. The same rules apply to `f` as for `with_kind_mut`.
- `pub fn event_target(&self, id: ElementId) -> Option<EventTarget>` - The handler of events of the element, as it is now; `None` for an element that has none, or that is gone.
- `pub fn reveal(&self, id: ElementId) -> bool` - Scrolls the views that scroll what is around the element `id` far enough that it is in sight, where it is drawn now, and returns whether any scrolled.
- `pub fn reveal_rect(&self, id: ElementId, frame: Rect) -> bool` - The same for `frame`, a rectangle in the space that the element is laid out in, which need not be where the element is: a place in it that is not made yet.
- `pub fn drawn_shift(&self, id: ElementId) -> Point` - How far what is drawn inside the element is from where it was laid out: the offsets of the elements above it. A point in the window is moved back by it to be where the element was laid out.
- `pub fn map_to_local(&self, id: ElementId, point: Point) -> Point` - Maps `point` in window coordinates into the coordinate space `id` was laid out in, applying ancestor offsets and any opt-in inverse layer transforms from outermost to innermost.
- `pub fn invalidate_paint(&self, id: ElementId)` - What the element draws is different: a frame is needed.
- `pub fn invalidate_all_layout(&self)` - Something that affects the size of every element may have changed (a font that arrived): all the sizes that are kept are dropped, and the next layout visits every element.
- `pub fn invalidate_layout(&self, id: ElementId)` - Something that affects the size of the element changed: sizes kept for it and what is above it are dropped.
- `pub fn layout<R>(&self, f: impl FnOnce(&mut Layout<'_>) -> R) -> R` - Runs one layout pass: the tree is borrowed for all of it, and effects wait until it is over.
- `pub fn hit_test(&self, root: ElementId, point: Point) -> Vec<ElementId>` - The elements a point hits, outermost first, or none when it hits nothing. Points are in the coordinates elements were placed in.
- `pub fn hit_test_scroll(&self, root: ElementId, point: Point) -> Vec<ElementId>` - The elements that a scroll or a pinch at a point goes to, outermost first. These are the ones that a press there hits, except beside an open popover or menu: a press there is that one's, which it closes, and what is behind it still scrolls.
- `pub fn size_that_fits(&self, id: ElementId, proposal: ProposedSize) -> Size` - The size the element takes for `proposal`.
- `pub fn place(&self, id: ElementId, position: Point, proposal: ProposedSize)` - Sizes the element for `proposal`, puts it at `position` and places what is inside it.
- `pub fn frame(&self, id: ElementId) -> Option<Rect>` - Where the element is drawn now; `None` for one that is gone or was never placed. While a layout that moved it is animated, that is on the way to `target_frame`.
- `pub fn target_frame(&self, id: ElementId) -> Option<Rect>` - Where the element was last placed to be; `None` for one that is gone or was never placed.
- `pub fn take_changed(&self) -> bool` - Whether something changed that a frame has to show, since this was last asked; asking clears it. A change of what is drawn, of layout, or of which elements there are counts.
- `pub fn paint(&self, root: ElementId, scale: f32) -> DisplayList` - What the element and what is inside it draw, at `scale` pixels to a point.
- `pub fn needs_arrange(&self, id: ElementId) -> bool` - Whether the element or something inside it needs laying out again.
- `pub fn remove(&self, id: ElementId)` - Removes the element and what is below it. While an event is dispatched this waits until the dispatch has ended.
- `pub fn begin_dispatch(&self) -> DispatchGuard` - Marks the start of an event dispatch: elements are not removed until the guard is dropped.

## UnavailableWebViewBackend

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::UnavailableWebViewBackend;` | **Crate:** `elg-platform`
- **Summary:** A backend that always reports WebViewError::Unavailable with a clear reason.

```rust
pub struct UnavailableWebViewBackend { /* private fields */ }
```

**Methods:**
- `pub fn new(reason: impl Into<String>) -> Self`

## ViewNode

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::ViewNode;` | **Crate:** `elg-ui`
- **Summary:** How a view is mounted.

```rust
pub trait ViewNode
```

**Methods:**
- `fn lower(&self, context: &LowerContext) -> ElementId` - Makes the elements of the view in the tree, with nothing above them, and returns the top one. Runs inside the scope of the mount, which owns the effects it makes.
- `fn is_text(&self) -> bool` - Whether the view is a `Text`: what gives a shape to the pointer over a `Text` is told apart from what gives it to other views.
- `fn is_for_each(&self) -> bool` - Whether the view is a `ForEach`, which a stack with selectable rows gives its selection to.
- `fn as_for_each(&self) -> Option<ForEach>` - The list, when the view is a `ForEach`.
- `fn same_as(&self, _other: &dyn ViewNode) -> bool` - Whether this view makes what `other`, a view of any kind, made: the same kind of view, with values that are the same. Elements that `other` made can then stand for this view, and are kept, with what they hold (their state, the focus, the place of a screen reader), where a view that changed would be made again: as SwiftUI does not touch a view that is equal to the one it shows. False where that is not known, which is always right.
- `fn as_any(&self) -> Option<&dyn Any>` - The view as `Any`, for `same_as` to look at a view of its own kind: none for one that is never the same.
- `fn update( &self, _old: &dyn ViewNode, _id: ElementId, _depth: usize, _context: &LowerContext, ) -> bool` - Makes `id`, the element that `old` (a view of any kind) made, show this view, keeping what it holds: true where it does, false where it has to be made again, which is always right and what a view that does not know how does. `depth` is how many components inside the outermost that `id` stands for `old` is (a component is the element its body makes). Runs inside the scope that owns the effects of `id`.

## WeakTreeRef

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::WeakTreeRef;` | **Crate:** `elg-ui`
- **Summary:** A tree that does not keep it alive.

```rust
pub struct WeakTreeRef(/* private */);
```

**Methods:**
- `pub fn upgrade(&self) -> Option<TreeRef>`

## WebViewBackend

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::WebViewBackend;` | **Crate:** `elg-platform`
- **Summary:** Factory bound to a parent window (or headless test harness) that creates webview instances.

```rust
pub trait WebViewBackend
```

**Methods:**
- `fn create( &self, config: WebViewConfig, callbacks: WebViewCallbacks, ) -> Result<Box<dyn WebViewInstance>, WebViewError>`

## WebViewBounds

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::WebViewBounds;` | **Crate:** `elg-platform`
- **Summary:** Drawn geometry and visibility state synchronized from the view tree to a native webview.

```rust
pub struct WebViewBounds {
    pub drawn_frame: Rect,
    pub visible_rect: Rect,
    pub visible: bool,
    pub scale: f32,
}
```

**Fields:**
- `drawn_frame: Rect`
- `visible_rect: Rect`
- `visible: bool`
- `scale: f32`

## WebViewCallbacks

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::WebViewCallbacks;` | **Crate:** `elg-platform`
- **Summary:** UI-thread callbacks delivered from a WebViewInstance back to the view layer.

```rust
pub struct WebViewCallbacks {
    pub on_url_change: Rc<dyn Fn(String)>,
    pub on_title_change: Rc<dyn Fn(String)>,
    pub on_loading_change: Rc<dyn Fn(bool)>,
    pub on_progress_change: Rc<dyn Fn(f32)>,
    pub on_history_change: Rc<dyn Fn(bool, bool)>,
    pub on_load_state: Rc<dyn Fn(WebViewLoadEvent)>,
    pub on_navigate: Rc<dyn Fn(&NavigationDecisionRequest) -> NavigationDecision>,
    pub on_new_window: Rc<dyn Fn(&NewWindowRequest) -> NewWindowDecision>,
    pub on_message: Rc<dyn Fn(&str)>,
    pub on_download: Rc<dyn Fn(&DownloadRequest) -> DownloadDecision>,
    pub on_focus_change: Rc<dyn Fn(bool)>,
    pub on_escape_key: Rc<dyn Fn()>,
}
```

**Fields:**
- `on_url_change: Rc<dyn Fn(String)>`
- `on_title_change: Rc<dyn Fn(String)>`
- `on_loading_change: Rc<dyn Fn(bool)>`
- `on_progress_change: Rc<dyn Fn(f32)>`
- `on_history_change: Rc<dyn Fn(bool, bool)>`
- `on_load_state: Rc<dyn Fn(WebViewLoadEvent)>`
- `on_navigate: Rc<dyn Fn(&NavigationDecisionRequest) -> NavigationDecision>`
- `on_new_window: Rc<dyn Fn(&NewWindowRequest) -> NewWindowDecision>`
- `on_message: Rc<dyn Fn(&str)>`
- `on_download: Rc<dyn Fn(&DownloadRequest) -> DownloadDecision>`
- `on_focus_change: Rc<dyn Fn(bool)>`
- `on_escape_key: Rc<dyn Fn()>`

## WebViewConfig

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::WebViewConfig;` | **Crate:** `elg-platform`
- **Summary:** Creation-time configuration for a webview instance.

```rust
pub struct WebViewConfig {
    pub initial_source: WebViewSource,
    pub profile: WebViewProfile,
    pub user_agent: Option<String>,
    pub transparent: bool,
    pub devtools: bool,
    pub autoplay: AutoplayPolicy,
    pub context_menu: bool,
    pub init_scripts: Vec<String>,
    pub custom_protocols: Vec<(String, CustomProtocolHandler)>,
}
```

**Fields:**
- `initial_source: WebViewSource`
- `profile: WebViewProfile`
- `user_agent: Option<String>`
- `transparent: bool`
- `devtools: bool`
- `autoplay: AutoplayPolicy`
- `context_menu: bool`
- `init_scripts: Vec<String>`
- `custom_protocols: Vec<(String, CustomProtocolHandler)>`

## WebViewHostKey

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::WebViewHostKey;` | **Crate:** `elg-ui`
- **Summary:** The webview backend for the current window, if embedded webviews are supported.

```rust
pub struct WebViewHostKey;
```

## WebViewId

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::WebViewId;` | **Crate:** `elg-platform`
- **Summary:** Identifier for a mounted webview instance.

```rust
pub struct WebViewId(pub u64);
```

## WebViewInstance

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::WebViewInstance;` | **Crate:** `elg-platform`
- **Summary:** A live native or browser-hosted webview instance owned by a mounted WebView element.

```rust
pub trait WebViewInstance
```

**Methods:**
- `fn set_bounds(&self, bounds: WebViewBounds)` - Synchronizes the native webview's logical bounds, clipping viewport, visibility, and scale.
- `fn set_transparent(&self, transparent: bool)` - Updates whether the webview background is transparent.
- `fn load_url(&self, url: &str)` - Navigates to `url`.
- `fn load_url_with_headers(&self, url: &str, headers: &[(String, String)])` - Navigates to `url` with additional HTTP request `headers`.
- `fn load_html(&self, html: &str, base_url: Option<&str>)` - Loads inline `html` with an optional `base_url`.
- `fn go_back(&self)` - Navigates backward in session history if available.
- `fn go_forward(&self)` - Navigates forward in session history if available.
- `fn reload(&self)` - Reloads the current document.
- `fn stop(&self)` - Stops an in-progress navigation or load.
- `fn eval_js(&self, script: &str)` - Evaluates JavaScript without returning a result.
- `fn eval_js_result(&self, script: &str, on_result: EvalResultCallback)` - Evaluates JavaScript and delivers the JSON-serialized result asynchronously on the UI thread.
- `fn post_message(&self, payload: &str)` - Delivers a string payload to page JavaScript (`window.elegance.onMessage`).
- `fn set_zoom(&self, factor: f64)` - Sets the page zoom factor (already clamped to `[MIN_ZOOM_FACTOR, MAX_ZOOM_FACTOR]`).
- `fn open_devtools(&self)` - Opens browser developer tools (no-op unless devtools were enabled at creation).
- `fn clear_data(&self, kinds: WebViewDataKinds)` - Clears the selected browsing data categories for this webview's profile.
- `fn get_cookies(&self, url: Option<&str>, on_result: CookiesCallback)` - Queries cookies for `url` (or all cookies in the active profile when `url` is `None`).
- `fn set_cookie(&self, cookie: &WebViewCookie)` - Inserts or updates a cookie in the active profile's native cookie jar.
- `fn delete_cookie(&self, name: &str, domain: &str, path: &str)` - Deletes cookies matching `name`, `domain`, and `path` from the active profile's cookie jar.
- `fn clear_cookies(&self)` - Deletes all cookies from the active profile's cookie jar.
- `fn storage_get(&self, kind: WebStorageKind, key: &str, on_result: StorageGetCallback)` - Reads one key from `localStorage` or `sessionStorage` in the current document's origin.
- `fn storage_set(&self, kind: WebStorageKind, key: &str, value: &str)` - Writes one key/value pair into `localStorage` or `sessionStorage`.
- `fn storage_remove(&self, kind: WebStorageKind, key: &str)` - Removes one key from `localStorage` or `sessionStorage`.
- `fn storage_keys(&self, kind: WebStorageKind, on_result: StorageKeysCallback)` - Lists all keys in `localStorage` or `sessionStorage` in the current document's origin.
- `fn storage_entries(&self, kind: WebStorageKind, on_result: StorageEntriesCallback)` - Lists all `(key, value)` pairs in `localStorage` or `sessionStorage`.
- `fn storage_clear(&self, kind: WebStorageKind)` - Clears all entries in `localStorage` or `sessionStorage` in the current document's origin.
- `fn focus(&self)` - Gives OS/DOM keyboard focus to the webview.
- `fn blur(&self)` - Releases OS/DOM keyboard focus from the webview.
- `fn destroy(&self)` - Deterministically destroys native resources and stops delivering callbacks.

## window_layer

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::window_layer;` | **Crate:** `elg-ui`
- **Summary:** content with a layer over it, where the views inside show what floats.

```rust
pub fn window_layer(content: impl IntoView) -> View
```

## WindowHost

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::WindowHost;` | **Crate:** `elg-ui`
- **Summary:** What a window does for the views in it.

```rust
pub trait WindowHost
```

**Methods:**
- `fn close(&self)` - Closes the window, as its close button does.
- `fn minimize(&self)`
- `fn toggle_maximized(&self)` - Maximizes the window, or restores it if it is maximized.
- `fn focus(&self)` - Brings the window to the front and requests keyboard focus.
- `fn set_title(&self, _title: &str)` - Sets the window title (or browser tab title on the Web).
- `fn is_maximized(&self) -> bool`
- `fn is_fullscreen(&self) -> bool`
- `fn position(&self) -> Option<(i32, i32)>` - Where the top left corner of the window's frame is on the desktop, in the units of the window system. None where it does not say.
- `fn is_active(&self) -> bool` - Whether the window has the keyboard focus.
- `fn is_dragging_files(&self) -> bool` - Whether external files are currently being dragged over the window.
- `fn title_bar(&self) -> TitleBar` - What the frame of the window is.
- `fn system_controls_frame(&self) -> Rect` - Where the controls that the window system draws over the content are, in points from its top left corner. Empty where it draws none there.

## WindowRef

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::WindowRef;` | **Crate:** `elg-ui`
- **Summary:** The window that a view is in: a handle that does nothing for a view outside any window, and for a window that has closed.

```rust
pub struct WindowRef(/* private */);
```

**Methods:**
- `pub fn new(host: Rc<dyn WindowHost>) -> Self` - A reference to the window `host` acts for.
- `pub fn none() -> Self` - No window.
- `pub fn close(&self)`
- `pub fn minimize(&self)`
- `pub fn toggle_maximized(&self)`
- `pub fn focus(&self)`
- `pub fn set_title(&self, title: impl AsRef<str>)` - Sets the window title (or browser tab title on the Web). Does nothing outside a window.
- `pub fn is_maximized(&self) -> bool` - False outside any window.
- `pub fn is_fullscreen(&self) -> bool` - False outside any window.
- `pub fn position(&self) -> Option<(i32, i32)>` - Where the top left corner of the window's frame is on the desktop, in the units of the window system, to open a window there again. None where it does not say (Wayland, the web), and outside any window.
- `pub fn is_active(&self) -> bool` - True outside any window, so that what dims with the window is not dimmed for no reason.
- `pub fn is_dragging_files(&self) -> bool` - Whether files from outside the app are currently being dragged over the window. A tracked read: views and effects that read it update when a file drag enters, leaves, is cancelled, or is dropped. False outside any window.
- `pub fn title_bar(&self) -> TitleBar` - The system's frame outside any window.
- `pub fn system_controls_frame(&self) -> Rect` - Where the controls that the window system draws over the content of the window are, in points from its top left corner, for a title bar of the app's own to leave room for them: the traffic lights of macOS with `TitleBar::Integrated`. Empty where the system draws none over the content, while the window is fullscreen, and outside any window. A tracked read.
