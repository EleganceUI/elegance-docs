# Themes, Colors & Design Tokens

> Build light-and-dark adaptive interfaces with ThemeColor, Color mixing, Theme and TokenSet overrides, Prop::from_environment, and redacted skeleton loading states.

Elegance separates visual identity from view structure using **design tokens** and `EnvironmentValues`. Instead of wiring raw RGB literals throughout your views, you reference semantic roles like `.surface`, `.primary`, and `.accent`. When the user switches the operating system between Light and Dark mode, or when you theme a specific sidebar or preview card, every control and custom view updates automatically.

## Semantic Colors (`ThemeColor`)

Any modifier that takes a `ShapeStyle` (such as `.foreground_style(...)`, `.background(...)`, `.background_in(...)`, `.fill(...)`, or `.border(...)`) accepts `ThemeColor` variants via leading-dot shorthand in `elg!`:

| Token | Intended use |
| --- | --- |
| `.background` | Root window canvas behind all content |
| `.surface` / `.surface_raised` | Cards, panels, inputs, and elevated popovers |
| `.outline` | Hairline dividers, card borders, and subtle strokes |
| `.primary` / `.secondary` / `.tertiary` | Body text, captions, and disabled or muted labels |
| `.accent` / `.on_accent` | Interactive focus, primary fills, and high-contrast foregrounds drawn over `.accent` |
| `.danger` / `.warning` / `.success` | Destructive actions, cautions, and positive status indicators |
| `ThemeColor::GlassUltraThin` to `GlassUltraThick` | Adaptive translucent materials paired with backdrop blur |

```rust
elg! {
    VStack(alignment: .leading, spacing: 6) {
        HStack(spacing: 8) {
            Circle().fill(.success).frame(8, 8)
            Text("Cluster Healthy").font(.headline).foreground_style(.primary)
        }
        Text("All 4 replicas synced (11 ms p95)")
            .font(.caption)
            .foreground_style(.secondary)
    }
    .padding(14)
    .background_in(.surface, RoundedRectangle(12))
    .border_in(.outline, 1, RoundedRectangle(12))
}
```

## Working with `Color` & Perceptual Mixing

When you do need explicit brand colors, status badges, or generated palettes, construct `Color` values with `Color::hex`, `Color::hex_with_alpha`, `Color::rgb`, or `Color::new`. You can also adjust alpha or blend two colors in perceptual `ColorSpace::Oklab` or `ColorSpace::Oklch` so midtones stay vibrant instead of turning muddy:

```rust
let brand = Color::hex(0x3B82F6);
let highlight = brand.with_opacity(0.18);
let warm = Color::hex(0xF97316);

// Perceptually uniform midpoint in Oklch
let blended = brand.mix_in(warm, 0.5, ColorSpace::Oklch);
```

## Scoped Overrides: `.color_scheme`, `.tint`, `.theme`, and `.tokens`

Because themes live in the view environment, overrides apply naturally to an entire window or to a single subtree (for instance, a dark video preview embedded inside a light settings window):

```rust
let custom_tokens = TokenSet::new()
    .colour_schemes(
        "app.badge.background",
        Color::hex(0xDBEAFE),
        Color::hex(0x1E3A8A),
    )
    .length("classic.radius.button", 12.0)
    .opacity("classic.opacity.hover.button.bordered", 0.22);

elg! {
    VStack(spacing: 16) {
        // Inherits the OS color scheme and custom tokens
        HeaderBar()

        // Always renders in dark mode with an emerald accent tint
        VStack(spacing: 10) {
            Text("Dark Preview").font(.headline)
            Button("Apply Preset", apply_preset)
        }
        .padding(16)
        .background_in(.surface, RoundedRectangle(14))
        .color_scheme(.dark)
        .tint(Color::hex(0x10B981))
    }
    .tokens(custom_tokens)
}
```

To replace the complete palette across both light and dark modes, build a `Theme` (or start from `Theme::classic()` and tweak `light` / `dark` `ThemeColors` and `BlurTokens`) and attach `.theme(my_theme)` near the root of your window.

> **INFO: Automatic OS dark mode and accent color synchronization**
> By default, Elegance follows the host platform's appearance preference (`Window::dark_mode` and `Event::DarkModeChanged`) on Windows, macOS, Linux, and WebAssembly (`prefers-color-scheme`). Only call `.color_scheme(...)` when you intentionally want to pin a window or preview panel to `.light` or `.dark`, or bind it to an in-app theme switcher `State<ColorScheme>`. To read the user's current OS accent color directly (for example to seed a custom `Theme` or `.tint(...)`), call `system_accent_color()`.

## Dynamic Environment Styling (`Prop::from_environment`)

Sometimes a property depends on both reactive UI state (like hover or selection) and the active theme (which changes dynamically between light and dark mode). Reading `ThemeColor` or `TokenSet` values directly when building the view would freeze them at mount time. Instead, wrap the computation in `Prop::from_environment`:

