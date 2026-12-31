# Elegance API Reference: Animation & Transitions

> Frame clock curves, spring physics, explicit animation transactions, and mount/unmount transitions.
> 42 public symbols.

## Animated

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Animated;` | **Crate:** `elg-animation`
- **Summary:** A value that is moving, or has moved, to a target.

```rust
pub struct Animated<T> { /* private fields */ }
```

**Methods:**
- `pub fn new(value: T) -> Self` - A value at rest at `value`.
- `pub fn set(&mut self, value: T, animation: Option<&Animation>)` - Moves to `value`: at once when `animation` is `None`, otherwise from wherever the value is now, starting at the current frame time.
- `pub fn retarget(&mut self, value: T)` - Moves on to `value` instead, for a target that is known better on the way: a value that is moving goes on from where it is and arrives when it would have, and one at rest is there at once. A spring that is about to pass its target starts again from where it is, and passes `value` by no more than it would have.
- `pub fn current(&self) -> T` - The value at the current frame time.
- `pub fn target(&self) -> &T` - The value it is moving to.
- `pub fn animating(&self) -> bool` - Whether it is still moving.
- `pub fn translate(&mut self, x: f32, y: f32)` - Moves the start and the target by `x` and `y`, for what is laid out elsewhere and is to be seen where it was.
- `pub fn shift(&mut self, delta: T)` - Moves the start and the target by `delta`, so a view that scrolled its content keeps its place in an animation that is under way.

## Animation

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Animation;` | **Crate:** `elg-animation`
- **Summary:** A description of how a value moves from where it is to where it is going.

```rust
pub struct Animation { /* private fields */ }
```

**Methods:**
- `pub fn linear(duration: f64) -> Self` - Constant speed over `duration` seconds.
- `pub fn ease_in(duration: f64) -> Self` - Starts slowly, over `duration` seconds.
- `pub fn ease_out(duration: f64) -> Self` - Ends slowly, over `duration` seconds.
- `pub fn ease_in_out(duration: f64) -> Self` - Starts and ends slowly, over `duration` seconds.
- `pub fn spring(response: f64, damping: f64) -> Self` - A damped spring. `response` is the period of its undamped swing in seconds; a `damping` of 1 settles without overshoot, less overshoots. Both are clamped to sensible finite ranges, and a non-finite response or damping becomes 0.5 or 0.825.
- `pub fn smooth(response: f64) -> Self` - A spring that settles without overshoot, with the given response.
- `pub fn custom(curve: impl Fn(f64) -> f64 + 'static, duration: f64) -> Self` - Maps the fraction of `duration` elapsed to progress with `curve`. A result that is not finite is replaced by the fraction itself.
- `pub fn timing_curve(x1: f64, y1: f64, x2: f64, y2: f64, duration: f64) -> Self` - A cubic Bézier timing curve, like CSS `cubic-bezier`. The x values are limited to 0..=1. If any value is not finite the curve is linear.
- `pub fn delay(self, seconds: f64) -> Self` - Waits `seconds` before starting. Delays add up; a delay that is not finite (or would overflow) counts as zero.
- `pub fn repeat_count(self, count: i32, autoreverses: bool) -> Self` - Plays `count` times (at least once), running backwards on every second play when `autoreverses` is set.
- `pub fn repeat_forever(self, autoreverses: bool) -> Self` - Plays until the animation is replaced, running backwards on every second play when `autoreverses` is set.
- `pub fn ignores_reduced_motion(self, ignore: bool) -> Self` - Opts this animation out of automatic reduced-motion adaptation when `ignore` is true.
- `pub fn respects_reduced_motion(&self) -> bool` - Whether this animation should be shortened or replaced when reduced motion is enabled.
- `pub fn reduced(&self) -> Self` - A subtle, shortened form of this animation for reduced-motion environments: no delay, single play, and a gentle ease-out capped at `REDUCED_MOTION_DURATION`. Animations that opted out via `ignores_reduced_motion` are returned as-is.
- `pub fn progress(&self, seconds: f64) -> f64` - How far along the animation is `seconds` after it started: 0 at the start, 1 once it is done. Springs can overshoot 1, and a repeating animation runs backwards on every second play when it autoreverses. Panics if a custom curve does.
- `pub fn finished(&self, seconds: f64) -> bool` - Whether the animation is over `seconds` after it started. Never true for one that repeats forever.
- `pub fn total_duration(&self) -> f64` - Total duration in seconds, including delay and finite repeats, or `f64::INFINITY` for an animation that repeats forever.

## AnimationValue

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::AnimationValue;` | **Crate:** `elg-ui`
- **Summary:** What an animation modifier watches: a state, a binding or a function of values.

```rust
pub trait AnimationValue: 'static
```

**Methods:**
- `fn into_watcher(self) -> Box<dyn FnMut() -> bool>` - Reads the value, tracked, and says whether it is not what it was at the read before.

## DEFAULT_DECAY_RATE

- **Kind:** `constant` | **Import:** `use eleganceui::prelude::DEFAULT_DECAY_RATE;` | **Crate:** `elg-animation`
- **Summary:** Exponential deceleration rate (1/s), equivalent to ~0.998 per millisecond.

```rust
pub const DEFAULT_DECAY_RATE: f64 = 2.0;
```

## ImplicitAnimation

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ImplicitAnimation;` | **Crate:** `elg-animation`
- **Summary:** The animation an .animation(...) modifier applies, and when it last fired.

