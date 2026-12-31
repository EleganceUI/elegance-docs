import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { DOC_NAV } from '../data/nav';
import { API_REF, VIEW_MODIFIERS } from '../data/api';
import { llmsUrl } from '../utils/llms';

export const GET: APIRoute = async ({ site }) => {
  const docs = await getCollection('docs');
  const descBySlug = new Map(docs.map((d) => [d.id, d.data.description]));

  const lines: string[] = [
    '# Elegance UI',
    '',
    '> Elegance is a declarative, reactive, GPU-rendered UI framework for Rust targeting Windows, macOS, Linux, and WebAssembly.',
    '> This index links to clean, text-only Markdown documentation and API reference files designed for LLM agents and automated tools.',
    '',
    '## Key Facts for Agents',
    '',
    '- Import everything via `use eleganceui::prelude::*;` (includes `elg!`, `#[component]`, `#[derive(Route)]`, `#[derive(DotValues)]`, `asset!`, all views, controls, state handles, and the ten families of view modifiers: `LayoutExt`, `StyleExt`, `TextExt`, `EventExt`, `OverlayExt`, `AnimationExt`, `EnvironmentExt`, `LifecycleExt`, `AccessibilityExt`, `ModifierExt`).',
    '- Built-in views have every modifier. A component has only the ones it derives: write `#[derive(ViewExt)]` under `#[component]` (or on a struct implementing `Component`) for all of them, or name families, as in `#[derive(LayoutExt, EventExt)]`. `Placement` (`.id`, `.transition`, `.grid_cell_columns`, `.layout_priority`, `.pane_size`, `.z_index`) is on every component without a derive.',
    '- A helper function whose callers put modifiers on its result returns `View` (end it with `.into_view()`), not `impl IntoView`.',
    '- A component takes a trailing `{ ... }` block with a `children: Children` prop, and a struct with a `children: Children` field and `#[derive(ChildrenExt)]`.',
    '- Reactive state (`State<T>`, `Binding<T>`, `Computed<T>`, `Signal<T>`) consists of scoped `Copy` handles. Never `.clone()` `State` or wrap it in `Rc<RefCell<_>>`.',
    '- Per-control styling uses inherent `.style(...)` (e.g. `Button("Save", f).style(BorderedButtonStyle)`, `Picker(...).style(RadioPickerStyle::new())`), while subtree defaults use `.control_style(...)` (`EnvironmentExt`).',
    '- `.frame(width: .., height: ..)` takes points, `.fill`, `.hug`, `.ideal`, or `.fraction(0.5)`. `min_width`, `max_width`, `min_height`, and `max_height` only limit and fill nothing: write `.frame(width: .fill, max_width: 600)`, and `.frame(height: .hug, max_height: 280)` for a `ScrollView` as high as its content. There is no `.infinity`, `fixed_size`, or `relative_frame`.',
    '- A menu opens near any view: `Button("File", move || open.toggle()).menu(open, || elg! { Menu { MenuItem("New", || {}) } })`. There is no `MenuButton`.',
    '- A sticky header is `.pinned(.top)` on the header of a `Section`, or `pinned_headers(|key| ..)` of a lazy stack. `ScrollView(anchor: .bottom)` follows a log, and `VStack(separators: Separator()) { .. }` puts lines between the rows.',
    '- A transition of your own says how the view looks while it is away: `.transition(opacity: 0, scale: 0.9, blur: 4)`.',
    '- A callback prop of a `#[component]` is `on_remove: impl Fn()`; callers pass any closure. Do not wrap it in a type of your own.',
    '- Read environment values with `Environment::<K>::new().get()` (e.g. `Environment::<RouterKey>::new().get()` for `Navigator`, `Environment::<AppKey>::new().get()` for `Option<AppHandle>`, `Environment::<ClipboardKey>::new().get()` for `ClipboardHandle`). There is no `use_environment` function.',
    '- Inside `elg!`, `Image(arg)` dispatches purely on Rust type via `IntoImage`: `&str`/`String` = icon (`Image::system`), a closure or a `State<String>` = icon whose name follows state (`Image(move || if open.get() { "caret-down" } else { "caret-right" })`), `asset!("...")` = embedded asset (`ImageSource`), `&Path`/`PathBuf` = file (`Image::file`), `Arc<[u8]>`/`Vec<u8>` = encoded bytes.',
    '- Progress indicator type is `Progress` (e.g. `Progress()`, `Progress(fraction)`, `Progress::indeterminate()`), not `ProgressView`.',
    '- The URL-path `Router` is the only navigation system. Go to pages with `Link("Tasks", to: route)` or `Navigator` (`nav.push(route)`, `nav.back()`), arrange the screen with `HSplitView` / `VSplitView`, and switch sections with `TabView` or `TabBar`. Keep a tab, filter, or search in the URL with `nav.query_binding::<T>("key")`; an enum gets there with `#[derive(RouteParam)]`. Use `Router::local("/")` for steps inside a sheet.',
    '- `NavigationDirection` variants are `Forward`, `Back`, `Replace`; `NavigateAnswer` variants are `Proceed`, `Stay`, `Redirect(UrlPath)`.',
    '- Read files that were dropped or chosen with `eleganceui::files::read_file(&path)`, and list a chosen folder with `read_folder(&path)`, so desktop and WebAssembly behave identically. `choose_files` and `choose_folders` work in the browser too when called from a click, tap, or key press; `choose_save_file` does not.',
    '- File functions are in `eleganceui::files`; notifications, badge, progress, tray icon, and `open_url` are in `eleganceui::platform`.',
    '- Save settings with `eleganceui::storage::kv()`, after the app got its id with `app.id("com.example.notes")`. Tokens and passwords go to `storage::secure()` (async), never to `kv()`, and records to `storage::database` (Cargo feature `database`). Import `Transaction` and `Key` of `storage::database` by name: the prelude has other types with these names.',
    '- Rich text uses `Text { ... }` (flowing `Text`/`Link` children plus inline views) and `.format(|text: &TextFormat| ...)` on `Text`, `TextField`, and `TextArea` (`StyledText`, `TextRun`, `TextSpan`, `RunStyle`, and `.styler(...)` were removed).',
    '- Embedded web content is opt-in behind the `webview` feature (`WebView`, `WebViewHandle`, `WebStorageHandle`, `WebViewCookie`, `WebViewProfile`, custom protocols, and headless `FakeWebViewHost` testing).',
    '- Build and serve any standalone app for WebAssembly with `cargo elegance web [--release] [--serve [PORT]]`, configured in `[package.metadata.web]`.',
    '',
    '## Quick Links',
    '',
    `- [All View Modifiers (${VIEW_MODIFIERS.length} modifiers by family)](${llmsUrl(site, 'llms/reference/modifiers.md')}): Task-grouped index of every chained modifier (\`.padding\`, \`.frame\`, \`.on_appear\`, \`.background_in\`, \`.popover\`, \`.control_style\`, \`.accessibility_live_region\`, etc.) with exact signatures.`,
    `- [Complete Handbook (single file)](${llmsUrl(site, 'llms-full.txt')}): All ${docs.length} documentation guides plus the full View Modifiers directory concatenated into one plain-text document.`,
    `- [Human Documentation Site](${llmsUrl(site, '')}): Interactive HTML documentation with live WebAssembly demos.`,
    '',
  ];

  for (const section of DOC_NAV) {
    lines.push(`## ${section.title}`);
    lines.push('');
    for (const item of section.items) {
      const desc = descBySlug.get(item.slug) || '';
      const url = llmsUrl(site, `llms/docs/${item.slug}.md`);
      lines.push(`- [${item.title}](${url})${desc ? `: ${desc}` : ''}`);
    }
    lines.push('');
  }

  lines.push('## API Reference by Category');
  lines.push('');
  for (const cat of API_REF.categories) {
    const count = API_REF.byCategory[cat.id]?.length || 0;
    const url = llmsUrl(site, `llms/reference/${cat.id}.md`);
    lines.push(`- [${cat.title} (${count} symbols)](${url}): ${cat.description}`);
  }
  lines.push('');

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
