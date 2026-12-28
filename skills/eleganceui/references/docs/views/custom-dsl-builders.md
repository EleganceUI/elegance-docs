# Custom Builders & Dot Shorthands

> Extend the elg! DSL with your own leading-dot enums, typed builder methods, positional constructors, child blocks, and component-specific modifiers.

Elegance's built-in views (`VStack`, `Text`, `Button`, `ForEach`) do not use any compiler magic inside `elg!`. They are built on a small public set of traits and macros that your own app or component library can implement directly. That means your design-system components (`Card`, `Badge`, `CalloutBanner`, `SplitPane`) can support leading-dot shorthands, named options, positional arguments, and trailing `{ ... }` child blocks just like the standard library.

## Custom Leading-Dot Enums with `#[derive(DotValues)]`

Add `#[derive(DotValues)]` to any non-generic enum that derives `Clone` to expose its unit variants as `.snake_case` shorthands inside `elg!`:

```rust
use eleganceui::prelude::*;

#[derive(Clone, Copy, Debug, PartialEq, DotValues)]
pub enum Density {
    Compact,
    Comfortable,
    TopLeading, // becomes .top_leading
}
```

`#[derive(DotValues)]` generates:

- A typed completion namespace (`DotValues`) whose fields match the snake_case variant names, so `rust-analyzer` autocompletes `.compact` and `.comfortable`.
- `From` and `IntoProp` conversions from each dot marker into `Density`, so `.compact` works for `Density`, `impl Into<Density>`, and `Prop<Density>` parameters alike (including `#[prop(default = .compact)]` on `#[component]` parameters).

A few rules to keep in mind:

- Only **unit variants** become dot shorthands; tuple or struct variants on the same enum are skipped cleanly.
- The enum must implement `Clone` and have no generic parameters.
- Two variants must not convert to the same snake_case name, and path keywords (`self`, `Self`, `super`, `crate`) cannot be shorthand names. Rust keywords like `Move` work as `.move`.

## Typed Dot Shorthands with `#[elg_builder]`

When you write a manual struct builder instead of a `#[component]` function, annotate its inherent `impl` block (or extension trait) with `#[elg_builder]`:

```rust
use eleganceui::prelude::*;

#[derive(Clone, Copy)]
pub struct Highlight {
    color: ThemeColor,
    width: f32,
}

impl Default for Highlight {
    fn default() -> Self {
        Self {
            color: ThemeColor::Accent,
            width: 1.0,
        }
    }
}

#[elg_builder]
impl Highlight {
    pub fn color(mut self, color: ThemeColor) -> Self {
        self.color = color;
        self
    }

    pub fn width(mut self, width: impl Number) -> Self {
        self.width = width.to_f32();
        self
    }
}
```

Why does `#[elg_builder]` matter? For every public method in the `impl`, `#[elg_builder]` generates hidden metadata helpers that tell `elg!` the exact parameter type of each argument (and the options type of any `*_with` method). That gives you two things:

1. Leading-dot shorthands like `.accent` work even when a method takes a concrete type (`color: ThemeColor`) rather than `impl Into<ThemeColor>`.
2. Editors like `rust-analyzer` know which `.name` values are valid right after you type the dot.

> **WARNING: Always add #[elg_builder] if a method shares a modifier name**
> If your custom builder defines a method with the same name as a built-in view modifier (for example `.padding(...)` or `.border(...)`), annotate its `impl` block with `#[elg_builder]`. Otherwise `elg!` will fall back to the built-in modifier's parameter type when resolving leading-dot shorthands.

## Building a Struct Component with Children: `Card`

When you want a reusable container component that accepts named props, a trailing `{ ... }` block of child views, and its own component-specific modifier, combine `#[elg_builder(constructor)]`, `ElgChildren`, and `Component`:

```rust
use eleganceui::dsl::ElgChildren;
use eleganceui::prelude::*;

pub struct Card {
    title: String,
    density: Density,
    highlight: Option<Highlight>,
    children: Vec<View>,
}

#[elg_builder(constructor)]
impl Card {
    pub fn new() -> Self {
        Self {
            title: String::new(),
            density: Density::Comfortable,
            highlight: None,
            children: Vec::new(),
        }
    }

    pub fn title(mut self, title: impl Into<String>) -> Self {
        self.title = title.into();
        self
    }

    pub fn density(mut self, density: Density) -> Self {
        self.density = density;
        self
    }

    /// Enables `.highlighted(color: .accent, width: 2)` in elg!.
    pub fn highlighted_with(mut self, options: impl FnOnce(Highlight) -> Highlight) -> Self {
        self.highlight = Some(options(Highlight::default()));
        self
    }

    /// Enables `.highlighted()` with default options.
    pub fn highlighted(self) -> Self {
        self.highlighted_with(|options| options)
    }
}

impl ElgChildren for Card {
    type Out = Card;

    fn elg_children(mut self, children: Vec<View>) -> Card {
        self.children = children;
        self
    }
}

impl Component for Card {
    fn body(&self) -> impl IntoView {
        let spacing = match self.density {
            Density::Compact => 8,
            Density::Comfortable => 14,
            Density::TopLeading => 12,
        };
        let rows = VStack::new()
            .alignment(HorizontalAlignment::Leading)
            .spacing(spacing)
            .children(self.children.clone());
        let title_color = self.highlight.map_or(ThemeColor::Primary, |h| h.color);

        let card = elg! {
            VStack(alignment: .leading, spacing: 12) {
                Text(self.title.clone())
                    .font(.headline)
                    .foreground_style(title_color)
                rows
            }
            .padding(16)
            .frame(max_width: .infinity, alignment: .leading)
            .background_in(.surface, RoundedRectangle(12))
        };

        match self.highlight {
            Some(h) => card.overlay(RoundedRectangle(12).stroke_border(h.color, h.width)),
            None => card.into_view(),
        }
    }
}
```