```rust
pub struct ImplicitAnimation {
    pub animation: Animation,
    /* private fields */
}
```

**Fields:**
- `animation: Animation`: The animation to apply while fired.

**Methods:**
- `pub fn new(animation: Animation) -> Self` - An implicit animation that has not fired.
- `pub fn fire(&self)` - Marks it as fired in the current update.
- `pub fn fired(&self) -> bool` - Whether it fired in the current update.

## Interpolate

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::Interpolate;` | **Crate:** `elg-animation`
- **Summary:** A value that can be blended between two states.

```rust
pub trait Interpolate: Clone
```

**Methods:**
- `fn interpolate(&self, to: &Self, t: f64) -> Self` - The value `t` of the way from `self` to `to`. `t` may leave 0..=1 for springs.

## KeyframePlayback

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::KeyframePlayback;` | **Crate:** `elg-animation`
- **Summary:** Playback configuration for a KeyframeTimeline.

```rust
pub struct KeyframePlayback {
    pub delay: f64,
    pub plays: i32,
    pub autoreverses: bool,
}
```

**Fields:**
- `delay: f64`: Delay in seconds before playback begins.
- `plays: i32`: Number of plays; negative repeats forever.
- `autoreverses: bool`: When true, every second play runs backwards.

## KeyframeProperty

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::KeyframeProperty;` | **Crate:** `elg-animation`
- **Summary:** Which visual property of a view a PropertyTrack animates.

```rust
pub enum KeyframeProperty {
    Opacity,
    OffsetX,
    OffsetY,
    Scale,
    ScaleX,
    ScaleY,
    Rotation,
    SkewX,
    SkewY,
    Blur,
}
```

**Variants:**
- `Opacity`
- `OffsetX`
- `OffsetY`
- `Scale`
- `ScaleX`
- `ScaleY`
- `Rotation`
- `SkewX`
- `SkewY`
- `Blur`

**Methods:**
- `pub const fn neutral(self) -> f32` - Neutral starting value when a track does not specify an explicit initial value.

## KeyframeSegment

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::KeyframeSegment;` | **Crate:** `elg-animation`
- **Summary:** One sequential segment inside a keyframe track.

```rust
pub enum KeyframeSegment<T> {
    Linear { target: T, duration: f64 },
    Cubic { target: T, duration: f64 },
    Spring { target: T, duration: f64, spring: Spring },
    Move { target: T },
}
```

**Variants:**
- `Linear { target: T, duration: f64 }`: Linearly interpolates to `target` over `duration` seconds.
- `Cubic { target: T, duration: f64 }`: Smoothly interpolates to `target` over `duration` seconds using a cubic spline through neighboring keyframes.
- `Spring { target: T, duration: f64, spring: Spring }`: Moves toward `target` over `duration` seconds using damped spring physics, carrying velocity from the previous segment.
- `Move { target: T }`: Jumps immediately to `target` with zero duration.

**Methods:**
- `pub fn duration(&self) -> f64` - The duration of this segment in seconds (always finite and non-negative).
- `pub fn target(&self) -> &T` - The target value at the end of this segment.

