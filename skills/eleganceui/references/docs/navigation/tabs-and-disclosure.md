# Tabs & Disclosure Groups

> Switch between sections with TabView, build bars of any views with TabBar and TabItem, keep the tab in the URL, style tabs with TabStyle, and reveal sections with DisclosureGroup.

Tabs switch between things at the same level: the sections of a settings page, open documents, or the pages of a project. `TabView` is the short form, a bar of tabs with the content of the selected one. It is made of a `TabBar`, which you can use by itself when the bar should hold more than tabs or stand somewhere else.

`DisclosureGroup` does a smaller job: it opens a section in place, below its header.

## Switching Sections with `TabView`

`TabView` takes a selection and a block of `Tab`s, each with its value, its label, and its content. Any `Clone + PartialEq + 'static` type works as the value; for fixed tabs an enum is the clearest:

```rust
use eleganceui::prelude::*;

#[derive(Clone, Copy, PartialEq)]
enum SettingsTab {
    General,
    Appearance,
    Shortcuts,
}

#[component]
fn PreferencesWindow() -> impl IntoView {
    let active = State::new(SettingsTab::General);

    elg! {
        TabView(active, placement: .top) {
            Tab(SettingsTab::General, "General") {
                GeneralSettingsPane()
            }
            Tab(SettingsTab::Appearance, "Appearance") {
                AppearanceSettingsPane()
            }
            Tab(SettingsTab::Shortcuts, "Shortcuts") {
                ShortcutsSettingsPane()
            }
        }
    }
}
```

A label is any `impl IntoLabel`: a string such as `"General"`, or a title with an icon such as `Label("General", Image::system("gear"))`.

> **INFO: Only the selected tab is mounted**
> `TabView` mounts the content of the selected tab and nothing else, and switching away ends that content with its state. Keep what must survive a switch, such as a draft, in a `State` that the parent owns.

### Tab Placement

`placement:` says which side of the content the bar is on. It works for `TabView` and `TabBar`:

- **`.top`** (default) and **`.bottom`:** The tabs are side by side.
- **`.leading`** and **`.trailing`:** The tabs are one below the other, which suits a settings window with many sections.

### How Wide a Tab Is

A tab is as wide as what is in it. `min_tab_width:` and `max_tab_width:` limit all tabs of a `TabView` or a `TabBar`, and a label that does not fit ends in an ellipsis:

```rust
elg! {
    TabBar(open, min_tab_width: 80, max_tab_width: 200, style: CardTabStyle) {
        ForEach(docs, id: |doc| doc.id) { doc in
            TabItem(doc.id) { Text(doc.title.clone()) }
        }
    }
}
```

## What the Tabs Select

`TabView` and `TabBar` take any binding, so you decide where the selection lives.

### A `State`

`TabView(active)` with a `State` is right when nobody needs to come back to the tab. A reload or a link opens the first one again.

### A Query Parameter

Bind the tabs to the query of the URL, and a reload, a shared link, or a deep link opens the same tab. `#[derive(RouteParam)]` makes the enum a value that can be written in a URL:

```rust
use eleganceui::prelude::*;

#[derive(RouteParam, Clone, Copy, PartialEq, Default)]
enum AccountTab {
    #[default]
    Profile,
    Security,
}

#[component]
fn AccountPage() -> impl IntoView {
    let nav = Environment::<RouterKey>::new().get();
    let tab = nav.query_binding::<AccountTab>("tab");

    elg! {
        // /account, or /account?tab=security
        TabView(tab) {
            Tab(AccountTab::Profile, "Profile") { ProfilePane() }
            Tab(AccountTab::Security, "Security") { SecurityPane() }
        }
    }
}
```

