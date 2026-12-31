# Implicit & Explicit Animations

> Drive interruptible GPU motion with Animation curves and springs, implicit .animation modifiers, explicit with_animation transactions, layout animations, mount/unmount Transitions, and reduced motion.

Elegance drives animations directly on the display frame clock without re-running your view builders every frame. Opacity, offsets, rotations, scales, skews, blur radii, colors, and layout frames interpolate smoothly on the GPU, retarget without snapping when interrupted mid-flight, and drop back to zero idle power the instant all active motion settles.

## Choosing Between `.animation` and `with_animation`

Elegance offers two ways to trigger motion, and picking the right one makes animations predictable and easy to maintain:

- **Implicit `.animation(curve, watching)`:** Attach directly to a view when that view should always animate whenever a specific reactive value changes, regardless of who mutated the state.
- **Explicit `with_animation(curve, || ...)`:** Wrap a state mutation in an event handler when a single user action (like clicking Expand, deleting a row, or switching tabs) should coordinate multiple layout changes, transitions, and property updates together on one shared curve.

### Implicit Animations (`.animation`)

Place `.animation(curve, watching)` below the visual modifiers it should animate. Whenever `watching` changes, Elegance interpolates changes to those modifiers along `curve`:

```rust
let expanded = State::new(false);

elg! {
    VStack(spacing: 16) {
        RoundedRectangle(14)
            .fill(move || {
                if expanded.get() {
                    Color::hex(0x3B82F6)
                } else {
                    Color::hex(0x64748B)
                }
            })
            .frame(width: 96, height: 96)
            .scale_effect(move || if expanded.get() { 1.2 } else { 1.0 })
            .rotation_effect(move || if expanded.get() { 12.0 } else { 0.0 })
            .animation(Animation::spring(0.45, 0.78), expanded)

        Button("Toggle", move || expanded.toggle())
    }
}
```

### Explicit Transactions (`with_animation`)

When you want state changes to animate layout shifts, list insertions/removals, or matched-geometry hero transitions, wrap the mutation in `with_animation`:

```rust
let details_open = State::new(false);

elg! {
    VStack(alignment: .leading, spacing: 12) {
        Button(
            Text(move || if details_open.get() { "Hide Details" } else { "Show Details" }.to_string()),
            move || {
                with_animation(Animation::spring(0.38, 0.86), move || {
                    details_open.toggle();
                });
            },
        )

        if details_open.get() {
            Text("Additional configuration options appear smoothly without snapping.")
                .padding(12)
                .background_in(.surface, RoundedRectangle(10))
                .transition(Transition::opacity().combined(Transition::offset(0.0, -8.0)))
        }
    }
}
```

### What Follows `with_animation`

| Follows the animation | Changes at once |
|---|---|
| Position and size, whatever changed them: a frame, padding, the `spacing` of a stack, an aspect ratio, a row that came before | The content and the font of a `Text` |
| Colors and gradients, opacity, offset, scale, rotation, blur, shadows, corner radii, border widths | What a `Canvas` draws |
| The value of a `Slider` or `Progress`, the chosen segment of a segmented `Picker` | The page of a `TabView` |
| Views that come and go, including the rows of `LazyVStack` and `LazyHStack` | |
| Scrolling with a `ScrollPosition` | |

Popovers, menus, tooltips, and sheets come and go with a motion of their own.

> **WARNING: Modifier order matters for .animation(...)**
> `.animation(curve, watching)` only animates visual modifiers attached **above** it in the chain. If you put `.scale_effect(...)` after `.animation(...)`, the scale change will snap immediately instead of interpolating. Put `.animation(...)` at the bottom of the modifiers you want animated.

## Built-In Curves, Springs, and Combinators

Springs are usually the best default for interactive UI because they inherit velocity when a user interrupts or reverses a gesture mid-flight. Use easing curves when you need an exact duration (like a 0.25-second fade or repeating ambient loop).

