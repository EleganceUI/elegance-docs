# Typography & Fonts

> GPU-rendered MSDF text with OpenType shaping, semantic text styles, rich Text composition with inline views, TextFormat styling, custom font loading, and bundled Inter and JetBrains Mono fallbacks.

Elegance shapes text in pure Rust (`rustybuzz` and `ttf-parser`) and renders multi-channel signed distance fields (`fdsm`) on the GPU. Because glyphs are evaluated from distance fields rather than single-resolution bitmaps, text stays crisp across fractional DPI scales, live zoom, rotations, and spring animations without re-rasterizing on every frame.

This guide covers how to pick the right font constructor, control wrapping and OpenType features, compose rich paragraphs with nested `Text`, `Link`, inline views, and `TextFormat`, and load custom or emoji fonts for desktop and WebAssembly builds.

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

Typography modifiers from `TextExt` work directly on `Text` and also propagate down through the environment when applied to a container. Setting `.font(.caption)` or `.foreground_style(.secondary)` on an `HStack` styles every descendant `Text` and icon unless a child overrides it.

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

        // A line can have a color and a style of its own
        Text("Teh misspelled word")
            .underline(true, color: .danger, style: StrokeStyle::dotted(1.5, 1.5))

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
| `.font(font) / .font_family(name) / .font_weight(weight)` | `impl IntoProp<Font> / String / Weight` | Sets a semantic preset (.large_title, .title, .title2, .title3, .headline, .body, .callout, .subheadline, .footnote, .caption, .caption2), an explicit Font, or overrides just the family or weight while keeping the rest. |
| `.foreground_style(style) / .highlight(color)` | `impl IntoProp<ShapeStyle> / Color` | Fills glyphs and icons with a semantic ThemeColor (.primary, .secondary, .accent, .danger), a Color, or any gradient, or draws a rounded marker highlight behind text that wraps across lines. |
| `.italic(bool) / .monospaced_digits() / .font_feature(f) / .font_features(list)` | `bool / FontFeature / Vec<FontFeature>` | Switches to italic shaping, enables tabular figures (tnum), or toggles arbitrary OpenType feature tags. |
| `.dynamic_type_scale(s) / .text_scale(s)` | `impl IntoProp<f32>` | Scales semantic text styles (.dynamic_type_scale) or applies a direct text scale factor (.text_scale) across a subtree. |
| `.text_shadow(shadow) / .text_shadow_with(\|s\| ...) / .text_stroke / .text_outline` | `TextShadow / Color, f32` | Adds GPU drop shadows or outer glyph strokes/outlines to display headings. |
| `.line_limit(n) / .truncation_mode(mode)` | `usize / TruncationMode` | Caps the maximum number of wrapped lines and places the ellipsis at .tail, .head, or .middle. |
| `.line_spacing(pts) / .line_height(pts) / .line_height_multiple(m)` | `f32` | Adjusts vertical rhythm between wrapped lines by extra points, an exact line box height, or a multiplier. |
| `.tracking(pts) / .multiline_text_alignment(align)` | `f32 / TextAlignment` | Adds extra inter-character spacing and aligns wrapped lines (.leading, .center, .trailing). |
| `.underline(bool) / .strikethrough(bool) / .selectable(bool)` | `bool` | Draws text decorations, which also take a color and a style (a StrokeStyle: its width, and dashes or dots), or allows the user to highlight and copy text directly from a Text view. |

## Rich Paragraphs, Inline Views & Formatting

Putting several `Text` views in an `HStack` works for short labels, but breaks down as soon as a sentence needs to wrap across lines. Instead, `Text` itself composes rich paragraphs in two complementary ways: **structured child views** (`Text { ... }`) for static or reactive layouts, and **formatters** (`.format(...)`) for styling or replacing spans inside a single string.

### Composing Rich Paragraphs with `Text { ... }`

Inside `elg!`, give `Text` a block of child views (or call `.child(...)` / `.children(...)` in plain Rust). Nested `Text` and `Link` children flow and wrap seamlessly with the surrounding sentence—inheriting the outer font and foreground color except where overridden—while any other view (such as a badge, avatar, or custom component) sits inline on the baseline at its own size, growing the line height when needed:

```rust
#[component]
fn UserPill(user: String) -> impl IntoView {
    elg! {
        Text("@{user}")
            .font_weight(.medium)
            .foreground_style(.accent)
            .padding(horizontal: 6)
            .background_in(.outline, Capsule())
    }
}

#[component]
fn BuildStatus(opened: State<i32>) -> impl IntoView {
    elg! {
        Text {
            Text("Build ")
            Text("succeeded").bold().foreground_style(.success)
            Text(" by ")
            UserPill(user: "ada".to_owned())
            Text(" in ")
            Text("1.42s")
                .font(Font::mono(14.0, .regular))
                .highlight(ThemeColor::Outline)
            Text(". ")
            Link("Inspect the build output", move || opened.set(opened.get() + 1))
            Text(" — opened {opened} times.")
        }
        .font(.body)
        .line_spacing(4.0)
        .selectable(true)
    }
}
```

