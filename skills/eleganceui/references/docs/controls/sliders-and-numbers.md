# Sliders, Steppers & Number Input

> Choose the right numeric control and bind continuous values, intervals, discrete steps, and formatted keyboard/scrub inputs with Slider, RangeSlider, Stepper, and NumberInput.

Numeric values show up everywhere in desktop and creative tools, from audio gain and price filters to pixel dimensions and copy counts. Elegance provides four specialized controls so users get the exact interaction model each parameter deserves:

| Control | Value Type | Best Interaction |
| --- | --- | --- |
| **`Slider`** | any number | Scrubbing a single value along a visual min/max track |
| **`RangeSlider`** | a `RangeInclusive` or a pair of any number | Selecting a lower and upper bound on the same track |
| **`Stepper`** | any number | Small discrete increments (`-` / `+`) with optional wrap-around |
| **`NumberInput`** | any number | Typing exact values, stepping with arrows, or dragging sideways to scrub |

## Continuous and Stepped Values with `Slider`

`Slider` binds to a `State` or `Binding` of a number of any type, such as `f32` or `usize`; a whole number goes in whole steps. Users can drag the thumb, click anywhere along the track, or adjust the value with the keyboard (`Left`/`Right` arrows, `PageUp`/`PageDown`, `Home`, and `End`) while focused.

```rust
use eleganceui::prelude::*;

#[component]
fn AudioMixerStrip() -> impl IntoView {
    let gain = State::new(0.75_f32);
    let is_scrubbing = State::new(false);

    let db_label = Computed::new(move || {
        let pct = (gain.get() * 100.0).round() as i32;
        if is_scrubbing.get() {
            format!("{pct}% (adjusting...)")
        } else {
            format!("{pct}%")
        }
    });

    elg! {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text("Master Gain").font(.headline)
                Spacer()
                Text("{db_label}").foreground_style(.secondary)
            }
            Slider(gain)
                .min(0.0)
                .max(1.0)
                .step(0.05)
                .on_editing_changed(move |editing| {
                    is_scrubbing.set(editing);
                    if !editing {
                        // Persist or push undo snapshot once dragging finishes.
                    }
                })
        }
        .padding(16)
    }
}
```

Using `.on_editing_changed(...)` is especially useful when an undo stack or network save should run once the user releases the thumb rather than on every intermediate drag frame.

### Vertical Sliders

`axis: .vertical` turns a `Slider` or a `RangeSlider`, with the smallest value at the bottom. It takes the height that it is offered, so give it one:

```rust
elg! {
    HStack(spacing: 16) {
        ForEach(channels, id: |channel| channel.id) { channel in
            Slider(channel.level, axis: .vertical).frame(height: 140)
        }
    }
}
```

## Interval Selection with `RangeSlider`

When users filter between a minimum and maximum bound (price ranges, audio trim points, date windows), use `RangeSlider`. It binds to a `RangeInclusive` (like `20.0..=80.0_f32`) or to a pair such as `(20, 80)`, of numbers of any type.

Set `.min_distance(...)` to guarantee that the start and end thumbs stay separated by at least that span:

```rust
#[component]
fn PriceFilter() -> impl IntoView {
    let range = State::new(25.0..=150.0_f32);
    let summary = Computed::new(move || {
        let r = range.get();
        format!("${:.0} to ${:.0}", r.start(), r.end())
    });

    elg! {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text("Price Range").font(.headline)
                Spacer()
                Text("{summary}").foreground_style(.secondary)
            }
            RangeSlider(range)
                .min(0.0)
                .max(250.0)
                .step(5.0)
                .min_distance(20.0)
        }
        .padding(16)
    }
}
```

Both thumbs are individually focusable and support arrow-key nudging while keeping `start <= end - min_distance` clamped within `[min, max]`.

## Discrete Adjustments with `Stepper`

`Stepper` presents an optional label beside a compact `-` / `+` segmented pill. It takes a `State` or `Binding` of a number of any type. One that cannot be negative, such as a `usize`, ends at 0.

At `min` or `max`, the corresponding button automatically disables unless `.wrap(true)` is enabled, in which case stepping past `max` wraps around to `min` (and vice versa):

```rust
#[component]
fn PrintOptions() -> impl IntoView {
    let copies = State::new(2_i32);
    let rotation_slot = State::new(1_i32);

    elg! {
        VStack(alignment: .leading, spacing: 12) {
            Stepper("Copies", copies)
                .min(1)
                .max(99)
                .step(1)

            Stepper("Preset slot (wraps 1..=4)", rotation_slot)
                .min(1)
                .max(4)
                .step(1)
                .wrap(true)
        }
        .padding(16)
    }
}
```

## Precision Editing and Scrubbing with `NumberInput`

When users need exact numeric entry (canvas coordinates, stroke widths, percentages, timeouts) alongside fast nudging, reach for `NumberInput`. Like `Stepper`, it takes a number of any type. A whole number is set to whole numbers only, and shows no decimals.

