# Icons & Vector SVGs

> Render crisp Phosphor icons through Image and Label, understand IntoImage type dispatch, register custom icon fonts, and draw scalable vector SVGs with Svg and SvgDocument.

Elegance gives you two vector graphics paths for sharp UI symbols at any scale: **icon fonts** (bundled Phosphor icons rendered through the GPU MSDF text pipeline) and **vector SVGs** (parsed into GPU paths via `Svg` and `SvgDocument`).

Use icon fonts for toolbar actions, navigation rows, and inline symbols that should match surrounding typography. Use `Svg` for multi-color illustrations, brand marks, diagrams, or custom shapes exported from a design tool.

## How `Image(...)` Dispatches on Rust Type (`IntoImage`)

In `elg!`, `Image(arg)` is a single entry point for icons, embedded assets, files on disk, and raw encoded bytes. Rather than guessing from a filename extension at runtime, `Image(...)` dispatches **strictly on the Rust type of `arg`** via the `IntoImage` trait:

| Value passed to `Image(...)` | Resolves to | Behavior |
| --- | --- | --- |
| `&str`, `String`, `&String` | `Image::system(name)` | Built-in icon lookup (for example `Image("star")`, `Image("heart.fill")`) |
| A closure, `State<String>`, `Computed<String>`, `Binding<String>`, `Signal<String>`, `Prop<String>` | `Image::system(name)` | Icon whose name follows state |
| `asset!("path")` (`ImageSource`) | `Image::source(src)` | Compile-time embedded asset from `<crate>/assets/<path>` |
| `&Path`, `PathBuf` | `Image::file(path)` | Raster image loaded from a file path on disk |
| `Arc<[u8]>`, `Vec<u8>` | `Image::data(bytes)` | Encoded PNG, JPEG, GIF, or WebP bytes in memory |
| `Image::file(...)`, `Image::svg(...)`, `Image::system(...)` | Pass-through | Explicit constructor when you want full control over source kind |

> **WARNING: Passing a file path as a plain string**
> Writing `Image("logo.png")` looks up an icon named `"logo.png"` and will not open a file on disk! Whenever you have a file path as a `&str`, pass `Path::new("logo.png")` or call `Image::file("logo.png")` explicitly. For files bundled with your crate, use `Image(asset!("images/logo.png"))`.

## Built-In Phosphor Icons

Passing a string literal to `Image(...)` renders a glyph from the bundled **Phosphor** icon set. Because icons flow through the same distance-field pipeline as text, they automatically inherit `.font(...)` size and `.foreground_style(...)` color from parent containers and align cleanly with text baselines.

```rust
elg! {
    VStack(alignment: .leading, spacing: 14) {
        HStack(spacing: 14) {
            Image("sparkle")
                .font(Font::platform(24.0, .regular))
                .foreground_style(.accent)

            Image("heart.fill")
                .foreground_style(.danger)

            Image("crosshair.bold")
                .foreground_style(.secondary)

            // Explicit set prefix works even if you change the default icon set
            Image("phosphor.gear")
        }
        .font(Font::platform(20.0, .regular))

        // Pair an icon with a label so both scale and tint together
        HStack(spacing: 16) {
            Label("Preferences", "gear")
            Label("Downloads", "download-simple.bold")
                .foreground_style(.accent)
        }
        .font(.callout)
    }
}
```

### Icons That Follow State

Give `Image(...)` a closure, and the icon changes with the state it reads. The view stays the same, so it keeps its place and its modifiers:

```rust
elg! {
    Button(action: move || open.toggle()) {
        HStack(spacing: 6) {
            Image(move || if open.get() { "caret-down" } else { "caret-right" })
            Text("Details")
        }
    }
}
```

`Image::system(...)` takes the same values, for a `Label` or a menu item.

### Icon Weight Variants & `phosphor-extra`

Append a dotted variant suffix to any Phosphor icon name to switch its visual weight:

- **Included by default:** `.regular` (default when omitted), `.bold`, and `.fill`.
- **Optional `phosphor-extra` Cargo feature:** enables `.thin`, `.light`, and `.duotone` variants when you need lighter strokes or two-tone glyphs.

```toml
[dependencies]
eleganceui = { version = "0.1", features = ["phosphor-extra"] }
```

On desktop, the enabled Phosphor icon fonts are embedded in your executable. On WebAssembly, the page fetches icon font files lazily the first time an icon renders (unless you opt into the `embedded-icons` feature), keeping initial `.wasm` downloads small.

## Registering Custom Icon Fonts

If your design system uses a proprietary icon font (such as Lucide, Material Symbols, or a custom IcoMoon font), register it at startup with `register_icon_set` and `IconSetOptions`:

