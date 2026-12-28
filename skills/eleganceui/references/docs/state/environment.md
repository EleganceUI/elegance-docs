# Passing Data with the Environment

> Define custom EnvironmentKey types, propagate reactive values down subtrees with .environment::<K>(val), read them with Environment::<K>::new(), and use built-in keys like RouterKey, WindowKey, and AppKey.

Passing props explicitly works well across one or two levels of components. Once an app grows to a navigation shell, toolbars, sidebars, and deeply nested rows, threading shared concerns like density preferences, an API client, feature flags, or the current user through every intermediate component becomes noisy and brittle.

Elegance solves this with the **Environment**: an immutable, scoped key-value map inherited down the view tree. Any ancestor can override a key for its subtree with `.environment::<K>(value)`, and any descendant can read that key directly with `Environment::<K>::new().get()`.

## Mental Model: Scoped Inheritance Down the Tree

Think of `EnvironmentValues` like lexical scoping for views:

- Values flow **strictly downward** from parent to children.
- Overriding a key on a view affects only that view and its descendants; siblings and ancestors keep their existing values.
- Copies of `EnvironmentValues` are cheap persistent linked lists, so nesting `.environment(...)` calls adds negligible overhead.
- Environment values can be **static or reactive**: `.environment::<K>(val)` accepts any `impl IntoProp<K::Value>`, including a plain value, a `State<T>`, a `Computed<T>`, or a closure. When a reactive environment value changes, only descendants that actually read that key update.

## Step 1: Define a Custom `EnvironmentKey`

Every environment entry is identified by a zero-sized marker struct implementing `EnvironmentKey`. Keys are matched by both their `NAME` string and `Value` type, so use a unique namespaced constant (like `"myapp.density"`):

```rust
use eleganceui::prelude::*;

#[derive(Clone, Copy, PartialEq, Eq)]
pub enum Density {
    Comfortable,
    Compact,
}

pub struct DensityKey;

impl EnvironmentKey for DensityKey {
    type Value = Density;
    const NAME: &'static str = "myapp.density";

    fn default_value(_env: &EnvironmentValues) -> Density {
        Density::Comfortable
    }
}
```

Because `default_value` receives `&EnvironmentValues`, a key's default can even derive itself from another environment setting (such as the current theme or color scheme).

## Step 2: Provide the Value on an Ancestor

Attach `.environment::<K>(value)` (`EnvironmentExt`) to any built-in view, or to a component that derives `EnvironmentExt`. Pass a plain value for fixed overrides, or pass a `State<T>`, `Computed<T>`, or closure so descendants update reactively:

```rust
#[component]
fn AppShell() -> impl IntoView {
    let compact = State::new(false);
    let density = compact.map(|is_compact| {
        if *is_compact {
            Density::Compact
        } else {
            Density::Comfortable
        }
    });

    elg! {
        VStack(alignment: .leading, spacing: 0) {
            Toolbar(compact: compact)
            // WorkspaceContent derives EnvironmentExt
            WorkspaceContent()
                .environment::<DensityKey>(density)
        }
    }
}
```

You can also override a key again deeper in the tree. For example, a dense inspector panel inside `WorkspaceContent` can pin itself to compact density regardless of the outer toggle:

```rust
elg! {
    // InspectorPanel derives EnvironmentExt
    InspectorPanel()
        .environment::<DensityKey>(Density::Compact)
}
```

## Step 3: Read the Value Inside Any Descendant

Inside a `#[component]` body, style, or modifier body, construct `Environment::<K>::new()` and call `.get()` where you need the value. When called inside a reactive closure (like a padding or opacity prop), reading `.get()` automatically tracks changes to that environment key:

```rust
#[component]
fn FileRow(name: String, size_label: String) -> impl IntoView {
    let density = Environment::<DensityKey>::new();

    elg! {
        HStack(spacing: 10) {
            Text(name)
            Spacer()
            Text(size_label).foreground_style(.secondary)
        }
        .padding(horizontal: 14)
        .padding_edges(Edges::VERTICAL, move || match density.get() {
            Density::Comfortable => 10.0,
            Density::Compact => 4.0,
        })
    }
}
```

> **WARNING**
> ::new() while building the view">
> `Environment::<K>::new()` captures the active `EnvironmentValues` at the point where your component is lowered into the tree. Call `Environment::<K>::new()` at the top of your `#[component]` body and move the resulting handle into reactive closures or event handlers, rather than calling `Environment::<K>::new()` inside a button click callback.

## Sharing Mutable App State via the Environment

Because `State<T>` is `Clone + Copy + 'static`, you can place a `State<T>` or a small struct of `State<T>` handles directly into an `EnvironmentKey`. That gives any descendant direct read and write access to shared app state without prop drilling:

```rust
#[derive(Clone, Copy)]
pub struct AuthStore {
    pub user: State<Option<String>>,
}

pub struct AuthStoreKey;

impl EnvironmentKey for AuthStoreKey {
    type Value = Option<AuthStore>;
    const NAME: &'static str = "myapp.auth_store";

    fn default_value(_: &EnvironmentValues) -> Option<AuthStore> {
        None
    }
}

#[component]
fn SignOutButton() -> impl IntoView {
    let store = Environment::<AuthStoreKey>::new().get();

    elg! {
        Button("Sign Out", move || {
            if let Some(auth) = store {
                auth.user.set(None);
            }
        })
    }
}
```

