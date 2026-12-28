# Typography & Fonts

> GPU-rendered MSDF text with OpenType shaping, semantic text styles, multi-run StyledText paragraphs, custom font loading, and bundled Inter and JetBrains Mono fallbacks.

Elegance shapes text in pure Rust (`rustybuzz` and `ttf-parser`) and renders multi-channel signed distance fields (`fdsm`) on the GPU. Because glyphs are evaluated from distance fields rather than single-resolution bitmaps, text stays crisp across fractional DPI scales, live zoom, rotations, and spring animations without re-rasterizing on every frame.

This guide covers how to pick the right font constructor, control wrapping and OpenType features, mix styles inside a single paragraph with `StyledText`, and load custom or emoji fonts for desktop and WebAssembly builds.

## Semantic Text Styles vs. Explicit Fonts

Whenever text plays a structural role in an interface (a page heading, body copy, a subtle timestamp), start with a semantic `Font` preset rather than hardcoding pixel sizes. Semantic styles scale cleanly with `.dynamic_type_scale(...)` and keep visual hierarchy consistent across screens.

```rust
elg! {
    VStack(alignment: .leading, spacing: 8) {
        Text("Release Notes").font(.large_title)
        Text("Version 0.9").font(.title2)
        Text("GPU Typography").font(.headline)
        Text("Distance-field text stays sharp during transforms and fractional scaling.")
            .font(.body)
        Text("Published 12 minutes ago")
            .font(.caption)
            .foreground_style(.secondary)
    }
}
```

When a design calls for an exact size, weight, or typeface (such as a readout counter, a code editor, or a branded display headline), construct a `Font` explicitly:

- `Font::platform(size, weight)`: uses the operating system's native UI font on desktop (Segoe UI, San Francisco, or the configured Linux UI font) and bundled Inter on WebAssembly.
- `Font::inter(size, weight)`: always uses the bundled variable Inter family, giving identical metrics across every platform.
- `Font::mono(size, weight)`: uses the bundled JetBrains Mono family for code, logs, and fixed-width tables.
- `Font::custom("Family Name", size, weight)`: selects a system-installed font or a custom font registered at startup.

> **WARNING: Use Font::platform, Font::mono, and Font::custom**
> The explicit constructors on `Font` are `Font::platform`, `Font::inter`, `Font::mono`, and `Font::custom`. There is no `Font::system`, `Font::named`, or `Font::monospaced`. Every explicit constructor takes a `f32` point size and any weight convertible into `Weight` (for example `.regular`, `.semibold`, `Weight::new(500)`, or `700_u16`).

## Inheritance, Wrapping, and OpenType Features

Typography modifiers from `FontExt` and `TextExt` work directly on `Text` and also propagate down through the environment when applied to a container. Setting `.font(.caption)` or `.foreground_style(.secondary)` on an `HStack` styles every descendant `Text` and icon unless a child overrides it.

```rust
let elapsed = State::new("00:42.18".to_string());

elg! {
    VStack(alignment: .leading, spacing: 10) {
        // Tabular numerals prevent digits from shifting horizontally as they tick
        Text(elapsed)
            .font(Font::platform(30.0, .semibold))
            .monospaced_digits()

        // Clamp multi-line copy with clean truncation and comfortable leading
        Text("Automatic layout measures wrapped paragraphs against the proposed width and inserts an ellipsis when the line limit is reached.")
            .line_limit(2)
            .truncation_mode(.tail)
            .line_spacing(4.0)
            .tracking(0.25)

        // Combine decorations, italic slant, and subtle shadow or outline
        Text("Deprecated flag")
            .italic(true)
            .strikethrough(true)
            .foreground_style(.secondary)

        Text("Live Broadcast")
            .font(Font::inter(22.0, .bold))
            .foreground_style(Color::WHITE)
            .text_stroke(Color::hex(0x0F172A), 1.5)
            .text_shadow_with(|s| s.color(Color::BLACK.with_opacity(0.35)).radius(6).y(2))
    }
}
```

### Key Typography Modifiers

| Option | Type | Description |
| --- | --- | --- |
| `.font(font) / .font_weight(weight)` | `impl IntoProp<Font> / Weight` | Sets a semantic preset (.large_title, .title, .title2, .title3, .headline, .body, .callout, .subheadline, .footnote, .caption, .caption2) or an explicit Font. |
| `.foreground_style(style)` | `impl IntoProp<ShapeStyle>` | Fills glyphs and icons with a semantic ThemeColor (.primary, .secondary, .accent, .danger), a Color, or any gradient. |
| `.italic(bool) / .monospaced_digits()` | `bool` | Switches to italic shaping or enables tabular lining figures (tnum) so live timers and financial columns stay aligned. |
| `.line_limit(n) / .truncation_mode(mode)` | `usize / TruncationMode` | Caps the maximum number of wrapped lines and places the ellipsis at .tail, .head, or .middle. |
| `.line_spacing(pts) / .line_height(pts) / .line_height_multiple(m)` | `f32` | Adjusts vertical rhythm between wrapped lines by extra points, an exact line box height, or a multiplier. |
| `.tracking(pts) / .multiline_text_alignment(align)` | `f32 / TextAlignment` | Adds extra inter-character spacing and aligns wrapped lines (.leading, .center, .trailing). |
| `.underline(bool) / .strikethrough(bool) / .selectable(bool)` | `bool` | Draws text decorations or allows the user to highlight and copy text directly from a Text view. |

