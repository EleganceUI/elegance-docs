# Tabs & Disclosure Groups

> Organize sibling screens with TabView (including dynamic tabs and scrollable strips) and create lazily mounted collapsible sections with DisclosureGroup.

Not every view change calls for a router or a slide transition. When users switch freely between peer views (like Preferences panes or open documents) or expand optional details in place, `TabView` and `DisclosureGroup` give you clean, keyboard-accessible containers with minimal boilerplate.

## Switching Sibling Views with `TabView`

`TabView` binds to a `State<T>` (or `Binding<T>`) representing the active tab value and renders one `Tab` body at a time. Any `Clone + PartialEq + 'static` type works as the tab key, though an enum is usually the clearest choice for fixed tabs:

```rust
use eleganceui::prelude::*;

#[derive(Clone, Copy, PartialEq, Eq)]
enum SettingsTab {
    General,
    Appearance,
    Shortcuts,
    Sync,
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
            Tab(SettingsTab::Sync, "Cloud Sync") {
                SyncSettingsPane()
            }
        }
    }
}
```

### Tab Bar Placement (`TabPlacement`)

Position the tab strip on any side of the content using `placement:`:
- `TabPlacement::Top` (`.top`): standard horizontal bar above the pane (default).
- `TabPlacement::Bottom` (`.bottom`): horizontal bar below the pane, useful for compact layouts.
- `TabPlacement::Leading` (`.leading`): vertical tab rail along the leading edge, great for desktop Preferences windows with many sections.
- `TabPlacement::Trailing` (`.trailing`): vertical tab rail along the trailing edge.

`Tab` labels accept any `impl IntoLabel`, so you can pass a plain string (`"General"`) or an icon-and-title `Label("General", Image::system("gear"))`.

## Dynamic Tabs, Scrollable Strips, and State Preservation

Editors, browsers, and query tools open, close, and reorder tabs at runtime. Instead of hard-coding every `Tab` at compile time, build tabs dynamically from a `State<Vec<DocTab>>` using `TabView::new(selected).tabs(...)`:

```rust
#[derive(Clone, PartialEq)]
struct DocTab {
    id: u64,
    title: String,
}

#[component]
fn DocumentTabs(tabs: State<Vec<DocTab>>, active_id: State<u64>) -> impl IntoView {
    elg! {
        VStack(spacing: 0) {
            match tabs.get() {
                // The inner braces embed a Rust expression in the block of the arm.
                open_tabs => {{
                    TabView::new(active_id)
                        .placement(TabPlacement::Top)
                        .tabs(open_tabs.into_iter().map(|doc| {
                            Tab::new(doc.id, doc.title)
                                .content(elg! { DocumentEditor(doc_id: doc.id) })
                                .into_view()
                        }))
                }},
            }
        }
    }
}
```

Three behaviors make dynamic `TabView` reliable in real desktop and web apps:

1. **Preserving the open tab's state:** When you add a new tab, close a background tab, or reorder the tab list while another tab stays selected, Elegance keeps the active tab's mounted subtree intact. Local `State`, text input focus, and scroll offsets inside the active pane are preserved rather than reset.
2. **Scrollable tab strip:** When tabs fit within the available width (or height for `Leading`/`Trailing` rails), no scrollbar appears. As soon as tabs overflow, the tab strip automatically scrolls via mouse wheel, touch drag, pointer drag, and keyboard arrow navigation, and automatically scrolls to keep the selected tab in view when selection changes programmatically or when tabs are prepended.
3. **Graceful selection reconciliation:** If the tab list is empty, or if a dynamic update removes the currently selected tab, `TabView` handles the transition cleanly without panicking. When closing the active tab yourself, update `active_id` to an adjacent remaining tab ID so the user lands predictably on the neighbor tab.

> **INFO: Lazy mounting per tab**
> `TabView` mounts only the currently selected tab's content view. Switching away from a tab unmounts its subtree, so keep form data or editor buffers that must survive tab switches in a `State` owned by the parent (or a shared model) rather than local `State::new` inside the tab body.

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

> **TIP: Styling tabs and disclosures**
> Pass `.style(...)` to customize a single `TabView` (`TabViewStyle`) or `DisclosureGroup` (`DisclosureGroupStyle`), or apply `.control_style(...)` to an ancestor to style every tab view or disclosure group across a subtree. See [Custom Control Styles](../visuals/custom-control-styles.md).

### TabView & DisclosureGroup Builders

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `TabView(selection, placement: ...)` | `impl IntoBinding<T>, TabPlacement` | `TabPlacement::Top` | Binds the active tab key and chooses which edge holds the tab bar (Top, Bottom, Leading, Trailing). |
| `.tabs(views)` | `impl IntoIterator<Item = View>` | - | Supplies a dynamic collection of Tab views built at runtime. |
| `.initially_expanded(bool)` | `bool` | `false` | Sets the starting open state on DisclosureGroup::uncontrolled(...). |

### Tab & Disclosure APIs

- [`TabView`](../../reference/controls.md) (struct): Tabbed container with four-edge placement, scrollable strip, and dynamic tab reconciliation.
- [`Tab`](../../reference/controls.md) (struct): Individual tab pairing a selection value, label, and content view.
- [`TabPlacement`](../../reference/controls.md) (enum): Tab bar position: Top, Bottom, Leading, or Trailing.
- [`DisclosureGroup`](../../reference/controls.md) (struct): Collapsible section that lazily mounts its content while expanded.
- [`TabViewStyle`](../../reference/styles-tokens.md) (trait): Custom style trait for TabView bars and content containers.
- [`DisclosureGroupStyle`](../../reference/styles-tokens.md) (trait): Custom style trait for DisclosureGroup headers, chevrons, and animations.