```rust
let hovered = State::new(false);

elg! {
    HStack(spacing: 10) {
        Image("folder").foreground_style(.accent)
        Text("Documents")
    }
    .padding(horizontal: 12, vertical: 8)
    .background_in(
        Prop::from_environment(move |env| {
            let color = if hovered.get() {
                env.color(ThemeColor::Outline).with_opacity(0.35)
            } else {
                Color::CLEAR
            };
            ShapeStyle::Color(color)
        }),
        RoundedRectangle(8),
    )
    .hovered(hovered)
}
```

Because `Prop::from_environment` runs inside Elegance's reactive tracking scope, reading `hovered.get()` inside the closure subscribes to hover changes **and** re-evaluates whenever the ancestor `.color_scheme`, `.tint`, `.theme`, or `.tokens` changes.

> **WARNING: Do not snapshot environment colors into plain variables**
> If you read a color once outside `Prop::from_environment` and pass the plain `Color` into `.background(...)`, your view will keep the old light-mode or dark-mode color when the user toggles the OS theme. Always prefer `ThemeColor` tokens or `Prop::from_environment` for theme-dependent fills.

## Skeleton Loading Placeholders (`.redacted` & `.unredacted`)

Instead of maintaining separate skeleton layouts that drift out of sync with your real screens, attach `.redacted(is_loading)` (`RedactedExt`) to the actual component. Elegance replaces text lines and content blocks with rounded placeholder bars that preserve your exact spacing and metrics.

Use `.unredacted()` on any child that should stay interactive and legible during loading (such as a section heading or cancel button), and customize the placeholder fill with `.redaction_style(...)`:

```rust
let loading = State::new(true);
let author = State::new("Mina Lindqvist".to_string());
let summary = State::new("Refactored texture upload queue for zero-copy streaming.".to_string());

elg! {
    VStack(alignment: .leading, spacing: 8) {
        HStack {
            Text("Latest Activity").font(.caption).foreground_style(.secondary).unredacted()
            Spacer()
            Button("Refresh", reload).style(PlainButtonStyle).unredacted()
        }

        Text(author).font(.headline)
        Text(summary).font(.body).line_limit(2)
    }
    .padding(16)
    .background_in(.surface, RoundedRectangle(12))
    .redacted(loading)
    .redaction_style(ThemeColor::SurfaceRaised)
}
```

### Theme & Redaction Modifiers

| Option | Type | Description |
| --- | --- | --- |
| `.color_scheme(scheme)` | `impl IntoProp<ColorScheme>` | Overrides the active ColorScheme (.light or .dark) for the view and all descendants. |
| `.tint(color)` | `impl IntoProp<Color>` | Sets the accent tint inherited by buttons, toggles, sliders, links, and focus indicators. |
| `.theme(theme)` | `impl IntoProp<Theme>` | Replaces the light/dark ThemeColors and BlurTokens palette for a subtree. |
| `.tokens(token_set)` | `impl IntoProp<TokenSet>` | Overlays named color, length, opacity, font, fill, and shadow design tokens onto the environment. |
| `.redacted(bool) / .unredacted()` | `impl IntoProp<bool>` | Turns real views into skeleton placeholders while loading, or opts specific descendants back out. |
| `.redaction_style(style)` | `impl IntoProp<ShapeStyle>` | Customizes the color or gradient used to draw redacted skeleton bars. |

Ready to customize how buttons, toggles, sliders, and text fields look across your app? Continue to [Custom Control Styles](custom-control-styles.md).

### Theming & Token APIs

- [`ThemeColor`](../../reference/styles-tokens.md) (enum): Semantic colors adapting automatically to light and dark modes.
- [`Color`](../../reference/paint-shapes.md) (struct): RGBA color with hex constructors, opacity helpers, and Oklab/Oklch mixing.
- [`Theme`](../../reference/styles-tokens.md) (struct): Complete light/dark ThemeColors and BlurTokens palette.
- [`TokenSet`](../../reference/styles-tokens.md) (struct): Builder for overriding named design tokens per color scheme.
- [`EnvironmentExt`](../../reference/modifiers.md) (trait): Provides .color_scheme, .theme, .reduced_motion, and custom environment keys.
- [`TintExt`](../../reference/modifiers.md) (trait): Overrides the inherited accent tint color via .tint(...).
- [`TokensExt`](../../reference/modifiers.md) (trait): Overlays a TokenSet onto a view subtree via .tokens(...).
- [`Prop`](../../reference/dsl.md) (enum): Static, reactive, or environment-aware view property (Prop::from_environment).
- [`RedactedExt`](../../reference/modifiers.md) (trait): Skeleton loading placeholders (.redacted, .unredacted, .redaction_style).