## Rich Multi-Run Paragraphs (`StyledText`)

Putting several `Text` views in an `HStack` works for short labels, but it breaks down as soon as a sentence needs to wrap across lines. Use `StyledText` whenever a single flowing paragraph needs mixed weights, colors, monospace code spans, inline attachments, or tappable links.

Compose a `StyledText` from `TextRun` values configured with `RunStyle`:

```rust
let open_docs = move || println!("Opening build log");

elg! {
    StyledText([
        TextRun::new("Build "),
        TextRun::new("succeeded").style(
            RunStyle::new()
                .weight(Weight::new(600))
                .color(Color::hex(0x10B981))
        ),
        TextRun::new(" in "),
        TextRun::new("1.42s").style(
            RunStyle::new()
                .family("JetBrains Mono")
                .monospaced_digits()
                .background(Color::hex(0x38BDF8).with_opacity(0.16))
        ),
        TextRun::new(". "),
        TextRun::new("Inspect output")
            .style(
                RunStyle::new()
                    .color(Color::hex(0x3EA6FF))
                    .underline(true)
            )
            .on_tap(open_docs),
    ])
    .font(.body)
    .line_spacing(4.0)
}
```

Each `TextRun` inherits the enclosing `StyledText`'s font size, color, and alignment unless its `RunStyle` overrides a property. You can also prevent line breaks inside a badge or keycap with `.keep_together(true)`, or embed an inline view inside a paragraph with `TextRun::new("").attachment(badge_view).attachment_size(1.1)`.

For editable rich text or syntax highlighting inside `TextField` and `TextArea`, attach `.styler(|text| -> Vec<TextSpan>)`, returning byte-offset `TextSpan::new(begin, end).style(RunStyle::new()...)` ranges.

## Registering Custom & Emoji Fonts

Call the font registration functions once at startup (before building views that reference the family name) to load TrueType or OpenType fonts:

```rust
use std::sync::Arc;
use eleganceui::prelude::*;

fn register_brand_fonts() {
    // Embed bytes directly into the binary (works on desktop and web)
    let display_bytes: Arc<[u8]> =
        Arc::from(&include_bytes!("../assets/fonts/PlusJakartaSans-Variable.ttf")[..]);
    register_font_data(display_bytes);

    // Or load from disk on desktop
    register_font_file("assets/fonts/IBM_Plex_Serif.ttf");

    // Or fetch lazily over HTTP in WebAssembly builds
    register_font_url("/fonts/PlusJakartaSans-Variable.ttf");

    // Register a custom color emoji fallback font if desired
    register_emoji_font_file("assets/fonts/NotoColorEmoji.ttf");
}
```

Once registered, reference the family's OpenType name via `Font::custom("Plus Jakarta Sans", 28.0, .bold)`. Variable fonts expose their full weight axis automatically, so a single `.ttf` file can serve every weight from `100` to `900`.

> **TIP: How bundled fonts behave on Desktop vs. WebAssembly**
> Every Elegance application bundles the Latin subsets of **Inter** (upright and italic) and **JetBrains Mono** as reliable fallbacks so missing glyphs never turn into blank boxes. On desktop, the complete variable fonts are embedded in the executable. On WebAssembly, lightweight metrics-only tables ship inside the `.wasm` binary for instant, flicker-free layout, while full glyph outlines and extended Greek/Cyrillic subsets fetch asynchronously in the background and swap in as soon as they arrive.

## Pairing Text with Icons

For navigation rows, toolbar items, and status chips that combine a short title with an icon, prefer `Label("Settings", "gear")` over a manual `HStack`. `Label` aligns the icon to the text baseline and lets both inherit `.font(...)` and `.foreground_style(...)`. See [Icons & Vector SVGs](icons-and-svg.md) for icon variants, custom icon fonts, and standalone SVGs.

### Typography APIs

- [`Text`](../../reference/text-media.md) (struct): Static or reactive text view with OpenType shaping and GPU MSDF rendering.
- [`StyledText`](../../reference/text-media.md) (struct): Multi-run paragraph supporting mixed fonts, colors, inline attachments, and tap handlers.
- [`TextRun`](../../reference/text-media.md) (struct): Single styled segment or inline view attachment inside a StyledText.
- [`RunStyle`](../../reference/styles-tokens.md) (struct): Per-run overrides for weight, family, fill, background, underline, and OpenType features.
- [`Font`](../../reference/text-media.md) (struct): Semantic presets and explicit platform, Inter, mono, and custom font constructors.
- [`FontExt`](../../reference/modifiers.md) (trait): Propagating font, weight, italic, monospaced digits, and foreground style modifiers.
- [`TextExt`](../../reference/modifiers.md) (trait): Line limit, truncation, spacing, tracking, alignment, shadow, and stroke modifiers.
- [`register_font_data`](../../reference/text-media.md) (fn): Registers embedded TrueType or OpenType font bytes at runtime.
- [`register_font_file`](../../reference/text-media.md) (fn): Registers a custom font file from disk.
- [`register_font_url`](../../reference/text-media.md) (fn): Registers a remote font URL for on-demand WebAssembly loading.