### Animation Constructors & Combinators

| Option | Type | Description |
| --- | --- | --- |
| `Animation::spring(response, damping)` | `f64, f64` | Physically based spring preserving velocity across interruptions. Response is approximate settling time in seconds; damping 1.0 settles without bounce, while 0.65 to 0.85 adds lively overshoot. |
| `Animation::smooth(response)` | `f64 (seconds)` | Critically damped, bounce-free spring tuned for clean panel reveals and layout rearrangements. |
| `Animation::ease_in / ease_out / ease_in_out(duration)` | `f64 (seconds)` | Standard cubic easing curves for smooth acceleration and deceleration over a fixed duration. |
| `Animation::linear(duration)` | `f64 (seconds)` | Constant-speed interpolation suited for continuous rotations, progress indicators, and marquees. |
| `Animation::timing_curve(x1, y1, x2, y2, duration)` | `f64 x 5` | Custom cubic Bezier curve with control points (x1, y1) and (x2, y2). |
| `Animation::custom(\|t\| ..., duration)` | `Fn(f64) -> f64, f64` | Arbitrary easing function mapping normalized time t in 0.0..=1.0 to progress. |
| `.delay(secs) / .repeat_count(n, rev) / .repeat_forever(rev)` | `f64 / i32, bool` | Delays the start of an animation or repeats it a fixed number of times or indefinitely, optionally autoreversing. |

## Layout Animations (`.animates_layout`)

Layout changes (adding an item to a stack, changing padding, or resizing a panel) glide when the state behind them changes inside `with_animation`, and apply at once otherwise:

```rust
let wide = State::new(false);

elg! {
    VStack(spacing: 12) {
        RoundedRectangle(12)
            .fill(.accent)
            .frame(width: move || if wide.get() { 260.0 } else { 110.0 }, height: 48)

        Button("Resize", move || {
            with_animation(Animation::spring(0.4, 0.82), move || wide.toggle());
        })
    }
}
```

Use `.animates_layout(false)` (`AnimationExt`) on a view that should go straight to its new frame, along with everything inside it, such as a text editor beside a panel that slides open.

During a layout animation, Elegance tracks two frames for every element: its **target frame** (used by layout) and its **drawn frame** (interpolated each tick). Both painting and pointer hit testing use the drawn frame, so clicking a moving card always hits where it actually appears on screen.

## Mount & Unmount Transitions (`.transition`)

When a view enters or leaves the tree inside an `if` branch or a `ForEach` list during a `with_animation(...)` transaction, it fades. Attach `.transition(...)` to define another entrance and exit animation. This works the same in `VStack`, `HStack`, `LazyVStack`, and `LazyHStack`.

Elegance keeps exiting elements mounted under their parent until the exit finishes, skips them during layout so remaining siblings slide smoothly into place, and disposes their reactive scope once the animation completes.

```rust
#[component]
fn TaskRow(id: i32, title: String, items: State<Vec<(i32, &'static str)>>) -> impl IntoView {
    elg! {
        HStack {
            Text(title)
            Spacer()
            Button("Done", move || {
                with_animation(Animation::smooth(0.28), move || {
                    items.update(|list| list.retain(|entry| entry.0 != id));
                });
            })
            .style(PlainButtonStyle)
        }
        .padding(10)
        .background_in(.surface, RoundedRectangle(8))
    }
}

let items = State::new(vec![(1, "Draft spec"), (2, "Review PR"), (3, "Ship release")]);

let row_transition = Transition::asymmetric(
    Transition::opacity().combined(Transition::offset(0.0, -10.0)),
    Transition::opacity().combined(Transition::scale(0.92, Alignment::CENTER)),
);

elg! {
    VStack(alignment: .leading, spacing: 8) {
        ForEach(items, id: |item| item.0) { item in
            TaskRow(id: item.0, title: item.1, items: items)
                .transition(row_transition.clone())
        }
    }
}
```

