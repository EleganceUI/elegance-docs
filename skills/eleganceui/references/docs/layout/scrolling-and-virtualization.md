# Scrolling, Virtualization & Snapping

> Scroll content along vertical, horizontal, or both axes with ScrollView, virtualize large lists with LazyVStack and LazyHStack, control scroll offsets with ScrollPosition, and configure ScrollSnapBehavior.

`ScrollView` displays content larger than its viewport and handles mouse wheel scrolling, smooth trackpad and touch momentum, rubber-band overscroll, keyboard navigation (arrow keys, Page Up/Down, Home/End), auto-revealing focused inputs, and draggable scroll bars.

## Basic Scrolling with `ScrollView`

By default, `ScrollView` scrolls vertically (`ScrollAxes::Vertical`). Along its scrolling axes it proposes `None` (unconstrained) so content can grow to its natural height or width; along the non-scrolling axis it passes through the viewport's offered size so text wraps cleanly.

```rust
elg! {
    ScrollView {
        VStack(alignment: .leading, spacing: 12) {
            ForEach(articles, id: |a| a.id) { article in
                ArticleCard(article: article.clone())
            }
        }
        .padding(20)
    }
}
```

Use the `axes` parameter (`ScrollAxes::Vertical`, `ScrollAxes::Horizontal`, `ScrollAxes::Both`, or dot shorthand `.vertical`, `.horizontal`, `.both`) to control scroll directions:

```rust
// Horizontal card strip without visible scroll bars:
elg! {
    ScrollView(axes: .horizontal, indicators: .never) {
        HStack(spacing: 12) {
            ForEach(photos, id: |p| p.id) { photo in
                PhotoThumbnail(photo: photo.clone())
            }
        }
        .padding(horizontal: 20, vertical: 8)
    }
}
```

### As High as Its Content, up to a Limit

A `ScrollView` takes all the space it is offered. For a list in a popover or a card that should be only as high as its rows, let it hug them and give it a limit. It scrolls when the rows need more:

```rust
elg! {
    ScrollView {
        VStack(alignment: .leading, spacing: 4) {
            ForEach(results, id: |r| r.id) { result in
                Text(result.title.clone())
            }
        }
    }
    .frame(height: .hug, max_height: 280)
}
```

### Where It Starts and What It Holds On to (`anchor`)

A `ScrollView` starts at the top. `anchor` names another point of the content to start at, and the view stays there as the content or the view changes size. As soon as the user scrolls elsewhere it lets go, until they come back to that point.

For terminals, build logs, or chat timelines that is `.bottom`, so that new items stay in view:

```rust
elg! {
    ScrollView(anchor: .bottom) {
        LazyVStack(alignment: .leading, spacing: 4) {
            ForEach(log_lines, id: |line| line.seq) { line in
                Text(line.text.clone()).font(Font::mono(13.0, .regular))
            }
        }
        .padding(12)
    }
}
```

A canvas or a map that scrolls both ways starts in its middle with `anchor: .center`.

### ScrollView Arguments & Callbacks

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `axes` | `ScrollAxes (.vertical \| .horizontal \| .both)` | `.vertical` | Which axes allow scrolling. |
| `indicators` | `impl IntoProp<ScrollIndicators> (.automatic \| .always \| .never)` | `.automatic` | Whether overlay scroll bars appear while scrolling or hovering, always, or never. |
| `anchor` | `impl IntoProp<UnitPoint>` | `.top_leading` | The point of the content that the view starts at, and holds on to as sizes change unless the user scrolls away. |
| `position` | `ScrollPosition` | - | Imperative handle for jumping or animating to the top, end, offset, or item key. |
| `snap_behavior` | `ScrollSnapBehavior` | `.none` | Controls how resting offsets snap after scrolling ends (.paging, .view_aligned, Step, or custom). |
| `on_scroll_change` | `impl FnMut(&ScrollMetrics)` | - | Fires with live offset, velocity, viewport_size, content_size, and phase. |
| `on_scroll_phase_change` | `impl FnMut(ScrollPhase, ScrollPhase)` | - | Fires with (previous, next) when motion transitions between Idle, Dragging, Coasting, and Bouncing. |

## Virtualized Lists: `LazyVStack` and `LazyHStack`

A regular `VStack` mounts every item in a `ForEach` up front, which is ideal for short lists and animated row removals. When a list holds hundreds or tens of thousands of items, wrap a single `ForEach` inside `LazyVStack` (or `LazyHStack` inside a horizontal `ScrollView`).

`LazyVStack` mounts only the views currently inside or near the visible viewport and estimates the size of unseen rows from the rows already measured:

```rust
elg! {
    ScrollView {
        LazyVStack(
            alignment: .leading,
            spacing: 0,
            separators: Separator().inset(16),
        ) {
            ForEach(records, id: |r| r.id) { record in
                RecordRow(record: record.clone())
            }
        }
        .padding(vertical: 8)
    }
}
```

