# Stacks, Spacers & Flows

> Arrange linear columns and rows with VStack, HStack, and ZStack, push siblings apart with Spacer, add hairline dividers with Separator, and wrap variable-width items with HFlow and VFlow.

Most user interfaces are composed from linear rows, vertical columns, layered badges, and wrapping chip bars. Elegance gives you five lightweight containers (`VStack`, `HStack`, `ZStack`, `HFlow`, and `VFlow`) plus `Spacer` and `Separator` to build almost any layout cleanly without nested boilerplate.

## Linear Stacks: `VStack` and `HStack`

`VStack` places children top to bottom, and `HStack` places children left to right (automatically mirroring leading and trailing edges when `layout_direction` is right-to-left).

Both default to `spacing: 8.0` points between adjacent children and `alignment: .center` along the cross axis:

```rust
#[component]
fn NotificationRow(title: String, subtitle: String, timestamp: String) -> impl IntoView {
    elg! {
        HStack(alignment: .center, spacing: 12) {
            Image("bell")
                .foreground_style(.accent)

            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.headline)
                Text(subtitle)
                    .font(.caption)
                    .foreground_style(.secondary)
            }

            Spacer()

            Text(timestamp)
                .font(.caption)
                .foreground_style(.secondary)
        }
        .padding(horizontal: 16, vertical: 10)
    }
}
```

### Text Baseline Alignment in `HStack`

When placing text of different font sizes side by side (such as a large numeric metric next to a small unit label), `.center` aligns their bounding boxes rather than their baselines. Pass `alignment: .first_text_baseline` or `alignment: .last_text_baseline` to align text along its typographic baseline:

```rust
elg! {
    HStack(alignment: .first_text_baseline, spacing: 6) {
        Text("64.2").font(.large_title)
        Text("FPS").font(.caption).foreground_style(.secondary)
    }
}
```

### Controlling Space Distribution with `.layout_priority`

When an `HStack` or `VStack` has less space than the sum of its children's ideal sizes, it distributes space starting with the least flexible children unless you specify priorities. Mark the child that should never be squeezed with a higher `.layout_priority(...)`:

```rust
elg! {
    HStack(spacing: 8) {
        Text("Release v2.4.0").layout_priority(1.0)
        Text("Optional long build metadata that may truncate first")
            .foreground_style(.secondary)
    }
}
```

## Layered Layouts: `ZStack`

`ZStack` stacks children back to front in declaration order (the first child sits at the back, and later children paint on top). Its `alignment` accepts any 2D `Alignment` such as `.center`, `.top_leading`, `.bottom_trailing`, or `.bottom`:

```rust
elg! {
    ZStack(alignment: .top_trailing) {
        RoundedRectangle(12)
            .fill(.surface)
            .frame(width: 72, height: 72)

        Text("3")
            .font(.caption)
            .foreground_style(.on_accent)
            .padding(horizontal: 6, vertical: 2)
            .background_in(.accent, RoundedRectangle(999))
            .offset(6, -6)
    }
}
```

When you only need a single decoration behind or on top of one view without changing its layout size, prefer `.background_in(...)` or `.overlay(...)` (`StyleExt`). Use `ZStack` when multiple sibling views all contribute to the container's combined bounding box.

### Stack Arguments

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `spacing` | `impl IntoProp<f32>` | `8.0` | Gap in logical points inserted between adjacent children in VStack and HStack. Can follow state, and glides inside with_animation(...). |
| `alignment (VStack)` | `HorizontalAlignment` | `.center` | Horizontal placement of children: .leading, .center, or .trailing. |
| `alignment (HStack)` | `VerticalAlignment` | `.center` | Vertical placement: .top, .center, .bottom, .first_text_baseline, or .last_text_baseline. |
| `alignment (ZStack)` | `Alignment` | `.center` | 2D placement of layered children (.top_leading, .center, .bottom_trailing, and similar). |

## Pushing Siblings Apart with `Spacer`

`Spacer()` expands to consume remaining space along the main axis of its parent `HStack` or `VStack`:

- One `Spacer()` between two items pushes them to opposite ends of the stack.
- Two `Spacer()` views in the same stack split the leftover space equally, centering the view between them.
- Pass `Spacer(min_length: 16)` when you want to guarantee at least a minimum gap even when the window narrows.

```rust
elg! {
    HStack(spacing: 8) {
        Button("Cancel", cancel)
        Spacer(min_length: 24)
        Button("Save Draft", save_draft)
        Button("Publish", publish)
    }
}
```

> **WARNING: Spacer inside an unconstrained ScrollView**
> A `ScrollView` proposes `None` (unconstrained) along its scrolling axis. Because there is no finite leftover space along an unconstrained axis, a `Spacer()` placed inside a vertically scrolling `VStack` collapses to its `min_length` instead of pushing content to the bottom of the viewport.