The page around the tabs stays mounted when the tab changes. See [Bind Controls to the Query](url-routing.md#bind-controls-to-the-query).

### Tabs That Are Pages

When each tab is a page of its own, use a `TabBar` without a selection. Its tabs go to routes with `to:`. Put it in a layout, above the `Slot()` that shows the pages:

```rust
use eleganceui::prelude::*;

#[component]
fn ProjectLayout(id: u64) -> impl IntoView {
    elg! {
        VStack(alignment: .leading, spacing: 0) {
            TabBar(spacing: 4) {
                TabItem(to: AppRoute::Overview { id }) { Text("Overview") }
                TabItem(to: AppRoute::Tasks { id }) { Text("Tasks") }
                TabItem(to: AppRoute::Files { id }) { Text("Files") }
            }
            Slot()
        }
    }
}
```

- **Which tab is selected:** The one whose route is the closest to the current page: the page itself, or one above it. On `/projects/7/tasks/3` that is the tab of `/projects/7/tasks`.
- **What a press does:** It goes to the route, as a `Link` does, and Back returns to the tab before. With `replace: true` the tab takes the place of the current history entry, so Back leaves the project instead. A `Ctrl` or `Cmd` click opens the route elsewhere.
- **The bar stays:** It is part of the layout, so it is not made again when the page changes.

## A Bar of Your Own with `TabBar` and `TabItem`

`TabBar` is the bar without the content. Use it when the bar holds more than tabs, or when you show the content yourself. This is the bar of an editor: documents that can be closed, and a button that adds one.

```rust
use eleganceui::prelude::*;

#[derive(Clone, PartialEq)]
struct Doc {
    id: u32,
    title: String,
}

#[component]
fn DocTabs(docs: State<Vec<Doc>>, open: State<u32>) -> impl IntoView {
    let close = move |id: u32| docs.update(|docs| docs.retain(|doc| doc.id != id));
    let add = move || {
        docs.update(|docs| {
            let id = docs.iter().map(|doc| doc.id).max().map_or(1, |last| last + 1);

            docs.push(Doc { id, title: format!("Untitled {id}") });
        });
    };

    elg! {
        TabBar(open, spacing: 4, style: CardTabStyle) {
            ForEach(docs, id: |doc| doc.id) { doc in
                TabItem(doc.id, on_close: { let id = doc.id; move || close(id) }) {
                    Image("file-text")
                    Text(doc.title.clone())
                }
            }
            Button("+", add).style(PlainButtonStyle)
        }
    }
}
```

- **In the bar:** Any views in any order: `TabItem`s, a `ForEach` of them, buttons, fields, and spacers. The bar is as long as what is in it, and scrolls when it runs out of room. A `Spacer()` makes it as long as it is offered and pushes what follows to the end. A button beside the bar, not in it, stays in sight while the tabs scroll.
- **In a tab:** Any views. A button in a tab takes the presses on it, and the rest of the tab selects it.
- **Closing:** `on_close:` says what closes the tab. A middle click and the `Delete` key run it, and `CardTabStyle` draws a button for it. The tab goes away when you take it out of your list, and if it had keyboard focus, the tab beside it gets the focus.
- **Keys:** The arrow keys, `Home`, and `End` move from tab to tab and select it.

> **WARNING: Select another tab when you close the open one**
> Closing does not change the selection. If the closed tab was the open one, no tab is selected until you set the selection, usually to the tab beside it.

## Tabs from a List

A `TabView` takes a `ForEach` too, and any other views to go among its tabs:

```rust
use eleganceui::prelude::*;

#[component]
fn DocumentTabs(docs: State<Vec<Doc>>, open: State<u32>) -> impl IntoView {
    elg! {
        TabView(open, style: CardTabStyle) {
            ForEach(docs, id: |doc| doc.id) { doc in
                Tab(doc.id, doc.title.clone()) {
                    DocumentEditor(id: doc.id)
                }
            }
        }
    }
}
```

The tabs are matched by their value. When others are added, closed, or moved, the open tab keeps its state, its scroll position, and its focus. The bar scrolls to keep the selected tab in sight, also when your code changes the selection.

## Styling Tabs with `TabStyle`

Three styles are built in. Set one on a bar or a `TabView` with `style:`, on a single tab, or on everything below a view with `.control_style(...)`:

- **`UnderlineTabStyle`** (default): a line in the tint under the selected tab.
- **`PillTabStyle`:** the selected tab on a rounded fill in a light shade of the tint.
- **`CardTabStyle`:** tabs like those of a browser, with a close button on tabs that have `on_close`.

For a look of your own, implement `TabStyle`. `make_body` draws one tab, and the optional `make_bar` draws what is around all of them:

```rust
use eleganceui::prelude::*;

struct DotTabStyle;

impl TabStyle for DotTabStyle {
    fn make_body(&self, tab: TabConfiguration) -> View {
        let label = tab.label();
        let dot = tab.clone();
        let text = tab;

        elg! {
            HStack(spacing: 6) {
                Circle()
                    .foreground_style(.accent)
                    .frame(6, 6)
                    .opacity(move || if dot.is_selected() { 1.0 } else { 0.0 })
                { label }
            }
            .padding(horizontal: 12, vertical: 8)
            .foreground_style(move || if text.is_selected() { ThemeColor::Primary } else { ThemeColor::Secondary })
        }
        .into_view()
    }

    fn make_bar(&self, bar: TabBarConfiguration) -> View {
        elg! {
            { bar.tabs() }
                .background_in(.surface, RoundedRectangle(10))
        }
        .into_view()
    }
}
```

`TabConfiguration` has `label()`, `is_selected()`, `is_hovered()`, `is_pressed()`, `is_focused()`, `is_enabled()`, `is_closable()`, and `close()` for a close button of your own. Where `is_limited()` is true, the bar has a `min_tab_width` or a `max_tab_width`, and the body has to fill the width it is offered, for example with `.frame(width: .fill)`. The body of a tab is made once, so read the state inside closures, as above. The bar itself handles the pointer, the keys, focus, and scrolling. See [Custom Control Styles](../visuals/custom-control-styles.md).

## Collapsible Sections with `DisclosureGroup`

`DisclosureGroup` reveals secondary content beneath a clickable header with a rotating chevron. Because collapsed children remain completely unmounted until expanded, you can stack dozens of sections in an inspector or settings screen without paying layout or state cost for closed ones.

### Controlled vs. Uncontrolled Expansion

Use the **controlled** form when another control (such as an "Expand All" button or persisted preferences) needs to read or change the open state:

```rust
#[component]
fn RenderDiagnostics() -> impl IntoView {
    let show_advanced = State::new(false);
    let verbose_logs = State::new(false);
    let show_wireframes = State::new(false);

    elg! {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("Diagnostics").font(.headline)
                Spacer()
                Button(
                    Text(move || if show_advanced.get() { "Collapse" } else { "Expand" }.to_string()),
                    move || show_advanced.toggle(),
                )
                .style(PlainButtonStyle)
            }

            DisclosureGroup("Advanced GPU flags", show_advanced) {
                VStack(alignment: .leading, spacing: 8) {
                    Toggle("Verbose pipeline logging", verbose_logs)
                    Toggle("Draw wireframe overlays", show_wireframes)
                }
            }
        }
        .padding(16)
    }
}
```

Use the **uncontrolled** form when the disclosure group only needs to track its own toggle state:

```rust
elg! {
    DisclosureGroup("Release notes") {
        Text("Added scrollable tab strips and drag-to-close split panes.")
            .foreground_style(.secondary)
    }
}
```

If an uncontrolled group should start open, construct it with `DisclosureGroup::uncontrolled("Release notes").initially_expanded(true).content(...)`.

### Nesting Disclosure Groups for Outlines and Inspectors

Disclosure groups compose cleanly inside one another to form lightweight tree inspectors or grouped settings:

```rust
elg! {
    VStack(alignment: .leading, spacing: 8) {
        DisclosureGroup("Export Settings", export_open) {
            VStack(alignment: .leading, spacing: 8) {
                Toggle("Embed color profile", embed_profile)
                DisclosureGroup("Compression options") {
                    VStack(alignment: .leading, spacing: 8) {
                        Slider(quality).min(0.1).max(1.0)
                        Toggle("Strip metadata", strip_meta)
                    }
                }
            }
        }
    }
}
```

> **TIP: Styling disclosure groups**
> Pass `.style(...)` with a `DisclosureGroupStyle` to a single group, or put `.control_style(...)` on an ancestor to style every group below it. See [Custom Control Styles](../visuals/custom-control-styles.md).

### Tab & Disclosure Builders

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `on_close: action` | `impl FnMut()` | - | On Tab and TabItem: what a middle click, the Delete key, and the close button of a style run. |
| `.initially_expanded(bool)` | `bool` | `false` | Sets the starting open state on DisclosureGroup::uncontrolled(...). |

### Tab & Disclosure APIs

- [`TabView`](../../reference/controls.md) (struct): A bar of tabs with the content of the selected one, on any side.
- [`Tab`](../../reference/controls.md) (struct): A tab of a TabView: a value, a label, and the content shown while it is selected.
- [`TabBar`](../../reference/controls.md) (struct): A bar of tabs and any other views, over a selection or the routes of a router.
- [`TabItem`](../../reference/controls.md) (struct): A tab of a TabBar that holds any views and stands for a value or a route.
- [`TabPlacement`](../../reference/controls.md) (enum): Which side of the content the bar is on: Top, Bottom, Leading, or Trailing.
- [`TabStyle`](../../reference/styles-tokens.md) (trait): How tabs and their bar look: UnderlineTabStyle, PillTabStyle, CardTabStyle, or your own.
- [`TabConfiguration`](../../reference/controls.md) (struct): The label and state of one tab, given to TabStyle::make_body.
- [`DisclosureGroup`](../../reference/controls.md) (struct): Collapsible section that mounts its content while expanded.
- [`DisclosureGroupStyle`](../../reference/styles-tokens.md) (trait): Custom style trait for DisclosureGroup headers, chevrons, and animations.