Notice that `AuthStore` itself does not change when `auth.user` updates; only views that call `auth.user.get()` or `auth.user.read()` re-evaluate.

## Built-In Environment Keys

Elegance uses the exact same `Environment::<K>::new().get()` mechanism to expose framework services to your components:

### Built-In Environment Keys

| Option | Type | Description |
| --- | --- | --- |
| `RouterKey` | `Navigator` | Active URL navigator inside a Router for pushing, replacing, or reading the current route. |
| `ClipboardKey` | `ClipboardHandle` | System clipboard handle for reading and writing plain text, HTML, images, or file paths. |
| `WindowKey` | `WindowRef` | Handle to the current window for updating the window title, minimizing, maximizing, or closing. |
| `AppKey` | `Option<AppHandle>` | Running application handle for opening secondary windows, querying multi-window support, or quitting. |
| `FocusKey` | `Option<FocusManager>` | Focus manager for inspecting or moving keyboard focus inside the current window. |
| `FocusScopeKey` | `Option<FocusHandle>` | Nearest enclosing focus scope created by .focus_scope(...) or .focus_trap(...). |
| `PopupHostKey` | `Option<Rc<dyn PopupHost>>` | Popup window host when the platform supports separate popup windows (None on fallback overlay hosts). |

For example, copying a share link to the clipboard from any deeply nested button takes just a few lines:

```rust
#[component]
fn CopyLinkButton(url: String) -> impl IntoView {
    let clipboard = Environment::<ClipboardKey>::new().get();

    elg! {
        Button("Copy Link", move || {
            clipboard.set_text(&url);
        })
    }
}
```

## Theme & System Modifiers on `EnvironmentExt`

Several common environment overrides have dedicated convenience modifiers on `EnvironmentExt`:

- **`.color_scheme(.dark | .light)`**: forces dark or light mode for a subtree.
- **`.theme(custom_theme)`**: applies a custom design-token theme to a subtree.
- **`.layout_direction(.left_to_right | .right_to_left)`**: overrides text and stack direction for localization testing or RTL regions.
- **`.reduced_motion(true)`**: disables non-essential animations in a subtree.
- **`.safe_area_insets(insets)`**: overrides safe-area insets for embedded previews.

When you need a single property that reacts to both `EnvironmentValues` (such as theme colors) and local `State<T>`, use `Prop::from_environment(|env| ...)`:

```rust
elg! {
    // CardContent derives StyleExt
    CardContent()
        .background(Prop::from_environment(move |env| {
            let base = env.color(ThemeColor::Surface);
            ShapeStyle::Color(if selected.get() { base.with_opacity(0.9) } else { base })
        }))
}
```

> **INFO: Popovers and floating content**
> When Elegance opens a popup window (such as a popover, menu, or tooltip), it derives the popup's environment via `EnvironmentValues::for_popup()` so theme colors and custom `EnvironmentKey` values remain available inside floating panels.

## Bundling Multiple Overrides with `EnvironmentModifier`

If your design system applies several environment overrides together (such as switching theme, density, and reduced motion at once), implement `EnvironmentModifier` and apply it with `.environment_modifier(...)`:

```rust
struct PresentationMode;

impl EnvironmentModifier for PresentationMode {
    fn apply(&self, values: &mut EnvironmentValues) {
        values.set::<DensityKey>(Density::Comfortable);
    }
}

elg! {
    // SlideDeck derives EnvironmentExt
    SlideDeck().environment_modifier(PresentationMode)
}
```

## Next Steps

- See `RouterKey` in action in [URL-Path Routing](../navigation/url-routing.md).
- Learn how themes and design tokens flow through `EnvironmentValues` in [Themes, Colors & Design Tokens](../visuals/themes-and-tokens.md).
- Explore `AppKey` and `WindowKey` in [Windows, Title Bars & Multi-Window Apps](../platform/windows-and-multi-window.md).

### Environment APIs

- [`Environment`](../../reference/styles-tokens.md) (struct): Reads typed EnvironmentKey values reactively inside components and styles.
- [`EnvironmentKey`](../../reference/styles-tokens.md) (trait): Defines a custom typed key with a stable NAME and default_value.
- [`EnvironmentValues`](../../reference/styles-tokens.md) (struct): Scoped key-value map inherited down the view tree.
- [`EnvironmentExt`](../../reference/modifiers.md) (trait): Provides .environment::<K>(), .color_scheme(), .theme(), and .layout_direction().
- [`EnvironmentModifier`](../../reference/styles-tokens.md) (trait): Bundles multiple EnvironmentValues overrides into a single reusable modifier.
- [`RouterKey`](../../reference/styles-tokens.md) (struct): Built-in key providing the active URL Navigator.
- [`ClipboardKey`](../../reference/styles-tokens.md) (struct): Built-in key providing the window ClipboardHandle.
- [`WindowKey`](../../reference/styles-tokens.md) (struct): Built-in key providing the current WindowRef.
- [`AppKey`](../../reference/app-windows.md) (struct): Built-in key providing the running AppHandle.
- [`FocusKey`](../../reference/styles-tokens.md) (struct): Built-in key providing the window FocusManager.
