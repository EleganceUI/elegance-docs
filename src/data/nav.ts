export interface NavItem {
  title: string;
  slug: string;
  badge?: string;
}

export interface NavSection {
  title: string;
  accent: string;
  items: NavItem[];
}

export const DOC_NAV: NavSection[] = [
  {
    title: 'Getting Started',
    accent: '#38bdf8',
    items: [
      { title: 'Introduction', slug: 'start/introduction' },
      { title: 'Installation', slug: 'start/installation' },
      { title: 'Your First App', slug: 'start/first-app', badge: 'Demo' },
      { title: 'Core Concepts', slug: 'start/concepts' },
    ],
  },
  {
    title: 'Building UI',
    accent: '#818cf8',
    items: [
      { title: 'The elg! DSL & Views', slug: 'guides/dsl-and-views' },
      { title: 'Layout & Containers', slug: 'guides/layout', badge: 'Demo' },
      { title: 'State & Reactivity', slug: 'guides/state', badge: 'Demo' },
      { title: 'Controls & Tables', slug: 'guides/controls', badge: 'Demo' },
      { title: 'Modals & Overlays', slug: 'guides/modals-and-overlays', badge: 'Demo' },
      { title: 'Text, Fonts & Icons', slug: 'guides/text-and-icons' },
    ],
  },
  {
    title: 'Visuals & Motion',
    accent: '#c084fc',
    items: [
      { title: 'Styling & Design Tokens', slug: 'guides/styling-and-tokens' },
      { title: 'Shapes, Blur & Effects', slug: 'guides/shapes-and-effects', badge: 'Demo' },
      { title: 'Animation & Transitions', slug: 'guides/animation', badge: 'Demo' },
      { title: 'Canvas & Direct wgpu', slug: 'guides/canvas-and-wgpu' },
    ],
  },
  {
    title: 'Platform & Tooling',
    accent: '#34d399',
    items: [
      { title: 'Windows & Desktop APIs', slug: 'guides/windows-and-desktop' },
      { title: 'Web & WebAssembly', slug: 'guides/web' },
      { title: 'Inspector & Performance', slug: 'guides/inspector-and-debugging' },
      { title: 'Accessibility', slug: 'guides/accessibility' },
    ],
  },
];

export function flattenNav(): Array<NavItem & { section: string }> {
  return DOC_NAV.flatMap((section) =>
    section.items.map((item) => ({ ...item, section: section.title })),
  );
}

export function getPrevNext(currentSlug: string) {
  const flat = flattenNav();
  const idx = flat.findIndex((item) => item.slug === currentSlug);
  return {
    prev: idx > 0 ? flat[idx - 1] : null,
    next: idx >= 0 && idx < flat.length - 1 ? flat[idx + 1] : null,
    section: idx >= 0 ? flat[idx].section : 'Documentation',
  };
}

export interface DemoEntry {
  id: string;
  title: string;
  tagline: string;
  description: string;
  height: number;
  tags: string[];
  wide?: boolean;
  guideSlug: string;
  sourceSnippet: string;
}