Now callers can compose `Card` cleanly inside `elg!`:

```rust
elg! {
    Card(title: "Notifications", density: .compact) {
        Toggle("Email alerts", email_alerts)
        Toggle("Weekly digest", weekly_digest)
    }
    .highlighted(color: .accent, width: 2)
    .padding(16)
}
```

Notice two subtle details in that usage:

- `#[elg_builder(constructor)]` automatically implements `ElgNew<()>` by delegating to `pub fn new() -> Self` (the `new` method must be safe, synchronous, non-generic, take zero arguments, and return `Self`).
- `.highlighted(...)` is an inherent method on `Card`, so call it **before** general `View` modifiers like `.padding(16)` or `.clipped()`, which erase `Card` into a `View`.

## Supporting Positional Arguments with `ElgNew<Args>`

If you want callers to pass positional arguments instead of (or in addition to) named arguments, implement `eleganceui::dsl::ElgNew<Args>` directly. Because `Args` is a tuple type, one struct can support multiple overloads cleanly:

```rust
use eleganceui::dsl::ElgNew;
use eleganceui::prelude::*;

pub struct Metric {
    label: String,
    value: Prop<String>,
}

impl<L: Into<String>, V: IntoProp<String>> ElgNew<(L, V)> for Metric {
    type Out = Metric;

    fn elg_new((label, value): (L, V)) -> Self::Out {
        Self {
            label: label.into(),
            value: value.into_prop(),
        }
    }
}

impl Component for Metric {
    fn body(&self) -> impl IntoView {
        elg! {
            VStack(alignment: .leading, spacing: 2) {
                Text(self.label.clone()).font(.caption).foreground_style(.secondary)
                Text(self.value.clone()).font(.title2)
            }
        }
    }
}
```

Now `Metric("Active Users", "{active_count}")` works right inside `elg!`. Do not combine `#[elg_builder(constructor)]` with a manual `ElgNew<()>` impl on the same type, since both would implement `ElgNew<()>`.

## Supporting Content Closures (`{ item in ... }`)

If your custom builder takes a closure block like `ForEach` or `GeometryReader` instead of a static child list, add an inherent `pub fn elg_content(...)` method rather than implementing `ElgChildren`:

```rust
impl<T: 'static> DataBox<T> {
    pub fn elg_content<V: IntoView>(self, render: impl Fn(&T) -> V + 'static) -> View {
        // Store or invoke `render` and return a View
        render(&self.value).into_view()
    }
}
```

Whenever `elg!` parses `DataBox(value) { item in Text("{item}") }`, it expands the block into `.elg_content(move |item| ...)`.

## Summary of Custom DSL Extension Points

### DSL Extension Macros & Traits

| Option | Type | Description |
| --- | --- | --- |
| `#[derive(DotValues)]` | `derive macro` | Exposes unit variants of a Clone enum as .snake_case shorthands for T, Into<T>, and Prop<T>. |
| `#[elg_builder]` | `attribute macro` | Generates dot-shorthand and *_with option metadata for public methods on an impl block or trait. |
| `#[elg_builder(constructor)]` | `attribute macro` | Same as #[elg_builder], plus implements ElgNew<()> using a zero-arg pub fn new() -> Self. |
| `ElgNew<Args>` | `trait` | Enables Name(a, b) positional construction in elg! (one impl per argument tuple overload). |
| `<name>_with` | `method convention` | Enables .name(opt1: val1, opt2: val2) named options on modifiers and builders in elg!. |

### Custom Builder APIs

- [`#[derive(DotValues)]`](../../reference/dsl.md) (macro): Derive macro turning enum unit variants into typed leading-dot shorthands.
- [`#[elg_builder]`](../../reference/dsl.md) (macro): Attribute macro adding dot-shorthand lookup and optional constructor registration.
- [`Component`](../../reference/dsl.md) (trait): Trait implemented by custom struct views to define body() and same_as().
- [`ViewModifier`](../../reference/dsl.md) (trait): Protocol for reusable modifier structs paired with #[elg_builder] extension traits.

## Where to Go Next

You now have the full toolkit for authoring views and reusable components in Elegance. Continue to [Managing Local State](../state/local-state.md) to master `State<T>`, `batch`, `Computed<T>`, `Binding<T>`, effects, and the `Environment`.
