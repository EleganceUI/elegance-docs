# Writing Views with elg!

> Master the elg! macro syntax, including positional and named arguments, trailing blocks, leading-dot shorthands, reactive string interpolation, and mixing with plain Rust.

`elg!` is Elegance's declarative view macro. Rather than inventing a separate template language with its own scoping rules, `elg!` is a thin syntactic layer that expands directly into normal Rust method calls, builder chains, and trait implementations. Everything Rust already gives you (type checking, borrow checking, closures, modules, and IDE completions) continues to work naturally inside `elg!`.

## What `elg!` Expands To

Every element line inside `elg!` follows one simple expansion rule:

```rust
// With elg!:
let with_macro = elg! {
    VStack(alignment: .leading, spacing: 12) {
        Text("Welcome").font(.title)
        Button("Continue", move || step.set(2))
    }
    .padding(24)
};

// The same view in plain Rust:
let plain_rust = VStack::new()
    .alignment(HorizontalAlignment::Leading)
    .spacing(12)
    .child(Text::new("Welcome").font(Font::title()))
    .child(Button::new("Continue", move || step.set(2)))
    .padding(24);
```

These power that expansion:

- `ElgNew<Args>` constructs an element from its **positional arguments** as a tuple (`()`, `(a,)`, `(a, b)`). What it makes is said by `Element`, and is the same for every set of arguments.
- Regular Rust **builder methods** handle **named arguments** (`key: value` becomes `.key(value)`).
- `ChildrenExt` accepts a **trailing `{ ... }` block** of child views as a `Children` value.

Because `elg!` always returns a single root view, passing multiple top-level siblings directly to `elg!` is a compile error. Wrap siblings in a container such as `VStack`, `HStack`, or `ZStack`.

## Positional and Named Arguments

You can combine positional arguments and named arguments inside the same parentheses. Positional arguments are passed to `ElgNew` first, and named arguments become chained builder calls in left-to-right order:

```rust
use eleganceui::prelude::*;

#[component]
fn LoginForm() -> impl IntoView {
    let email = State::new(String::new());
    let password = State::new(String::new());
    let submit = move || { /* authenticate */ };

    elg! {
        VStack(alignment: .leading, spacing: 12) {
            TextField("Email address", email)
            TextField("Password", password, secure: true, on_submit: submit)
            Button("Sign in", submit)
                .style(ProminentButtonStyle)
        }
        .padding(20)
    }
}
```

In `TextField("Password", password, secure: true, on_submit: submit)`, `("Password", password)` calls `TextField::new`, and then `.secure(true)` and `.on_submit(submit)` run as builder methods.

Named arguments are the methods of the element itself, such as `spacing` of a stack or `action` of a button. View modifiers go after the element and its block. One among the arguments makes a `View` of the element, which takes no block and no arguments of its own any more:

```rust
elg! {
    Button(action: save) {
        Text("Save")
    }
    .on_appear(load)
}
```

### Named Arguments on View Modifiers

View modifiers also support named arguments inside `elg!`. Whenever a modifier call includes `key: value` pairs, `elg!` appends `_with` to the method name and passes an options builder closure:

```rust
elg! {
    Text("Status")
        // Expands to .padding_with(|o| o.horizontal(16).vertical(8))
        .padding(horizontal: 16, vertical: 8)
        // Expands to .frame_with(|o| o.width(.fill).alignment(.leading))
        .frame(width: .fill, alignment: .leading)
        // Expands to .shadow_with(|o| o.color(...).radius(10).y(4))
        .shadow(color: Color::BLACK.with_opacity(0.16), radius: 10, y: 4)
        // Expands to .overlay_with(badge, |o| o.alignment(.top_trailing))
        .overlay(Circle().fill(.accent).frame(8, 8), alignment: .top_trailing)
}
```

Positional arguments before named arguments stay positional (as with `badge` in `.overlay(badge, alignment: .top_trailing)`), so you never have to remember separate `_with` method names inside `elg!`.

## Trailing Blocks: Child Lists vs. Content Closures