export const DEMOS: DemoEntry[] = [
  {
    id: 'counter',
    title: 'Counter',
    tagline: 'Minimal reactive state in 20 lines of Rust',
    description:
      'A complete Elegance window with reactive string interpolation, fine-grained state updates, and native GPU text rendering.',
    height: 420,
    tags: ['State', 'elg!', 'Typography'],
    guideSlug: 'start/first-app',
    sourceSnippet: `#[component]
fn Counter() -> impl IntoView {
    let mut count = State::new(0);

    elg! {
        VStack(spacing: 16) {
            Text("{count}").font(.large_title)
            HStack(spacing: 8) {
                Button("−", move || count -= 1)
                Button("+", move || count += 1)
            }
        }
        .padding(24)
    }
}`,
  },
  {
    id: 'todos',
    title: 'Todos',
    tagline: 'TextField, keyed ForEach, animated list transitions, and popovers',
    description:
      'Add, check off, and remove items with animated row transitions, custom hover surfaces, derived counts, and a contextual empty-state popover.',
    height: 420,
    tags: ['ForEach', 'Binding', 'Transitions'],
    guideSlug: 'guides/state',
    sourceSnippet: `ForEach(todos, id: |t| t.id) { todo in
    TodoRow(id: todo.id, title: todo.title.clone(), todos: todos)
        .transition(Transition::opacity())
}`,
  },
  {
    id: 'core-elements',
    title: 'Core Elements Showcase',
    tagline: 'TabView, Stepper, Radio groups, RangeSlider, ComboBox, ColorPicker, Table, Flow & Modals',
    description:
      'Explore the full built-in control set: interactive tabs, wrapped flow layouts, virtualized sortable tables, HSV color picker, sheets, and alerts.',
    height: 540,
    tags: ['Controls', 'TabView', 'Table', 'HFlow', 'Modals'],
    wide: true,
    guideSlug: 'guides/controls',
    sourceSnippet: `TabView(tab, [
    Tab(DemoTab::Controls, "Controls", || elg! { ControlsTab() }),
    Tab(DemoTab::Pickers, "Pickers", || elg! { PickersTab() }),
    Tab(DemoTab::Table, "Table", || elg! { TableTab() }),
    Tab(DemoTab::Flow, "Flow", || elg! { FlowTab() }),
    Tab(DemoTab::Modals, "Modals", || elg! { ModalsTab() }),
])`,
  },
  {
    id: 'effects-gallery',
    title: 'GPU Effects Gallery',
    tagline: 'Backdrop blur materials, blend modes, layered shadows, gradients & masks',
    description:
      'Every effect runs on the GPU via wgpu: real-time frosted glass, interactive blur radius slider, 12 blend modes, inner shadows, and spring-animated rotations.',
    height: 560,
    tags: ['wgpu', 'Backdrop Blur', 'Shadows', 'Masks'],
    wide: true,
    guideSlug: 'guides/shapes-and-effects',
    sourceSnippet: `Text("regular")
    .padding(10)
    .background_in(ThemeColor::GlassRegular, RoundedRectangle(12))
    .backdrop_blur_in(ThemeBlur::Xl, RoundedRectangle(12), |o| {
        o.saturation(1.8).noise(0.02)
    })`,
  },
  {
    id: 'animation',
    title: 'Continuous Animations',
    tagline: '60+ FPS declarative motion curves & springs on the frame clock',
    description:
      'Implicit property animations driven by Elegance’s frame clock with automatic smooth interpolation for offsets, opacity, and scale.',
    height: 360,
    tags: ['Animation', 'Curves', 'Frame Clock'],
    guideSlug: 'guides/animation',
    sourceSnippet: `RoundedRectangle(16.0)
    .fill(Color::new(0.24, 0.56, 0.96, 1.0))
    .frame(96, 96)
    .offset(move || if active.get() { 60.0 } else { -60.0 }, 0.0)
    .animation(Animation::smooth(1.2).repeat_forever(true), active)`,
  },
  {
    id: 'popover',
    title: 'Interactive Popovers',
    tagline: 'Anchored floating panels with two-way bindings and Esc dismissal',
    description:
      'Popovers anchor to any view edge, rebuild on open, and stay synchronized with parent reactive state—using native popup windows on desktop and floating panels on the web.',
    height: 360,
    tags: ['Popover', 'Floating Layer', 'Bindings'],
    guideSlug: 'guides/modals-and-overlays',
    sourceSnippet: `Button("Edit…", move || editing.set(true))
    .popover(editing, move || elg! {
        Editor(name: name, shared: shared, editing: editing)
    })`,
  },
  {
    id: 'grids',
    title: 'Adaptive Grids & Tables',
    tagline: 'Responsive VGrid columns alongside structured GridRow alignment',
    description:
      'Combine adaptive card grids that automatically reflow with container width and structured multi-column grids with spanning cells and aligned numbers.',
    height: 460,
    tags: ['VGrid', 'Grid', 'Responsive'],
    wide: true,
    guideSlug: 'guides/layout',
    sourceSnippet: `VGrid([GridItem::adaptive(150)], spacing: 12) {
    ForEach(games(), id: |g| g.id) { game in
        Card(game: game.clone())
    }
}`,
  },
];