### Sticky Headers, Footers, and Columns (`.pinned`)

`.pinned(edges)` (`LayoutExt`) keeps a view in sight at an edge of the scroll view for as long as the container it is in is in sight. Give it to the header of a `Section`, and the next section pushes it out:

```rust
elg! {
    ScrollView {
        VStack(alignment: .leading, spacing: 0) {
            ForEach(groups, id: |group| group.id) { group in
                Section(header: elg! {
                    Text(group.title.clone())
                        .font(.headline)
                        .frame(width: .fill, alignment: .leading)
                        .padding(8)
                        .background(.surface)
                        .pinned(.top)
                }) {
                    ForEach(group.items.clone(), id: |item| item.id) { item in
                        ItemRow(item: item.clone())
                    }
                }
            }
        }
    }
}
```

It works at any edge: `.pinned(.bottom)` for a total below a long list, and `.pinned(.leading)` for the first cell of a row that scrolls sideways. `.pinned(.top, inset: 40)` leaves room for something that covers the edge. Two edges together, `Edges::TOP | Edges::LEADING`, suit the corner of a table. The view is drawn in front of the views beside it, so give it a background.

A pinned view stays inside its nearest `VStack`, `HStack`, `Section`, or other container. When it does not move, look at what it is in: a header alone in a stack of its own has nowhere to go.

In a virtualized `LazyVStack` or `LazyHStack`, pass `.pinned_headers(|key| ...)` instead, with a predicate that says which `ItemKey` entries are section headers. The stack has to know them before it makes the rows.

> **TIP: Animated insertions and removals**
> Change the list inside `with_animation(...)` and its rows fade in and out, or use their own `.transition(...)`, while the rows after them glide into place. Rows that only scroll into view are there at once.

## Programmatic Scrolling with `ScrollPosition`

Create a `ScrollPosition::new()`, pass it to `ScrollView(position: pos.clone())`, and call its methods from any button click, keyboard shortcut, or effect:

```rust
#[component]
fn JumpableList(records: State<Vec<Record>>) -> impl IntoView {
    let scroll = ScrollPosition::new();

    let to_top = {
        let s = scroll.clone();
        move || with_animation(Animation::smooth(0.45), || s.scroll_to_top())
    };
    let to_item_50 = {
        let s = scroll.clone();
        move || with_animation(Animation::smooth(0.45), || s.scroll_to(50_u64))
    };
    let to_end = {
        let s = scroll.clone();
        move || with_animation(Animation::smooth(0.45), || s.scroll_to_end())
    };

    elg! {
        VStack(spacing: 8) {
            HStack(spacing: 8) {
                Button("Top", to_top)
                Button("Jump to #50", to_item_50)
                Button("Bottom", to_end)
            }

            ScrollView(position: scroll) {
                LazyVStack(alignment: .leading, spacing: 6) {
                    ForEach(records, id: |r| r.id) { record in
                        RecordRow(record: record.clone())
                    }
                }
                .padding(12)
            }
        }
    }
}
```

Each of these jumps when you call it on its own, and glides inside `with_animation(...)`, with the curve that you give it.

`ScrollPosition` also lets you go to an exact coordinate with `scroll.scroll_to_offset(Point::new(0.0, 400.0))` and query live scroll state with `scroll.offset()`, `scroll.visual_offset()`, `scroll.phase()`, and `scroll.velocity()`.

`scroll_to` puts the row at the top. To put it elsewhere, use `scroll_to_with` and an `align`:

- **`ScrollAlignment::Start`, `Center`, `End`:** at the start, in the middle, or at the end of the view.
- **`ScrollAlignment::Nearest`:** no further than it takes to see the row, and nowhere when it is already visible. That suits a row chosen somewhere else, such as an object selected on a canvas that also has a row in a list of layers.

`margin` leaves room between the row and the edge, such as for a header that covers it:

```rust
effect(move || {
    if let Some(id) = selected.get() {
        scroll.scroll_to_with(id, |to| to.align(ScrollAlignment::Nearest).margin(12));
    }
});
```

With `if_hidden(true)` the view only scrolls when some of the row, or of its margin, is out of sight. Here a file that was opened elsewhere goes to the middle of the list, and the list stays still when the file is already visible:

```rust
scroll.scroll_to_with(file, |to| to.align(ScrollAlignment::Center).if_hidden(true));
```

Keep a `ScrollPosition` outside a view that is made again, such as the page of a tab, and pass it to the new `ScrollView`: it goes on at the row where the old one was.

`scroll_to` finds rows of a `ForEach` in any stack, lazy or not. Note how it works with lazy lists: because off-screen item heights are estimated until visited, Elegance re-aims as newly mounted rows report their true measured sizes, so the target lands accurately.

