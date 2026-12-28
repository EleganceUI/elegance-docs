# Keyframes, Phases & Hero Transitions

> Choreograph multi-track KeyframeTimelines, sample custom ValueTimelines, cycle states with PhaseAnimator, drive frame-clock TimelineViews, and connect views across the tree with matched_geometry.

When a single A-to-B curve is not expressive enough (for example a squash-and-stretch bounce, a multi-beat error shake, a continuous clock, or an active tab indicator gliding across siblings), Elegance provides four purpose-built motion primitives:

- **`KeyframeTimeline`:** Parallel per-property keyframe tracks evaluated on the frame clock.
- **`PhaseAnimator`:** Discrete multi-step state loops with per-phase curves and dwell times.
- **`TimelineView`:** Direct display-frame or periodic time callbacks for procedural visuals and clocks.
- **`Namespace` + `.matched_geometry`:** Shared-element hero transitions across separate branches of the view tree.

## Live Demo: Implicit & Keyframe Animations

> **Live Example: Animations** (`cargo run -p eleganceui-examples --example animation`): Implicit repeating motion alongside bouncing, pulsing, and tap-to-shake multi-track keyframe timelines.

## Multi-Track Keyframes (`KeyframeTimeline` & `KeyframeTrack`)

Compose parallel `KeyframeTrack` blocks inside `elg! { KeyframeTimeline { ... } }`. Each track targets one `KeyframeProperty` and strings together duration-based segments (`LinearKeyframe`, `CubicKeyframe`, `SpringKeyframe`, or instantaneous `MoveKeyframe`), carrying velocity cleanly from one segment to the next:

```rust
let bounce = elg! {
    KeyframeTimeline {
        KeyframeTrack(.offset_y) {
            LinearKeyframe(0.0, duration: 0.08)
            SpringKeyframe(-28.0, duration: 0.36, spring: .bouncy)
            SpringKeyframe(0.0, duration: 0.44, spring: .smooth)
        }
        KeyframeTrack(.scale_y) {
            SpringKeyframe(0.86, duration: 0.1, spring: .snappy)
            SpringKeyframe(1.14, duration: 0.28, spring: .bouncy)
            SpringKeyframe(1.0, duration: 0.42, spring: .smooth)
        }
        KeyframeTrack(.rotation) {
            CubicKeyframe(-6.0, duration: 0.26)
            CubicKeyframe(6.0, duration: 0.26)
            CubicKeyframe(0.0, duration: 0.36)
        }
    }
};

elg! {
    RoundedRectangle(16.0)
        .fill(.accent)
        .frame(84, 84)
        .keyframe_animator(bounce, repeating: true, anchor: .bottom)
}
```

Notice `anchor: .bottom` above: anchoring the squash-and-stretch to the bottom edge makes the card compress against the floor before launching upward.

### Playback Modes (`KeyframeAnimatorExt`)

Attach any `KeyframeTimeline` with the playback mode that fits your interaction:

- **`.keyframe_animator(timeline, ...)` / `.keyframe_animator_with(timeline, |o| ...)`:** Starts automatically on mount. Supports `repeating: true`, `repeat_count: n`, `autoreverses: true`, `delay: secs`, and `anchor: UnitPoint`.
- **`.keyframe_animator_on(timeline, trigger, ...)` / `.keyframe_animator_on_with(timeline, trigger, |o| ...)`:** Replays from time `0.0` each time a `State` or `Binding` changes. Ideal for shaking an invalid password field or popping a "Like" icon on click.
- **`.keyframe_animator_when(timeline, active, ...)` / `.keyframe_animator_when_with(timeline, active, |o| ...)`:** Plays while a reactive `bool` is `true` and returns cleanly to neutral values when `false`.

```rust
let mut invalid_attempts = State::new(0_i32);

let shake = elg! {
    KeyframeTimeline {
        KeyframeTrack(.offset_x) {
            SpringKeyframe(-14.0, duration: 0.07, spring: .snappy)
            SpringKeyframe(14.0, duration: 0.07, spring: .snappy)
            SpringKeyframe(-8.0, duration: 0.07, spring: .snappy)
            SpringKeyframe(0.0, duration: 0.12, spring: .smooth)
        }
        KeyframeTrack(.skew_x) {
            LinearKeyframe(-8.0, duration: 0.07)
            LinearKeyframe(8.0, duration: 0.07)
            LinearKeyframe(0.0, duration: 0.19)
        }
    }
};

elg! {
    Button("Submit", move || invalid_attempts += 1)
        .keyframe_animator_on(shake, invalid_attempts)
}
```

