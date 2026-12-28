# Elegance API Reference: Macros & View Core

> The elg! macro, #[component], asset!, View, IntoView, Prop, and custom ViewModifier protocols.
> 22 public symbols.

## asset

- **Kind:** `macro` | **Import:** `use eleganceui::prelude::asset;` | **Crate:** `eleganceui`
- **Summary:** An image compiled into the program from the assets/ folder of the crate that calls this: Image(asset!("images/logo.png")), with the path relative to <crate>/assets/.

```rust
macro_rules! asset {
    ($path:literal) => { ... };
}
```

## BasicView

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::BasicView;` | **Crate:** `elg-ui`
- **Summary:** A view that has every modifier, each of which gives a [View]: the views of the framework.

```rust
pub trait BasicView: IntoView
```

## Children

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Children;` | **Crate:** `elg-ui`
- **Summary:** The views written in the block of an element.

```rust
pub struct Children(/* private */);
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn len(&self) -> usize`
- `pub fn is_empty(&self) -> bool`
- `pub fn iter(&self) -> Iter<'_, View>`
- `pub fn into_vec(self) -> Vec<View>`

## ChildrenExt

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::ChildrenExt;` | **Crate:** `eleganceui`
- **Summary:** Takes the views of a block: Name(..) { .. } in elg!.

```rust
pub trait ChildrenExt<Out = Self>: Sized
```

**Methods:**
- `fn children(self, children: Children) -> Out`

## component

- **Kind:** `macro` | **Import:** `use eleganceui::prelude::component;` | **Crate:** `eleganceui-macros`
- **Summary:** Makes a component from a function: its parameters become props, set by name in elg! (TodoRow(id: 1, title: t)).

```rust
#[component]
```

## Component

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::Component;` | **Crate:** `elg-ui`
- **Summary:** A view made of other views: the body runs once for each mount and says what it shows.

```rust
pub trait Component: 'static
```

**Methods:**
- `fn body(&self) -> impl IntoView`
- `fn same_as(&self, _other: &Self) -> bool where Self: Sized,` - Whether this component shows what `other` shows: what its body is made from, its props, is the same. A list keeps the row of an item that changed where the new row is the same as the old (`ViewNode::same_as`). False unless it is known; `#[component]` compares the props.

## DotValues

- **Kind:** `macro` | **Import:** `use eleganceui::prelude::DotValues;` | **Crate:** `eleganceui-macros`
- **Summary:** Makes an enum's unit variants leading-dot names, in snake_case: with enum Density { Compact, Comfortable }, .compact works wherever a Density (or impl Into<Density>, impl IntoProp<Density>) is expected in elg!.

```rust
#[derive(DotValues)]
```

## elg

- **Kind:** `macro` | **Import:** `use eleganceui::prelude::elg;` | **Crate:** `eleganceui-macros`
- **Summary:** Builds a view from a SwiftUI-style description.

```rust
elg!(...)
```

## elg_builder

- **Kind:** `macro` | **Import:** `use eleganceui::prelude::elg_builder;` | **Crate:** `eleganceui-macros`
- **Summary:** Adds typed leading-dot helpers to public methods, so .name arguments are looked up in the parameter type's DotValues (completion, and parameters of exactly that type).

```rust
#[elg_builder]
```

## IntoBinding

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::IntoBinding;` | **Crate:** `elg-ui`
- **Summary:** What can stand for the value that a toggle or a check box changes: a binding, or a state.

```rust
pub trait IntoBinding<T: 'static>
```

**Methods:**
- `fn into_binding(self) -> Binding<T>`

## IntoImage

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::IntoImage;` | **Crate:** `eleganceui`
- **Summary:** Something that is a picture: an Image, the name of an icon, a file, an ImageSource or encoded data.

```rust
pub trait IntoImage
```

**Methods:**
- `fn into_image(self) -> Image`

## IntoItemKey

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::IntoItemKey;` | **Crate:** `elg-ui`
- **Summary:** What can be the key of an item.

```rust
pub trait IntoItemKey
```

**Methods:**
- `fn into_item_key(self) -> ItemKey`

## IntoLabel

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::IntoLabel;` | **Crate:** `elg-ui`
- **Summary:** What can stand for a button's label: a title, which is a text, or any view.

```rust
pub trait IntoLabel
```

**Methods:**
- `fn into_label(self) -> View`

## IntoProp

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::IntoProp;` | **Crate:** `elg-ui`
- **Summary:** What a view takes for a value of type T: the value itself, a Prop, a state or anything else that reads as one.

```rust
pub trait IntoProp<T: 'static>
```

**Methods:**
- `fn into_prop(self) -> Prop<T>`

## IntoView

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::IntoView;` | **Crate:** `elg-ui`
- **Summary:** What can be made into a view.