## KeyframeTimeline

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::KeyframeTimeline;` | **Crate:** `elg-animation`
- **Summary:** A collection of parallel PropertyTracks that play together on one timeline.
- **`elg!` DSL:** `KeyframeTimeline { children... }`, `KeyframeTimeline()`

```rust
pub struct KeyframeTimeline { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self` - Creates an empty timeline with no tracks.
- `pub fn track(self, track: PropertyTrack) -> Self` - Adds a `PropertyTrack` to this timeline.
- `pub fn tracks(self, tracks: impl IntoIterator<Item = PropertyTrack>) -> Self` - Adds multiple `PropertyTrack`s to this timeline.
- `pub fn all_tracks(&self) -> &[PropertyTrack]` - The tracks in this timeline.
- `pub fn is_empty(&self) -> bool` - Whether the timeline has no tracks.
- `pub fn duration(&self) -> f64` - Total duration in seconds (the longest track's duration).
- `pub fn values(&self, time: f64) -> KeyframeValues` - Evaluates every track at `time` seconds (`0.0..=duration`). Tracks shorter than `time` hold their final value while longer tracks finish.
- `pub fn sample_playback( &self, elapsed: f64, playback: KeyframePlayback, ) -> (KeyframeValues, bool)` - Evaluates this timeline at `elapsed` seconds under `playback`, returning `(values, still_animating)`.

## KeyframeValues

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::KeyframeValues;` | **Crate:** `elg-animation`
- **Summary:** The combined visual values sampled from a KeyframeTimeline at a moment in time.

```rust
pub struct KeyframeValues {
    pub opacity: f32,
    pub offset_x: f32,
    pub offset_y: f32,
    pub scale_x: f32,
    pub scale_y: f32,
    pub rotation: f32,
    pub skew_x: f32,
    pub skew_y: f32,
    pub blur: f32,
}
```

**Fields:**
- `opacity: f32`
- `offset_x: f32`
- `offset_y: f32`
- `scale_x: f32`
- `scale_y: f32`
- `rotation: f32`
- `skew_x: f32`
- `skew_y: f32`
- `blur: f32`

**Methods:**
- `pub fn is_identity(&self) -> bool` - Whether every property is at its neutral identity value.

## MatchedGeometryOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MatchedGeometryOptions;` | **Crate:** `elg-ui`
- **Summary:** Configuration for AnimationExt::matched_geometry_with.

```rust
pub struct MatchedGeometryOptions {
    pub properties: MatchedGeometryProperties,
    pub anchor: UnitPoint,
    pub is_source: bool,
}
```

**Fields:**
- `properties: MatchedGeometryProperties`: Which geometry properties are matched (default `MatchedGeometryProperties::Frame`).
- `anchor: UnitPoint`: Reference point within the frame used when aligning mismatched sizes (default `UnitPoint::CENTER`).
- `is_source: bool`: Whether this view acts as a geometry source (`true`, default) or follows an active source (`false`).

**Methods:**
- `pub fn new() -> Self`
- `pub fn properties(self, properties: impl Into<MatchedGeometryProperties>) -> Self` - Sets which geometric properties are matched (`.frame`, `.position`, or `.size` in `elg!`).
- `pub fn anchor(self, anchor: impl Into<UnitPoint>) -> Self` - Sets the anchor point used when aligning frames of different sizes.
- `pub fn is_source(self, is_source: bool) -> Self` - Sets whether this view provides source geometry (`true`) or follows an active source (`false`).

## MatchedGeometryProperties

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::MatchedGeometryProperties;` | **Crate:** `elg-ui`
- **Summary:** Which geometric properties a matched-geometry transition synchronizes.

```rust
pub enum MatchedGeometryProperties {
    Frame,
    Position,
    Size,
}
```

**Variants:**
- `Frame`: Matches both position and size.
- `Position`: Matches only position, preserving the destination view's own size.
- `Size`: Matches only size, preserving the destination view's own position.

**Methods:**
- `pub fn matches_position(self) -> bool` - Whether position is matched.
- `pub fn matches_size(self) -> bool` - Whether size is matched.

## MIN_TIMELINE_INTERVAL

- **Kind:** `constant` | **Import:** `use eleganceui::prelude::MIN_TIMELINE_INTERVAL;` | **Crate:** `elg-animation`
- **Summary:** Shortest fixed interval accepted by TimelineSchedule::periodic and ReducedMotionPolicy::Periodic, in seconds (1 millisecond).

```rust
pub const MIN_TIMELINE_INTERVAL: f64 = 0.001;
```

## Namespace

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Namespace;` | **Crate:** `elg-ui`
- **Summary:** A scoped registry pairing views that participate in matched-geometry transitions.

```rust
pub struct Namespace { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self` - Creates a geometry namespace. Inside a component body, returns the same namespace across in-place updates.
- `pub fn id(&self) -> NamespaceId` - The unique identifier of this namespace.

## NamespaceId

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::NamespaceId;` | **Crate:** `elg-ui`
- **Summary:** Identifies a geometry matching Namespace.

```rust
pub struct NamespaceId(/* private */);
```

## PhaseAnimator

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PhaseAnimator;` | **Crate:** `elg-ui`
- **Summary:** Declaratively cycles through a sequence of phases, handing a reactive Signal<P> to its content closure and wrapping each phase transition in with_animation.
- **`elg!` DSL:** `PhaseAnimator(impl IntoIterator<Item = P>)`

```rust
pub struct PhaseAnimator<P: Clone + PartialEq + 'static> { /* private fields */ }
```

**Methods:**
- `pub fn new<V: IntoView>( phases: impl IntoIterator<Item = P>, content: impl Fn(Signal<P>) -> V + 'static, ) -> Self` - Creates a `PhaseAnimator` that cycles continuously through `phases` with a default `Animation::ease_in_out(0.35)` transition.
- `pub fn animation(self, animation: impl Into<Animation>) -> Self` - Sets a uniform transition `Animation` for every phase change.
- `pub fn animation_for(self, animation: impl Fn(&P) -> Animation + 'static) -> Self` - Sets a per-phase transition `Animation` chosen for the phase being entered.
- `pub fn dwell(self, seconds: impl Number) -> Self` - Sets a uniform hold time in seconds at each phase after its transition finishes.
- `pub fn dwell_for(self, dwell: impl Fn(&P) -> f64 + 'static) -> Self` - Sets a per-phase hold time in seconds after entering that phase.
- `pub fn repeating(self, repeating: bool) -> Self` - Plays forever when `true`, or once when `false`.
- `pub fn repeat_count(self, count: i32) -> Self` - Plays `count` cycles (at least once).
- `pub fn autoreverses(self, autoreverses: bool) -> Self` - Reverses back through the phases on every second play when `true`.
- `pub fn delay(self, seconds: impl Number) -> Self` - Waits `seconds` before the first transition starts.
- `pub fn paused(self, paused: impl IntoProp<bool>) -> Self` - Pauses phase progression while `paused` is `true` (zero idle wakeups while paused).
- `pub fn active(self, active: impl IntoProp<bool>) -> Self` - Runs the phase sequence while `active` is `true` and resets to the first phase when `false`.
- `pub fn trigger(self, trigger: impl AnimationValue + Clone) -> Self` - Stays idle at the first phase until `trigger` changes, then plays through the sequence once (unless `repeating` or `repeat_count` was explicitly set).
- `pub fn reduced_motion(self, policy: impl Into<ReducedMotionPolicy>) -> Self` - Sets how this animator responds when `ReducedMotionKey` is enabled.

## PhaseClock

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PhaseClock;` | **Crate:** `elg-animation`
- **Summary:** Pure state machine driving discrete multi-phase sequences (PhaseAnimator).

```rust
pub struct PhaseClock { /* private fields */ }
```

**Methods:**
- `pub fn new( phase_count: usize, playback: KeyframePlayback, reduced_motion: ReducedMotionPolicy, auto_start: bool, start_time: f64, initial_dwell: f64, ) -> Self` - Creates a phase clock for `phase_count` phases. If `auto_start` is true and there are at least two phases, the sequence starts from phase `0` and steps after `delay + initial_dwell`.
- `pub const fn index(&self) -> usize` - Current phase index (`0` if `phase_count == 0`).
- `pub const fn is_running(&self) -> bool` - Whether the phase sequence is still running (has future transitions).
- `pub fn trigger(&mut self, now: f64, initial_dwell: f64)` - Starts or restarts the sequence from phase `0` at `now`.
- `pub fn reset(&mut self) -> bool` - Stops playback and resets to phase `0`. Returns `true` if the index changed.
- `pub fn advance( &mut self, now: f64, active: bool, reduced_motion_enabled: bool, step_duration: impl FnOnce(usize) -> f64, ) -> Option<PhaseStep>` - Advances the phase clock for `now` seconds.
- `pub fn wake(&self, now: f64, active: bool, reduced_motion_enabled: bool) -> TimelineWake` - Wake request for the current frame.

## PhaseStep

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PhaseStep;` | **Crate:** `elg-animation`
- **Summary:** Outcome of advancing a PhaseClock on a frame.

```rust
pub struct PhaseStep {
    pub index: usize,
    pub animated: bool,
}
```

**Fields:**
- `index: usize`: Index of the new active phase (`0..phase_count`).
- `animated: bool`: Whether the transition should be animated (false when reduced motion steps instantaneously).

## Pose

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Pose;` | **Crate:** `elg-animation`
- **Summary:** How a view looks while it is away, or at one moment on its way: what a Transition is made of.

```rust
pub struct Pose {
    pub opacity: f32,
    pub scale_x: f32,
    pub scale_y: f32,
    pub rotation: f32,
    pub blur: f32,
    pub brightness: f32,
    pub x: f32,
    pub y: f32,
    pub slide_x: f32,
    pub slide_y: f32,
    pub anchor_x: f32,
    pub anchor_y: f32,
    pub z_index: f32,
}
```

**Fields:**
- `opacity: f32`: Opacity, 0 to 1.
- `scale_x: f32`: Horizontal scale factor around the anchor.
- `scale_y: f32`: Vertical scale factor around the anchor.
- `rotation: f32`: Clockwise turn around the anchor, in degrees.
- `blur: f32`: Radius of a blur, in points.
- `brightness: f32`: Added to the brightness: -1 is black, 1 white.
- `x: f32`: Horizontal offset in points.
- `y: f32`: Vertical offset in points.
- `slide_x: f32`: Horizontal offset in widths of the view, to the right.
- `slide_y: f32`: Vertical offset in heights of the view, down.
- `anchor_x: f32`: What scaling and turning are around, 0 (leading) to 1 (trailing).
- `anchor_y: f32`: What scaling and turning are around, 0 (top) to 1 (bottom).
- `z_index: f32`: Where the view is in front of or behind those beside it for as long as it is on its way, as the modifier of this name says of one in place.

**Methods:**
- `pub fn opacity(self, opacity: impl Number) -> Self` - Opacity, 0 to 1.
- `pub fn scale(self, scale: impl Number) -> Self` - The size, as a factor of the one in place.
- `pub fn scale_x(self, scale: impl Number) -> Self` - The width, as a factor of the one in place.
- `pub fn scale_y(self, scale: impl Number) -> Self` - The height, as a factor of the one in place.
- `pub fn rotation(self, degrees: impl Number) -> Self` - Turned clockwise by this many degrees.
- `pub fn blur(self, radius: impl Number) -> Self` - Blurred with a radius in points.
- `pub fn brightness(self, amount: impl Number) -> Self` - Darker below 0 and brighter above: -1 is black, 1 white.
- `pub fn x(self, points: impl Number) -> Self` - Moved to the right, in points.
- `pub fn y(self, points: impl Number) -> Self` - Moved down, in points.
- `pub fn slide_to(self, edges: impl Into<Edges>) -> Self` - Moved by its whole width or height, to beyond where the given edges are. Opposite edges cancel.
- `pub fn slide_x(self, widths: impl Number) -> Self` - Moved to the right by a share of its width: 1 is all of it, and -0.3 is a third to the left.
- `pub fn slide_y(self, heights: impl Number) -> Self` - Moved down by a share of its height.
- `pub fn anchor(self, anchor: impl Into<Alignment>) -> Self` - What it is scaled and turned around: its center where nothing is said.
- `pub fn z_index(self, z_index: impl Number) -> Self` - In front of the views beside it above 0, and behind them below, for as long as it is on its way.

## PropertyTrack

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PropertyTrack;` | **Crate:** `elg-animation`
- **Summary:** A sequential keyframe track driving a single scalar KeyframeProperty.

```rust
pub struct PropertyTrack {
    pub property: KeyframeProperty,
    pub initial: Option<f32>,
    pub segments: Vec<KeyframeSegment<f32>>,
}
```

**Fields:**
- `property: KeyframeProperty`
- `initial: Option<f32>`: Optional explicit initial value at `t = 0`; defaults to `property.neutral()`.
- `segments: Vec<KeyframeSegment<f32>>`

**Methods:**
- `pub fn new(property: KeyframeProperty) -> Self` - Creates an empty track for `property`.
- `pub fn initial(self, value: f32) -> Self` - Sets an explicit starting value at `t = 0`.
- `pub fn push(self, segment: KeyframeSegment<f32>) -> Self` - Appends a segment to this track.
- `pub fn extend(self, segments: impl IntoIterator<Item = KeyframeSegment<f32>>) -> Self` - Appends multiple segments to this track.
- `pub fn duration(&self) -> f64` - Total duration of this track in seconds.
- `pub fn sample(&self, time: f64) -> f32` - Evaluates this track at `time` seconds (`0.0..=duration`).

## reduced_motion_active

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::reduced_motion_active;` | **Crate:** `elg-animation`
- **Summary:** Whether reduced motion is active for the current frame or scope.

```rust
pub fn reduced_motion_active() -> bool
```

## REDUCED_MOTION_DURATION

- **Kind:** `constant` | **Import:** `use eleganceui::prelude::REDUCED_MOTION_DURATION;` | **Crate:** `elg-animation`
- **Summary:** Maximum duration used when an animation is adapted for reduced motion, in seconds.

```rust
pub const REDUCED_MOTION_DURATION: f64 = 0.12;
```

## ReducedMotionPolicy

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::ReducedMotionPolicy;` | **Crate:** `elg-animation`
- **Summary:** How a timeline or phase animator behaves when reduced motion is enabled in the environment.

```rust
pub enum ReducedMotionPolicy {
    PauseAnimation,
    PauseAll,
    Periodic(f64),
    RunNormally,
}
```

**Variants:**
- `PauseAnimation`: Pause continuous per-frame animations under reduced motion; periodic schedules keep ticking.
- `PauseAll`: Pause all updates under reduced motion, including periodic schedules.
- `Periodic(f64)`: Step at a fixed interval in seconds (clamped to at least 1 millisecond) under reduced motion.
- `RunNormally`: Keep running normally even when reduced motion is enabled.

## ReducedMotionScope

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ReducedMotionScope;` | **Crate:** `elg-animation`
- **Summary:** Sets whether reduced motion is active for the guard's lifetime, then restores the previous value.

```rust
pub struct ReducedMotionScope { /* private fields */ }
```

**Methods:**
- `pub fn new(reduced: bool) -> Self` - Enters a scope with reduced motion set to `reduced`.

## RING_PERIOD

- **Kind:** `constant` | **Import:** `use eleganceui::prelude::RING_PERIOD;` | **Crate:** `elg-ui`
- **Summary:** How long the ring that shows activity takes to turn once, in seconds.

```rust
pub const RING_PERIOD: f64 = 1.0;
```

## RING_SWEEP

- **Kind:** `constant` | **Import:** `use eleganceui::prelude::RING_SWEEP;` | **Crate:** `elg-ui`
- **Summary:** Fraction of a full turn covered by the indeterminate spinning ring arc by default.

```rust
pub const RING_SWEEP: f32 = 0.25;
```

## rubber_band

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::rubber_band;` | **Crate:** `elg-animation`
- **Summary:** Applies smooth asymptotic rubber-band resistance when offset goes outside min..=max.

```rust
pub fn rubber_band(offset: f32, min: f32, max: f32, dimension: f32) -> f32
```

## ScrollMotion

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ScrollMotion;` | **Crate:** `elg-animation`
- **Summary:** 1D scroll momentum and rubber-band snap-back controller.

```rust
pub struct ScrollMotion { /* private fields */ }
```

**Methods:**
- `pub const fn new() -> Self`
- `pub fn is_active(&self) -> bool` - Whether momentum coasting, snapping, or spring snap-back is still active.
- `pub fn is_bouncing(&self) -> bool` - Whether the motion is currently springing back from overscroll past content bounds.
- `pub fn is_snapping(&self) -> bool` - Whether the motion is currently settling onto a snap target.
- `pub fn is_drifting(&self) -> bool` - Whether the motion goes on at a steady speed.
- `pub fn target(&self) -> Option<f32>` - The target position when bouncing or snapping, or `None` when coasting freely or idle.
- `pub fn projected_position(pos: f32, vel: f32, max: f32) -> f32` - Projects where natural exponential decay from `(pos, vel)` would come to rest within `0.0..=max`.
- `pub fn velocity(&self) -> f32` - Current velocity in points per second (0 when idle).
- `pub fn stop(&mut self)` - Stops any active motion immediately.
- `pub fn shift(&mut self, delta: f32)` - Shifts all stored positions by `delta` (for lazy-list anchor shifts while coasting or bouncing).
- `pub fn drift(&mut self, pos: f32, vel: f32)` - Goes on from `pos` at `vel` points per second until it is stopped or comes to an end of the content. Of a motion that does so already only the speed changes.
- `pub fn start_to(&mut self, pos: f32, vel: f32, target: f32, max: f32, now: f64)` - Begins a smooth critically damped spring from `pos` with carry-over velocity `vel` onto `target` (clamped to `0.0..=max`). When released outside bounds, enters the bounce phase.
- `pub fn start(&mut self, pos: f32, vel: f32, max: f32, now: f64)` - Begins inertial coasting or boundary snap-back from `pos` with release velocity `vel` (points per second) at time `now` (seconds) within bounds `0.0..=max`.
- `pub fn sample(&mut self, max: f32, now: f64) -> Option<f32>` - Evaluates the motion at `now` (seconds) within current bounds `0.0..=max`, returning `Some(new_position)` while active (and on the final settling step), or `None` when idle.

## Spring

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Spring;` | **Crate:** `elg-animation`
- **Summary:** Physical parameters of a damped spring for KeyframeSegment::Spring and Animation::spring.

```rust
pub struct Spring {
    pub response: f64,
    pub damping: f64,
}
```

**Fields:**
- `response: f64`: Undamped natural period in seconds (smaller is stiffer/faster).
- `damping: f64`: Damping ratio (`1.0` settles without overshoot, `< 1.0` bounces, `> 1.0` is overdamped).

**Methods:**
- `pub fn new(response: f64, damping: f64) -> Self` - A damped spring with the given `response` (seconds) and `damping` ratio. Non-finite inputs fall back to sensible defaults and values are clamped to safe ranges.
- `pub const fn smooth() -> Self` - Smooth spring with no overshoot (`response = 0.5`, `damping = 1.0`).
- `pub const fn snappy() -> Self` - Quick, crisp spring with subtle overshoot (`response = 0.35`, `damping = 0.85`).
- `pub const fn bouncy() -> Self` - Playful, bouncy spring (`response = 0.5`, `damping = 0.7`).
- `pub fn step(self, pos: f64, vel: f64, target: f64, dt: f64) -> (f64, f64)` - Advances a 1D spring from `(pos, vel)` toward `target` by `dt` seconds, returning `(new_pos, new_vel)`.

## TimelineCadence

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::TimelineCadence;` | **Crate:** `elg-animation`
- **Summary:** The effective cadence at which a timeline is currently running.

```rust
pub enum TimelineCadence {
    Live,
    Periodic,
    Paused,
}
```

**Variants:**
- `Live`: Updating on the display animation clock.
- `Periodic`: Updating on a fixed periodic interval.
- `Paused`: Not advancing (paused, hidden, or paused by reduced motion).

## TimelineClock

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TimelineClock;` | **Crate:** `elg-animation`
- **Summary:** State machine driving a TimelineSchedule against the frame clock.

```rust
pub struct TimelineClock { /* private fields */ }
```

**Methods:**
- `pub fn new( schedule: TimelineSchedule, start_time: f64, active: bool, reduced_motion: bool, ) -> Self` - Creates a clock starting at `start_time` seconds.
- `pub const fn sample(&self) -> TimelineSample` - The current `TimelineSample`.
- `pub const fn schedule(&self) -> TimelineSchedule` - The configured `TimelineSchedule`.
- `pub fn set_schedule( &mut self, schedule: TimelineSchedule, now: f64, active: bool, reduced_motion: bool, ) -> bool` - Replaces the schedule and re-synchronizes the next wake deadline for `now`.
- `pub fn advance(&mut self, now: f64, active: bool, reduced_motion: bool) -> bool` - Advances the clock for `now` seconds. Returns `true` if `sample` changed.
- `pub fn wake(&self, active: bool, reduced_motion: bool) -> TimelineWake` - What wake request should be emitted during paint for the current state.

## TimelineContext

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TimelineContext;` | **Crate:** `elg-ui`
- **Summary:** Reactive frame-clock context passed to a TimelineView content closure.

```rust
pub struct TimelineContext { /* private fields */ }
```

**Methods:**
- `pub fn time(self) -> f64` - Current frame clock timestamp in seconds (tracked read).
- `pub fn peek_time(self) -> f64` - Current frame clock timestamp in seconds without tracking.
- `pub fn elapsed(self) -> f64` - Active elapsed seconds since mount, excluding paused and hidden time (tracked read).
- `pub fn peek_elapsed(self) -> f64` - Active elapsed seconds since mount without tracking.
- `pub fn delta(self) -> f64` - Seconds elapsed since the previous scheduled tick, or `0.0` on mount/resume (tracked read).
- `pub fn tick(self) -> u64` - Monotonic tick counter, starting at `0` on mount (tracked read).
- `pub fn cadence(self) -> TimelineCadence` - Current effective cadence (`Live`, `Periodic`, or `Paused`) (tracked read).
- `pub fn is_paused(self) -> bool` - Whether the timeline is currently paused (tracked read).
- `pub fn sample(self) -> TimelineSample` - Full `TimelineSample` snapshot (tracked read).
- `pub fn time_signal(self) -> Signal<f64>` - A reactive `Signal<f64>` reading `time`.
- `pub fn elapsed_signal(self) -> Signal<f64>` - A reactive `Signal<f64>` reading `elapsed`.

## TimelineSample

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TimelineSample;` | **Crate:** `elg-animation`
- **Summary:** A snapshot of timeline clock state for one scheduled update.

```rust
pub struct TimelineSample {
    pub time: f64,
    pub elapsed: f64,
    pub delta: f64,
    pub tick: u64,
    pub cadence: TimelineCadence,
}
```

**Fields:**
- `time: f64`: Frame clock timestamp in seconds.
- `elapsed: f64`: Active elapsed seconds since start, excluding paused and hidden durations.
- `delta: f64`: Seconds elapsed since the previous scheduled tick (`0.0` on initial start or resume).
- `tick: u64`: Monotonic tick counter (`0` on start, incremented on each scheduled tick).
- `cadence: TimelineCadence`: Current effective cadence.

## TimelineSchedule

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::TimelineSchedule;` | **Crate:** `elg-animation`
- **Summary:** When a timeline advances its clock.

```rust
pub enum TimelineSchedule {
    Animation { minimum_interval: Option<f64>, reduced_motion: ReducedMotionPolicy },
    Periodic { interval: f64, reduced_motion: ReducedMotionPolicy },
}
```

**Variants:**
- `Animation { minimum_interval: Option<f64>, reduced_motion: ReducedMotionPolicy }`: Advances on display frames while active, optionally throttled by `minimum_interval`.
- `Periodic { interval: f64, reduced_motion: ReducedMotionPolicy }`: Advances on a fixed `interval` in seconds without requesting frames between ticks.

**Methods:**
- `pub const fn animation() -> Self` - Per-frame animation schedule paced by the display clock.
- `pub fn periodic(interval: f64) -> Self` - Fixed-interval periodic schedule, in seconds (clamped to at least 1 millisecond).
- `pub fn minimum_interval(self, seconds: f64) -> Self` - Sets the minimum interval in seconds between ticks. On an animation schedule this throttles updates to at most once per `seconds`; on a periodic schedule it replaces the period.
- `pub const fn reduced_motion(self, policy: ReducedMotionPolicy) -> Self` - Sets how this schedule behaves when reduced motion is enabled.

## TimelineView

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TimelineView;` | **Crate:** `elg-ui`
- **Summary:** A declarative view that drives time-based updates on a TimelineSchedule.
- **`elg!` DSL:** `TimelineView()`, `TimelineView(impl Into<TimelineSchedule>)`

```rust
pub struct TimelineView { /* private fields */ }
```

**Methods:**
- `pub fn new<V: IntoView>( schedule: impl Into<TimelineSchedule>, content: impl Fn(TimelineContext) -> V + 'static, ) -> Self` - Creates a `TimelineView` driven by `schedule`.
- `pub fn animation<V: IntoView>(content: impl Fn(TimelineContext) -> V + 'static) -> Self` - Shorthand for a per-frame animation timeline (`TimelineSchedule::animation()`).
- `pub fn periodic<V: IntoView>( interval: impl Number, content: impl Fn(TimelineContext) -> V + 'static, ) -> Self` - Shorthand for a fixed-interval periodic timeline ticking every `interval` seconds.
- `pub fn paused(self, paused: impl IntoProp<bool>) -> Self` - Pauses the timeline while `paused` is `true` (zero idle wakeups while paused).
- `pub fn minimum_interval(self, seconds: impl Number) -> Self` - Sets the minimum interval in seconds between updates.
- `pub fn reduced_motion(self, policy: impl Into<ReducedMotionPolicy>) -> Self` - Sets how this timeline responds when `ReducedMotionKey` is enabled.

## TimelineWake

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::TimelineWake;` | **Crate:** `elg-animation`
- **Summary:** What the window's frame scheduler should do after painting a time-driven view.

```rust
pub enum TimelineWake {
    Idle,
    NextFrame,
    At(f64),
}
```

**Variants:**
- `Idle`: Do not request another frame (zero idle wakeups).
- `NextFrame`: Request the next display frame immediately (`DisplayList::animating = true`).
- `At(f64)`: Wake the window at the given frame-clock timestamp (`DisplayList::wake_at`).

## Transition

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Transition;` | **Crate:** `elg-animation`
- **Summary:** The look of a view as it appears and as it disappears.

```rust
pub struct Transition { /* private fields */ }
```

**Methods:**
- `pub fn new(away: impl FnOnce(Pose) -> Pose) -> Self` - The view comes from the look that `away` gives it, and goes back to that:
- `pub fn identity() -> Self` - No change: the view appears and disappears in place.
- `pub fn opacity() -> Self` - Fades in and out.
- `pub fn scale(from: f32, anchor: Alignment) -> Self` - Grows from and shrinks to `from` times its size, around `anchor`.
- `pub fn offset(x: f32, y: f32) -> Self` - Moves in from and out to a fixed offset, in points.
- `pub fn slide_to(edges: Edges) -> Self` - Slides in from and out to the given edges. Opposite edges cancel.
- `pub fn slide() -> Self` - Slides in from the leading edge and out through the trailing one.
- `pub fn page_slide() -> Self` - Slides in from the trailing edge over the view that goes, which moves a little the other way and dims: how one page follows another. `reversed` is the way back. Give it to both views.
- `pub fn asymmetric(insertion: Transition, removal: Transition) -> Self` - Uses the insertion of `insertion` and the removal of `removal`.
- `pub fn removes_in_place(&self) -> bool` - Whether a view disappears in place with it, so that there is nothing to see of it going. One that has a `z_index` to go with is there until the others have come, as under one that slides over it.
- `pub fn combined(self, other: Transition) -> Self` - Applies both transitions at once: opacities and scales multiply, and the rest adds.
- `pub fn reversed(&self) -> Self` - Returns the reverse-direction counterpart of this transition (for example, when navigating back): asymmetric transitions swap insertion and removal, while symmetric spatial transitions negate their offset, edge directions and turn.
- `pub fn reduced(&self) -> Self` - Returns a reduced-motion equivalent of this transition: spatial motion (scaling, turning, offsets, or edge slides) falls back to a subtle opacity cross-fade, while `Transition::identity` and transitions without motion stay unchanged.
- `pub fn pose(&self, progress: f32, removal: bool, size: Size) -> Pose` - The look at `progress`, 0 being fully transitioned and 1 fully in place, for a view of `size` that is being removed or inserted. Its offset is all in points.

## unrubber_band

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::unrubber_band;` | **Crate:** `elg-animation`
- **Summary:** Inverse of rubber_band, recovering the raw drag distance from a visually damped offset.

```rust
pub fn unrubber_band(visual: f32, min: f32, max: f32, dimension: f32) -> f32
```

## ValueTimeline

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ValueTimeline;` | **Crate:** `elg-animation`
- **Summary:** A generic keyframe timeline over any Interpolate type (such as Point, Color, or Transform2D), for Canvas or custom animations.

```rust
pub struct ValueTimeline<T> { /* private fields */ }
```

**Methods:**
- `pub fn new(initial: T) -> Self` - Creates a timeline starting at `initial`.
- `pub fn push(self, segment: KeyframeSegment<T>) -> Self` - Appends a `KeyframeSegment`.
- `pub fn linear(self, target: T, duration: f64) -> Self` - Appends a linear keyframe to `target` over `duration` seconds.
- `pub fn cubic(self, target: T, duration: f64) -> Self` - Appends a cubic-eased keyframe to `target` over `duration` seconds.
- `pub fn spring(self, target: T, duration: f64, spring: Spring) -> Self` - Appends a spring keyframe to `target` over `duration` seconds.
- `pub fn jump(self, target: T) -> Self` - Appends an instant jump to `target`.
- `pub fn initial(&self) -> &T` - Starting value at `t = 0`.
- `pub fn is_empty(&self) -> bool` - Whether the timeline has no segments.
- `pub fn duration(&self) -> f64` - Total duration in seconds.
- `pub fn sample_playback(&self, elapsed: f64, playback: KeyframePlayback) -> (T, bool)` - Evaluates the timeline at `elapsed` seconds under `playback`, returning `(value, still_animating)`.
- `pub fn value(&self, time: f64) -> T` - Evaluates the timeline at `time` seconds.

## VelocityTracker

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::VelocityTracker;` | **Crate:** `elg-animation`
- **Summary:** Estimates 2D pointer release velocity (points per second) from recent drag deltas.

```rust
pub struct VelocityTracker { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn clear(&mut self)` - Clears all recorded samples.
- `pub fn push(&mut self, time: f64, dx: f32, dy: f32)` - Records a drag delta `(dx, dy)` in content-scroll direction at `time` (seconds).
- `pub fn velocity(&self, now: f64) -> (f32, f32)` - Computes release velocity `(vx, vy)` in points per second at `now` (seconds). Returns `(0.0, 0.0)` if no recent motion occurred (finger paused before lifting).

## with_animation

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::with_animation;` | **Crate:** `elg-animation`
- **Summary:** Runs changes, so that the effects its writes schedule run with animation.

```rust
pub fn with_animation<R>(
    animation: impl Into<Animation>,
    changes: impl FnOnce() -> R,
) -> R
```