### Keyframe Segments, Springs & Tracks

| Option | Type | Description |
| --- | --- | --- |
| `LinearKeyframe(target, duration: secs)` | `Number, Number` | Interpolates linearly to target over duration seconds. |
| `CubicKeyframe(target, duration: secs)` | `Number, Number` | Catmull-Rom cubic spline passing smoothly through neighboring keyframes with continuous velocity. |
| `SpringKeyframe(target, duration: secs, spring: ...)` | `Number, Number, Spring` | Damped spring toward target. Built-in Spring presets: .smooth, .snappy, .bouncy, or Spring::new(response, damping). |
| `MoveKeyframe(target)` | `Number` | Jumps immediately to target with zero elapsed duration. |
| `KeyframeTrack(.property)` | `KeyframeProperty` | Targets .opacity, .offset_x, .offset_y, .scale, .scale_x, .scale_y, .rotation, .skew_x, .skew_y, or .blur. |

### Sampling Custom Types with `ValueTimeline<T>`

When animating custom geometry inside a `Canvas` (such as a `Point`, `Color`, or `Transform2D`), build a generic `ValueTimeline<T>` for any `T: Interpolate` and sample it with `.value(elapsed)`:

```rust
let path_motion = ValueTimeline::new(Point::new(0.0, 0.0))
    .cubic(Point::new(120.0, -40.0), 0.45)
    .spring(Point::new(240.0, 0.0), 0.55, Spring::bouncy());

let pos_at_half = path_motion.value(0.5);
```

## Discrete Multi-Step Loops (`PhaseAnimator`)

When an animation steps through named visual states (for example idle, charging, and launching) where multiple styling properties change together at each step, `PhaseAnimator` is often cleaner than hand-authoring separate numeric tracks.

Pass an iterable of phases and a builder receiving a reactive `Signal<P>`:

```rust
#[derive(Clone, Copy, PartialEq)]
enum PulsePhase {
    Rest,
    Expand,
    Glow,
}

elg! {
    PhaseAnimator(
        [PulsePhase::Rest, PulsePhase::Expand, PulsePhase::Glow],
        animation_for: |phase: &PulsePhase| match phase {
            PulsePhase::Expand => Animation::spring(0.35, 0.68),
            _ => Animation::smooth(0.45),
        },
        dwell: 0.5,
        repeating: true,
    ) { phase in
        Circle()
            .fill(move || match phase.get() {
                PulsePhase::Glow => Color::hex(0x38BDF8),
                _ => Color::hex(0x6366F1),
            })
            .frame(52, 52)
            .scale_effect(move || match phase.get() {
                PulsePhase::Rest => 1.0,
                PulsePhase::Expand => 1.18,
                PulsePhase::Glow => 1.08,
            })
            .opacity(move || if phase.get() == PulsePhase::Glow { 0.75 } else { 1.0 })
    }
}
```

Use `.trigger(state)` on `PhaseAnimator` to run through the phase list once whenever a trigger value changes, or `.paused(bool)` / `.active(bool)` to pause and resume cleanly.

## Frame-Clock & Periodic Views (`TimelineView`)

For live clocks, audio spectrums, or procedural `Canvas` scenes driven directly by elapsed time, wrap your content in `TimelineView`:

- `TimelineView::animation(|ctx| ...)` evaluates on every display frame while mounted and unpaused.
- `TimelineView::periodic(1.0, |ctx| ...)` wakes on a fixed interval (in seconds), avoiding unnecessary redraws for second-ticking clocks or countdowns.

Inside the closure, `TimelineContext` provides `ctx.time()`, `ctx.elapsed()`, `ctx.delta()`, `ctx.tick()`, and `ctx.is_paused()`. Always pair continuous animations with a `.reduced_motion(ReducedMotionPolicy::...)` policy (`PauseAnimation`, `PauseAll`, `Periodic(secs)`, or `RunNormally`):

