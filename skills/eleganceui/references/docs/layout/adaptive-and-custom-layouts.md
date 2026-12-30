# Adaptive & Custom Layouts

> Switch between layout variants with ViewThatFits, read geometry reactively with GeometryReader and .on_geometry_change, and implement bespoke ContainerLayout and CachedLayout containers.

Standard stacks, flows, and grids cover most screens, yet real apps regularly need more: a toolbar that drops text labels when narrow, a layout that switches from two columns to one below a breakpoint, or a radial dial that no built-in container expresses.

Reach for the simplest adaptive tool that fits the job:

- **`ViewThatFits`**: picks the first of several candidate views whose ideal size fits.
- **`.on_geometry_change` / `.on_size_change`**: observes resolved geometry without altering layout.
- **`GeometryReader`**: builds views dynamically from the container's offered size or coordinate frame.
- **`ContainerLayout` / `CachedLayout`**: full algorithmic control over child measurement and placement.

## Automatic Variant Selection with `ViewThatFits`

`ViewThatFits` probes each candidate child in order and displays the **first child whose ideal size fits** inside the offered space along the selected `LayoutAxes` (`.horizontal`, `.vertical`, or `.both`). If none fit, it falls back to the last candidate.

This lets you build responsive toolbars and headers without hardcoding pixel breakpoints:

```rust
elg! {
    ViewThatFits(.horizontal) {
        // Preferred: full labeled buttons when width allows
        HStack(spacing: 12) {
            Button("New File", new_file)
            Button("Open Project", open_project)
            Button("Export PDF", export_pdf)
        }

        // Compact fallback: icon-only buttons when the window narrows
        HStack(spacing: 6) {
            Button(Image("plus"), new_file).accessibility_label("New File")
            Button(Image("folder-open"), open_project).accessibility_label("Open Project")
            Button(Image("export"), export_pdf).accessibility_label("Export PDF")
        }
    }
}
```

Because `ViewThatFits` measures each candidate's actual ideal size, it automatically adapts to localized text lengths and font scale changes as well as window resizes.

## Reading Geometry with `GeometryReader` and `GeometryProxy`

`GeometryReader` accepts all offered space from its parent and passes a `Copy` `GeometryProxy` handle to its content closure. Calling `geo.size()` or `geo.frame(space)` inside reactive props or conditional views tracks resizes, layout moves, and scroll offsets automatically:

```rust
elg! {
    GeometryReader { geo in
        if geo.size().width >= 560.0 {
            HStack(alignment: .top, spacing: 20) {
                // SidebarSummary derives LayoutExt
                SidebarSummary().frame(width: 220)
                DetailPane()
            }
        } else {
            VStack(alignment: .leading, spacing: 16) {
                SidebarSummary()
                DetailPane()
            }
        }
    }
}
```

`GeometryReader(|geo| elg! { ... })` is also supported if you prefer an explicit closure expression.

`geo.frame(space)` accepts any `CoordinateSpace`:

- **`CoordinateSpace::Local` (`.local`)**: origin `(0, 0)` with the view's logical size.
- **`CoordinateSpace::Window` (`.window`)**: logical rectangle in window points after scroll and effect offsets.
- **`CoordinateSpace::named("board")` (or simply `"board"`)**: coordinates relative to the nearest ancestor tagged with `.coordinate_space("board")`.

> **WARNING: Remember that GeometryReader is greedy**
> Because `GeometryReader` fills all space offered to it (just like `Rectangle`), wrapping a small piece of text in `GeometryReader` will make that slot expand to fill its parent. When you only want to observe a view's natural size without changing its layout behavior, use `.on_geometry_change` or `.on_size_change` instead.

## Observing Geometry Without Changing Layout

Four modifiers in the `LayoutExt` family let you watch an element's dimensions or position passively:

- **`.coordinate_space("canvas")`**: names an ancestor's coordinate origin for descendant queries.
- **`.on_geometry_change(space, move |rect| ...)`**: runs whenever the view's logical `Rect` (in points) changes in `space`.
- **`.on_geometry_change_of(|geo| ..., move |val| ...)`**: projects a `PartialEq` value from `GeometryProxy` (such as `geo.size().width >= 600.0`) and fires only when the projected value actually changes.
- **`.on_size_change(move |pixel_size| ...)`**: reports the view's size in **device pixels** (`PixelSize`), ideal for sizing custom GPU render targets or offscreen buffers.