### What a Scroll View Scrolls To by Itself

A `ScrollView` keeps the caret in sight while you type, and scrolls to a view that takes the focus (with `Tab`, or because your code [focuses it](../input/focus-and-clipboard.md)) and to the row that is selected with the arrow keys. By default it scrolls no further than it has to and leaves 8 points to the edge. `reveal` changes that, with the same options as `scroll_to_with`:

```rust
elg! {
    // More room around the line that is written in.
    ScrollView(reveal: |to| to.margin(48)) {
        ArticleEditor()
    }

    // The line that is written in stays in the middle, as on a typewriter.
    ScrollView(reveal: |to| to.align(ScrollAlignment::Center)) {
        ArticleEditor()
    }
}
```

## Scroll Snapping (`ScrollSnapBehavior` and `.scroll_target()`)

Attach `snap_behavior` to a `ScrollView` to make momentum glides and scroll gestures settle cleanly onto defined stops:

- **`ScrollSnapBehavior::Paging` (`.paging`)**: snaps to whole multiples of the viewport size, perfect for onboarding slides or full-width galleries.
- **`ScrollSnapBehavior::Step(f32)`**: snaps to fixed point intervals along the scrolling axis.
- **`ScrollSnapBehavior::ViewAligned` (`.view_aligned`)**: snaps to the leading edge of child items, or specifically to descendants tagged with `.scroll_target()` (`Placement`).
- **`ScrollSnapBehavior::custom(|req: ScrollSnapRequest| -> Point)`**: computes any bespoke resting offset from `req.current_offset`, `req.projected_offset`, `req.velocity`, `req.viewport_size`, and `req.content_size`.

```rust
elg! {
    ScrollView(axes: .horizontal, snap_behavior: .view_aligned) {
        HStack(spacing: 16) {
            ForEach(cards, id: |c| c.id) { card in
                // FeaturedCard derives LayoutExt
                FeaturedCard(card: card.clone())
                    .frame(width: 280, height: 180)
                    .scroll_target()
            }
        }
        .padding(horizontal: 20, vertical: 12)
    }
}
```

## Observing Scroll Metrics and Phases

Use `on_scroll_change` or `on_scroll_phase_change` when you want to react to scroll movement (such as showing a floating "Back to top" button once scrolled past 300 points, or pausing heavy previews while `ScrollPhase::Dragging`):

```rust
let show_top_btn = State::new(false);

elg! {
    ScrollView(
        on_scroll_change: move |metrics: &ScrollMetrics| {
            show_top_btn.set(metrics.offset.y > 300.0);
        },
    ) {
        ArticleBody()
    }
}
```

> **WARNING: Avoid heavy work inside on_scroll_change**
> `on_scroll_change` can fire on every frame during a smooth trackpad glide. Keep its closure lightweight and rely on `State::set`'s equality check (such as storing a `bool` threshold like `metrics.offset.y > 300.0`) rather than triggering full view rebuilds on every pixel of scroll offset.

## Next Steps

- Build responsive layouts that adapt to viewport width or write bespoke layout containers in [Adaptive & Custom Layouts](adaptive-and-custom-layouts.md).
- Need a sortable multi-column virtualized data table? See [Virtualized Data Tables](../controls/tables.md).

### Scrolling & Virtualization APIs

- [`ScrollView`](../../reference/layout.md) (struct): Scrollable viewport supporting vertical, horizontal, and two-axis scrolling.
- [`ScrollAxes`](../../reference/layout.md) (enum): Selects Vertical, Horizontal, or Both scrollable axes.
- [`LazyVStack`](../../reference/layout.md) (struct): Virtualized vertical stack mounting only visible ForEach items.
- [`LazyHStack`](../../reference/layout.md) (struct): Virtualized horizontal stack mounting only visible ForEach items.
- [`ScrollPosition`](../../reference/layout.md) (struct): Programmatic scroll controller and live offset/phase reader.
- [`ScrollAlignment`](../../reference/layout.md) (enum): Where scroll_to_with puts a row: Start, Center, End, or Nearest.
- [`ScrollToOptions`](../../reference/layout.md) (struct): Where scroll_to_with and reveal put something: align, margin, and if_hidden.
- [`ScrollIndicators`](../../reference/layout.md) (enum): When scroll bars show: Automatic, Always, or Never.
- [`ScrollSnapBehavior`](../../reference/layout.md) (enum): Resting-offset snap modes: None, Paging, Step, ViewAligned, and Custom.
- [`ScrollMetrics`](../../reference/layout.md) (struct): Live snapshot of scroll offset, velocity, viewport size, content size, and phase.
- [`ScrollPhase`](../../reference/layout.md) (enum): Scroll motion phase: Idle, Dragging, Coasting, or Bouncing.
- [`Section`](../../reference/layout.md) (struct): Groups content with a header and a footer, which .pinned keeps in sight.
