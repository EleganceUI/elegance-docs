# Components & In-Place Updates

> Build reusable Elegance components with #[component] and impl Component, design reactive and binding props, take child blocks, choose which modifiers callers can use, and understand how in-place reconciliation preserves state.

Components let you split an interface into focused, self-contained building blocks with typed inputs and isolated local state. In Elegance, components are not just functions that return views: each mounted component owns a reactive `Scope`, participates in prop-equality skipping, and updates its elements in place when props change.

## Defining a Component with `#[component]`

Annotate a function returning `impl IntoView` with `#[component]`:

```rust
use eleganceui::prelude::*;

#[component]
fn UserBadge(name: String, role: String) -> impl IntoView {
    elg! {
        HStack(spacing: 8) {
            Text(name).font(.headline)
            Text(role)
                .font(.caption)
                .foreground_style(.secondary)
        }
        .padding(horizontal: 10, vertical: 6)
        .background_in(.surface, RoundedRectangle(8))
    }
}
```

Call it inside `elg!` using named arguments for its parameters:

```rust
elg! {
    UserBadge(name: "Ada Lovelace", role: "Owner")
}
```

Under the hood, `#[component]` generates:

- A struct `UserBadge` whose required props are tracked in the type system (omitting a required prop is a compile-time error).
- Builder methods for each parameter, accepting `impl Into<T>` (for plain props) or `impl IntoProp<T>` (for `Prop<T>` props), plus typed dot-shorthand helpers.
- `Element` and `ElgNew<()>` implementations so `UserBadge(...)` works in `elg!`, and a `Component` implementation with automatic `same_as` prop comparison.

Notice that callers wrote `name: "Ada Lovelace"` even though the parameter type is `String`: because the generated setter accepts `impl Into<String>`, `&str` converts automatically.

## The Four Kinds of Component Props

Choosing the right prop type controls how data flows between parent and child and how much work Elegance does when values change.

### 1. Plain Value Props (`T: Clone + 'static`)
Use plain types (`String`, `i64`, `bool`, custom structs or enums) for static configuration or snapshot data passed from a `ForEach` item.

### 2. Reactive `Prop<T>` Props
When a parameter has type `Prop<T>`, its generated setter accepts `impl IntoProp<T>`. Callers can pass a plain literal, a `State<T>`, a `Computed<T>`, a closure, or an interpolated string `"{count} members"`, and updates flow straight to the element reading that prop without rebuilding the component:

```rust
use eleganceui::prelude::*;

#[derive(Clone, Copy, Debug, PartialEq, DotValues)]
pub enum Tone {
    Neutral,
    Accent,
    Success,
    Warning,
    Danger,
}

impl Tone {
    fn color(self) -> ThemeColor {
        match self {
            Tone::Neutral => ThemeColor::Secondary,
            Tone::Accent => ThemeColor::Accent,
            Tone::Success => ThemeColor::Success,
            Tone::Warning => ThemeColor::Warning,
            Tone::Danger => ThemeColor::Danger,
        }
    }
}

#[component]
pub fn Badge(
    text: Prop<String>,
    #[prop(default = .neutral)] tone: Tone,
) -> impl IntoView {
    elg! {
        Text(text.clone())
            .font(.caption)
            .foreground_style(.on_accent)
            .padding(horizontal: 8, vertical: 2)
            .background_in(tone.color(), Capsule())
    }
}
```

Now callers can use `Badge` with either static text or live reactive text:

```rust
elg! {
    HStack(spacing: 8) {
        Badge(text: "Pro")
        Badge(text: "{count} members", tone: .accent)
        Badge(
            text: move || if online.get() { "Online" } else { "Offline" },
            tone: .success,
        )
    }
}
```

### 3. Two-Way `Binding<T>` Props
When a child component should both read and edit state owned by its parent (such as a reusable form row or toggle), accept `Binding<T>`. Because `State<T>` implements `Into<Binding<T>>`, parents can pass their `State<T>` handle directly:

```rust
#[component]
pub fn SettingRow(
    title: String,
    note: Option<String>,
    is_on: Binding<bool>,
) -> impl IntoView {
    elg! {
        VStack(alignment: .leading, spacing: 2) {
            Toggle(title.clone(), is_on)
            match note.clone() {
                Some(text) => Text(text).font(.caption).foreground_style(.secondary),
                None => EmptyView(),
            }
        }
    }
}
```

### 4. Closure Props
Write a callback as `impl Fn(..)`, with the values it is called with, and callers pass any closure:

```rust
#[component]
fn MemberRow(
    name: String,
    on_rename: impl Fn(String),
    #[prop(default)] on_remove: impl Fn(),
) -> impl IntoView {
    elg! {
        HStack(spacing: 8) {
            Text(name.clone())
            Button("Capitalize", move || on_rename(name.to_uppercase()))
            Button("Remove", on_remove)
        }
    }
}
```

```rust
elg! {
    MemberRow(name: name.get(), on_rename: move |new| name.set(new))
}
```

The component keeps the closure, so the body gets one that it can clone, call as often as it likes, and hand on to other components. It is always `Fn`, not `FnMut`: keep what changes in a `State`.

- **Not always needed:** With `#[prop(default)]`, a closure that is not given does nothing. An `Option<impl Fn()>` is `None` then, which tells the body whether to show a button at all, and callers still pass the closure itself.
- **With an answer:** `accepts: impl Fn(&str) -> bool` works too. Give it a default of its own, as in `#[prop(default = |_: &str| true)]`.

## Optional Props and Defaults

### #[component] Parameter Patterns

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `param: T` | `required` | - | Required prop. Must be Clone + 'static. Generated setter takes impl Into<T>. |
| `param: Option<T>` | `` | `None` | Automatically optional without any attribute. Callers can omit it or pass Some(value) / value. |
| `#[prop(default)] param: T` | `` | `T::default()` | Optional prop initialized with Default::default() when omitted. |
| `#[prop(default = expr)] param: T` | `` | `expr` | Optional prop initialized from an expression converted with Into / IntoProp. Supports leading-dot values like #[prop(default = .neutral)]. |
| `param: Prop<T>` | `reactive` | - | Reactive prop whose setter accepts impl IntoProp<T> (values, State, Computed, closures, or interpolated strings). |
| `param: Binding<T>` | `two-way` | - | Two-way binding prop; parents can pass State<T> or Binding<T> directly. |
| `param: impl Fn(..)` | `closure` | - | Closure prop; callers pass any closure. With #[prop(default)], one that is not given does nothing. Option<impl Fn(..)> is None then. |

## Taking a Block of Children

Give a component a `children: Children` prop, and callers can write a trailing `{ ... }` block after it, just as they do with `VStack`:

```rust
use eleganceui::prelude::*;

#[component]
fn Panel(title: String, children: Children) -> impl IntoView {
    elg! {
        VStack(alignment: .leading, spacing: 12) {
            Text(title).font(.headline)
            { children }
        }
        .padding(16)
        .background_in(.surface, RoundedRectangle(12))
    }
}
```

```rust
elg! {
    Panel(title: "Members") {
        Text("Ada")
        Text("Grace")
    }
}
```

`{ children }` puts the caller's views into the layout around it as rows of their own, so the `VStack` above spaces "Ada" and "Grace" 12 points apart, exactly like the title. A component called without a block gets an empty `Children`, and `children.is_empty()` tells you so.

## Modifiers on Your Components

Elegance's own views (`Text`, `VStack`, `Button`, a `View`, and the rest) have every modifier. Your components have the ones **you give them**, by deriving them under `#[component]`:

```rust
use eleganceui::prelude::*;

// Every modifier.
#[component]
#[derive(ViewExt)]
fn Chip(text: String) -> impl IntoView {
    elg! {
        Text(text)
            .font(.caption)
            .padding(horizontal: 8, vertical: 3)
            .background_in(.surface, Capsule())
    }
}

// Two families of modifiers, and nothing else.
#[component]
#[derive(LayoutExt, EventExt)]
fn Avatar(initials: String) -> impl IntoView {
    elg! {
        Text(initials)
            .font(.headline)
            .frame(36, 36)
            .background_in(.surface_raised, Circle())
    }
}
```

Callers can now chain those modifiers after the component:

```rust
elg! {
    HStack(spacing: 8) {
        Avatar(initials: "AL")
            .padding(4)
            .on_click(move |_| show_profile.set(true))
        Chip(text: "Design")
            .opacity(0.8)
            .tooltip("Ada's team")
    }
}
```

`Avatar(...).opacity(0.8)` would not compile, because `Avatar` does not derive `StyleExt`. The compiler error names the family to derive, wherever in the chain the modifier is.

### Modifier Families

| Option | Type | Description |
| --- | --- | --- |
| `LayoutExt` | `family` | Padding, frames, aspect ratio, safe areas, and size or position observers. |
| `StyleExt` | `family` | Backgrounds, overlays, borders, clipping, shadows, filters, transforms, tint, and redaction. |
| `TextExt` | `family` | Fonts, foreground style, line limits, spacing, and text decorations. |
| `EventExt` | `family` | Clicks, hover, keys, gestures, focus, drag and drop, row selection, and .disabled(...). |
| `OverlayExt` | `family` | Popovers, menus, sheets, alerts, tooltips, context menus, and floating content. |
| `AnimationExt` | `family` | Implicit and layout animations, keyframes, and matched geometry. |
| `EnvironmentExt` | `family` | Environment values, themes, tokens, and .control_style(...). |
| `LifecycleExt` | `family` | .on_appear, .on_disappear, .on_change, .task, and .task_id. |
| `AccessibilityExt` | `family` | Screen reader labels, values, hints, roles, and actions. |
| `ModifierExt` | `family` | Your own modifiers: .modifier, .modifiers, .apply, and .layout_modifier. |

### Choosing Exactly Which Modifiers

`#[ext(...)]` under `#[derive(ViewExt)]` narrows the choice, down to single modifiers:

```rust
use eleganceui::prelude::*;

// Every family but these two.
#[component]
#[derive(ViewExt)]
#[ext(except(EventExt, OverlayExt))]
fn StatusDot(color: Color) -> impl IntoView {
    elg! { Circle().fill(color).frame(8, 8) }
}

// These modifiers, and no others.
#[component]
#[derive(ViewExt)]
#[ext(only(padding, shadow, on_click))]
fn Thumbnail(size: f32) -> impl IntoView {
    elg! { RoundedRectangle(8).fill(.surface_raised).frame(size, size) }
}
```

A modifier named in `only(...)` brings its named options with it, so `shadow` also allows `.shadow(radius: 8, y: 2)`. You can name a whole family there too: `#[ext(only(LayoutExt, on_click))]`.

### Putting Modifiers Where You Want Them

By default, modifiers go around the whole component. To send them somewhere else, take them as a `ViewModifiers` prop and put that on a view in the body with `.modifiers(...)`. `#[ext(...)]` on the prop names the families it takes, and a `ViewModifiers` prop without it takes all the others:

```rust
use eleganceui::prelude::*;

#[component]
#[derive(ViewExt)]
fn LabeledSwatch(
    label: String,
    color: Color,
    modifiers: ViewModifiers,
    #[ext(EventExt)] swatch: ViewModifiers,
) -> impl IntoView {
    elg! {
        VStack(alignment: .leading, spacing: 4) {
            Text(label).font(.caption)
            // Clicks, hover, and focus go to the swatch alone.
            RoundedRectangle(6).fill(color).frame(width: 64, height: 28).modifiers(swatch)
        }
        // Everything else goes around the whole component.
        .modifiers(modifiers)
    }
}
```

