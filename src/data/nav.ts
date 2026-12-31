import type { SymbolKind } from '../components/SymbolBadge.astro';

export interface NavSymbol {
  name: string;
  kind: SymbolKind;
  anchor?: string;
}

export interface NavItem {
  title: string;
  slug: string;
  kind?: SymbolKind;
  articleKind?: string;
  symbols?: NavSymbol[];
}

export interface NavSection {
  title: string;
  tone?: 'start' | 'essentials' | 'visuals' | 'platform';
  items: NavItem[];
}

export const DOC_NAV: NavSection[] = [
  {
    title: 'Getting Started',
    tone: 'start',
    items: [
      {
        title: 'Introduction',
        slug: 'start/introduction',
        kind: 'article',
        articleKind: 'Article',
      },
      {
        title: 'Installation & Project Setup',
        slug: 'start/installation',
        kind: 'article',
        articleKind: 'Article',
      },
      {
        title: 'Your First App',
        slug: 'start/first-app',
        kind: 'demo',
        articleKind: 'Tutorial',
        symbols: [
          { name: 'App', kind: 'struct' },
          { name: 'WindowDesc', kind: 'struct' },
          { name: '#[component]', kind: 'macro' },
        ],
      },
      {
        title: 'How Elegance Works',
        slug: 'start/concepts',
        kind: 'article',
        articleKind: 'Article',
        symbols: [
          { name: 'View', kind: 'struct' },
          { name: 'Prop', kind: 'enum' },
          { name: 'Scope', kind: 'struct' },
          { name: 'post_to_ui_thread', kind: 'fn' },
        ],
      },
    ],
  },
  {
    title: 'Views & the elg! DSL',
    tone: 'essentials',
    items: [
      {
        title: 'Writing Views with elg!',
        slug: 'views/elg-dsl',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'elg!', kind: 'macro' },
          { name: 'IntoView', kind: 'trait' },
        ],
      },
      {
        title: 'Components & In-Place Updates',
        slug: 'views/components',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: '#[component]', kind: 'macro' },
          { name: 'Component', kind: 'trait' },
        ],
      },
      {
        title: 'Conditional Views & Lists',
        slug: 'views/control-flow-and-lists',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'ForEach', kind: 'struct' },
          { name: 'If', kind: 'struct' },
          { name: 'Group', kind: 'struct' },
          { name: 'EmptyView', kind: 'struct' },
        ],
      },
      {
        title: 'View Modifiers & Chaining',
        slug: 'views/modifiers',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'ViewExt', kind: 'trait' },
          { name: 'ViewModifiers', kind: 'struct' },
          { name: 'Placement', kind: 'trait' },
          { name: 'ViewModifier', kind: 'trait' },
        ],
      },
      {
        title: 'Custom Builders & Dot Shorthands',
        slug: 'views/custom-dsl-builders',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'DotValues', kind: 'macro' },
          { name: 'component(constructor)', kind: 'macro', anchor: 'building-a-struct-component-with-children-card' },
        ],
      },
    ],
  },
  {
    title: 'State & Data Flow',
    tone: 'essentials',
    items: [
      {
        title: 'Managing Local State',
        slug: 'state/local-state',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'State', kind: 'struct' },
          { name: 'batch', kind: 'fn' },
        ],
      },
      {
        title: 'Derived State & Bindings',
        slug: 'state/derived-and-bindings',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'Computed', kind: 'struct' },
          { name: 'Binding', kind: 'struct' },
          { name: 'Signal', kind: 'struct' },
        ],
      },
      {
        title: 'Effects, Timers & Async Tasks',
        slug: 'state/effects-timers-and-tasks',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'effect', kind: 'fn' },
          { name: 'untrack', kind: 'fn' },
          { name: 'after', kind: 'fn' },
          { name: 'TaskContext', kind: 'struct' },
        ],
      },
      {
        title: 'Passing Data with the Environment',
        slug: 'state/environment',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'Environment', kind: 'struct' },
          { name: 'EnvironmentKey', kind: 'trait' },
          { name: 'EnvironmentValues', kind: 'struct' },
        ],
      },
    ],
  },
  {
    title: 'Layout & Containers',
    tone: 'essentials',
    items: [
      {
        title: 'Understanding the Layout System',
        slug: 'layout/layout-system',
        kind: 'article',
        articleKind: 'Article',
        symbols: [
          { name: 'LayoutExt', kind: 'trait' },
          { name: 'ProposedSize', kind: 'struct' },
        ],
      },
      {
        title: 'Stacks, Spacers & Flows',
        slug: 'layout/stacks-and-flows',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'VStack', kind: 'struct' },
          { name: 'HStack', kind: 'struct' },
          { name: 'ZStack', kind: 'struct' },
          { name: 'HFlow', kind: 'struct' },
          { name: 'VFlow', kind: 'struct' },
        ],
      },
      {
        title: 'Adaptive & Structured Grids',
        slug: 'layout/grids',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'VGrid', kind: 'struct' },
          { name: 'HGrid', kind: 'struct' },
          { name: 'Grid', kind: 'struct' },
          { name: 'GridRow', kind: 'struct' },
        ],
      },
      {
        title: 'Scrolling, Virtualization & Snapping',
        slug: 'layout/scrolling-and-virtualization',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'ScrollView', kind: 'struct' },
          { name: 'LazyVStack', kind: 'struct' },
          { name: 'ScrollPosition', kind: 'struct' },
          { name: 'ScrollSnapBehavior', kind: 'enum' },
        ],
      },
      {
        title: 'Adaptive & Custom Layouts',
        slug: 'layout/adaptive-and-custom-layouts',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'ViewThatFits', kind: 'struct' },
          { name: 'GeometryReader', kind: 'struct' },
          { name: 'ContainerLayout', kind: 'trait' },
        ],
      },
    ],
  },
  {
    title: 'Navigation & Routing',
    tone: 'essentials',
    items: [
      {
        title: 'Choosing a Navigation Pattern',
        slug: 'navigation/choosing-navigation',
        kind: 'article',
        articleKind: 'Article',
      },
      {
        title: 'URL-Path Routing',
        slug: 'navigation/url-routing',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'Router', kind: 'struct' },
          { name: 'Route', kind: 'macro' },
          { name: 'Slot', kind: 'struct' },
          { name: 'Navigator', kind: 'struct' },
          { name: 'RouteParam', kind: 'trait' },
        ],
      },
      {
        title: 'Split Views & Sidebars',
        slug: 'navigation/split-views',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'HSplitView', kind: 'struct' },
          { name: 'VSplitView', kind: 'struct' },
          { name: 'Placement', kind: 'trait' },
        ],
      },
      {
        title: 'Tabs & Disclosure Groups',
        slug: 'navigation/tabs-and-disclosure',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'TabView', kind: 'struct' },
          { name: 'TabBar', kind: 'struct' },
          { name: 'TabItem', kind: 'struct' },
          { name: 'TabStyle', kind: 'trait' },
          { name: 'DisclosureGroup', kind: 'struct' },
        ],
      },
    ],
  },
  {
    title: 'Controls & Forms',
    tone: 'essentials',
    items: [
      {
        title: 'Buttons, Links, Toggles & Progress',
        slug: 'controls/buttons-toggles-and-progress',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'Button', kind: 'struct' },
          { name: 'Link', kind: 'struct' },
          { name: 'Toggle', kind: 'struct' },
          { name: 'Checkbox', kind: 'struct' },
          { name: 'Progress', kind: 'struct' },
        ],
      },
      {
        title: 'Text Input & Rich Editing',
        slug: 'controls/text-input',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'TextField', kind: 'struct' },
          { name: 'TextArea', kind: 'struct' },
          { name: 'SelectionController', kind: 'struct' },
        ],
      },
      {
        title: 'Sliders, Steppers & Number Input',
        slug: 'controls/sliders-and-numbers',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'Slider', kind: 'struct' },
          { name: 'RangeSlider', kind: 'struct' },
          { name: 'Stepper', kind: 'struct' },
          { name: 'NumberInput', kind: 'struct' },
        ],
      },
      {
        title: 'Pickers, ComboBox & ColorPicker',
        slug: 'controls/pickers-and-color',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'Picker', kind: 'struct' },
          { name: 'ComboBox', kind: 'struct' },
          { name: 'ColorPicker', kind: 'struct' },
        ],
      },
      {
        title: 'Dates & Calendars',
        slug: 'controls/dates',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'DatePicker', kind: 'struct' },
          { name: 'DateRangePicker', kind: 'struct' },
          { name: 'Date', kind: 'struct' },
          { name: 'Weekday', kind: 'enum' },
        ],
      },
      {
        title: 'Menus & Context Menus',
        slug: 'controls/menus',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'Menu', kind: 'struct' },
          { name: 'MenuOptions', kind: 'struct' },
          { name: 'MenuItem', kind: 'struct' },
          { name: 'Submenu', kind: 'struct' },
        ],
      },
      {
        title: 'Virtualized Data Tables',
        slug: 'controls/tables',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'Table', kind: 'struct' },
          { name: 'TableColumn', kind: 'struct' },
          { name: 'TableSort', kind: 'struct' },
        ],
      },
      {
        title: 'Popovers, Sheets, Alerts & Tooltips',
        slug: 'controls/overlays-and-modals',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'OverlayExt', kind: 'trait' },
          { name: 'PopoverOptions', kind: 'struct' },
          { name: 'SheetOptions', kind: 'struct' },
          { name: 'AlertAction', kind: 'struct' },
        ],
      },
    ],
  },
  {
    title: 'Text, Images & Media',
    tone: 'visuals',
    items: [
      {
        title: 'Typography & Fonts',
        slug: 'media/typography-and-fonts',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'Text', kind: 'struct' },
          { name: 'TextFormat', kind: 'struct' },
          { name: 'Font', kind: 'struct' },
        ],
      },
      {
        title: 'Icons & Vector SVGs',
        slug: 'media/icons-and-svg',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'Image', kind: 'struct' },
          { name: 'Label', kind: 'struct' },
          { name: 'Svg', kind: 'struct' },
        ],
      },
      {
        title: 'Raster & Remote Images',
        slug: 'media/images-and-async',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'IntoImage', kind: 'trait' },
          { name: 'asset!', kind: 'macro' },
          { name: 'async_image_with', kind: 'fn' },
        ],
      },
      {
        title: 'Audio, Video & Camera',
        slug: 'media/audio-video-and-camera',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'AudioPlayer', kind: 'struct' },
          { name: 'AudioRecorder', kind: 'struct' },
          { name: 'VideoPlayer', kind: 'struct' },
          { name: 'Camera', kind: 'struct' },
        ],
      },
    ],
  },
  {
    title: 'Styling, Graphics & Animation',
    tone: 'visuals',
    items: [
      {
        title: 'Themes, Colors & Design Tokens',
        slug: 'visuals/themes-and-tokens',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'ThemeColor', kind: 'enum' },
          { name: 'Color', kind: 'struct' },
          { name: 'StyleExt', kind: 'trait' },
        ],
      },
      {
        title: 'Custom Control Styles',
        slug: 'visuals/custom-control-styles',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'EnvironmentExt', kind: 'trait' },
          { name: 'ButtonStyle', kind: 'trait' },
          { name: 'ControlStyle', kind: 'trait' },
        ],
      },
      {
        title: 'Shapes, Gradients & Visual Effects',
        slug: 'visuals/shapes-and-effects',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'RoundedRectangle', kind: 'struct' },
          { name: 'Transform2D', kind: 'struct' },
          { name: 'BlendMode', kind: 'enum' },
        ],
      },
      {
        title: 'Implicit & Explicit Animations',
        slug: 'visuals/animations-and-transitions',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'Animation', kind: 'struct' },
          { name: 'with_animation', kind: 'fn' },
          { name: 'Transition', kind: 'struct' },
        ],
      },
      {
        title: 'Keyframes, Phases & Hero Transitions',
        slug: 'visuals/keyframes-phases-and-hero',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'KeyframeTimeline', kind: 'struct' },
          { name: 'PhaseAnimator', kind: 'struct' },
          { name: 'TimelineView', kind: 'struct' },
          { name: 'Namespace', kind: 'struct' },
        ],
      },
      {
        title: '2D Canvas & Direct wgpu',
        slug: 'visuals/canvas-and-wgpu',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'Canvas', kind: 'struct' },
          { name: 'VideoFeed', kind: 'struct' },
          { name: 'Bridge', kind: 'struct' },
          { name: 'GpuImageView', kind: 'struct' },
        ],
      },
    ],
  },
  {
    title: 'Input, Focus & Accessibility',
    tone: 'platform',
    items: [
      {
        title: 'Pointer Events & Gestures',
        slug: 'input/pointer-and-gestures',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'EventExt', kind: 'trait' },
          { name: 'DragGesture', kind: 'struct' },
          { name: 'LongPressGesture', kind: 'struct' },
        ],
      },
      {
        title: 'Keyboard, Shortcuts & Keymaps',
        slug: 'input/keyboard-and-keymaps',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'KeyboardShortcut', kind: 'struct' },
          { name: 'Keymap', kind: 'struct' },
          { name: 'KeyBinding', kind: 'struct' },
        ],
      },
      {
        title: 'Focus Management & Clipboard',
        slug: 'input/focus-and-clipboard',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'EventExt', kind: 'trait' },
          { name: 'FocusHandle', kind: 'struct' },
          { name: 'ClipboardHandle', kind: 'struct' },
        ],
      },
      {
        title: 'Drag-and-Drop',
        slug: 'input/drag-and-drop',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'EventExt', kind: 'trait' },
          { name: 'DraggableOptions', kind: 'struct' },
          { name: 'DropDestinationOptions', kind: 'struct' },
          { name: 'DropOptions', kind: 'struct' },
        ],
      },
      {
        title: 'Accessibility & Live Regions',
        slug: 'input/accessibility-and-live-regions',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'AccessibilityExt', kind: 'trait' },
          { name: 'LiveRegion', kind: 'enum' },
        ],
      },
    ],
  },
  {
    title: 'Platform, Testing & Tooling',
    tone: 'platform',
    items: [
      {
        title: 'Windows, Title Bars & Multi-Window Apps',
        slug: 'platform/windows-and-multi-window',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'WindowDesc', kind: 'struct' },
          { name: 'TitleBar', kind: 'enum' },
          { name: 'AppHandle', kind: 'struct' },
          { name: 'CloseRequest', kind: 'struct' },
        ],
      },
      {
        title: 'Menu Bars & Desktop Services',
        slug: 'platform/menus-and-desktop-services',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'MenuBar', kind: 'struct' },
          { name: 'TrayIcon', kind: 'struct' },
          { name: 'choose_files', kind: 'fn' },
          { name: 'Os', kind: 'enum' },
        ],
      },
      {
        title: 'Storage, Secrets & Databases',
        slug: 'platform/storage',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'kv', kind: 'fn' },
          { name: 'secure', kind: 'fn' },
          { name: 'cookies', kind: 'fn' },
          { name: 'Database', kind: 'struct' },
        ],
      },
      {
        title: 'Embedded WebView',
        slug: 'platform/webview',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'WebView', kind: 'struct' },
          { name: 'WebViewHandle', kind: 'struct' },
          { name: 'WebViewCookie', kind: 'struct' },
          { name: 'WebStorageHandle', kind: 'struct' },
        ],
      },
      {
        title: 'Deploying to the Web',
        slug: 'platform/web-and-wasm',
        kind: 'article',
        articleKind: 'Guide',
      },
      {
        title: 'Headless Testing',
        slug: 'platform/headless-testing',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'TestWindow', kind: 'struct' },
          { name: 'TestClock', kind: 'struct' },
          { name: 'AppHarness', kind: 'struct' },
        ],
      },
      {
        title: 'Inspector, Performance & Hot Patching',
        slug: 'platform/inspector-and-debugging',
        kind: 'article',
        articleKind: 'Guide',
      },
    ],
  },
];

