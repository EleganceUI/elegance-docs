# Raster & Remote Images

> Load local and embedded raster images, control aspect fit/fill, template tinting, UV cropping, pixel-art interpolation, animated GIF/APNG/WebP playback, and cached HTTP async images.

Elegance decodes raster images off the UI thread, uploads textures to the GPU, and handles EXIF orientation automatically. You can display compile-time embedded assets, files on disk, raw bytes in memory, animated GIF/APNG/WebP sequences, and remote HTTP images with a single consistent styling vocabulary.

## Choosing the Right Image Source

As covered in [Icons & Vector SVGs](icons-and-svg.md), `Image(...)` dispatches on the Rust type you pass in:

```rust
use std::path::Path;
use std::sync::Arc;
use eleganceui::prelude::*;

let raw_bytes: Arc<[u8]> = Arc::from(&include_bytes!("../assets/preview.png")[..]);

elg! {
    HStack(spacing: 16) {
        // 1. Compile-time embedded asset from <crate>/assets/
        Image(asset!("images/hero.png"))
            .resizable()
            .content_mode(.fill)
            .frame(width: 160, height: 100)
            .corner_radius(10)

        // 2. File on disk (use Path::new or Image::file, never a bare &str)
        Image(Path::new("photos/cover.jpg"))
            .resizable()
            .content_mode(.fit)
            .frame(width: 160, height: 100)

        // 3. Already-loaded encoded bytes in memory
        Image(raw_bytes)
            .resizable()
            .content_mode(.fit)
            .frame(width: 100, height: 100)
    }
}
```

### Supported Formats & Feature Flags

PNG (including animated APNG) is always compiled in. Desktop builds enable the `image-formats` feature by default, adding JPEG, GIF (including animated GIF), WebP (including animated WebP), BMP, TIFF, and ICO. On WebAssembly, enable only the individual `image-*` features (`image-jpeg`, `image-gif`, `image-webp`, and so on) your application needs so unused decoders stay out of the `.wasm` bundle.

## Sizing, Cropping, Tinting, and Pixel Art

By default, a raster `Image` measures to its intrinsic pixel dimensions divided by `.scale(...)` (so a `128x128` asset with `.scale(2.0)` measures as `64x64` points on HiDPI screens). To scale an image to fit a layout slot, always call `.resizable()` first, then choose `.content_mode(.fit)` or `.content_mode(.fill)`.

```rust
let playing = State::new(true);

elg! {
    HStack(spacing: 18) {
        // Aspect-fill avatar anchored near the top so portraits do not clip heads
        Image(asset!("images/portrait.jpg"))
            .resizable()
            .content_mode(.fill)
            .content_position(UnitPoint::TOP)
            .frame(width: 72, height: 72)
            .clip_shape(Circle())

        // Monochrome PNG tinted with the current accent color
        Image(asset!("images/brand-mark.png"))
            .resizable()
            .rendering_mode(.template)
            .foreground_style(.accent)
            .frame(width: 32, height: 32)

        // Sprite-sheet tile using normalized UV coordinates (0.0..=1.0) and crisp nearest sampling
        Image(asset!("images/sprites.png"))
            .resizable()
            .crop(Rect::new(0.25, 0.0, 0.25, 0.25))
            .interpolation(.nearest)
            .frame(width: 64, height: 64)

        // Animated WebP or GIF driven by reactive playback state
        Image(asset!("images/loading-orbit.webp"))
            .resizable()
            .playing(playing)
            .frame(width: 48, height: 48)
    }
}
```

### Raster Image Modifiers

| Option | Type | Description |
| --- | --- | --- |
| `.resizable()` | `Image` | Allows the image to expand or shrink to the proposed frame instead of staying locked to its intrinsic pixel size. |
| `.content_mode(.fit \| .fill)` | `ContentMode` | Maintains aspect ratio when resizing. Fit letterboxes inside the frame; Fill covers the frame and crops overflow. |
| `.content_position(anchor)` | `impl Into<UnitPoint>` | Controls which part of the image stays anchored when cropped in .fill mode (for example UnitPoint::TOP or UnitPoint::CENTER). |
| `.rendering_mode(.original \| .template)` | `ImageRenderingMode` | Original draws full RGBA pixels; Template uses the alpha channel tinted with the active .foreground_style(...). |
| `.crop(uv)` | `impl IntoProp<Rect>` | Samples a sub-rectangle of the texture in normalized UV space (0.0..=1.0). Ideal for sprite atlases and zoom previews. |
| `.interpolation(.linear \| .nearest)` | `ImageInterpolation` | Uses smooth bilinear filtering by default, or nearest-neighbor sampling for pixel art, retro sprites, and QR codes. |
| `.playing(bool)` | `impl IntoProp<bool>` | Starts or pauses frame advancement on animated GIF, APNG, and animated WebP images. |
| `.scale(factor) / .max_pixels(n) / .max_side(px)` | `Number / u64 / u32` | Sets logical HiDPI scale factor or caps maximum decoded dimensions for untrusted images. |

