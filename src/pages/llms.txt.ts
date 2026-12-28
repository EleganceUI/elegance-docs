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
    '- Import everything via `use eleganceui::prelude::*;` (includes `elg!`, `#[component]`, `#[derive(Route)]`, `#[derive(DotValues)]`, `#[elg_builder]`, `asset!`, all views, controls, state handles, and all 41 `*Ext` view modifier traits).',
    '- Reactive state (`State<T>`, `Binding<T>`, `Computed<T>`, `Signal<T>`) consists of scoped `Copy` handles. Never `.clone()` `State` or wrap it in `Rc<RefCell<_>>`.',
    '- Per-control styling uses inherent `.style(...)` (e.g. `Button("Save", f).style(BorderedButtonStyle)`, `Picker(...).style(RadioPickerStyle::new())`), while subtree defaults use `.control_style(...)` (`ControlStyleExt`). Only `MenuButton` exposes `.button_style(...)` + `.menu_style(...)`.',
    '- Read environment values with `Environment::<K>::new().get()` (e.g. `Environment::<RouterKey>::new().get()` for `Navigator`, `Environment::<AppKey>::new().get()` for `Option<AppHandle>`, `Environment::<ClipboardKey>::new().get()` for `ClipboardHandle`). There is no `use_environment` function.',
    '- Inside `elg!`, `Image(arg)` dispatches purely on Rust type via `IntoImage`: `&str`/`String` = icon (`Image::system`), `asset!("...")` = embedded asset (`ImageSource`), `&Path`/`PathBuf` = file (`Image::file`), `Arc<[u8]>`/`Vec<u8>` = encoded bytes.',
    '- Progress indicator type is `Progress` (e.g. `Progress()`, `Progress(fraction)`, `Progress::indeterminate()`), not `ProgressView`.',
    '- `NavigationDirection` variants are `Forward`, `Back`, `Replace`; `NavigateAnswer` variants are `Proceed`, `Stay`, `Redirect(UrlPath)`.',
    '- Rich text uses `Text { ... }` (flowing `Text`/`Link` children plus inline views) and `.format(|text: &TextFormat| ...)` on `Text`, `TextField`, and `TextArea` (`StyledText`, `TextRun`, `TextSpan`, `RunStyle`, and `.styler(...)` were removed).',
    '- Build and serve any standalone app for WebAssembly with `cargo elegance web [--release] [--serve [PORT]]`, configured in `[package.metadata.web]`.',
    '',
    '## Quick Links',
    '',
    `- [All View Modifiers (${VIEW_MODIFIERS.length} modifiers across 41 extension traits)](${llmsUrl(site, 'llms/reference/modifiers.md')}): Task-grouped index of every chained modifier (\`.padding\`, \`.frame\`, \`.on_appear\`, \`.background_in\`, \`.popover\`, \`.control_style\`, \`.accessibility_live_region\`, etc.) with exact signatures.`,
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