```rust
use std::sync::Arc;
use eleganceui::prelude::*;

fn setup_custom_icons() -> Result<(), Error> {
    let font_bytes: Arc<[u8]> = Arc::from(&include_bytes!("../assets/icons/brand.ttf")[..]);
    let name_map = "home=e900\nrocket=e901\nshield=e902\n";

    register_icon_set(
        "brand",
        IconSetOptions {
            font: Some(IconFont::Data(font_bytes)),
            weights: Vec::new(),
            variants: Vec::new(),
            names: IconNames::Text(name_map.to_owned()),
            replace: true,
        },
    )?;

    // Optional: make "brand" the default so Image("rocket") uses it directly.
    // Built-in Phosphor icons remain reachable via Image("phosphor.star").
    set_default_icon_set("brand");
    Ok(())
}
```

Once registered, reference icons either with an explicit prefix (`Image("brand.rocket")`) or unqualified after calling `set_default_icon_set("brand")`. If your custom set provides multiple weights or styles, populate `weights` or `variants` (`IconVariant`) inside `IconSetOptions`. When managing a custom `FontLibrary` directly (such as in headless tests or custom render pipelines), call `register_icon_fonts(&mut library)` to register the built-in Phosphor icon fonts into it.

## Rendering Vector SVGs (`Svg` & `Image::svg`)

When you need multi-color artwork, custom paths, or illustrations that do not belong in an icon font, render SVG directly with `Svg` or the `Image::svg*` constructors:

```rust
const BADGE_SVG: &str = r#"
<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
  <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.18"/>
  <path d="M8 12.5l2.5 2.5L16.5 9" fill="none" stroke="currentColor"
        stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
"#;

elg! {
    HStack(spacing: 20) {
        // Inline markup tinted via currentColor
        Svg(BADGE_SVG)
            .resizable()
            .content_mode(.fit)
            .tint_color(Color::hex(0x10B981))
            .frame(width: 40, height: 40)

        // Load an SVG from disk through Image::svg_file
        { Image::svg_file("assets/illustrations/empty-state.svg") }
            .resizable()
            .content_mode(.fit)
            .frame(width: 180, height: 120)
    }
}
```

### Svg Constructors & Modifiers

| Option | Type | Description |
| --- | --- | --- |
| `Svg::parse(markup) / Image::svg(markup)` | `impl Into<String>` | Parses inline SVG markup into a vector view. |
| `Svg::file(path) / Image::svg_file(path)` | `impl Into<PathBuf>` | Reads and parses an SVG file from disk. |
| `Svg::data(bytes) / Image::svg_data(bytes)` | `impl Into<Arc<[u8]>>` | Parses SVG bytes embedded with include_bytes! or received over the network. |
| `Svg::document(doc) / Image::svg_document(doc)` | `Arc<SvgDocument>` | Renders a pre-parsed SVG document without re-parsing XML on every view creation. |
| `.resizable() / .content_mode(.fit \| .fill)` | `ContentMode` | Scales the SVG viewBox to fit or fill its proposed frame while preserving aspect ratio. |
| `.tint_color(color)` | `impl IntoProp<Color>` | Supplies the currentColor value used by fills and strokes inside the SVG markup. |

## Sharing Parsed SVGs Across Lists (`SvgDocument`)

If a `ForEach` list or grid renders the same intricate SVG dozens of times, parse the markup once into an `Arc<SvgDocument>` and hand clones of that `Arc<SvgDocument>` to every row. Parsing up front also lets you validate untrusted SVG input and handle errors cleanly before mounting views:

```rust
use std::sync::Arc;
use eleganceui::prelude::*;

let logo_doc = Arc::new(SvgDocument::parse(include_str!("../assets/logo.svg"))?);

elg! {
    HStack(spacing: 12) {
        ForEach(vec![0, 1, 2, 3], id: |i| *i) { _i in
            Svg(Arc::clone(&logo_doc))
                .resizable()
                .content_mode(.fit)
                .frame(width: 32, height: 32)
        }
    }
}
```

> **TIP: Remember .resizable() for scaled SVGs**
> Without `.resizable()`, an `Svg` sizes itself to the intrinsic width and height declared in its `viewBox`. Add `.resizable()` and `.content_mode(.fit)` whenever you want `.frame(width: ..., height: ...)` to scale the artwork up or down.

Need photographs, sprite sheets, animated GIFs/WebP, or remote HTTP avatars? Continue to [Raster & Remote Images](images-and-async.md).

### Icons & SVG APIs

- [`Image`](../../reference/text-media.md) (struct): Unified view for icons, raster images, and SVGs.
- [`IntoImage`](../../reference/dsl.md) (trait): Type-based dispatch converting strings, paths, assets, and bytes into Image.
- [`Label`](../../reference/controls.md) (struct): Combines text and an icon or image with automatic baseline alignment.
- [`Svg`](../../reference/text-media.md) (struct): Scalable vector SVG view with resizable, content_mode, and tint_color.
- [`SvgDocument`](../../reference/text-media.md) (struct): Pre-parsed reusable SVG tree shared across views via Arc.
- [`register_icon_set`](../../reference/text-media.md) (fn): Registers a custom icon font family and glyph name map.
- [`set_default_icon_set`](../../reference/text-media.md) (fn): Changes the icon set used for unqualified icon names.
