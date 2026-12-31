# Custom Builders & Dot Shorthands

> Extend the elg! DSL with your own leading-dot enums, typed builder methods, positional constructors, child blocks, component-specific modifiers, and modifier families written by hand.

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

## Typed Dot Shorthands with `#[component]`

`#[component]` goes on methods as well as on functions. Put it on a struct's own `impl` block, or on an extension trait, and `elg!` knows what each method takes. Here it is on the options of a modifier, which the `Card` below uses:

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

#[component]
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

For every public method in the `impl`, the attribute generates hidden metadata helpers that tell `elg!` the exact parameter type of each argument (and the options type of any `*_with` method). That gives you two things:

1. Leading-dot shorthands like `.accent` work even when a method takes a concrete type (`color: ThemeColor`) rather than `impl Into<ThemeColor>`.
2. Editors like `rust-analyzer` know which `.name` values are valid right after you type the dot.

On methods, plain `#[component]` does nothing else: `Highlight` does not become a component, and `elg!` cannot make one by its name. Use it for what is never written as `Name(...)`, which is the options of a modifier and [the trait that adds the modifier](modifiers.md#turning-a-viewmodifier-into-an-extension-trait). A struct that callers do write that way takes `#[component(constructor)]`, as the next section shows.

> **WARNING: Always add #[component] if a method shares a modifier name**
> If your struct defines a method with the same name as a built-in view modifier (for example `.padding(...)` or `.border(...)`), annotate its `impl` block with `#[component]` or `#[component(constructor)]`. Otherwise `elg!` will fall back to the built-in modifier's parameter type when resolving leading-dot shorthands.

## Building a Struct Component with Children: `Card`

A component that has methods of its own is a struct that implements `Component`. Put `#[component(constructor)]` on the `impl` block with those methods, and `elg!` makes the struct by its name and takes the methods as named arguments. Add `#[derive(ChildrenExt)]` for a trailing `{ ... }` block of child views, and derive the families of built-in modifiers that callers may use as well:

```rust
use eleganceui::prelude::*;

#[derive(ChildrenExt, LayoutExt, StyleExt)]
pub struct Card {
    title: String,
    density: Density,
    highlight: Option<Highlight>,
    children: Children,
}

#[component(constructor)]
impl Card {
    pub fn new() -> Self {
        Self {
            title: String::new(),
            density: Density::Comfortable,
            highlight: None,
            children: Children::new(),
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
            .frame(width: .fill, alignment: .leading)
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

Notice four subtle details in that usage:

- `#[component(constructor)]` makes `Card(...)` call `pub fn new() -> Self`, by implementing `Element` and `ElgNew<()>`. The `new` method must be safe, synchronous, and non-generic, take zero arguments, and return `Self`.
- It does not implement `Component`. On a function, `#[component]` writes the struct and its `Component` implementation for you. For a struct you write both yourself.
- `#[derive(ChildrenExt)]` puts the views of the block into the field `children: Children`. The field must have that name and type.
- `.highlighted(...)` is an inherent method on `Card`, so call it **before** modifiers like `.padding(16)` or `.clipped()`. Those go around the card and return a wrapper that has the card's modifier families but not its own methods.

`Card` derives `LayoutExt` and `StyleExt`, so callers can pad and clip it but not, say, attach a click handler. Derive `ViewExt` to allow everything. [Modifiers on Your Components](components.md#modifiers-on-your-components) covers `#[ext(except(...))]` and `#[ext(only(...))]`, which work the same way on a struct.

### Placing Modifiers Inside a Struct

Give a struct `ViewModifiers` fields to decide where its modifiers go. As in a `#[component]` function, `#[ext(...)]` on a field names the families it takes, and one field without it takes the rest:

```rust
use eleganceui::prelude::*;

#[derive(Default, ViewExt)]
pub struct SearchBox {
    query: Option<State<String>>,
    modifiers: ViewModifiers,
    #[ext(EventExt, AccessibilityExt)]
    field: ViewModifiers,
}

#[component(constructor)]
impl SearchBox {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn query(mut self, query: State<String>) -> Self {
        self.query = Some(query);
        self
    }
}

impl Component for SearchBox {
    fn body(&self) -> impl IntoView {
        let query = self.query.unwrap_or_else(|| State::new(String::new()));

        elg! {
            HStack(spacing: 8) {
                Image("magnifying-glass").accessibility_hidden(true)
                TextField("Search", query).modifiers(self.field.clone())
            }
            .modifiers(self.modifiers.clone())
        }
    }
}
```

Because the modifiers are kept in the struct, a `SearchBox` is still a `SearchBox` after `.padding(8)`, and its own methods can come before or after them. Only the `Placement` modifiers, such as `.id(...)`, wrap it.

### Writing a Family by Hand

Each family is a trait with a single required method (`add_layout`, `add_style`, `add_event`, and so on). Every modifier of the family is built on it, so implementing that one method gives you all of them. It takes an `impl ModifierFn`, which is a function from a `View` to a `View` with the modifier on it:

```rust
use eleganceui::prelude::*;

#[derive(Default)]
pub struct Swatch {
    locked: bool,
    input: ViewModifiers,
}

impl EventExt for Swatch {
    fn add_event(mut self, modifier: impl ModifierFn) -> Self {
        // A locked swatch ignores every click, hover, and key handler.
        if !self.locked {
            self.input.push(modifier);
        }

        self
    }
}

impl Component for Swatch {
    fn body(&self) -> impl IntoView {
        elg! {
            RoundedRectangle(6)
                .fill(.accent)
                .frame(64, 28)
                .modifiers(self.input.clone())
        }
    }
}
```

`Swatch::default().on_click(...)`, `.on_hover_change(...)`, `.disabled(...)`, and the rest of `EventExt` now all go through `add_event`.

### Taking a Block by Hand

`ChildrenExt` is one method too. Implement it instead of deriving it when the views go into a field of another name or type:

```rust
use eleganceui::prelude::*;

#[derive(Default)]
pub struct Shelf {
    books: Vec<View>,
}

impl ChildrenExt for Shelf {
    fn children(mut self, children: Children) -> Self {
        self.books = children.into_vec();
        self
    }
}
```

## Supporting Positional Arguments with `ElgNew<Args>`

If you want callers to pass positional arguments instead of (or in addition to) named arguments, implement `eleganceui::dsl::ElgNew<Args>` directly, and `Element` for what it makes, which is mostly `Self`. Because `Args` is a tuple type, one struct can support multiple overloads cleanly:

```rust
use eleganceui::dsl::{ElgNew, Element};
use eleganceui::prelude::*;

pub struct Metric {
    label: String,
    value: Prop<String>,
}

impl Element for Metric {
    type Out = Self;
}

impl<L: Into<String>, V: IntoProp<String>> ElgNew<(L, V)> for Metric {
    fn elg_new((label, value): (L, V)) -> Self {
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

Now `Metric("Active Users", "{active_count}")` works right inside `elg!`. Do not combine `#[component(constructor)]` with a manual `ElgNew<()>` impl on the same type, since both would implement `ElgNew<()>`. It implements `Element` as well, so leave that out when you add other overloads to it. Plain `#[component]` on its methods is fine.

## Supporting Content Closures (`{ item in ... }`)

If your custom builder takes a closure block like `ForEach` or `GeometryReader` instead of a static child list, add an inherent `pub fn elg_content(...)` method rather than taking `Children`:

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
| `#[component(constructor)]` | `attribute macro` | On the impl block of a struct: elg! makes the struct by its name with a zero-arg pub fn new() -> Self, and its public methods are named arguments with dot shorthands. |
| `#[component]` | `attribute macro` | On an impl block or trait: dot shorthands and *_with options for its methods, and nothing else. |
| `Element` | `trait` | Says what the name of an element makes, for all of its overloads. |
| `ElgNew<Args>` | `trait` | Enables Name(a, b) positional construction in elg! (one impl per argument tuple overload). |
| `#[derive(ViewExt)]` | `derive macro` | Gives a component every built-in modifier, or those chosen with #[ext(except(...))] or #[ext(only(...))]. Derive LayoutExt, StyleExt, and the others for single families. |
| `#[ext(Family)]` | `field attribute` | On a ViewModifiers field or prop: the families whose modifiers it takes. The component must have them, derived or written by hand. |
| `<name>_with` | `method convention` | Enables .name(opt1: val1, opt2: val2) named options on modifiers and builders in elg!. |

### Custom Builder APIs

- [`#[derive(DotValues)]`](../../reference/dsl.md) (macro): Derive macro turning enum unit variants into typed leading-dot shorthands.
- [`#[component(constructor)]`](../../reference/dsl.md) (macro): On the methods of a struct: named arguments, dot shorthands, and making the struct by its name.
- [`Component`](../../reference/dsl.md) (trait): Trait implemented by custom struct views to define body() and same_as().
- [`ViewModifiers`](../../reference/dsl.md) (struct): Modifiers as a value, collected by a component and put on a view with .modifiers(...).
- [`ModifierFn`](../../reference/dsl.md) (trait): A function from a View to a View with a modifier, taken by the add_* method of each family.
- [`ViewModifier`](../../reference/dsl.md) (trait): Protocol for reusable modifier structs paired with #[component] extension traits.

## Where to Go Next

You now have the full toolkit for authoring views and reusable components in Elegance. Continue to [Managing Local State](../state/local-state.md) to master `State<T>`, `batch`, `Computed<T>`, `Binding<T>`, effects, and the `Environment`.