export function flattenNav(): Array<NavItem & { section: string; tone: 'start' | 'essentials' | 'visuals' | 'platform' }> {
  return DOC_NAV.flatMap((section) =>
    section.items.map((item) => ({
      ...item,
      section: section.title,
      tone: section.tone ?? 'essentials',
    })),
  );
}

export function getPageMeta(currentSlug: string) {
  const flat = flattenNav();
  const idx = flat.findIndex((item) => item.slug === currentSlug);
  const current = idx >= 0 ? flat[idx] : null;
  return {
    prev: idx > 0 ? flat[idx - 1] : null,
    next: idx >= 0 && idx < flat.length - 1 ? flat[idx + 1] : null,
    section: current?.section ?? 'Documentation',
    tone: current?.tone ?? 'essentials',
    articleKind: current?.articleKind ?? 'Article',
    kind: current?.kind ?? 'article',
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
      'A complete Elegance window with reactive string interpolation, fine-grained state updates, and MSDF GPU text rendering.',
    height: 400,
    tags: ['State', 'elg!', 'Text'],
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
      'Add, check off, and remove items with animated row transitions, custom hover surfaces, derived counts, and an empty-state popover.',
    height: 400,
    tags: ['ForEach', 'Binding', 'Transition'],
    guideSlug: 'state/local-state',
    sourceSnippet: `ForEach(todos, id: |t| t.id) { todo in
    TodoRow(id: todo.id, title: todo.title.clone(), todos: todos)
        .transition(Transition::opacity())
}`,
  },
  {
    id: 'core-elements',
    title: 'Core Elements',
    tagline: 'TabView, Stepper, Radio groups, RangeSlider, ComboBox, ColorPicker, Table, Flow & Modals',
    description:
      'Explore the built-in control set: interactive tabs, wrapped flow layouts, virtualized sortable tables, HSV color picker, sheets, and alerts.',
    height: 540,
    tags: ['TabView', 'Table', 'ColorPicker', 'HFlow', 'Sheet'],
    wide: true,
    guideSlug: 'controls/buttons-toggles-and-progress',
    sourceSnippet: `TabView(tab, placement: .top) {
    Tab(DemoTab::Controls, "Controls") { ControlsTab() }
    Tab(DemoTab::Pickers, "Pickers & Ranges") { PickersTab() }
    Tab(DemoTab::Table, "Table") { TableTab() }
}`,
  },
  {
    id: 'effects-gallery',
    title: 'Effects Gallery',
    tagline: 'Backdrop blur materials, blend modes, shadows, gradients, 2D transforms & masks',
    description:
      'Real-time frosted glass backdrop blur, interactive blur slider, 12 blend modes, inner shadows, skew/flip/Transform2D playground, and masks organized with TabView and HFlow.',
    height: 560,
    tags: ['Backdrop Blur', 'Transform2D', 'BlendMode', 'Shadows', 'Masks'],
    wide: true,
    guideSlug: 'visuals/shapes-and-effects',
    sourceSnippet: `RoundedRectangle(12)
    .fill(LinearGradient::colors([Color::hex(0x3EA6FF), Color::hex(0x7B5BFF)]))
    .frame(150, 96)
    .transform_effect(
        Transform2D::scale(1.0, 1.0)
            .skewed(12.0, 0.0)
            .rotated(-8.0),
    )`,
  },
  {
    id: 'animation',
    title: 'Animation',
    tagline: 'Implicit motion curves, springs & multi-track keyframe timelines',
    description:
      'Implicit property animations alongside multi-track keyframe bounce, toggleable pulse, and tap-to-shake timelines driven by the frame clock.',
    height: 360,
    tags: ['Animation', 'KeyframeTimeline', 'Spring'],
    guideSlug: 'visuals/keyframes-phases-and-hero',
    sourceSnippet: `let bounce = elg! {
    KeyframeTimeline {
        KeyframeTrack(.offset_y) {
            SpringKeyframe(-28.0, duration: 0.36, spring: .bouncy)
            SpringKeyframe(0.0, duration: 0.44, spring: .smooth)
        }
        KeyframeTrack(.scale_y) {
            SpringKeyframe(1.14, duration: 0.28, spring: .bouncy)
            SpringKeyframe(1.0, duration: 0.42, spring: .smooth)
        }
    }
};`,
  },
  {
    id: 'popover',
    title: 'Popover',
    tagline: 'Anchored floating panels with two-way bindings and Esc dismissal',
    description:
      'Popovers anchor to any view edge, rebuild on open, and stay synchronized with parent reactive state across desktop and web.',
    height: 350,
    tags: ['Popover', 'Binding', 'Focus'],
    guideSlug: 'controls/overlays-and-modals',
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
      'Combine adaptive card grids that reflow with container width and structured multi-column grids with spanning cells and aligned numbers.',
    height: 460,
    tags: ['VGrid', 'Grid', 'GridRow'],
    wide: true,
    guideSlug: 'layout/grids',
    sourceSnippet: `VGrid([GridItem::adaptive(150)], spacing: 12) {
    ForEach(games(), id: |g| g.id) { game in
        Card(game: game.clone())
    }
}`,
  },
  {
    id: 'split-view',
    title: 'Split View',
    tagline: 'Resizable sidebar and a pane that closes by its divider',
    description:
      'An app shell with links in the sidebar of an HSplitView and the page of the route beside it, itself a VSplitView: drag the dividers to resize, drag well past the smallest size to close, and slide a pane back in from a button.',
    height: 420,
    tags: ['HSplitView', 'Link', 'pane_visible'],
    wide: true,
    guideSlug: 'navigation/split-views',
    sourceSnippet: `Notes()
    .pane_size(notes_height, min: 80, max: 260)
    .pane_visible(notes_visible)`,
  },
  {
    id: 'task-board',
    title: 'Task Board',
    tagline: 'Typed drag and drop between columns, with labels to drop on cards',
    description:
      'Cards move between columns and labels drop onto cards, matched by the Rust type of the payload, with a floating preview, highlighted targets, and a context menu that does the same without dragging.',
    height: 460,
    tags: ['draggable', 'drop_destination', 'ContextMenu'],
    wide: true,
    guideSlug: 'input/drag-and-drop',
    sourceSnippet: `.drop_destination_with(
    move |dropped: DraggedTask, _| {
        move_task(tasks, dropped.id, stage);
        true
    },
    move |options| {
        options
            .is_targeted(targeted)
            .validate(move |dropped, _| dropped.from != stage)
    },
)`,
  },
  {
    id: 'command-palette',
    title: 'Command Palette',
    tagline: 'A text field that drives a list, with a shortcut and a focus trap',
    description:
      'Type to filter, move with the arrow keys, and run with Enter while the keyboard stays in the field. A live region announces the number of matches to screen readers.',
    height: 460,
    tags: ['SelectionController', 'Keymap', 'LiveRegion'],
    guideSlug: 'input/accessibility-and-live-regions',
    sourceSnippet: `TextField("Type a command...", query)
    .selection_controller(controller)`,
  },
  {
    id: 'motion',
    title: 'Motion',
    tagline: 'Matched geometry, a phase animator, and a canvas on a timeline',
    description:
      'A highlight that travels between tabs, a rocket that runs through named phases, and a dial drawn for the current time, each respecting the reduced motion setting.',
    height: 360,
    tags: ['matched_geometry', 'PhaseAnimator', 'TimelineView', 'Canvas'],
    guideSlug: 'visuals/keyframes-phases-and-hero',
    sourceSnippet: `if selected.get() == index {
    Capsule()
        .fill(.accent)
        .matched_geometry("highlight", highlight.clone())
}`,
  },
];
