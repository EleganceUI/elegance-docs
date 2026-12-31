# Pointer Events & Gestures

> Handle clicks, hover feedback, raw pointer and scroll streams, hit testing, and multi-touch or drag gestures in Elegance.

Every interactive view in Elegance responds to mice, trackpads, styluses, and touch screens through composable modifiers from `EventExt` (plus `.allows_hit_testing` from `StyleExt`), all re-exported in `eleganceui::prelude::*`.

Rather than wiring a single monolithic event loop, you attach the exact level of input handling a view needs:

- Use **semantic modifiers** (`.on_press`, `.on_click`, `.hovered`) for buttons, cards, and interactive rows.
- Use **gesture recognizers** (`DragGesture`, `LongPressGesture`, `MagnifyGesture`, `RotateGesture`) when an interaction has thresholds, velocity, axis locking, or cancellation phases.
- Drop down to **raw event handlers** (`.on_pointer`, `.on_scroll`, and their `_capture` variants) for custom canvases, scrubbers, or containers that must intercept events before children see them.

## Clicks, Activation & Hover State

For most custom interactive surfaces, prefer `.on_press` over `.on_click`. It makes the view focusable, and one callback hears primary clicks and `Enter`/`Space`. The callback receives a `PressEvent` with the `source` of the press, its `modifiers`, and its `count`. On a control such as a `Button`, `.on_press` runs after the control's own action, and hears assistive technology too. For any other view, add `.accessibility_action(...)` for that. Reach for `.on_click` or `.on_click_with` when you specifically need pointer coordinates, right-click handling, or a callback for a certain number of clicks.

```rust
use eleganceui::prelude::*;

#[component]
fn InteractiveCard(title: String, opened: State<bool>) -> impl IntoView {
    let hovered = State::new(false);
    let mut clicks = State::new(0);

    elg! {
        VStack(alignment: .leading, spacing: 6) {
            Text(title).font(.headline)
            Text(move || {
                if hovered.get() {
                    format!("Click to open ({} clicks)", clicks.get())
                } else {
                    "Move pointer here".to_string()
                }
            })
            .font(.caption)
            .foreground_style(.secondary)
        }
        .padding(16)
        .background_in(
            move || if hovered.get() { ThemeColor::SurfaceRaised } else { ThemeColor::Surface },
            RoundedRectangle(10),
        )
        .hovered(hovered)
        .pointer_style(.pointer)
        .on_click(move |event| {
            clicks += 1;
            if event.modifiers.shift {
                // Handle Shift+click differently if needed
            }
        })
        .on_double_click(move |_event| clicks.set(0))
        .on_press(move |_press| opened.set(true))
    }
}
```

To listen for non-primary buttons or triple-clicks, configure `ClickOptions` via `.on_click_with`:

```rust
elg! {
    Text("Middle-click to close")
        .padding(8)
        .on_click_with(
            move |_event| close_tab(),
            |opts| opts.button(PointerButton::Middle).count(1),
        )
}
```

### Debouncing Hover & Tracking Pointer Coordinates

When hovering opens a rich preview or updates a chart crosshair, two specialized hover modifiers help keep interactions calm and responsive:

- **`.hover_delay(HoverDelay)` / `.hover_delay_with(|d| d.enter(0.18).exit(0.10))`** delays hover enter and exit transitions so moving the cursor quickly across a toolbar does not flicker states.
- **`.on_pointer_enter(cb)` / `.on_pointer_leave(cb)`** fire focused callbacks specifically on pointer entry or exit when you do not need a shared boolean state.
- **`.on_hover_position(|pos: Option<Point>| ...)`** streams the pointer's local coordinates while inside the view, and fires with `None` as soon as the pointer leaves.

### Core Pointer & Hover Modifiers