```rust
elg! {
    TimelineView(
        TimelineSchedule::periodic(1.0).reduced_motion(ReducedMotionPolicy::RunNormally),
    ) { ctx in
        Text(move || format!("Elapsed: {:.0}s", ctx.elapsed()))
            .font(Font::mono(16.0, .semibold))
            .monospaced_digits()
    }
}
```

## Shared-Element Hero Transitions (`Namespace` & `.matched_geometry`)

To animate a single visual element smoothly from one location in the view tree to another (such as an active tab pill, a selected filter chip, or a thumbnail expanding into a header), create a shared `Namespace` and tag both views with `.matched_geometry(id, namespace)`:

```rust
#[component]
fn PillTab(label: String, index: usize, selected: State<usize>, pill: Namespace) -> impl IntoView {
    elg! {
        Text(label)
            .font(Font::platform(14.0, .semibold))
            .foreground_style(move || {
                if selected.get() == index { ThemeColor::OnAccent } else { ThemeColor::Secondary }
            })
            .padding(horizontal: 14, vertical: 8)
            .background_view(elg! {
                ZStack {
                    if selected.get() == index {
                        RoundedRectangle(8)
                            .fill(.accent)
                            .matched_geometry("tab-pill", pill)
                    }
                }
            })
            .on_click(move |_| {
                with_animation(Animation::spring(0.32, 0.84), move || selected.set(index));
            })
    }
}

#[component]
fn PillTabs() -> impl IntoView {
    let pill = Namespace::new();
    let selected = State::new(0_usize);

    elg! {
        HStack(spacing: 6) {
            PillTab(label: "Overview", index: 0_usize, selected: selected, pill: pill.clone())
            PillTab(label: "Activity", index: 1_usize, selected: selected, pill: pill.clone())
            PillTab(label: "Settings", index: 2_usize, selected: selected, pill: pill)
        }
        .padding(4)
        .background_in(.surface, RoundedRectangle(12))
    }
}
```

For finer control, use `.matched_geometry_with(id, namespace, |o| ...)` to match only `MatchedGeometryProperties::Position` or `MatchedGeometryProperties::Size` instead of the full `Frame`, adjust the `anchor`, or designate the layout authority with `is_source(bool)`.

> **WARNING: Keep Namespace stable across re-renders and wrap swaps in with_animation**
> Two common gotchas with `.matched_geometry`: first, construct `Namespace::new()` inside component state (or once outside the changing branch) so both the outgoing and incoming views reference the exact same namespace ID. Second, mutate the state that swaps views inside `with_animation(...)`; without an active animation transaction, the new view snaps straight to its destination.

> **Live Example: Motion** (`cargo run -p eleganceui-examples --example motion`): Switch the span to see the highlight travel, and press Launch to run the phases once.

The [`motion` example](https://github.com/EleganceUI/elegance/blob/main/examples/motion.rs) uses all three together: `.matched_geometry` for the tabs, `PhaseAnimator` with a `.trigger(...)` for the rocket, and a `TimelineView` that draws the dial in a `Canvas` and slows to one step a second when the system asks for less motion.

### Keyframe, Phase & Hero APIs

- [`KeyframeTimeline`](../../reference/animation.md) (struct): Parallel per-property keyframe tracks evaluated on the frame clock.
- [`KeyframeTrack`](../../reference/events-a11y.md) (struct): Sequential track of Linear, Cubic, Spring, and Move keyframes for one property.
- [`Spring`](../../reference/animation.md) (struct): Damped spring presets (.smooth, .snappy, .bouncy) and custom Spring::new(response, damping).
- [`KeyframeAnimatorExt`](../../reference/modifiers.md) (trait): Modifiers .keyframe_animator, .keyframe_animator_on, and .keyframe_animator_when.
- [`ValueTimeline`](../../reference/animation.md) (struct): Generic keyframe timeline sampling custom Interpolate types.
- [`PhaseAnimator`](../../reference/animation.md) (struct): Cycles a view through discrete phases with per-phase curves and dwell times.
- [`TimelineView`](../../reference/animation.md) (struct): Drives frame-rate or periodic time-based views with reduced-motion policies.
- [`Namespace`](../../reference/animation.md) (struct): Shared identifier scope connecting matched_geometry hero views.
- [`MatchedGeometryExt`](../../reference/modifiers.md) (trait): Provides .matched_geometry and .matched_geometry_with hero transitions.