> **WARNING: Always pair .content_mode(.fill) with clipping**
> In `.fill` mode, an image scales to cover its frame, which can extend past rounded corners if the container is not clipped. Chain `.corner_radius(...)`, `.clip_shape(...)`, or `.clipped()` after `.frame(...)` so overflowing edges stay cleanly bounded.

## Loading Remote Images (`async_image` & `async_image_with`)

When an image lives at an HTTP or HTTPS URL, use `async_image` for a quick drop-in view or `async_image_with` when you want custom loading skeletons, fade-ins, or retry fallbacks.

`async_image_with` passes an `AsyncImagePhase` enum to your builder closure and re-evaluates automatically when the background download and decode complete:

```rust
let avatar_url = "https://example.com/users/42/avatar.png";

elg! {
    { async_image_with(
        avatar_url,
        AsyncImageOptions {
            max_side: 512,
            disk_cache: true,
            ..AsyncImageOptions::default()
        },
        |phase| match phase {
            AsyncImagePhase::Loading => elg! {
                Circle()
                    .fill(.surface_raised)
                    .frame(width: 64, height: 64)
                    .redacted(true)
            }.into_view(),
            AsyncImagePhase::Success(image) => elg! {
                { image }
                    .resizable()
                    .content_mode(.fill)
                    .frame(width: 64, height: 64)
                    .clip_shape(Circle())
            }.into_view(),
            AsyncImagePhase::Failure(message) => elg! {
                VStack(spacing: 4) {
                    Image("warning-circle").foreground_style(.danger)
                    Text(message).font(.caption2).foreground_style(.secondary)
                }
                .frame(width: 64, height: 64)
            }.into_view(),
        },
    ) }
}
```

If you do not need custom loading or error states, `async_image(url, AsyncImageOptions::default())` renders the decoded image directly once available using the `content_mode`, `interpolation`, `rendering_mode`, and `playing` fields set in `AsyncImageOptions`.

> **TIP: Protect memory when loading untrusted URLs**
> Always keep sensible `max_pixels` and `max_side` limits on `AsyncImageOptions` (or `.max_pixels(...)` / `.max_side(...)` on `Image`) when displaying user-uploaded files or third-party URLs. Elegance rejects oversized images before allocating full decoded RGBA buffers.

## Configuring the Shared Image Cache

Remote images are cached in memory by default and can optionally persist to disk across runs. Configure caching once during startup with `set_image_cache`, or drop cached entries (for example on user sign-out) with `clear_image_cache`:

```rust
use std::path::PathBuf;
use eleganceui::prelude::*;

fn configure_image_cache() {
    set_image_cache(ImageCacheOptions {
        disk: true,
        disk_limit: 128 * 1024 * 1024, // 128 MiB on disk
        directory: Some(PathBuf::from("cache/images")),
    });
}

fn on_sign_out() {
    clear_image_cache();
}
```

### Direct Image Probing, Decoding & Texture Limits

When you need image metadata or decoded pixels directly in Rust (for example validating uploads before saving or building custom `Canvas` / `wgpu` pipelines), use the low-level image helpers with an `ImageLimits` guard:

- `probe_image(bytes, &limits)` reads format and dimensions (`ImageInfo`) without decoding full RGBA pixel buffers.
- `decode_image(bytes, &limits)` decodes a single RGBA image, and `decode_image_frames(bytes, &limits)` decodes animated GIF, APNG, or WebP frame sequences (`DecodedImage`).
- `max_texture_side()` and `set_max_texture_side(side)` inspect or cap the maximum GPU texture dimension used when uploading images.

When you need audio playback, video players, or live camera streams, move on to [Audio, Video & Camera](audio-video-and-camera.md).

### Raster & Remote Image APIs

- [`Image`](../../reference/text-media.md) (struct): Raster, icon, and SVG view with sizing, cropping, tinting, and animated playback.
- [`ImageSource`](../../reference/text-media.md) (enum): Backed by a disk path or embedded bytes (produced by the asset! macro).
- [`ImageRenderingMode`](../../reference/text-media.md) (enum): Switches between Original full-color pixels and Template foreground tinting.
- [`async_image`](../../reference/text-media.md) (fn): Fetches and displays a remote HTTP image with default phase handling.
- [`async_image_with`](../../reference/text-media.md) (fn): Fetches a remote image and renders custom views for Loading, Success, and Failure.
- [`AsyncImagePhase`](../../reference/text-media.md) (enum): Reactive fetch state: Loading, Success(Image), or Failure(String).
- [`AsyncImageOptions`](../../reference/text-media.md) (struct): Configures decode limits, content mode, interpolation, and disk caching for remote images.
- [`set_image_cache`](../../reference/text-media.md) (fn): Configures the global disk and memory image cache.
- [`clear_image_cache`](../../reference/text-media.md) (fn): Evicts all cached remote images.