| Option | Type | Description |
| --- | --- | --- |
| `.on_press(cb)` | `impl FnMut(&PressEvent)` | Runs on a primary click, or on Space/Enter when focused. On a control it runs after the control's own action, also for a press from assistive technology. PressEvent says which of these it was, with modifiers and count. |
| `.on_click(cb) / .on_double_click(cb)` | `impl FnMut(&ClickEvent)` | Fires on primary click or double-click with local/window coordinates, PointerButton, Modifiers, and click_count. |
| `.on_click_with(cb, opts)` | `impl FnMut(&ClickEvent), FnOnce(ClickOptions) -> ClickOptions` | Matches a specific pointer button or click count (for example middle-click or triple-click). |
| `.hovered(binding) / .on_hover_change(cb) / .on_pointer_enter / .on_pointer_leave` | `impl IntoBinding<bool> / impl FnMut(bool) / impl FnMut()` | Keeps a boolean state synchronized with hover status, or runs callbacks on pointer enter and leave. |
| `.hover_delay(delay) / .hover_delay_with(\|d\| ...)` | `HoverDelay` | Debounces hover enter and exit transitions so quick pointer sweeps do not flicker. |
| `.with_handler(make)` | `impl Fn() -> H (H: EventHandler)` | Attaches a custom low-level EventHandler implementation directly to the view. |
| `.on_hover_position(cb)` | `impl FnMut(Option<Point>)` | Reports the local pointer position while hovering and None when the pointer exits. |
| `.pointer_style(style)` | `impl IntoProp<PointerStyle>` | Sets the OS cursor while hovered (.automatic, .arrow, .pointer, .text, .crosshair, .move, .resize_horizontal, .resize_vertical, .not_allowed). |
| `.disabled(cond) / .allows_hit_testing(cond)` | `impl IntoProp<bool> / bool` | Disables controls and dims them with disabled styling, or makes a view transparent to pointer hit testing. |

## Event Bubbling, Capture & Hit Testing

Pointer and scroll events travel through the view tree in two phases:

1. **Capture phase (top down):** Ancestors with `.on_pointer_capture` or `.on_scroll_capture` see the event first, from the window root down toward the hit-tested target.
2. **Bubble phase (bottom up):** The deepest hit-tested view runs `.on_pointer` or `.on_scroll`, then the event bubbles up through each parent until a handler returns `true`.

Returning `true` consumes the event and stops further propagation. Returning `false` lets outer handlers inspect it too.

```rust
elg! {
    Canvas(move |ctx| {
        let size = ctx.size();
        draw_scrub_bar(ctx, size, progress.get());
    })
    .frame(width: 280, height: 32)
    .pointer_style(.resize_horizontal)
    .on_pointer(move |event| {
        match event.kind {
            PointerKind::Down | PointerKind::Move if event.button == PointerButton::Left => {
                let ratio = (event.location.x / 280.0).clamp(0.0, 1.0);
                progress.set(ratio);
                true
            }
            _ => false,
        }
    })
    .on_scroll(move |event| {
        if event.modifiers.alt {
            let next = (progress.get() + event.dy * 0.002).clamp(0.0, 1.0);
            progress.set(next);
            return true;
        }
        false
    })
}
```

> **WARNING: Keep overlays out of the hit-test path when decorative**
> A full-bleed badge, watermark, or gradient scrim layered in a `ZStack` will intercept clicks meant for controls underneath unless you attach `.allows_hit_testing(false)` to the decorative layer. Use `.disabled(true)` when a control should remain visible and block interaction, and `.allows_hit_testing(false)` when events should pass straight through to views behind it.

## Gestures: Drag, Long Press, Pinch & Rotate

When you need more than raw press-and-move coordinates, use Elegance's gesture system. Every gesture has a quick shorthand modifier on `EventExt` (`.on_drag`, `.on_long_press`, `.on_magnify`, `.on_rotate`, `.on_two_finger_double_tap`) and a configurable recognizer passed to `.recognize(...)` or `.recognize_with(...)`.

### Draggable Cards with `DragGesture`

`DragGesture` tracks the starting point, cumulative `translation`, instantaneous `velocity`, and gesture lifecycle (`on_began`, `on_changed`, `on_ended`, `on_cancelled`). Setting a `minimum_distance` prevents tiny accidental cursor movements during a click from starting a drag.