## Dividers with `Separator`

Insert `Separator()` inside a `VStack` for a horizontal hairline divider, or `Separator(.vertical)` inside an `HStack` for a vertical divider. Customize its appearance with `.color(...)`, `.thickness(...)`, and `.inset(...)`:

```rust
elg! {
    VStack(alignment: .leading, spacing: 0) {
        SettingRow(title: "Notifications")
        Separator().inset(16)
        SettingRow(title: "Appearance")
        Separator().inset(16)
        SettingRow(title: "Shortcuts")
    }
    .background_in(.surface, RoundedRectangle(10))
}
```

To put the same divider between all the children, pass it to the stack as `separators`. `VStack`, `HStack`, `LazyVStack`, and `LazyHStack` take one, and it can be any view:

```rust
elg! {
    ScrollView {
        LazyVStack(alignment: .leading, spacing: 0, separators: Separator().inset(16)) {
            ForEach(items, id: |item| item.id) { item in
                ItemRow(item: item.clone())
            }
        }
    }
}

elg! {
    HStack(spacing: 12, separators: Text("·")) {
        Text("4 min read")
        Text("March 2")
        Text("Draft")
    }
}
```

Such a separator is drawn in the middle of the `spacing` between two children and takes no room of its own, so give the stack enough. It is there between the children that show, also as they come and go. In an `HStack`, a plain `Separator()` stands upright by itself.

## Wrapping Flow Layouts: `HFlow` and `VFlow`

When you have a dynamic list of tags, filter chips, or toolbar pills whose widths vary, an `HStack` would either clip or shrink them. `HFlow` arranges children left to right and automatically wraps onto new rows whenever the offered width fills up. `VFlow` does the same vertically, wrapping top-to-bottom columns whenever the offered height fills up.

```rust
#[component]
fn TagChip(tag: String, selected: State<String>) -> impl IntoView {
    let label = tag.clone();
    let value = tag.clone();
    let is_active = selected.map(move |current| *current == tag);

    elg! {
        Button(label, move || selected.set(value.clone()))
            .style(PlainButtonStyle)
            .padding(horizontal: 12, vertical: 6)
            .background_in(
                move || if is_active.get() { ThemeColor::Accent } else { ThemeColor::Surface },
                Capsule(),
            )
    }
}

#[component]
fn TagPicker(tags: Vec<&'static str>, selected: State<String>) -> impl IntoView {
    elg! {
        HFlow(spacing: 8, line_spacing: 8, alignment: .center, line_alignment: .leading) {
            ForEach(tags, id: |t| *t) { tag in
                TagChip(tag: *tag, selected: selected)
            }
        }
    }
}
```

Notice the two alignment parameters on `HFlow` and `VFlow`:

- **`alignment`**: aligns items of different heights (in `HFlow`) or widths (in `VFlow`) **within a single wrapped line**.
- **`line_alignment`**: aligns each wrapped row horizontally inside `HFlow` (`.leading`, `.center`, `.trailing`) or each wrapped column vertically inside `VFlow` (`.top`, `.center`, `.bottom`).

### HFlow & VFlow Arguments

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `spacing` | `f32` | `8.0` | Gap between consecutive items on the same line. |
| `line_spacing` | `f32` | `8.0` | Gap between wrapped rows (HFlow) or wrapped columns (VFlow). |
| `alignment` | `VerticalAlignment (HFlow) \| HorizontalAlignment (VFlow)` | `.center` | Cross-axis alignment of items sharing the same line. |
| `line_alignment` | `HorizontalAlignment (HFlow) \| VerticalAlignment (VFlow)` | `.leading / .top` | Alignment of each completed line within the flow container. |

## Next Steps

- When items should line up across columns or form structured tables, continue to [Adaptive & Structured Grids](grids.md).
- For long lists that scroll smoothly with virtualization, read [Scrolling, Virtualization & Snapping](scrolling-and-virtualization.md).

### Stacks & Flow APIs

- [`VStack`](../../reference/layout.md) (struct): Arranges children vertically with configurable spacing and horizontal alignment.
- [`HStack`](../../reference/layout.md) (struct): Arranges children horizontally with spacing and vertical or baseline alignment.
- [`ZStack`](../../reference/layout.md) (struct): Layers children back-to-front inside a shared 2D bounding box.
- [`Spacer`](../../reference/layout.md) (struct): Flexible space that expands along the main axis of its parent stack.
- [`Separator`](../../reference/layout.md) (struct): Horizontal or vertical hairline divider, by itself or as the separators of a stack.
- [`HFlow`](../../reference/layout.md) (struct): Horizontal wrapping layout that flows children across multiple rows.
- [`VFlow`](../../reference/layout.md) (struct): Vertical wrapping layout that flows children across multiple columns.
