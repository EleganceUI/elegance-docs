# Drag-and-Drop

> Transfer typed Rust values between views in your app and accept files or text dragged from the operating system.

Elegance separates drag-and-drop into two purpose-built systems, both in the `EventExt` family of modifiers, so each one stays strongly typed and ergonomic:

1. **In-app typed drag-and-drop (`.draggable` and `.drop_destination`):** Carry any Rust value between views inside your application with compile-time type matching, live validation, custom floating previews, and drop outcomes.
2. **OS drag-and-drop (`.on_drop`):** Accept files or text dragged from Finder, File Explorer, Linux file managers (both X11 and Wayland), or the browser into any view in your window.

Because the two systems have distinct modifiers, a single view can participate in both at once (for example, a project tree that reorders items internally while also accepting new files dropped from the desktop).

## In-App Typed Drag-and-Drop

Any view can become a drag source with `.draggable(payload)` (for `Clone + 'static` values) or `.draggable_from(|| payload)` (when you want to compute the payload lazily at drag start). Any view can accept drops of type `T` with `.drop_destination(|payload: T, pos| -> bool)`.

Elegance matches sources and targets by the Rust type `T`. If a user drags a `TaskId(u64)` over a target expecting `FolderId(u64)`, the target ignores it automatically without runtime string tags or casting boilerplate.

### Building a Kanban Column Transfer

The example below drags typed task cards between columns, renders a custom floating preview while dragging, dims the source card while in flight, validates whether the drop is allowed, and highlights the destination column:

```rust
use eleganceui::prelude::*;

#[derive(Clone, PartialEq)]
struct Task {
    id: u64,
    column: u8,
    title: String,
}

#[derive(Clone, Copy, PartialEq, Eq)]
struct DraggedTask {
    id: u64,
    from_column: u8,
}

#[component]
fn TaskCard(id: u64, column: u8, title: String) -> impl IntoView {
    let is_dragging = State::new(false);
    let preview_title = title.clone();

    elg! {
        HStack(spacing: 8) {
            Image("dots-six-vertical").foreground_style(.tertiary)
            Text(title)
        }
        .padding(12)
        .background_in(.surface, RoundedRectangle(8))
        .opacity(move || if is_dragging.get() { 0.45 } else { 1.0 })
        .draggable_with(
            DraggedTask { id, from_column: column },
            move |opts| {
                opts.minimum_distance(5.0)
                    .dragging(is_dragging)
                    .preview(move || {
                        let label = preview_title.clone();
                        elg! {
                            Text(label)
                                .padding(10)
                                .background_in(.accent, RoundedRectangle(8))
                                .foreground_style(.on_accent)
                        }
                    })
                    .on_end(move |outcome| {
                        if outcome == DragOutcome::Cancelled {
                            // User pressed Escape or the drag was interrupted
                        }
                    })
            },
        )
    }
}

#[component]
fn KanbanColumn(
    column_id: u8,
    heading: String,
    tasks: State<Vec<Task>>,
) -> impl IntoView {
    let targeted = State::new(false);
    let in_column = tasks.map(move |all| {
        all.iter().filter(|t| t.column == column_id).cloned().collect::<Vec<_>>()
    });

    elg! {
        VStack(alignment: .leading, spacing: 10) {
            Text(heading).font(.headline)
            ForEach(in_column, id: |t| t.id) { task in
                TaskCard(id: task.id, column: task.column, title: task.title.clone())
            }
            Spacer()
        }
        .padding(14)
        .frame(width: 240, height: 320)
        .background_in(
            move || if targeted.get() { ThemeColor::SurfaceRaised } else { ThemeColor::Surface },
            RoundedRectangle(12),
        )
        .drop_destination_with(
            move |dropped: DraggedTask, _pos| {
                tasks.update(|all| {
                    if let Some(task) = all.iter_mut().find(|t| t.id == dropped.id) {
                        task.column = column_id;
                    }
                });
                true
            },
            move |opts| {
                opts.is_targeted(targeted)
                    .validate(move |task: &DraggedTask, _pos| task.from_column != column_id)
            },
        )
    }
}
```

> **Live Example: Task Board** (`cargo run -p eleganceui-examples --example task-board`): Drag cards between columns and labels onto cards. Right-click a card to move it without dragging.

