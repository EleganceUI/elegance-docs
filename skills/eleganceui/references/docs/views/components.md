# Components & In-Place Updates

> Build reusable Elegance components with #[component] and impl Component, design reactive and binding props, and understand how in-place reconciliation preserves state.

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
- An `ElgNew<()>` implementation so `UserBadge(...)` works in `elg!`, and a `Component` implementation with automatic `same_as` prop comparison.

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

### 4. Callback Props
Because `#[component]` props must be `Clone + 'static` (and `#[component]` functions cannot have generic type parameters), wrap callbacks in a small `Clone` newtype with a `From<F>` implementation:

```rust
use std::rc::Rc;

#[derive(Clone)]
pub struct Action(Rc<dyn Fn()>);

impl Action {
    pub fn run(&self) {
        (self.0)()
    }
}

impl<F: Fn() + 'static> From<F> for Action {
    fn from(action: F) -> Self {
        Self(Rc::new(action))
    }
}
```

Because `#[component]` setters take `impl Into<Action>`, callers pass closures directly: `MemberRow(member: m.clone(), on_remove: move || remove(id))`.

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
> - **Watch out for non-`PartialEq` props in `ForEach` rows.** A closure wrapper like `Action(Rc<dyn Fn()>)` does not implement `PartialEq`, so `same_as` always returns `false` and re-runs the row's body when the list changes. When you want unchanged rows to skip updates completely, pass `PartialEq` props such as `(id, todos: State<Vec<Todo>>)` instead, since `State<T>` implements `PartialEq` by handle identity.

## When to Write a Struct Implementing `Component`

`#[component]` covers most UI building blocks, and you can also implement the `Component` trait directly on a Rust struct whenever you need:

- **Generic components** (`struct MetricCard<T> { ... }`), since `#[component]` functions cannot take generic type parameters.
- **Trailing `{ ... }` child blocks**, by implementing `eleganceui::dsl::ElgChildren` on the struct.
- **Component-specific modifiers**, like `Card(...).highlighted(color: .accent)`.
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

To make struct components feel first-class inside `elg!` with named arguments, child blocks, and leading-dot shorthands, pair `impl Component` with `#[elg_builder(constructor)]` and `ElgChildren`, covered in [Custom Builders & Dot Shorthands](custom-dsl-builders.md).

### Component APIs

- [`#[component]`](../../reference/dsl.md) (macro): Generates a typed component struct, prop builders, dot helpers, and Component impl.
- [`Component`](../../reference/dsl.md) (trait): Core trait defining body(&self) and optional same_as(&self, other) equality.
- [`IntoView`](../../reference/dsl.md) (trait): Automatically implemented for every Component.
- [`Prop`](../../reference/dsl.md) (enum): Reactive or static prop type that accepts impl IntoProp<T> in #[component].
- [`Binding`](../../reference/state.md) (struct): Two-way readable and writable handle for parent-owned state.
- [`Scope`](../../reference/state.md) (struct): Reactive lifetime scope owned by each mounted component instance.

## Where to Go Next

Continue to [Conditional Views & Lists](control-flow-and-lists.md) to learn how `if`, `when`, `match`, `ForEach`, `LazyVStack`, and `.id(...)` drive dynamic structure.