```rust
let compact = State::new(false);

elg! {
    // WorkspaceShell derives LayoutExt
    WorkspaceShell(compact: compact)
        .on_geometry_change_of(
            |geo| geo.size().width < 720.0,
            move |is_compact| compact.set(is_compact),
        )
}
```

## Writing a Custom `ContainerLayout`

When you want a truly custom arrangement (such as a radial menu, timeline track, or staggered diagonal cascade), implement `ContainerLayout`. You only need two methods:

1. **`size_that_fits`**: measure each `LayoutChild` with `child.size_that_fits(layout, child_proposal)` and return the container's combined `Size`.
2. **`place_children`**: place every child inside `bounds` using `child.place(layout, position, child_proposal)`.

Invoke any `ContainerLayout` directly inside `elg!` by wrapping the layout value in parentheses before its child block:

```rust
struct StaggeredStack {
    step_x: f32,
    spacing_y: f32,
}

impl ContainerLayout for StaggeredStack {
    fn size_that_fits(
        &self,
        layout: &mut Layout<'_>,
        proposal: ProposedSize,
        children: &[LayoutChild],
    ) -> Size {
        let mut max_right = 0.0_f32;
        let mut y = 0.0_f32;
        for (i, child) in children.iter().enumerate() {
            let size = child.size_that_fits(layout, ProposedSize::unspecified());
            max_right = max_right.max(i as f32 * self.step_x + size.width);
            y += size.height + if i + 1 < children.len() { self.spacing_y } else { 0.0 };
        }
        Size::new(proposal.width.map_or(max_right, |w| max_right.min(w)), y)
    }

    fn place_children(
        &self,
        layout: &mut Layout<'_>,
        bounds: Rect,
        _proposal: ProposedSize,
        children: &[LayoutChild],
    ) {
        let mut y = bounds.y;
        for (i, child) in children.iter().enumerate() {
            let size = child.size_that_fits(layout, ProposedSize::unspecified());
            let x = bounds.x + i as f32 * self.step_x;
            child.place(
                layout,
                Point::new(x, y),
                ProposedSize { width: Some(size.width), height: Some(size.height) },
            );
            y += size.height + self.spacing_y;
        }
    }
}

// Use directly in `elg!`:
// elg! { (StaggeredStack { step_x: 20.0, spacing_y: 8.0 }) { Text("First") Text("Second") Text("Third") } }
```

### Passing Per-Child Hints with `LayoutKey`

A custom container often needs child-specific metadata (such as a timeline start timestamp, a column span, or a radial angle). Define a `LayoutKey`, attach it to children via `.layout_value::<K>(value)` (in `Placement`, so every component has it), and read it inside your layout with `child.value::<K>(layout)`:

```rust
struct TrackWeightKey;

impl LayoutKey for TrackWeightKey {
    type Value = f32;
    const NAME: &'static str = "myapp.track_weight";

    fn default_value() -> f32 {
        1.0
    }
}

// On a child:
// SomePanel().layout_value::<TrackWeightKey>(2.0)

// Inside size_that_fits / place_children:
// let weight = child.value::<TrackWeightKey>(layout);
```

## Caching Measurements with `CachedLayout`

If a layout runs expensive geometry math (such as computing column tracks, solving spring positions, or pre-measuring every child across multiple proposals), implement `CachedLayout` instead of `ContainerLayout`. Elegance calls `make_cache` once per element and reuses that `Cache` across `size_that_fits` and `place_children` until the layout or a child is invalidated.

Wrap a `CachedLayout` in `Cached(...)` inside `elg!`:

```rust
struct EqualWidthRow {
    gap: f32,
}

impl CachedLayout for EqualWidthRow {
    type Cache = (f32, f32); // (max_width, max_height)

    fn make_cache(&self, layout: &mut Layout<'_>, children: &[LayoutChild]) -> Self::Cache {
        children.iter().fold((0.0_f32, 0.0_f32), |(mw, mh), child| {
            let size = child.size_that_fits(layout, ProposedSize::unspecified());
            (mw.max(size.width), mh.max(size.height))
        })
    }

    fn size_that_fits(
        &self,
        _layout: &mut Layout<'_>,
        _proposal: ProposedSize,
        children: &[LayoutChild],
        cache: &mut Self::Cache,
    ) -> Size {
        let (max_w, max_h) = *cache;
        let gaps = self.gap * children.len().saturating_sub(1) as f32;
        Size::new(max_w * children.len() as f32 + gaps, max_h)
    }

    fn place_children(
        &self,
        layout: &mut Layout<'_>,
        bounds: Rect,
        _proposal: ProposedSize,
        children: &[LayoutChild],
        cache: &mut Self::Cache,
    ) {
        let (max_w, max_h) = *cache;
        let cell = ProposedSize { width: Some(max_w), height: Some(max_h) };
        let mut x = bounds.x;
        for child in children {
            child.place(layout, Point::new(x, bounds.y), cell);
            x += max_w + self.gap;
        }
    }
}

// Invoke in `elg!`:
// elg! { (Cached(EqualWidthRow { gap: 10.0 })) { Button("Back", back) Button("Continue", next) } }
```