Available `Transition` constructors:
- `Transition::opacity()`: fades alpha between `0.0` and `1.0`.
- `Transition::scale(from, anchor)`: scales from `from` around `anchor` (for example `Alignment::CENTER`).
- `Transition::offset(x, y)`: translates by fixed point offsets.
- `Transition::slide()` / `Transition::slide_to(edges)`: slides in or out across the element's own size along an edge.
- `Transition::page_slide()`: slides in from the trailing edge over the view that goes, which moves a little and dims. Use `.reversed()` of it on the way back. A [router](../navigation/url-routing.md#animate-page-changes) does that by itself.
- `Transition::asymmetric(insertion, removal)` and `.combined(other)`: build compound or distinct enter/exit motions.

### Transitions of Your Own

Say how the view looks while it is away, and Elegance animates it from there and back:

```rust
elg! {
    if shown.get() {
        Card()
            .transition(opacity: 0, rotation: -8, blur: 6, anchor: .bottom_leading)
    }
}
```

| Option | While it is away, the view is |
| --- | --- |
| `opacity`, `blur`, `brightness` | see-through, blurred by a radius in points, darker (below 0) or brighter |
| `scale`, `scale_x`, `scale_y` | larger or smaller, by a factor |
| `rotation` | turned clockwise, in degrees |
| `x`, `y` | moved, in points |
| `slide_x`, `slide_y`, `slide_to` | moved by a share of its own size, or by all of it past an edge |
| `anchor` | scaled and turned around this point, and not around its center |
| `z_index` | in front of the views beside it, or behind them, until it is in place |

Where a transition is a value, make it with `Transition::new(|away| away.scale(0.9).blur(4))`. Two of them in `Transition::asymmetric` give a view another way out than in.

When one view takes the place of another, `z_index` says which is in front. One that goes with a `z_index` alone does not move, and is there until the other has come over it:

```rust
let covers = Transition::asymmetric(
    Transition::new(|away| away.slide_y(1)),
    Transition::new(|away| away.z_index(-1)),
);
```

## Respecting Reduced Motion & Overscroll Physics

Elegance automatically reads the operating system's Reduced Motion accessibility setting. When reduced motion is active, spatial transitions, also your own, automatically degrade into gentle opacity fades (`Transition::reduced()`) and bouncy curves simplify (`Animation::reduced()`). Call `reduced_motion_active()` whenever custom procedural animations or gestures need to check the current reduced-motion state directly.

You can override reduced motion for a preview or test subtree with `.reduced_motion(true)` (`EnvironmentExt`), or opt a critical non-vestibular indicator out via `Animation::linear(1.0).ignores_reduced_motion(true)`.

For custom drag physics and overscroll interactions (such as pull-to-refresh or rubber-banding custom canvases), `rubber_band(offset, min, max, dimension)` damps coordinates smoothly past a boundary and `unrubber_band(visual, min, max, dimension)` recovers the linear offset.

Ready for multi-stage choreographies, phase loops, frame-clock scenes, and shared-element hero transitions? Continue to [Keyframes, Phases & Hero Transitions](keyframes-phases-and-hero.md).

### Animation & Transition APIs

- [`Animation`](../../reference/animation.md) (struct): Timing curve or spring physics with delay, repeat, and reduced-motion support.
- [`with_animation`](../../reference/animation.md) (fn): Runs state mutations inside an explicit animation transaction.
- [`AnimationExt`](../../reference/modifiers.md) (trait): The family with .animation(curve, watching) for visual modifiers and .animates_layout(false) to keep frames from gliding.
- [`Transition`](../../reference/animation.md) (struct): Composable mount/unmount entrance and exit effects.
- [`Pose`](../../reference/animation.md) (struct): How a view looks while it is away: what a transition of your own is made of.
- [`Placement`](../../reference/modifiers.md) (trait): Has .transition(...), which every view and component can take in a condition or a list.
