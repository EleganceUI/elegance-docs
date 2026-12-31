# Virtualized Data Tables

> Display and interact with large multi-column datasets using Table, TableColumn, TableSort, and SortOrder with O(1) row virtualization, sorting, resizing, and selection.

When an application displays hundreds or tens of thousands of structured records (files, log entries, build artifacts, database rows), building a manual `VStack` of rows creates elements for every record upfront and slows down layout. `Table` solves this by virtualizing its rows: it computes which rows intersect the scroll viewport from a fixed `row_height` and mounts only the visible slice, while giving users a sticky header bar, clickable column sorting, draggable column dividers, and keyboard row selection out of the box.

## Building a Sortable, Selectable Table Step by Step

Start with a data model (`Clone + PartialEq`) that has a stable unique key for each row:

```rust
use eleganceui::prelude::*;

#[derive(Clone, PartialEq)]
struct FileRow {
    id: usize,
    name: String,
    kind: String,
    bytes: u64,
    size_label: String,
}
```

Next, create reactive `State` handles for the active sort (`State<Option<TableSort>>`) and row selection (`State<Option<usize>>`), then declare `Table` with one `TableColumn` per column inside its block:

```rust
#[component]
fn FileBrowserTable(rows: State<Vec<FileRow>>) -> impl IntoView {
    let selected: State<Option<usize>> = State::new(None);
    let sort: State<Option<TableSort>> = State::new(Some(TableSort {
        column: 0,
        order: SortOrder::Ascending,
    }));

    let status = Computed::new(move || match selected.get() {
        Some(id) => format!("Selected file #{id}"),
        None => "Click a row or use Up/Down arrows to select.".to_string(),
    });

    elg! {
        VStack(alignment: .leading, spacing: 10) {
            Text("{status}").font(.caption).foreground_style(.secondary)

            Table(rows, |r: &FileRow| r.id, sort: sort, selection: selected, row_height: 30) {
                TableColumn("Name", |r: &FileRow| elg! {
                    HStack(spacing: 6) {
                        Image("file")
                        Text(r.name.clone())
                    }
                })
                .min_width(140)
                .sort_by(|a, b| a.name.cmp(&b.name))

                TableColumn("Kind", |r: &FileRow| elg! {
                    Text(r.kind.clone()).foreground_style(.secondary)
                })
                .width(110)
                .sort_by(|a, b| a.kind.cmp(&b.kind))

                TableColumn("Size", |r: &FileRow| elg! {
                    Text(r.size_label.clone()).foreground_style(.secondary)
                })
                .width(100)
                .alignment(.trailing)
                .sort_by(|a, b| a.bytes.cmp(&b.bytes))
            }
        }
        .padding(16)
    }
}
```

Look closely at what happens automatically here:
- **Reactive data updates:** Because `rows` is passed as `State<Vec<FileRow>>` (any `impl IntoProp<Vec<T>>` works, including `Computed<Vec<T>>` for live search filtering), updating `rows` re-sorts and re-virtualizes smoothly while keeping existing selection if the row key still exists.
- **Any view inside a cell:** Each `TableColumn`'s cell closure returns any `impl IntoView`, so cells can combine icons, status badges, buttons, or aligned numbers.
- **Stable keys:** The key closure `|r: &FileRow| r.id` identifies rows across sorting, filtering, and insertions. Never use a row's slice index as its key when rows can be sorted or filtered.

## Sizing and Resizing Columns

