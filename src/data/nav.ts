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
  items: NavItem[];
}

export const DOC_NAV: NavSection[] = [
  {
    title: 'Start here',
    items: [
      {
        title: 'Introduction',
        slug: 'start/introduction',
        kind: 'article',
        articleKind: 'Article',
      },
      {
        title: 'Installation',
        slug: 'start/installation',
        kind: 'article',
        articleKind: 'Article',
      },
      {
        title: 'Your first app',
        slug: 'start/first-app',
        kind: 'demo',
        articleKind: 'Tutorial',
        symbols: [
          { name: 'App', kind: 'struct', anchor: '5-opening-a-window-and-running' },
          { name: 'WindowDesc', kind: 'struct', anchor: '5-opening-a-window-and-running' },
          { name: '#[component]', kind: 'macro', anchor: '2-defining-a-component' },
        ],
      },
      {
        title: 'Core concepts',
        slug: 'start/concepts',
        kind: 'article',
        articleKind: 'Article',
        symbols: [
          { name: 'Scope', kind: 'struct', anchor: '2-scopes-own-reactive-lifetime' },
          { name: 'post_to_ui_thread', kind: 'fn', anchor: '4-damage-tracked-gpu-rendering' },
        ],
      },
    ],
  },
  {
    title: 'Essentials',
    items: [
      {
        title: 'The elg! DSL & views',
        slug: 'guides/dsl-and-views',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'elg!', kind: 'macro', anchor: 'syntax-quick-reference' },
          { name: '#[component]', kind: 'macro', anchor: 'reusable-components-with-component' },
          { name: 'IntoView', kind: 'trait', anchor: 'syntax-quick-reference' },
          { name: 'ForEach', kind: 'struct', anchor: 'syntax-quick-reference' },
        ],
      },
      {
        title: 'View modifiers',
        slug: 'guides/modifiers',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'ViewExt', kind: 'trait', anchor: 'finding-modifiers-by-task' },
          { name: 'LifecycleExt', kind: 'trait', anchor: 'lifecycle--reactive-side-effects' },
          { name: 'ControlStyleExt', kind: 'trait', anchor: 'concrete-style-vs-subtree-control_style' },
          { name: 'ViewModifier', kind: 'trait', anchor: 'reusable-custom-modifiers' },
        ],
      },
      {
        title: 'Layout & containers',
        slug: 'guides/layout',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'VStack', kind: 'struct', anchor: 'stacks-vstack-hstack-zstack' },
          { name: 'HFlow', kind: 'struct', anchor: 'flow-layouts-hflow--vflow' },
          { name: 'VGrid', kind: 'struct', anchor: 'adaptive-grids-vgrid--hgrid--structured-grid' },
          { name: 'Grid', kind: 'struct', anchor: 'adaptive-grids-vgrid--hgrid--structured-grid' },
          { name: 'ScrollView', kind: 'struct', anchor: 'scrolling--lazy-virtualization' },
        ],
      },
      {
        title: 'Routing & navigation',
        slug: 'guides/routing',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'Router', kind: 'struct', anchor: 'rendering-routes-with-router-and-slot' },
          { name: 'Route', kind: 'macro', anchor: 'defining-typed-routes-with-driveroute' },
          { name: 'Slot', kind: 'struct', anchor: 'rendering-routes-with-router-and-slot' },
          { name: 'Navigator', kind: 'struct', anchor: 'navigating-with-linkto-and-navigator' },
        ],
      },
      {
        title: 'State & reactivity',
        slug: 'guides/state',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'State', kind: 'struct', anchor: 'statet' },
          { name: 'Computed', kind: 'struct', anchor: 'derived-values-statemap-and-computedt' },
          { name: 'Binding', kind: 'struct', anchor: 'two-way-bindingt' },
          { name: 'effect', kind: 'fn', anchor: 'side-effects--scopes' },
          { name: 'untrack', kind: 'fn', anchor: 'reading-without-subscribing' },
        ],
      },
      {
        title: 'Controls & tables',
        slug: 'guides/controls',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'Button', kind: 'struct', anchor: 'buttons-links--toggles' },
          { name: 'RangeSlider', kind: 'struct', anchor: 'numeric--range-controls' },
          { name: 'Stepper', kind: 'struct', anchor: 'numeric--range-controls' },
          { name: 'ComboBox', kind: 'struct', anchor: 'pickers-combobox--colorpicker' },
          { name: 'ColorPicker', kind: 'struct', anchor: 'pickers-combobox--colorpicker' },
          { name: 'TabView', kind: 'struct', anchor: 'organization-tabview--disclosuregroup' },
          { name: 'Table', kind: 'struct', anchor: 'virtualized-table' },
        ],
      },
      {
        title: 'Modals & overlays',
        slug: 'guides/modals-and-overlays',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'popover', kind: 'fn', anchor: 'popovers-popover' },
          { name: 'sheet', kind: 'fn', anchor: 'modal-sheets-sheet' },
          { name: 'alert', kind: 'fn', anchor: 'confirmation-alerts-alert' },
          { name: 'AlertAction', kind: 'struct', anchor: 'confirmation-alerts-alert' },
        ],
      },
      {
        title: 'Events, input & focus',
        slug: 'guides/events-and-input',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'EventExt', kind: 'trait', anchor: 'pointer-click--hover-events' },
          { name: 'DragGesture', kind: 'struct', anchor: 'gestures-draggesture-longpressgesture-pinch--rotate' },
          { name: 'Keymap', kind: 'struct', anchor: 'keyboard-events-shortcuts--keymaps' },
          { name: 'FocusHandle', kind: 'struct', anchor: 'focus-management-focushandle-focus_scope-focus_trap' },
          { name: 'ClipboardHandle', kind: 'struct', anchor: 'clipboard-clipboardhandle--clipboardkey' },
        ],
      },
      {
        title: 'Text, fonts & icons',
        slug: 'guides/text-and-icons',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'Text', kind: 'struct', anchor: 'semantic-text-styles' },
          { name: 'StyledText', kind: 'struct', anchor: 'rich-multi-run-text-styledtext' },
          { name: 'Font', kind: 'struct', anchor: 'custom-fonts--weights' },
          { name: 'Image', kind: 'struct', anchor: 'built-in-icons' },
        ],
      },
      {
        title: 'Images, SVG & media',
        slug: 'guides/images-and-media',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'Image', kind: 'struct', anchor: 'how-image-knows-an-icon-from-an-image-intoimage' },
          { name: 'Svg', kind: 'struct', anchor: 'vector-svg-rendering-svg--imagesvg' },
          { name: 'async_image_with', kind: 'fn', anchor: 'remote-images-async_image--async_image_with' },
          { name: 'AudioPlayer', kind: 'struct', anchor: 'audio-playback-streaming--recording' },
          { name: 'VideoPlayer', kind: 'struct', anchor: 'video-playback-camera-capture--custom-video-feeds' },
        ],
      },
    ],
  },
  {
    title: 'Visuals & motion',
    items: [
      {
        title: 'Styling & tokens',
        slug: 'guides/styling-and-tokens',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'ThemeColor', kind: 'enum', anchor: 'semantic-colors-themecolor' },
          { name: 'Color', kind: 'struct', anchor: 'colors--color-spaces' },
          { name: 'ViewModifier', kind: 'trait', anchor: 'custom-view-modifiers' },
        ],
      },
      {
        title: 'Shapes, blur & effects',
        slug: 'guides/shapes-and-effects',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'RoundedRectangle', kind: 'struct', anchor: 'shapes--gradients' },
          { name: 'Transform2D', kind: 'struct', anchor: '2d-transforms-rotation-scale-skew-flip--transform2d' },
          { name: 'BlendMode', kind: 'enum', anchor: 'transforms-color-filters-blend-modes--masks' },
        ],
      },
      {
        title: 'Animation & transitions',
        slug: 'guides/animation',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'Animation', kind: 'struct', anchor: 'built-in-curves--springs' },
          { name: 'KeyframeTimeline', kind: 'struct', anchor: 'keyframe-animations-keyframetimeline--keyframe_animator' },
          { name: 'with_animation', kind: 'fn', anchor: 'explicit-transactions-with_animation' },
          { name: 'Transition', kind: 'struct', anchor: 'mount--unmount-transitions-transition' },
        ],
      },
      {
        title: 'Canvas & direct wgpu',
        slug: 'guides/canvas-and-wgpu',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'Canvas', kind: 'struct', anchor: '1-custom-2d-vector-drawing-canvas' },
          { name: 'VideoFeed', kind: 'struct', anchor: '2-streaming-frames-videofeed' },
          { name: 'GpuImageView', kind: 'struct', anchor: '3-zero-copy-shared-textures-eleganceui-wgpu--gpuimageview' },
        ],
      },
    ],
  },
  {
    title: 'Platform & tooling',
    items: [
      {
        title: 'Windows & desktop',
        slug: 'guides/windows-and-desktop',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'WindowDesc', kind: 'struct', anchor: 'configuring-windows-windowdesc' },
          { name: 'CloseRequest', kind: 'struct', anchor: 'asking-before-closing-or-quitting-appon_close_request' },
          { name: 'TrayIcon', kind: 'struct', anchor: 'desktop-services-eleganceuidesktop' },
          { name: 'Os', kind: 'enum', anchor: 'safe-background-threading' },
        ],
      },
      {
        title: 'Web & WebAssembly',
        slug: 'guides/web',
        kind: 'article',
        articleKind: 'Guide',
      },
      {
        title: 'Inspector & performance',
        slug: 'guides/inspector-and-debugging',
        kind: 'article',
        articleKind: 'Guide',
      },
      {
        title: 'Accessibility',
        slug: 'guides/accessibility',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'LiveRegion', kind: 'enum', anchor: 'live-regions-liveregion' },
          { name: 'AccessibilityExt', kind: 'trait', anchor: 'accessibility-modifiers' },
        ],
      },
      {
        title: 'Headless testing',
        slug: 'guides/testing',
        kind: 'article',
        articleKind: 'Guide',
        symbols: [
          { name: 'TestWindow', kind: 'struct', anchor: 'testing-a-component-with-testwindow' },
          { name: 'TestClock', kind: 'struct', anchor: 'deterministic-animation-timing-testclock' },
          { name: 'AppHarness', kind: 'struct', anchor: 'full-app-integration-tests-appharness' },
        ],
      },
    ],
  },
];

export function flattenNav(): Array<NavItem & { section: string }> {
  return DOC_NAV.flatMap((section) =>
    section.items.map((item) => ({ ...item, section: section.title })),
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
    guideSlug: 'guides/state',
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
    title: 'Effects Gallery',
    tagline: 'Backdrop blur materials, blend modes, shadows, gradients, 2D transforms & masks',
    description:
      'Real-time frosted glass backdrop blur, interactive blur slider, 12 blend modes, inner shadows, skew/flip/Transform2D playground, and masks organized with TabView and HFlow.',
    height: 560,
    tags: ['Backdrop Blur', 'Transform2D', 'BlendMode', 'Shadows', 'Masks'],
    wide: true,
    guideSlug: 'guides/shapes-and-effects',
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
    guideSlug: 'guides/animation',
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
      'Combine adaptive card grids that reflow with container width and structured multi-column grids with spanning cells and aligned numbers.',
    height: 460,
    tags: ['VGrid', 'Grid', 'GridRow'],
    wide: true,
    guideSlug: 'guides/layout',
    sourceSnippet: `VGrid([GridItem::adaptive(150)], spacing: 12) {
    ForEach(games(), id: |g| g.id) { game in
        Card(game: game.clone())
    }
}`,
  },
];