- **Flowing links:** With the default link style, a `Link` inside `Text { ... }` wraps across lines like normal text and underlines on hover. Custom `LinkStyle` implementations can inspect `configuration.is_in_text()` to adapt their chrome when rendered inline.
- **Unified selection & accessibility:** Setting `.selectable(true)` on the outer `Text` lets users drag-select and copy across mixed runs, links, and inline views. Screen readers announce the outer `Text` as one continuous sentence while keeping interactive descendants such as `Link` focusable.

### Formatting Dynamic Strings with `.format(&TextFormat)`

When your text comes from a single dynamic string (such as a chat message, markdown snippet, or search query), pass a formatting function to `.format(|text: &TextFormat| ...)`. The exact same function works on both read-only `Text` and editable `TextField` / `TextArea` controls:

```rust
fn format_message(text: &TextFormat) {
    // Highlight backtick code spans using any Text modifier
    let ticks: Vec<usize> = text.match_indices('`').map(|(at, _)| at).collect();
    for pair in ticks.chunks_exact(2) {
        text.style(pair[0]..=pair[1], |t| {
            t.font(Font::mono(14.0, .regular))
                .highlight(ThemeColor::Outline)
        });
    }

    // Replace @mentions visually with an inline view while keeping the underlying string
    for user in ["ada", "grace"] {
        for (at, name) in text.match_indices(&format!("@{user}")) {
            text.replace(at..at + name.len(), elg! { UserPill(user: user.to_owned()) });
        }
    }
}

elg! {
    Text(message).format(format_message).selectable(true)
}
```

`TextFormat` dereferences to `&str` and tracks reactive reads automatically, re-running whenever the text or any `State` read inside the formatter changes. Overlapping `.style(...)` ranges compose together (later calls win on conflicting properties), and `text.hang(range)` sets a hanging indent so wrapped lines in that paragraph begin where `range` ends (ideal for bulleted or numbered lists). See the [`rich-text` example](https://github.com/EleganceUI/elegance/blob/main/examples/rich-text.rs) and [Text Input & Rich Editing](../controls/text-input.md#step-3-live-formatting-and-inline-views-with-format) for using `.format(...)` in editors.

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

    // Register a custom color emoji fallback font from disk or embedded bytes
    register_emoji_font_file("assets/fonts/NotoColorEmoji.ttf");
    register_emoji_font_data(Arc::from(&include_bytes!("../assets/fonts/NotoColorEmoji.ttf")[..]));
}
```

Once registered, reference the family's OpenType name via `Font::custom("Plus Jakarta Sans", 28.0, .bold)`. Variable fonts expose their full weight axis automatically, so a single `.ttf` file can serve every weight from `100` to `900`.

> **TIP: How bundled fonts behave on Desktop vs. WebAssembly**
> Every Elegance application bundles the Latin subsets of **Inter** (upright and italic) and **JetBrains Mono** as reliable fallbacks so missing glyphs never turn into blank boxes. On desktop, the complete variable fonts are embedded in the executable. On WebAssembly, lightweight metrics-only tables ship inside the `.wasm` binary for instant, flicker-free layout, while full glyph outlines and extended Greek/Cyrillic subsets fetch asynchronously in the background and swap in as soon as they arrive.

## Pairing Text with Icons

For navigation rows, toolbar items, and status chips that combine a short title with an icon, prefer `Label("Settings", "gear")` over a manual `HStack`. `Label` aligns the icon to the text baseline and lets both inherit `.font(...)` and `.foreground_style(...)`. See [Icons & Vector SVGs](icons-and-svg.md) for icon variants, custom icon fonts, and standalone SVGs.

### Typography APIs

- [`Text`](../../reference/text-media.md) (struct): Static, reactive, or rich multi-child text view with OpenType shaping, inline views, .format(...), and GPU MSDF rendering.
- [`TextFormat`](../../reference/text-media.md) (struct): String formatter passed to Text::format, TextField::format, and TextArea::format for range styling and inline view replacement.
- [`Font`](../../reference/text-media.md) (struct): Semantic presets and explicit platform, Inter, mono, and custom font constructors.
- [`TextExt`](../../reference/modifiers.md) (trait): The family of font, weight, foreground style, line limit, truncation, spacing, alignment, shadow, and stroke modifiers.
- [`register_font_data`](../../reference/text-media.md) (fn): Registers embedded TrueType or OpenType font bytes at runtime.
- [`register_font_file`](../../reference/text-media.md) (fn): Registers a custom font file from disk.
- [`register_font_url`](../../reference/text-media.md) (fn): Registers a remote font URL for on-demand WebAssembly loading.