`NumberInput` combines three input styles in one compact control:
1. **Direct typing:** Click and type a value, validated and clamped to `.min(...)` / `.max(...)` on commit (or continuously while typing if `.live(true)` is enabled).
2. **Keyboard and button stepping:** Click the increment/decrement arrows (toggleable via `.shows_buttons(bool)`) or press `Up` / `Down`. Hold `Shift` while pressing `Up` / `Down` to jump by 10x `.step(...)`.
3. **Sideways drag scrubbing:** Drag horizontally across the control while not editing text to scrub smoothly (toggleable via `.scrubs(bool)`).

### Custom Units with `.format(format, parse)`

Add suffixes like `px`, `%`, or `deg` while keeping the underlying state a clean number by passing matching formatter and parser closures:

```rust
#[component]
fn TransformInspector() -> impl IntoView {
    let width_px = State::new(640.0_f32);
    let opacity_pct = State::new(85.0_f64);
    let corner_radius = State::new(8_i32);

    elg! {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 10) {
                Text("Width").frame(width: 90, alignment: .leading)
                NumberInput(width_px)
                    .min(16.0)
                    .max(4096.0)
                    .step(1.0)
                    .decimals(0)
                    .format(
                        |v| format!("{v:.0} px"),
                        |s| s.trim().trim_end_matches("px").trim().parse::<f64>().ok(),
                    )
                    .frame(width: 140)
            }

            HStack(spacing: 10) {
                Text("Opacity").frame(width: 90, alignment: .leading)
                NumberInput(opacity_pct)
                    .min(0.0)
                    .max(100.0)
                    .step(1.0)
                    .decimals(1)
                    .live(true)
                    .format(
                        |v| format!("{v:.1}%"),
                        |s| s.trim().trim_end_matches('%').trim().parse::<f64>().ok(),
                    )
                    .frame(width: 140)
            }

            HStack(spacing: 10) {
                Text("Radius").frame(width: 90, alignment: .leading)
                NumberInput(corner_radius)
                    .min(0)
                    .max(64)
                    .step(2)
                    .shows_buttons(true)
                    .scrubs(true)
                    .frame(width: 140)
            }
        }
        .padding(16)
    }
}
```

### One Field for Several Values with `.mixed(...)`

An inspector often edits everything that is selected at once, and the selected items may differ. While `mixed` is true, a `NumberInput` shows a dash instead of a number. A number that is typed is set, and until then there is nothing to step or scrub from:

```rust
#[component]
fn WidthField(widths: State<Vec<f64>>) -> impl IntoView {
    let differ = move || widths.read().windows(2).any(|pair| pair[0] != pair[1]);
    let shared = Binding::new(
        move || widths.read().first().copied().unwrap_or(0.0),
        move |width| widths.write().fill(width),
    );

    elg! {
        NumberInput(shared, mixed: differ, min: 0.0)
    }
}
```

`Checkbox` has the same option.

> **TIP: Pair Slider and NumberInput on the same State**
> Both controls take the same types of numbers, so you can place a `Slider(val)` beside a `NumberInput(val)` bound to the exact same handle. Scrubbing either control updates the other immediately with zero glue code.

> **WARNING: Keep .format and .parse inverse to each other**
> If you set a custom `.formatter(...)` that appends a unit like `" ms"`, always provide a `.parser(...)` (or use `.format(fmt, parse)`) that strips that unit back out. Otherwise, committing text that still contains the formatted suffix will fail to parse and revert to the previous value.

### Numeric Control Modifiers

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `.min(v) / .max(v)` | `impl IntoProp<f64> \| impl Number` | - | Clamps the editable range on Slider, RangeSlider, Stepper, and NumberInput. |
| `.step(delta)` | `impl IntoProp<f64> \| impl Number` | - | Snaps Slider/RangeSlider values when > 0.0; sets button/arrow increment on Stepper and NumberInput. |
| `.axis(axis)` | `impl Into<Axis>` | `.horizontal` | Slider and RangeSlider. A vertical one has its smallest value at the bottom. |
| `.min_distance(gap)` | `impl IntoProp<f64>` | `0.0` | RangeSlider only. Enforces a minimum separation between start and end thumbs. |
| `.wrap(bool)` | `bool` | `false` | Stepper only. Wraps from max back to min and vice versa instead of disabling at the bounds. |
| `.decimals(n) / .format(fmt, parse)` | `impl IntoProp<i32>, Fn(f64) -> String, Fn(&str) -> Option<f64>` | - | NumberInput only. Controls decimal precision and custom unit formatting/parsing. |
| `.live(bool) / .shows_buttons(bool) / .scrubs(bool)` | `impl IntoProp<bool>` | - | NumberInput only. Toggles live updates while typing, +/- step buttons, and horizontal drag scrubbing. |
| `.mixed(bool)` | `impl IntoProp<bool>` | `false` | NumberInput only. Shows a dash while the field stands for several numbers that differ. |

### Numeric Control APIs

- [`Slider`](../../reference/controls.md) (struct): Single-thumb continuous or stepped slider of any number.
- [`RangeSlider`](../../reference/controls.md) (struct): Dual-thumb interval slider of a RangeInclusive or a pair of any number.
- [`Stepper`](../../reference/controls.md) (struct): Discrete - / + increment control with optional wrap-around.
- [`NumberInput`](../../reference/controls.md) (struct): Validated numeric entry with formatting, arrow stepping, and drag scrubbing.