`LabeledSwatch(...).padding(12).on_click(...)` now pads the component, while only a press on the swatch counts as a click. Callers write modifiers as usual and never pass these props themselves.

`#[ext(...)]` on a prop can name only families that the component has, derived or [written by hand](custom-dsl-builders.md#writing-a-family-by-hand). If `LabeledSwatch` derived `LayoutExt` alone, `#[ext(EventExt)]` would be a compile error, because nothing could ever reach `swatch`.

> **WARNING: Use every ViewModifiers you take**
> A `ViewModifiers` that the body never puts on a view drops the modifiers in it. In a `#[component]` function the compiler warns about the unused variable, but in a struct nothing does.

### Placement Modifiers Need No Derive

A few modifiers speak to the view *around* the component: `.id(...)`, `.transition(...)`, `.z_index(...)`, `.layout_priority(...)`, `.grid_cell_columns(...)`, `.pane_size(...)`, `.scroll_target()`, and `.layout_value::<K>(...)`. They are in the `Placement` trait, and every component has them, including one that derives nothing.

On a component they stay outside the modifiers that follow, so the parent always sees them: `Chip(text: "New").grid_cell_columns(2).padding(8)` spans two columns, padding and all.

Single modifiers named in `#[ext(only(...))]` are the exception: write them first, and `Placement` modifiers after them. `Thumbnail(size: 40.0).padding(8).id(1)` compiles, and `Thumbnail(size: 40.0).id(1).padding(8)` does not. A whole family named in `only(...)` works in either order.

### Helper Functions Return `View`

A plain function has nowhere to write a derive. If its callers put modifiers on what it returns, return `View` and end with `.into_view()`:

```rust
use eleganceui::prelude::*;

fn section_title(text: &str) -> View {
    elg! { Text(text.to_string()).font(.title3) }.into_view()
}

fn settings() -> View {
    elg! {
        VStack(alignment: .leading, spacing: 8) {
            { section_title("Appearance") }.padding(top: 12)
            Text("Theme and accent color")
        }
    }
    .into_view()
}
```

A `View` has every modifier. On a function that returns `impl IntoView`, callers can only call `.into_view()`.

## Local State and Component Scopes

Every time a component mounts, Elegance creates a fresh `Scope` for that instance. Local `State::new(...)` handles, `Computed` values, effects, and timers created in the body live until that component unmounts:

```rust
#[component]
fn ExpandableNote(title: String, body: String) -> impl IntoView {
    let expanded = State::new(false);

    elg! {
        VStack(alignment: .leading, spacing: 6) {
            Button(title.clone(), move || expanded.toggle())
                .style(PlainButtonStyle)
            if expanded.get() {
                Text(body.clone()).foreground_style(.secondary)
            }
        }
    }
}
```

If five `ExpandableNote` components are mounted in a list, each one owns its own independent `expanded` state.

## How In-Place Updates Work

When a `ForEach` item updates under the same key, or an enclosing view rebuilds a child component with new props, Elegance avoids tearing down the mounted component:

1. **Equality short-circuit (`Component::same_as`):** Elegance calls `new_component.same_as(&old_component)`. For `#[component]` functions, Elegance compares every prop whose type implements `PartialEq`. If every prop is equal, the update stops immediately and the subtree is not touched.
2. **Re-running `body()` with preserved state (`KeptStates`):** If any prop changed (or any prop type does not implement `PartialEq`), Elegance runs the component's body again inside a fresh run scope while keeping the component's existing `State::new(...)` handles alive. Each `State::new` call is matched to its existing slot by its source-code location (`#[track_caller]`).
3. **Rebinding elements in place:** Elegance walks the newly returned view alongside the previously mounted view, rebinding updated properties on existing elements instead of removing and re-creating them. Text cursor position, keyboard focus, hover states, and running animations survive intact.
4. **Targeted fallback:** If a specific child changed element kind (for example, `Text` became `Button`), only that child is replaced while the rest of the component stays mounted.

> **WARNING: Keep State::new calls stable and prefer PartialEq props in hot lists**
> - **Call `State::new` unconditionally at the top of your component body.** Because kept states are matched by source location, creating `State::new` inside loops or dynamic branches can mismatch slots on re-run.
> - **Watch out for non-`PartialEq` props in `ForEach` rows.** Closures cannot be compared, so with a prop like `on_remove: impl Fn()`, `same_as` always returns `false` and the row's body runs again when the list changes. When you want unchanged rows to skip updates completely, pass `PartialEq` props such as `(id, todos: State<Vec<Todo>>)` instead, since `State<T>` implements `PartialEq` by handle identity.

## When to Write a Struct Implementing `Component`

A `#[component]` function covers most UI building blocks, and you can also implement the `Component` trait directly on a Rust struct whenever you need:

- **Generic components** (`struct MetricCard<T> { ... }`), since `#[component]` functions cannot take generic type parameters.
- **Component-specific modifiers**, like `Card(...).highlighted(color: .accent)`.
- **A family of modifiers written by hand**, when a derive cannot say where the modifiers go.
- **Custom `same_as` logic**, for instance comparing only an item ID or version field.

```rust
use eleganceui::prelude::*;

pub struct SectionHeader {
    pub title: String,
    pub subtitle: Option<String>,
}

impl Component for SectionHeader {
    fn body(&self) -> impl IntoView {
        // The view outlives `&self`, so it takes copies of the props.
        let title = self.title.clone();
        let subtitle = self.subtitle.clone();

        elg! {
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.title3)
                match subtitle.clone() {
                    Some(sub) => Text(sub).font(.caption).foreground_style(.secondary),
                    None => EmptyView(),
                }
            }
        }
    }

    fn same_as(&self, other: &Self) -> bool {
        self.title == other.title && self.subtitle == other.subtitle
    }
}
```

A struct takes the same derives as a function, written on the struct: `#[derive(ViewExt)]` or single families for modifiers, with any `ViewModifiers` in its fields, and `#[derive(ChildrenExt)]` with a field `children: Children` for a trailing block. To write it as `Name(...)` inside `elg!`, with its methods as named arguments and leading-dot shorthands for them, put `#[component(constructor)]` on the `impl` block that has those methods and `pub fn new() -> Self`. [Custom Builders & Dot Shorthands](custom-dsl-builders.md) puts all of these together.

### Component APIs

- [`#[component]`](../../reference/dsl.md) (macro): On a function, generates a typed component struct, prop builders, dot helpers, and Component impl. On the methods of a struct, lets elg! call them.
- [`Component`](../../reference/dsl.md) (trait): Core trait defining body(&self) and optional same_as(&self, other) equality.
- [`IntoView`](../../reference/dsl.md) (trait): Automatically implemented for every Component.
- [`#[derive(ViewExt)]`](../../reference/modifiers.md) (trait): Gives a component every family of modifiers, or those that #[ext(...)] chooses.
- [`ViewModifiers`](../../reference/dsl.md) (struct): The modifiers a component was given, to put on a view of its body with .modifiers(...).
- [`Placement`](../../reference/modifiers.md) (trait): Grid cell, pane, priority, identity, and transition modifiers that every component has.
- [`Prop`](../../reference/dsl.md) (enum): Reactive or static prop type that accepts impl IntoProp<T> in #[component].
- [`Binding`](../../reference/state.md) (struct): Two-way readable and writable handle for parent-owned state.
- [`Scope`](../../reference/state.md) (struct): Reactive lifetime scope owned by each mounted component instance.

## Where to Go Next

Continue to [Conditional Views & Lists](control-flow-and-lists.md) to learn how `if`, `when`, `match`, `ForEach`, `LazyVStack`, and `.id(...)` drive dynamic structure.