The [`task-board` example](https://github.com/EleganceUI/elegance/blob/main/examples/task-board.rs) above adds a second payload type: labels, which cards accept and columns ignore. It also offers every move in a context menu, because not everyone can drag.

### Activation Modes & Drag Lifecycle

Use `DraggableOptions` inside `.draggable_with` or `.draggable_from_with` to tune how dragging begins:

- **`DragActivation::Automatic`** (default): Starts after moving `minimum_distance` points with a mouse, or after a brief hold on touch devices so scrolling still works naturally.
- **`DragActivation::Immediate`**: Starts as soon as the pointer moves past `minimum_distance` on any input source.
- **`DragActivation::LongPress`**: Requires holding still within `hold_tolerance` for `hold_duration` seconds before dragging activates.

The `.on_end` callback reports a `DragOutcome`: `DragOutcome::Dropped` (a target's `on_drop` returned `true`), `DragOutcome::Missed` (released over no valid target, or `on_drop` returned `false`), or `DragOutcome::Cancelled`.

### Auto-Scrolling During In-App Drags

A `ScrollView` scrolls automatically while a drag is held near its edge whenever the drag began inside that scroll view or can be dropped into it. If the dragged item lives inside a lazy list (`LazyVStack` / `LazyHStack` / `LazyVGrid`), the drag continues even after its source row scrolls out of view, and cancels only if the item is removed from the list.

### In-App Drag & Drop Options

| Option | Type | Description |
| --- | --- | --- |
| `DraggableOptions::preview(fn)` | `impl Fn() -> V` | Builds a custom floating view that follows the pointer during the drag. Offset it with .preview_offset(point). |
| `DraggableOptions::dragging(binding)` | `impl IntoBinding<bool>` | Stays true for the duration of the drag so you can dim or restyle the source view. |
| `DropDestinationOptions::validate(pred)` | `impl FnMut(&T, Point) -> bool` | Inspects the payload and local pointer position before accepting a hover or drop. Rejected payloads do not set is_targeted. |
| `DropDestinationOptions::on_move(cb)` | `impl FnMut(&T, Point)` | Called continuously as a valid payload moves across the drop zone, useful for rendering live insertion indicators. |
| `DropDestinationOptions::is_targeted(binding)` | `impl IntoBinding<bool>` | Two-way state toggled true while a matching, validated payload hovers over the target. |

> **TIP: Use newtypes for distinct drag payloads**
> Avoid dragging bare primitives like `u64` or `String` when an app has multiple draggable concepts. Wrapping identifiers in small structs (`struct TrackId(u64)`, `struct PlaylistId(u64)`) prevents tracks from accidentally dropping into playlist-only slots and makes `DropDestinationOptions::validate` self-documenting.

## OS File & Text Drag-and-Drop

To receive files or text dragged from outside your application (macOS Finder, Windows File Explorer, Linux X11/Wayland file managers, or a browser tab), attach `.on_drop_with(...)`:

```rust
use eleganceui::prelude::*;

#[component]
fn ImportDropZone(imported: State<Vec<(String, Vec<u8>)>>) -> impl IntoView {
    let targeted = State::new(false);
    let status = State::new("Drop images or text snippets here".to_string());

    elg! {
        VStack(spacing: 8) {
            Image("upload-simple").font(.title)
            Text("{status}")
                .font(.body)
                .foreground_style(.secondary)
        }
        .padding(32)
        .frame(max_width: .infinity)
        .background_in(
            move || if targeted.get() { ThemeColor::SurfaceRaised } else { ThemeColor::Surface },
            RoundedRectangle(14),
        )
        .on_drop_with(move |opts| {
            opts.is_targeted(targeted)
                .files(move |paths, _pos| {
                    for path in paths {
                        match eleganceui::files::read_file(path) {
                            Ok(bytes) => {
                                let name = path
                                    .file_name()
                                    .map(|n| n.to_string_lossy().into_owned())
                                    .unwrap_or_else(|| "file".into());
                                status.set(format!("Imported {name} ({} bytes)", bytes.len()));
                                imported.update(|all| all.push((name, bytes)));
                            }
                            Err(err) => {
                                status.set(format!("Could not read file: {err}"));
                            }
                        }
                    }
                })
                .text(move |dropped_text, _pos| {
                    status.set(format!("Dropped {} characters of text", dropped_text.len()));
                })
        })
    }
}
```

### Detecting Window-Wide File Drags

If you want to dim the whole window or reveal a dedicated drop overlay the moment a user drags files across the window border, query `WindowRef::is_dragging_files()` from `Environment::<WindowKey>::new().get()`.

> **WARNING: Always read dropped files with eleganceui::files::read_file**
> On desktop platforms, dropped paths point to real filesystem locations, while on WebAssembly browsers expose dropped files as virtual handles rather than OS filesystem paths. Reading dropped paths with `eleganceui::files::read_file(path)` works identically across Windows, macOS, Linux, and the browser without `#[cfg]` branches.

## Next Steps

- Build pointer gestures such as axis-locked swipes or freeform canvas dragging in [Pointer Events & Gestures](pointer-and-gestures.md).
- Pair file drop zones with an "Open…" button: the file and folder pickers in [Menu Bars & Desktop Services](../platform/menus-and-desktop-services.md#file-folder--save-dialogs-eleganceuifiles) work on desktop and in the browser.

### Drag-and-Drop APIs

- [`EventExt`](../../reference/modifiers.md) (trait): The family with .draggable and .draggable_from for sources, and .drop_destination and .on_drop for targets.
- [`DraggableOptions`](../../reference/events-a11y.md) (struct): Configures activation mode, minimum distance, custom drag preview, and lifecycle callbacks.
- [`DropDestinationOptions`](../../reference/events-a11y.md) (struct): Configures hover bindings, payload validation, and live move tracking.
- [`DropOptions`](../../reference/events-a11y.md) (struct): Configures .files(...), .text(...), and .is_targeted(...) for OS drop targets.
- [`read_file`](../../reference/desktop.md) (fn): Reads bytes from a dropped or picker-selected path across desktop and WebAssembly.