```rust
use eleganceui::prelude::*;

#[component]
fn SpringTile() -> impl IntoView {
    let offset = State::new(Point::default());
    let dragging = State::new(false);

    let drag = DragGesture::new()
        .minimum_distance(4.0)
        .on_began(move |_event| dragging.set(true))
        .on_changed(move |event| {
            offset.set(event.translation);
        })
        .on_ended(move |_event| {
            dragging.set(false);
            with_animation(Animation::spring(0.35, 0.8), move || {
                offset.set(Point::default());
            });
        })
        .on_cancelled(move || {
            dragging.set(false);
            offset.set(Point::default());
        });

    elg! {
        RoundedRectangle(14)
            .fill(move || if dragging.get() { ThemeColor::Accent } else { ThemeColor::Surface })
            .frame(110, 110)
            .offset(move || offset.get().x, move || offset.get().y)
            .pointer_style(.move)
            .recognize(drag)
    }
}
```

Use `.axis(DragAxis::Horizontal)` or `.axis(DragAxis::Vertical)` on `DragGesture` when building sliders, swipe-to-dismiss rows, or splitters inside a `ScrollView` so perpendicular scrolling still wins cleanly.

### Long Press, Pinch Zoom & Rotation

For trackpad and touch gestures, `MagnifyGesture` and `RotateGesture` expose full `on_began` / `on_changed` / `on_ended` / `on_cancelled` callbacks, while `.on_magnify`, `.on_rotate`, and `.on_two_finger_double_tap` provide one-line bindings:

```rust
let zoom = State::new(1.0_f32);
let angle = State::new(0.0_f32);

let long_press = LongPressGesture::with_options(
    move || open_quick_actions(),
    LongPressOptions {
        duration: 0.45,
        maximum_distance: 8.0,
        button: PointerButton::Left,
        pressing: None,
    },
);

elg! {
    Image(asset!("images/map.png"))
        .scale_effect(move || zoom.get())
        .rotation_effect(move || angle.get())
        .on_magnify(move |event| {
            zoom.set((zoom.get() * event.delta).clamp(0.5, 4.0));
        })
        .on_rotate(move |event| {
            angle.set(angle.get() + event.delta);
        })
        .on_two_finger_double_tap(move |_point| {
            zoom.set(1.0);
            angle.set(0.0);
        })
        .recognize(long_press)
}
```

### Resolving Competing Gestures (`GesturePriority`)

When a parent container and a child view both attach gestures (for example a swipeable drawer containing a draggable slider), `.recognize_with` lets you set priority or opt into simultaneous recognition:

```rust
elg! {
    // DrawerContent derives EventExt
    DrawerContent()
        .recognize_with(edge_drag, |opts| {
            opts.priority(GesturePriority::High).simultaneous(false)
        })
}
```

- **`GesturePriority::Normal`** (default): Child gestures take precedence over parent gestures.
- **`GesturePriority::High`**: The ancestor's gesture gets first claim before child gestures can recognize.
- **`.simultaneous(true)`**: Allows this gesture to run alongside competing recognizers (for example simultaneous pinch-to-zoom and two-finger rotation).

> **TIP: Moving elements vs. hit testing**
> Elegance distinguishes between an element's layout target frame and its currently drawn frame during animations. Pointer hit testing always evaluates against the drawn frame, so a card mid-spring still responds accurately under the cursor.

## Next Steps

- Wire keyboard actions and configurable shortcuts in [Keyboard, Shortcuts & Keymaps](keyboard-and-keymaps.md).
- Carry typed payloads between views or accept OS files in [Drag-and-Drop](drag-and-drop.md).
- Browse every input modifier in the [Modifiers Reference](../../reference/modifiers.md).

### Pointer & Gesture APIs

- [`EventExt`](../../reference/modifiers.md) (trait): The family of click, hover, pointer, scroll, gesture, cursor style, and disabled modifiers.
- [`DragGesture`](../../reference/events-a11y.md) (struct): Configurable drag recognizer with minimum distance, axis locking, velocity, and phases.
- [`LongPressGesture`](../../reference/events-a11y.md) (struct): Press-and-hold recognizer with configurable duration and movement tolerance.
- [`MagnifyGesture`](../../reference/events-a11y.md) (type): Phased pinch-to-zoom gesture recognizer.
- [`RotateGesture`](../../reference/events-a11y.md) (type): Phased two-finger rotation gesture recognizer.
- [`GesturePriority`](../../reference/events-a11y.md) (enum): Controls whether parent or child gesture recognizers claim an interaction first.
- [`PointerStyle`](../../reference/events-a11y.md) (enum): Native mouse cursor shapes applied while hovering a view.