```rust
pub trait IntoView
```

**Methods:**
- `fn into_view(self) -> View`

## ModifierFn

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::ModifierFn;` | **Crate:** `elg-ui`
- **Summary:** What a modifier does: a function from a view to the view with the modifier.

```rust
pub trait ModifierFn: FnOnce(View) -> View + Clone + 'static
```

## Number

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::Number;` | **Crate:** `elg-ui`
- **Summary:** A number of any type, as a length in points: what a view takes where a plain 12 or 12.0 reads naturally, as in VStack(spacing: 12).

```rust
pub trait Number: Copy
```

**Methods:**
- `fn to_f32(self) -> f32`

## Prop

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::Prop;` | **Crate:** `elg-ui`
- **Summary:** A value a view takes that may change: a plain value, a closure, a state, or a closure that needs the environment where the value is used.

```rust
pub enum Prop<T: 'static> {
    Value(T),
    Reactive(Rc<dyn Fn() -> T>),
    FromEnvironment(Rc<dyn Fn(&EnvironmentValues) -> T>),
}
```

**Variants:**
- `Value(T)`: A plain value.
- `Reactive(Rc<dyn Fn() -> T>)`: Read each time the value is needed, as a tracked read.
- `FromEnvironment(Rc<dyn Fn(&EnvironmentValues) -> T>)`: Read in the environment where the prop is used, as a tracked read.

**Methods:**
- `pub fn from_fn(function: impl Fn() -> T + 'static) -> Self` - A prop that is read by calling `function`, which is a tracked read.
- `pub fn from_environment(function: impl Fn(&EnvironmentValues) -> T + 'static) -> Self` - A prop that is read by calling `function` with the environment where it is used.
- `pub fn is_reactive(&self) -> bool` - Whether the value can change: anything but a plain value.
- `pub fn needs_environment(&self) -> bool` - Whether the value depends on the environment it is used in.
- `pub fn static_value(&self) -> Option<&T>` - The value if it is a plain one.
- `pub fn get(&self, environment: &EnvironmentValues) -> T` - The current value, read in `environment`. A tracked read for a reactive prop.
- `pub fn try_get(&self) -> Option<T>` - The current value of a prop that needs no environment; `None` for one that does.
- `pub fn resolved_in(&self, environment: &EnvironmentValues) -> Self` - A prop that reads its value in `environment` as it is now, which no longer needs one. Other props are copied as they are.

## Route

- **Kind:** `macro` | **Import:** `use eleganceui::prelude::Route;` | **Crate:** `eleganceui-macros`
- **Summary:** Derives Routable for a URL-path route enum.

```rust
#[derive(Route)]
```

## View

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::View;` | **Crate:** `elg-ui`
- **Summary:** An immutable description of what to show.

```rust
pub struct View { /* private fields */ }
```

**Methods:**
- `pub fn empty() -> Self` - A view that shows nothing.
- `pub fn is_empty(&self) -> bool` - Whether the view is the empty one, which shows nothing.
- `pub fn new(node: impl ViewNode + 'static) -> Self`
- `pub fn component<F: Fn() -> View + 'static>(body: F) -> Self` - A view whose `body` runs when it is mounted, once for each mount, in a scope of its own.
- `pub fn same_as(&self, other: &View) -> bool` - Whether this view makes what `other` made (`ViewNode::same_as`): the same view, or one with the same values.
- `pub fn is_text(&self) -> bool` - Whether the view is a `Text` itself, and not a view around one.
- `pub fn is_for_each(&self) -> bool` - Whether the view is a `ForEach` itself, and not a view around one.
- `pub fn as_for_each(&self) -> Option<ForEach>` - The list, when the view is a `ForEach` itself: what a lazy stack is made of.
- `pub fn lower(&self, context: &LowerContext) -> ElementId` - Mounts the view into the tree of `context`, in the environment of `context`.

## ViewModifier

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::ViewModifier;` | **Crate:** `elg-ui`
- **Summary:** A modifier made of others, which the app names and reuses:

```rust
pub trait ViewModifier: 'static
```

**Methods:**
- `fn body(&self, content: View) -> View` - What shows in the place of `content`, the view that is modified: usually `content` with modifiers applied. Called each time the modified view is mounted.

## ViewModifiers

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ViewModifiers;` | **Crate:** `elg-ui`
- **Summary:** Modifiers as a value, in the order they were given.

```rust
pub struct ViewModifiers { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn is_empty(&self) -> bool`
- `pub fn push(&mut self, modifier: impl ModifierFn)` - Adds a modifier, around those already given.