A `TableColumn` takes the lengths of a [frame](../layout/layout-system.md#how-large-a-view-is-frame) with `.width(...)`:

- **`110`:** That many points (great for numeric counts, dates, or action icons).
- **`.fraction(0.25)`:** That part of the width of the table.
- **`.fill`** (the default): An even share of what the other columns leave.

`.hug` and `.ideal` come to the least width of the column, because a table does not make the rows that are out of sight and so cannot know how wide they would like to be.

`.min_width(points)` and `.max_width(points)` are the limits, also when the user drags a divider, so a column is never crushed into unreadable ellipses. The least width is `48` points unless you set it. By default, columns are user-resizable by dragging the header divider; call `.resizable(false)` on columns whose width should stay locked (such as a narrow icon or checkbox column).

## Sorting Behavior (`TableSort` and `SortOrder`)

Adding `.sort_by(|a, b| ...)` to a `TableColumn` makes its header clickable and renders a sort direction indicator when active:
- Clicking an unsorted column header sets `sort` to `Some(TableSort { column: index, order: SortOrder::Ascending })`.
- Clicking the already-sorted column toggles between `SortOrder::Ascending` and `SortOrder::Descending` (`order.toggled()`).
- Columns without `.sort_by(...)` remain non-sortable headers.

Because `sort` is a standard `State<Option<TableSort>>` (or `Binding<Option<TableSort>>`), you can also drive or persist sorting externally, such as restoring the user's preferred column sort on launch or adding a "Reset sort" button that calls `sort.set(None)`.

## Filtering + Virtualization Pattern

Combine a `TextField` search filter with a `Computed<Vec<T>>` feeding `Table` to filter thousands of rows effortlessly while keeping sort and selection intact:

```rust
#[component]
fn SearchableAuditLog(all_entries: State<Vec<FileRow>>) -> impl IntoView {
    let query = State::new(String::new());
    let selected = State::new(None::<usize>);
    let sort = State::new(Some(TableSort {
        column: 0,
        order: SortOrder::Ascending,
    }));

    let visible_rows = Computed::new(move || {
        let needle = query.get().trim().to_lowercase();
        let all = all_entries.get();
        if needle.is_empty() {
            return all;
        }
        all.into_iter()
            .filter(|row| {
                row.name.to_lowercase().contains(&needle)
                    || row.kind.to_lowercase().contains(&needle)
            })
            .collect()
    });

    elg! {
        VStack(alignment: .leading, spacing: 10) {
            TextField("Filter files by name or kind...", query)
            Table(
                visible_rows,
                |r: &FileRow| r.id,
                sort: sort,
                selection: selected,
                row_height: 28,
                separators: true,
            ) {
                TableColumn("Name", |r: &FileRow| elg! { Text(r.name.clone()) })
                    .min_width(140)
                    .sort_by(|a, b| a.name.cmp(&b.name))
                TableColumn("Size", |r: &FileRow| elg! { Text(r.size_label.clone()) })
                    .width(96)
                    .alignment(.trailing)
                    .sort_by(|a, b| a.bytes.cmp(&b.bytes))
            }
        }
        .padding(16)
    }
}
```

## Row Selection and Keyboard Navigation

Pass any `Selection` binding (such as `State<Option<K>>` for single selection or `State<HashSet<K>>` for multi-selection) via `selection:`. Clicking a row selects it, and once the table has focus, `Up` and `Down` arrows move through rows and automatically scroll the viewport to keep the selected row visible.

> **WARNING: Give Table a bounded height and consistent row_height**
> Because `Table` contains its own internal virtualized scroll view, it must receive a bounded vertical proposal from its parent (such as filling a window/split pane or setting `.frame(height: 320)`). Do not place a `Table` inside an outer vertical `ScrollView`, as an unbounded height proposal disables virtualization. Keep cell views within `row_height` (default `32.0` points) so rows never clip vertically.

> **TIP: Right-align numeric columns**
> Call `.alignment(.trailing)` on columns showing file sizes, timestamps, counts, or currency so decimal points and digits line up vertically down the table.

### Table & TableColumn Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `Table(items, id_fn)` | `impl IntoProp<Vec<T>>, impl Fn(&T) -> K` | - | Creates a virtualized table keyed by a stable per-row identifier. |
| `sort / .sort(binding)` | `impl IntoBinding<Option<TableSort>>` | - | Two-way binding tracking the active sorted column index and SortOrder. |
| `selection / .selection(binding)` | `impl Selection` | - | Tracks selected row key(s) for pointer clicks and Up/Down keyboard navigation. |
| `row_height / .row_height(h)` | `impl Number` | `32.0` | Fixed height in logical points per row, used for O(1) virtualized range calculations. |
| `.separators(bool)` | `bool` | - | Shows or hides subtle horizontal dividers between data rows. |
| `TableColumn(title, cell)` | `impl IntoLabel, impl Fn(&T) -> impl IntoView` | - | A column with a title, or any view such as an icon in its header, and what it shows for each row. |
| `TableColumn::width / .min_width / .max_width` | `impl IntoProp<Length>, impl IntoProp<f32>` | `.fill, 48.0, none` | How wide the column is until it is dragged, and the limits of that and of a drag. |
| `TableColumn::alignment / .resizable / .sort_by` | `HorizontalAlignment, bool, Fn(&T, &T) -> Ordering` | - | Configures horizontal alignment, divider resizing, and sorting. |

### Table APIs

- [`Table`](../../reference/controls.md) (struct): Virtualized multi-column data table with sorting, resizing, and selection.
- [`TableColumn`](../../reference/controls.md) (struct): Column definition specifying header title, cell view builder, sizing, and comparator.
- [`TableSort`](../../reference/controls.md) (struct): Active sort column index and SortOrder.
- [`SortOrder`](../../reference/controls.md) (enum): Ascending or Descending sort direction with .toggled().
- [`Length`](../../reference/layout.md) (enum): How wide a column is: points, .fraction(n), or .fill.
- [`TableStyle`](../../reference/styles-tokens.md) (trait): Custom style trait for the table frame, header bar, and dividers.