## Layouts That Read State

A layout of your own can read state while it measures and places. When any state that it read changes, Elegance lays the view out again, so a gap or an angle can follow a slider or an animation without rebuilding the children:

```rust
struct Indented {
    depth: State<f32>,
}

impl LayoutModifier for Indented {
    fn size_that_fits(
        &self,
        layout: &mut Layout<'_>,
        proposal: ProposedSize,
        content: LayoutChild,
    ) -> Size {
        let size = content.size_that_fits(layout, proposal);
        Size::new(size.width + self.depth.get(), size.height)
    }

    fn place(
        &self,
        layout: &mut Layout<'_>,
        bounds: Rect,
        proposal: ProposedSize,
        content: LayoutChild,
    ) {
        content.place(layout, Point::new(bounds.x + self.depth.get(), bounds.y), proposal);
    }
}

// elg! { Text("Reply").layout_modifier(Indented { depth: depth }) }
```

This holds for `ContainerLayout`, for `CachedLayout`, whose cache is brought up to date first, and for `LayoutModifier`, which lays out a single view. Elegance keeps the answers of a layout between passes, so let them depend only on the proposal, the children, and state. A `Cell` or a clock changes without the layout being told.

### Custom Layout Building Blocks

| Option | Type | Description |
| --- | --- | --- |
| `ContainerLayout` | `trait` | Stateless custom container protocol with size_that_fits, place_children, spacer_axis, and same_as. |
| `CachedLayout + Cached<L>` | `trait + wrapper struct` | Adds a per-element Cache built once via make_cache and reused across measurement and placement. |
| `LayoutChild` | `struct` | Child handle supporting size_that_fits, place, layout_priority, is_spacer, text_baseline, and value::<K>. |
| `LayoutKey + .layout_value::<K>()` | `trait + Placement` | Typed per-child metadata read by custom ContainerLayout and CachedLayout implementations. |

## Next Steps

- Learn how split panes resize interactively with persistent bindings in [Split Views & Sidebars](../navigation/split-views.md).
- Combine layout changes with smooth spring transitions in [Implicit & Explicit Animations](../visuals/animations-and-transitions.md).

### Adaptive & Custom Layout APIs

- [`ViewThatFits`](../../reference/layout.md) (struct): Selects the first candidate view whose ideal size fits within the offered space.
- [`LayoutAxes`](../../reference/layout.md) (enum): Axis constraint (Horizontal, Vertical, Both) for ViewThatFits and container frames.
- [`GeometryReader`](../../reference/layout.md) (struct): Exposes offered logical size and coordinate frames reactively via GeometryProxy.
- [`GeometryProxy`](../../reference/layout.md) (struct): Copy reactive geometry handle providing .size() and .frame(space).
- [`CoordinateSpace`](../../reference/layout.md) (enum): Logical coordinate spaces: Local, Window, and Named.
- [`LayoutExt`](../../reference/modifiers.md) (trait): The family with .coordinate_space, .on_geometry_change, .on_geometry_change_of, and .on_size_change.
- [`Placement`](../../reference/modifiers.md) (trait): Has .layout_value::<K>(value), which gives a custom layout data about a child.
- [`ContainerLayout`](../../reference/layout.md) (trait): Protocol for bespoke two-pass layout containers.
- [`CachedLayout`](../../reference/layout.md) (trait): Custom container protocol with a per-element measurement cache.
- [`LayoutModifier`](../../reference/layout.md) (trait): Measures and places a single view, applied with .layout_modifier(...).
- [`LayoutKey`](../../reference/styles-tokens.md) (trait): Typed per-child metadata key read via LayoutChild::value::<K>.