A trailing `{ ... }` block on the same line as an element takes one of two forms:

1. **Child view blocks (`{ child1 child2 ... }`):** Used by layout containers (`VStack`, `HStack`, `ZStack`, `HFlow`, `VFlow`, `VGrid`, `Grid`, `ScrollView`, `DisclosureGroup`) and by your own components that have a [`children: Children` prop](components.md#taking-a-block-of-children). Children do not need commas or semicolons between them, though optional separators are allowed.
2. **Content closure blocks (`{ pattern in body }`):** When a block begins with `<pattern> in`, `elg!` expands it into an inherent `.elg_content(move |pattern| body)` call. Built-in views like `ForEach` and `GeometryReader` use this form:

```rust
elg! {
    GeometryReader { geo in
        VStack(alignment: .leading, spacing: 8) {
            Text("Width: {geo.size().width:.0} pt")
            ForEach(items, id: |item| item.id) { item in
                Text(item.title.clone())
            }
        }
    }
}
```

An `item in` block holds a single view expression; wrap multiple views in a stack.

### Custom Container Layouts in `elg!`

If you write a custom `ContainerLayout` (or `CachedLayout`), wrap the layout value in parentheses before its child block:

```rust
elg! {
    (MyRadialLayout { radius: 80.0 }) {
        Circle().fill(.accent).frame(16, 16)
        Circle().fill(.success).frame(16, 16)
        Circle().fill(.warning).frame(16, 16)
    }
}
```

Wrap cached layouts with `Cached(...)`: `(Cached(MyCachedLayout::new())) { ... }`. See [Adaptive & Custom Layouts](../layout/adaptive-and-custom-layouts.md) for how to implement `ContainerLayout`.

> **WARNING: Keep the opening brace on the same line**
> In `elg!`, a `{` on the **same line** as an element attaches as that element's trailing block. A `{` on the **next line** begins a new embedded Rust expression sibling! Write `VStack { ... }`, not `VStack` followed by a newline and `{ ... }`.

## Leading-Dot Shorthands

Inside `elg!`, a leading dot such as `.leading`, `.large_title`, `.accent`, `.fill`, or `.smooth` resolves to the value expected by that parameter's type:

- `.leading` becomes `HorizontalAlignment::Leading` in `VStack(alignment: .leading)`, `Alignment::LEADING` in `.frame(alignment: .leading)`, `Edges::LEADING` in `.padding_edges(.leading, 12)`, or `TextAlignment::Leading` in `.multiline_text_alignment(.leading)`.
- `.fill`, `.hug`, `.ideal`, and `.fraction(0.5)` become `Length` values in `.frame(width: .fill)`.
- `.accent`, `.surface`, `.secondary`, and `.danger` resolve to `ThemeColor` values in `.foreground_style(...)`, `.background(...)`, and `.fill(...)`.
- `.bold`, `.semibold`, `.regular` resolve to `Weight` in `.font_weight(...)`.
- `.smooth`, `.spring`, `.ease_out` resolve to `Animation` or `Spring` depending on the parameter.

Because `elg!` looks up `.name` in a generated typed namespace for each method parameter, `rust-analyzer` can highlight and autocomplete valid shorthand names as soon as you type `.`.

> **INFO: When to spell out the full type**
> Leading-dot shorthand relies on the parameter's expected type. Inside a closure whose branches must agree on a single return type, such as `.foreground_style(move || if active.get() { ThemeColor::Accent } else { ThemeColor::Secondary })`, spell out the enum type explicitly so Rust can unify both arms.

## Reactive String Interpolation

Whenever you pass a string literal containing `{...}` placeholders inside `elg!`, the macro turns it into an `Interpolated` reactive string closure that automatically tracks any reactive handles read inside:

```rust
let count = State::new(3);
let price = State::new(19.5_f32);
let user = State::new(User { name: "Ada".into() });

elg! {
    VStack(alignment: .leading, spacing: 6) {
        // Plain reactive variable
        Text("Items: {count}")

        // Standard Rust format specifiers
        Text("Total: ${price:.2}")

        // Expressions are evaluated reactively
        Text("Next count: {count.get() + 1}")

        // Field chains read through `.with(...)` on State, Computed, or Binding
        Text("Signed in as {user.name}")

        // Double braces produce literal braces
        Text("Template syntax: {{key}}")
    }
}
```

Field-chain interpolation like `"{user.name}"` or `"{size.0}"` is especially handy: it automatically borrows the inner value via `.with(...)` when the root is a `State<T>`, `Computed<T>`, `Binding<T>`, or `Signal<T>`, and falls back to normal field access for plain Rust structs without cloning the whole struct.

Interpolated strings work anywhere Elegance accepts `impl IntoProp<String>` or `impl IntoLabel`, including `Text(...)`, `Button("Save ({count})", ...)`, and `.accessibility_label("Item {index}")`.

## Embedding Rust Expressions and Mixing Plain Builders

Because `elg!` produces ordinary Rust values (`impl IntoView`), you can drop back into plain Rust at any point:

- **A bare variable or constant** holding a view can be placed directly inside a block: `header`.
- **An inline Rust block `{ expr }`** embeds any expression that implements `IntoView`. You can chain modifiers right onto it when the expression has them: a built-in view, a `View`, or a component that [derives them](components.md#modifiers-on-your-components).
- **Plain builder APIs** (`VStack::new().spacing(8).children(views)`) are ideal when assembling dynamic view collections with iterators before handing them to `elg!`.

```rust
fn build_toolbar(save: impl FnMut() + 'static) -> View {
    elg! {
        HStack(spacing: 8) {
            Button("Save", save).style(ProminentButtonStyle)
            Spacer()
        }
    }
    .into_view()
}

#[component]
fn EditorShell() -> impl IntoView {
    let toolbar = build_toolbar(|| { /* save */ });
    let tags = ["rust", "gpu", "reactive"];
    let tag_row = HStack::new().spacing(6).children(
        tags.iter().map(|tag| {
            elg! {
                Text(*tag)
                    .font(.caption)
                    .padding(horizontal: 8, vertical: 3)
                    .background_in(.surface, Capsule())
            }
        }),
    );

    elg! {
        VStack(alignment: .leading, spacing: 12) {
            toolbar
            tag_row
            { Text("Embedded Rust expression") }.foreground_style(.secondary)
        }
        .padding(16)
    }
}
```

> **WARNING: Three common elg! syntax gotchas**
> - **No `$state` prefix:** Pass `State<T>` handles directly to controls like `TextField("Name", name)` and `Toggle("Enabled", enabled)`. `State<T>` converts into `Binding<T>` automatically.
> - **No modifiers directly on `if` or `match`:** You cannot write `if cond { Text("A") }.padding(8)`. Apply the modifier inside each branch, or wrap the conditional in `{ elg! { if cond { ... } } }.padding(8)`.
> - **Bare strings are not views:** Writing `"Hello"` directly inside a `VStack { ... }` is an error. Always wrap text in `Text("Hello")`.

### Core DSL APIs

- [`IntoView`](../../reference/dsl.md) (trait): Trait implemented by every built-in view, component, (), Option<V>, and View.
- [`View`](../../reference/dsl.md) (struct): Type-erased view value returned by helper functions and by the modifiers of built-in views.
- [`ChildrenExt`](../../reference/dsl.md) (trait): Implemented by every element that takes a trailing block of child views.
- [`VStack`](../../reference/layout.md) (struct): Vertical stack container accepting alignment, spacing, and a trailing child block.
- [`HStack`](../../reference/layout.md) (struct): Horizontal stack container accepting alignment, spacing, and a trailing child block.
- [`Text`](../../reference/text-media.md) (struct): Text view accepting static strings, reactive handles, closures, or interpolated literals.

## Where to Go Next

Continue to [Components & In-Place Updates](components.md) to break your UI into reusable `#[component]` functions and understand how Elegance preserves state across updates.
