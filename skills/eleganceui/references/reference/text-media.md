# Elegance API Reference: Text, Fonts & Media

> Typography, icons, images, audio playback/recording, video players, cameras, and live video feeds.
> 72 public symbols.

## async_image

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::async_image;` | **Crate:** `elg-ui`
- **Summary:** A picture fetched from url: busy while it loads, the picture when it is there, and a broken picture with the reason as its tooltip when it is not.

```rust
pub fn async_image(url: impl Into<String>, options: AsyncImageOptions) -> View
```

## async_image_with

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::async_image_with;` | **Crate:** `elg-ui`
- **Summary:** A picture fetched from url, with content making the view for each phase: loading, shown with the picture, or failed with why.

```rust
pub fn async_image_with(
    url: impl Into<String>,
    options: AsyncImageOptions,
    content: impl Fn(AsyncImagePhase) -> View + 'static,
) -> View
```

## AsyncImageOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AsyncImageOptions;` | **Crate:** `elg-ui`
- **Summary:** How an AsyncImage is made.

```rust
pub struct AsyncImageOptions {
    pub scale: f32,
    pub content_mode: Option<ContentMode>,
    pub content_position: UnitPoint,
    pub interpolation: ImageInterpolation,
    pub rendering_mode: ImageRenderingMode,
    pub playing: bool,
    pub max_pixels: u64,
    pub max_side: u32,
    pub disk_cache: bool,
}
```

**Fields:**
- `scale: f32`: How many pixels of the picture make a point.
- `content_mode: Option<ContentMode>`: With the default content: the picture takes the room it is given, keeping its shape this way.
- `content_position: UnitPoint`: Focal alignment point (`object-position`) used with `content_mode`; defaults to centre.
- `interpolation: ImageInterpolation`: How texels are sampled when scaled.
- `rendering_mode: ImageRenderingMode`: Whether the picture is drawn with its original colours or as a monochrome template.
- `playing: bool`: Whether an animated image plays automatically.
- `max_pixels: u64`
- `max_side: u32`
- `disk_cache: bool`: Whether what is fetched is kept on disk, where the image cache has a place for it.

## AsyncImagePhase

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::AsyncImagePhase;` | **Crate:** `elg-ui`
- **Summary:** How far an AsyncImage has got.

```rust
pub enum AsyncImagePhase {
    Loading,
    Success(Image),
    Failure(String),
}
```

**Variants:**
- `Loading`
- `Success(Image)`: The picture, which is made to be shown: it can be made resizable.
- `Failure(String)`: Why not.

## audio_input_devices

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::audio_input_devices;` | **Crate:** `elg-media`
- **Summary:** The inputs there are, or none when there is no audio system.

```rust
pub fn audio_input_devices() -> Vec<AudioDevice>
```

## audio_output_devices

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::audio_output_devices;` | **Crate:** `elg-media`
- **Summary:** The outputs there are, or none when there is no audio system.

```rust
pub fn audio_output_devices() -> Vec<AudioDevice>
```

## AudioDevice

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AudioDevice;` | **Crate:** `elg-media`
- **Summary:** An audio device: its id, which is what a stream or a recorder is asked to use, its name, and whether it is the one the system uses unless it is told another.

```rust
pub struct AudioDevice {
    pub id: String,
    pub name: String,
    pub is_default: bool,
}
```

**Fields:**
- `id: String`
- `name: String`
- `is_default: bool`

## AudioPlayer

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AudioPlayer;` | **Crate:** `elg-media`
- **Summary:** A piece of music that plays from a file as it is read.

```rust
pub struct AudioPlayer { /* private fields */ }
```

**Methods:**
- `pub fn new(path: impl AsRef<Path>) -> Result<Self, Error>` - Opens `path`, paused at the start. A `Resource` error says why not. Where there is no output the player is silent: it never plays.
- `pub fn play(&self)` - Plays, from the start if it had come to the end.
- `pub fn pause(&self)`
- `pub fn toggle(&self)` - Plays if it is paused and pauses if it plays.
- `pub fn stop(&self)` - Pauses and goes back to the start.
- `pub fn seek(&self, seconds: f64)` - Goes to `seconds` from the start, held to the length. The time shows it at once.
- `pub fn set_volume(&self, volume: f32)` - 0 is silence, 1 is the file as it is; a volume that is less than 0 or not finite is 0.
- `pub fn set_looping(&self, looping: bool)`
- `pub fn is_playing(&self) -> bool` - Whether it plays. A read that effects and computed values depend on, as the rest are.
- `pub fn time(&self) -> f64` - Where it is, in seconds from the start.
- `pub fn duration(&self) -> f64` - How long it is, in seconds, or 0 where that is not known.
- `pub fn volume(&self) -> f32`
- `pub fn is_looping(&self) -> bool`
- `pub fn time_binding(&self) -> Binding<f32>` - The position as a number of seconds that writing seeks to, for a slider.
- `pub fn volume_binding(&self) -> Binding<f32>` - The volume as a number that writing sets, for a slider.

## AudioRecorder

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AudioRecorder;` | **Crate:** `elg-media`
- **Summary:** A microphone, recorded to memory.

```rust
pub struct AudioRecorder { /* private fields */ }
```

**Methods:**
- `pub fn new(options: AudioRecorderOptions) -> Self`
- `pub fn start(&self)` - Opens the microphone and records, after what was recorded. A failure is in `error`.
- `pub fn stop(&self)` - Stops the microphone. What was recorded stays.
- `pub fn toggle(&self)`
- `pub fn clear(&self)` - Drops what was recorded.
- `pub fn is_recording(&self) -> bool`
- `pub fn duration(&self) -> f64` - How long the recording is, in seconds, updated about fifteen times a second while it goes on.
- `pub fn level(&self) -> f32` - The loudest sample since the last update, 0 to 1, and 0 when it is stopped.
- `pub fn error(&self) -> String` - What is wrong, or an empty text.
- `pub fn sample_rate(&self) -> u32`
- `pub fn channels(&self) -> u16`
- `pub fn samples(&self) -> Vec<f32>` - A copy of what was recorded, interleaved, between -1 and 1.
- `pub fn wav(&self) -> Vec<u8>` - The recording as a WAV file of 16 bit PCM.
- `pub fn save_wav(&self, path: impl AsRef<Path>) -> Result<(), Error>` - Writes the recording as a WAV file, replacing what is there.
- `pub fn sound(&self) -> Result<Sound, Error>` - The recording as a sound to play.

## AudioRecorderOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AudioRecorderOptions;` | **Crate:** `elg-media`
- **Summary:** How a recorder is made.

```rust
pub struct AudioRecorderOptions {
    pub device_id: String,
    pub sample_rate: u32,
    pub channels: u16,
    pub on_samples: Option<SamplesFn>,
    pub keeps_samples: bool,
    pub max_samples: Option<usize>,
}
```

**Fields:**
- `device_id: String`: The microphone to use, or none for the default.
- `sample_rate: u32`: Frames a second, held to 8,000 to 192,000.
- `channels: u16`: 1 or 2.
- `on_samples: Option<SamplesFn>`: Called with each block that is recorded. A function that panics is not called again, and the panic is raised again on the UI thread.
- `keeps_samples: bool`: Whether the samples are kept, for `samples`, `wav` and `duration`. Without it they only go to `on_samples`, and memory does not grow.
- `max_samples: Option<usize>`: Maximum number of samples kept in memory when `keeps_samples` is true. `None` is unbounded.

## AudioStream

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AudioStream;` | **Crate:** `elg-media`
- **Summary:** A stream of sound out.

```rust
pub struct AudioStream { /* private fields */ }
```

**Methods:**
- `pub fn new(options: AudioStreamOptions) -> Self` - Makes the stream and starts it. A failure is in `error`, not here.
- `pub fn writer(&self) -> StreamWriter` - What writes from other threads.
- `pub fn write(&self, samples: &[f32])` - See `StreamWriter::write`.
- `pub fn clear(&self)` - Drops what is queued.
- `pub fn queued_frames(&self) -> usize` - How many frames are queued.
- `pub fn set_volume(&self, volume: f32)` - The gain of the whole output, 1 as it is; below 0 or not finite is silence.
- `pub fn start(&self)`
- `pub fn stop(&self)`
- `pub fn error(&self) -> String` - What is wrong, or an empty text. A read that effects and computed values depend on.
- `pub fn sample_rate(&self) -> u32`
- `pub fn channels(&self) -> u16`

## AudioStreamOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AudioStreamOptions;` | **Crate:** `elg-media`
- **Summary:** How a stream is made.

```rust
pub struct AudioStreamOptions {
    pub device_id: String,
    pub sample_rate: u32,
    pub channels: u16,
    pub on_render: Option<RenderFn>,
}
```

**Fields:**
- `device_id: String`: The output to use, or none for the default, which the stream follows. An id that is not a device that is connected gives a stream that plays nowhere, with an error.
- `sample_rate: u32`: Frames a second, held to 8,000 to 192,000.
- `channels: u16`: 1 or 2.
- `on_render: Option<RenderFn>`: Called for each block the output needs. A function that panics makes the stream silent for good, and the panic is raised again on the UI thread.

## Camera

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Camera;` | **Crate:** `elg-media`
- **Summary:** A camera's live picture.

```rust
pub struct Camera { /* private fields */ }
```

**Methods:**
- `pub fn new(options: CameraOptions) -> Self` - A camera of the system's backend. Without one, the camera says so in `error`.
- `pub fn with_backend(backend: &Arc<dyn MediaBackend>, options: CameraOptions) -> Self` - A camera of `backend`, which is what tests give.
- `pub fn start(&self)` - Starts capturing. A failure (no camera, no access) is in `error`.
- `pub fn stop(&self)` - Stops capturing. The last picture stays.
- `pub fn is_running(&self) -> bool` - Whether it is capturing. A read that effects and computed values depend on.
- `pub fn size(&self) -> Size` - The pixels of the frames, zero until the first one. A tracked read.
- `pub fn error(&self) -> String` - Why it cannot capture, or an empty text. A tracked read.
- `pub fn mirrored(&self) -> bool` - Whether a preview of it shows a mirror image.
- `pub fn snapshot(&self) -> Option<Vec<u8>>` - The newest frame as a PNG file, not mirrored, or none before the first frame.
- `pub fn feed(&self) -> &VideoFeed` - Where its frames are, for the view that shows it.

## camera_devices

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::camera_devices;` | **Crate:** `elg-media`
- **Summary:** The system's cameras, none without a backend.

```rust
pub fn camera_devices() -> Vec<CameraDevice>
```

## CameraDevice

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::CameraDevice;` | **Crate:** `elg-media`
- **Summary:** A camera the system has.

```rust
pub struct CameraDevice {
    pub id: String,
    pub name: String,
}
```

**Fields:**
- `id: String`: What `CameraOptions::device_id` takes.
- `name: String`: As the system shows it.

## CameraOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::CameraOptions;` | **Crate:** `elg-media`
- **Summary:** How a camera is made.

```rust
pub struct CameraOptions {
    pub device_id: String,
    pub width: u32,
    pub height: u32,
    pub mirrored: bool,
}
```

**Fields:**
- `device_id: String`: Empty for the first camera.
- `width: u32`: The width in pixels that is preferred; the camera's closest mode is used.
- `height: u32`: The height in pixels that is preferred; the camera's closest mode is used.
- `mirrored: bool`: Whether a preview shows a mirror image, as people expect of themselves.

## CameraView

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::CameraView;` | **Crate:** `elg-ui`
- **Summary:** A camera's picture, filling the view (cut off at it) or fitted into it, on black.
- **`elg!` DSL:** `CameraView(&Camera)`, `CameraView(Camera)`

```rust
pub struct CameraView { /* private fields */ }
```

**Methods:**
- `pub fn new(camera: &Camera) -> Self` - A view of `camera` that fills itself.
- `pub fn mode(self, mode: impl Into<ContentMode>) -> Self` - Fills the view and is cut off at it, or fits the whole picture in it.

## clear_image_cache

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::clear_image_cache;` | **Crate:** `elg-ui`
- **Summary:** Forgets what was fetched, in memory and on disk.

```rust
pub fn clear_image_cache()
```

## decode_image

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::decode_image;` | **Crate:** `elg-media`
- **Summary:** The pixels of an image, upright, and scaled down to the limits and to what the GPU takes.

```rust
pub fn decode_image(data: &[u8], limits: &ImageLimits) -> Result<Arc<Image>, Error>
```

## decode_image_frames

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::decode_image_frames;` | **Crate:** `elg-media`
- **Summary:** Decodes a raster image, returning all frames with their delays and loop count for animated GIF, animated WebP, and APNG files, or a static image otherwise.

```rust
pub fn decode_image_frames(
    data: &[u8],
    limits: &ImageLimits,
) -> Result<DecodedImage, Error>
```

## DecodedFrame

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DecodedFrame;` | **Crate:** `elg-media`
- **Summary:** One frame of a decoded animated image, paired with how long it stays on screen.

```rust
pub struct DecodedFrame {
    pub image: Arc<Image>,
    pub delay_secs: f64,
}
```

**Fields:**
- `image: Arc<Image>`
- `delay_secs: f64`: Display duration for this frame, in seconds (always finite and positive).

## DecodedImage

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::DecodedImage;` | **Crate:** `elg-media`
- **Summary:** The result of decoding a raster image: either a still image or a multi-frame animation.

```rust
pub enum DecodedImage {
    Static(Arc<Image>),
    Animated { frames: Vec<DecodedFrame>, loop_count: ImageLoopCount },
}
```

**Variants:**
- `Static(Arc<Image>)`
- `Animated { frames: Vec<DecodedFrame>, loop_count: ImageLoopCount }`

**Methods:**
- `pub fn first_frame(&self) -> &Arc<Pixels>` - The first frame's pixels (always present).
- `pub fn frame_count(&self) -> usize` - How many frames this image has (1 for a static image, 2 or more for an animation).
- `pub fn is_animated(&self) -> bool` - Whether this image has multiple animated frames.

## encode_wav

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::encode_wav;` | **Crate:** `elg-media`
- **Summary:** The bytes of a WAV file of 16 bit PCM that holds samples, interleaved, between -1 and 1 (what is outside is held to them).

```rust
pub fn encode_wav(samples: &[f32], sample_rate: u32, channels: u16) -> Vec<u8>
```

## FeedSender

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FeedSender;` | **Crate:** `elg-media`
- **Summary:** Pushes frames to a VideoFeed from any thread.

```rust
pub struct FeedSender { /* private fields */ }
```

**Methods:**
- `pub fn push( &self, format: PixelFormat, width: u32, height: u32, pixels: Vec<u8>, full_range: bool, )` - Shows a picture of `width` by `height` pixels. Rows are packed, with no padding, the top first. A frame that has no area, or fewer bytes than its format takes, is ignored. YUV pictures take BT.709 from 720 rows up and BT.601 below; with `full_range` luma and chroma use all 256 values and not 16 to 235 and 16 to 240.
- `pub fn push_data(&self, data: FrameData)` - Shows a frame that says what its matrix is, and whose bytes may be shared with others.
- `pub fn clear(&self)` - Shows nothing but black until the next frame.

## Font

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Font;` | **Crate:** `elg-ui`
- **Summary:** A font: a family, where an empty one is the platform font, a size in points, a weight, whether it is slanted, and OpenType features.

```rust
pub struct Font { /* private fields */ }
```

**Methods:**
- `pub fn platform(size: f32, weight: impl Into<Weight>) -> Self` - The font of the platform: Inter on the web, and on a desktop the font of the system. It is what text is drawn with unless it is given another, and what `Font::default` is.
- `pub fn inter(size: f32, weight: impl Into<Weight>) -> Self` - Inter, which is in every app.
- `pub fn mono(size: f32, weight: impl Into<Weight>) -> Self` - JetBrains Mono, which is in every app.
- `pub fn custom(family: impl Into<String>, size: f32, weight: impl Into<Weight>) -> Self` - A font of a family that was registered.
- `pub fn weight(self, weight: impl Into<Weight>) -> Self`
- `pub fn bold(self) -> Self`
- `pub fn with_size(self, size: impl Number) -> Self`
- `pub fn italic(self, italic: bool) -> Self`
- `pub fn monospaced_digits(self) -> Self` - Uses tabular (equal-width) figures (`tnum = 1`) so changing numbers stay aligned.
- `pub fn feature(self, feature: FontFeature) -> Self` - Sets an OpenType feature on this font, replacing any earlier entry with the same tag.
- `pub fn features(self, features: impl IntoIterator<Item = FontFeature>) -> Self` - Sets multiple OpenType features on this font.
- `pub fn family(&self) -> &str`
- `pub fn size(&self) -> f32`
- `pub fn font_weight(&self) -> Weight`
- `pub fn is_italic(&self) -> bool`
- `pub fn font_features(&self) -> &[FontFeature]`
- `pub fn large_title() -> Self`
- `pub fn title() -> Self`
- `pub fn title2() -> Self`
- `pub fn title3() -> Self`
- `pub fn headline() -> Self`
- `pub fn body() -> Self`
- `pub fn callout() -> Self`
- `pub fn subheadline() -> Self`
- `pub fn footnote() -> Self`
- `pub fn caption() -> Self`
- `pub fn caption2() -> Self`

## Fonts

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Fonts;` | **Crate:** `elg-ui`
- **Summary:** The fonts that are registered and the family that the platform font is drawn with.

```rust
pub struct Fonts { /* private fields */ }
```

**Methods:**
- `pub fn new(library: Arc<FontLibrary>, platform_family: impl Into<String>) -> Self` - `library` has the fonts, and the faces of `platform_family` are the platform font.
- `pub fn bundled(library: FontLibrary, platform_family: Option<&str>) -> Self` - The fonts of an app: those of `library` (the platform font among them, as the faces of `platform_family`, if it has one), the fonts of the icon sets, and the bundled Inter and JetBrains Mono, which text falls back to for the glyphs and the fonts that are not there. With no `platform_family`, or one that `library` has no face of, the platform font is Inter.
- `pub fn bundled_at( library: FontLibrary, platform_family: Option<&str>, extended_base: Option<&str>, ) -> Self` - `bundled`, with the address of the extended Inter and JetBrains Mono (the files of `assets/fonts/extended/`, which have Greek, Cyrillic and the rest of what the bundled Latin fonts lack) given: `extended_base` is where the first text with a character of theirs fetches them from, as `https://example.com/fonts/`. None: there are none to fetch, which is so on a desktop, where the system has fonts for those characters.
- `pub fn with_icons(library: FontLibrary, platform_family: impl Into<String>) -> Self` - The same, with the fonts of the icon sets that are registered now added to `library`: icons are drawn with them.
- `pub fn library(&self) -> &Arc<FontLibrary>`
- `pub fn resolve(&self, font: &Font) -> Option<FontId>` - The registered face that draws `font`: of its family, with the nearest weight. An empty family is the platform font's. A family that has no face (a font that has not come yet) is Inter's, which every app has, and the platform font's where it has none.

## icon

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::icon;` | **Crate:** `elg-ui`
- **Summary:** The symbol at size points in weight.

```rust
pub fn icon(icon: Icon, size: f32, weight: Weight) -> View
```

## Icon

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::Icon;` | **Crate:** `elg-ui`
- **Summary:** A symbol of the built-in views.

```rust
pub enum Icon {
    Check,
    ChevronLeft,
    ChevronRight,
    ChevronDown,
    ChevronUp,
    Minimize,
    Maximize,
    Restore,
    Close,
}
```

**Variants:**
- `Check`
- `ChevronLeft`
- `ChevronRight`
- `ChevronDown`
- `ChevronUp`
- `Minimize`
- `Maximize`
- `Restore`
- `Close`

## IconFont

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::IconFont;` | **Crate:** `elg-ui`
- **Summary:** A font file for an icon set: the file, the bytes, or where to fetch them from.

```rust
pub enum IconFont {
    File(PathBuf),
    Data(Arc<[u8]>),
    Url(String),
}
```

**Variants:**
- `File(PathBuf)`
- `Data(Arc<[u8]>)`
- `Url(String)`: Fetched the first time an icon of the font is made, and drawn once it has come: a relative address is the page's own on the web. Until then its icons draw nothing and take no room; the windows are laid out again when it comes.

## IconFontDownloads

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::IconFontDownloads;` | **Crate:** `elg-ui`
- **Summary:** The faces of icon fonts that were registered in a library with no data, to be fetched when an icon of their family is first made.

```rust
pub struct IconFontDownloads { /* private fields */ }
```

**Methods:**
- `pub fn attach(self, library: &Arc<FontLibrary>)` - Says which library the pending faces are in, now that it is shared. Any family already requested before attach starts fetching immediately.

## IconNames

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::IconNames;` | **Crate:** `elg-ui`
- **Summary:** Where the names of the glyphs of a font are written.

```rust
pub enum IconNames {
    None,
    File(PathBuf),
    Text(String),
}
```

**Variants:**
- `None`
- `File(PathBuf)`
- `Text(String)`

## IconSetOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::IconSetOptions;` | **Crate:** `elg-ui`
- **Summary:** An icon set to register.

```rust
pub struct IconSetOptions {
    pub font: Option<IconFont>,
    pub weights: Vec<(Weight, IconFont)>,
    pub variants: Vec<IconVariant>,
    pub names: IconNames,
    pub replace: bool,
}
```

**Fields:**
- `font: Option<IconFont>`: The regular face.
- `weights: Vec<(Weight, IconFont)>`: The faces for other weights.
- `variants: Vec<IconVariant>`
- `names: IconNames`: The names of the glyphs: a CSS file with `:before` rules that have the codepoint as `content`, a JSON object of names and codepoints, or lines of a name and a codepoint.
- `replace: bool`: A set of the same name is replaced; without it, that is an error.

## IconVariant

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::IconVariant;` | **Crate:** `elg-ui`
- **Summary:** A look of the icons of a set, with a font of its own: such as filled ones.

```rust
pub struct IconVariant {
    pub name: String,
    pub font: IconFont,
    pub names: IconNames,
}
```

**Fields:**
- `name: String`: Not empty, and no dots.
- `font: IconFont`
- `names: IconNames`

## Image

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Image;` | **Crate:** `elg-ui`
- **Summary:** An image: an icon of an icon set, which is a glyph of the font of the set, or a picture from a file or from encoded data.
- **`elg!` DSL:** `Image(impl IntoImage)`

```rust
pub struct Image { /* private fields */ }
```

**Methods:**
- `pub fn system(name: &str) -> Self` - The icon of the name.
- `pub fn source(source: impl Into<ImageSource>) -> Self` - The picture of a source: a file, or encoded data.
- `pub fn file(path: impl Into<PathBuf>) -> Self` - The picture in a file.
- `pub fn data(data: impl Into<Arc<[u8]>>) -> Self` - The picture in encoded data.
- `pub fn svg(markup: impl Into<String>) -> Self` - A vector image from inline SVG markup.
- `pub fn svg_data(data: impl Into<Arc<[u8]>>) -> Self` - A vector image from encoded UTF-8 SVG bytes.
- `pub fn svg_file(path: impl Into<PathBuf>) -> Self` - A vector image from an SVG file on disk.
- `pub fn svg_document(document: Arc<SvgDocument>) -> Self` - A vector image from a pre-parsed `SvgDocument`.
- `pub fn scale(self, scale: impl Number) -> Self` - How many pixels of a picture make a point; below 1 counts as 1.
- `pub fn max_pixels(self, max_pixels: u64) -> Self` - The most pixels a picture may have, which is checked before it is decoded; 0 is the default of 2^27.
- `pub fn max_side(self, max_side: u32) -> Self` - The longest side a picture is decoded at: a larger one is scaled down while it is decoded, and its size in points does not change; 0 is the default of 8192.
- `pub fn resizable(self) -> Self` - The picture takes the size it is proposed, and its own size where none is.
- `pub fn interpolation(self, interpolation: impl Into<ImageInterpolation>) -> Self` - How texels of a raster picture are sampled when scaled: linearly (smooth, the default) or nearest-neighbour (crisp pixels for pixel art, sprites, and QR codes).
- `pub fn rendering_mode(self, mode: impl Into<ImageRenderingMode>) -> Self` - Whether a raster picture is drawn with its original colours (`Original`, the default) or as a monochrome alpha mask tinted by the environment's foreground colour (`Template`).
- `pub fn crop(self, uv: impl IntoProp<Rect>) -> Self` - Displays only a sub-rectangle of a raster picture, in normalized UV coordinates (`0..=1` along each axis), such as a tile from a sprite sheet.
- `pub fn content_mode(self, mode: impl Into<ContentMode>) -> Self` - Fits or fills a raster picture inside its proposed frame while keeping its aspect ratio, anchored at the centre (CSS `object-fit: contain | cover`).
- `pub fn content_mode_with( self, mode: impl Into<ContentMode>, options: impl FnOnce(AnchorOptions) -> AnchorOptions, ) -> Self` - Fits or fills a raster picture inside its proposed frame with a focal anchor point (CSS `object-fit` + `object-position`, e.g. `.content_mode(.fill, anchor: .top)`).
- `pub fn content_position(self, anchor: impl Into<UnitPoint>) -> Self` - Focal alignment point (`object-position`) used with `Self::content_mode`; defaults to `UnitPoint::CENTER`.
- `pub fn playing(self, playing: impl IntoProp<bool>) -> Self` - Controls playback of an animated raster image (GIF, animated WebP, APNG). Defaults to `true`; pausing holds the current frame with zero idle wakeups.

## ImageCacheOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ImageCacheOptions;` | **Crate:** `elg-ui`
- **Summary:** Where fetched pictures are kept on disk.

```rust
pub struct ImageCacheOptions {
    pub disk: bool,
    pub disk_limit: u64,
    pub directory: Option<PathBuf>,
}
```

**Fields:**
- `disk: bool`: Whether they are kept on disk.
- `disk_limit: u64`: How much of the disk they may take: the files that were used longest ago go first.
- `directory: Option<PathBuf>`: Where; none is `<user cache folder>/elegance/<the app>/images`.

## ImageInfo

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ImageInfo;` | **Crate:** `elg-media`
- **Summary:** What is known of an image without decoding it: its size as it is shown, with its orientation applied.

```rust
pub struct ImageInfo {
    pub width: u32,
    pub height: u32,
}
```

**Fields:**
- `width: u32`
- `height: u32`

## ImageLimits

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ImageLimits;` | **Crate:** `elg-media`
- **Summary:** What an image may be: no more pixels than max_pixels, which is checked before it is decoded, and decoded no larger than max_side on its longer side, by scaling it down.

```rust
pub struct ImageLimits {
    pub max_pixels: u64,
    pub max_side: u32,
}
```

**Fields:**
- `max_pixels: u64`
- `max_side: u32`

**Methods:**
- `pub fn new(max_pixels: u64, max_side: u32) -> Self` - The limits asked for, where 0 is the default.

## ImageLoopCount

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::ImageLoopCount;` | **Crate:** `elg-media`
- **Summary:** How many times an animated image plays before holding on its last frame.

```rust
pub enum ImageLoopCount {
    Infinite,
    Finite(u32),
}
```

**Variants:**
- `Infinite`: Repeats indefinitely.
- `Finite(u32)`: Plays this many times (at least once), then stops on the last frame.

## ImageRenderingMode

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::ImageRenderingMode;` | **Crate:** `elg-ui`
- **Summary:** How a raster picture's colours are drawn.

```rust
pub enum ImageRenderingMode {
    Original,
    Template,
}
```

**Variants:**
- `Original`: Draw the image with its original pixel colours.
- `Template`: Treat the image as a monochrome alpha mask tinted by the environment's foreground colour.

## ImageSource

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::ImageSource;` | **Crate:** `elg-media`
- **Summary:** Where an image comes from: a file, or encoded bytes.

```rust
pub enum ImageSource {
    File(PathBuf),
    Data(Arc<[u8]>),
}
```

**Variants:**
- `File(PathBuf)`
- `Data(Arc<[u8]>)`

**Methods:**
- `pub fn file(path: impl Into<PathBuf>) -> Self`
- `pub fn data(data: impl Into<Arc<[u8]>>) -> Self`
- `pub fn read(&self) -> Result<Arc<[u8]>, Error>` - The encoded bytes. A file that can't be read is a resource error that says which.
- `pub fn decode(&self, limits: &ImageLimits) -> Result<Arc<Pixels>, Error>` - The pixels, within `limits`: see `decode_image`.
- `pub fn decode_frames(&self, limits: &ImageLimits) -> Result<DecodedImage, Error>` - All decoded frames for animated formats, or a static image: see `decode_image_frames`.

## LineHeight

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::LineHeight;` | **Crate:** `elg-ui`
- **Summary:** How the line box height of text is determined when overridden from the font's natural metrics.

```rust
pub enum LineHeight {
    Exact(f32),
    Multiple(f32),
}
```

**Variants:**
- `Exact(f32)`: Explicit line box height in points, with symmetric half-leading.
- `Multiple(f32)`: Multiplier applied to the font's natural line height, with symmetric half-leading.

## max_texture_side

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::max_texture_side;` | **Crate:** `elg-media`
- **Summary:** The longest side of an image that the GPU takes, which decoding never goes over.

```rust
pub fn max_texture_side() -> u32
```

## PlayOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PlayOptions;` | **Crate:** `elg-media`
- **Summary:** How a sound is played.

```rust
pub struct PlayOptions {
    pub volume: f32,
    pub pitch: f32,
    pub pan: f32,
}
```

**Fields:**
- `volume: f32`: 1 is the sound as it is; more is louder, and less than 0 is silence.
- `pitch: f32`: How fast it plays, and so how high: 1 is as it is, at least 0.01.
- `pan: f32`: -1 is the left side only and 1 the right, 0 both alike.

## probe_image

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::probe_image;` | **Crate:** `elg-media`
- **Summary:** The size an image is shown at, read from its header.

```rust
pub fn probe_image(data: &[u8], limits: &ImageLimits) -> Result<ImageInfo, Error>
```

## register_emoji_font_data

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::register_emoji_font_data;` | **Crate:** `elg-ui`
- **Summary:** The same for a colour emoji font in data, such as one that the program includes.

```rust
pub fn register_emoji_font_data(data: impl Into<Arc<[u8]>>)
```

## register_emoji_font_file

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::register_emoji_font_file;` | **Crate:** `elg-ui`
- **Summary:** Has the app draw emoji with the colour font in path before it uses the system's: a COLR, CBDT or sbix font.

```rust
pub fn register_emoji_font_file(path: impl Into<PathBuf>)
```

## register_font_data

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::register_font_data;` | **Crate:** `elg-ui`
- **Summary:** Has the app use the font in data, such as one that the program includes.

```rust
pub fn register_font_data(data: impl Into<Arc<[u8]>>)
```

## register_font_file

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::register_font_file;` | **Crate:** `elg-ui`
- **Summary:** Has the app use the font in path.

```rust
pub fn register_font_file(path: impl Into<PathBuf>)
```

## register_font_url

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::register_font_url;` | **Crate:** `elg-ui`
- **Summary:** Has the app use the font at url: it is fetched (on the web by the browser, so the address is subject to its rules of origin), and what the file says it is names its family.

```rust
pub fn register_font_url(url: impl Into<String>)
```

## register_icon_fonts

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::register_icon_fonts;` | **Crate:** `elg-ui`
- **Summary:** Registers the fonts of the icon sets in library, so that text in them is drawn.

```rust
pub fn register_icon_fonts(library: &mut FontLibrary) -> IconFontDownloads
```

## register_icon_set

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::register_icon_set;` | **Crate:** `elg-ui`
- **Summary:** Registers a set of icons: its fonts and the names of their glyphs.

```rust
pub fn register_icon_set(name: &str, options: IconSetOptions) -> Result<(), Error>
```

## set_default_icon_set

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::set_default_icon_set;` | **Crate:** `elg-ui`
- **Summary:** The set that names without a set in front of them are of.

```rust
pub fn set_default_icon_set(name: &str)
```

## set_image_cache

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::set_image_cache;` | **Crate:** `elg-ui`
- **Summary:** Changes where fetched pictures are kept on disk.

```rust
pub fn set_image_cache(options: ImageCacheOptions)
```

## set_max_texture_side

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::set_max_texture_side;` | **Crate:** `elg-media`

```rust
pub fn set_max_texture_side(side: u32)
```

## Sound

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Sound;` | **Crate:** `elg-media`
- **Summary:** A short sound, held in memory whole: an effect.

```rust
pub struct Sound { /* private fields */ }
```

**Methods:**
- `pub fn load(path: impl AsRef<Path>) -> Result<Self, Error>` - Decodes a WAV, FLAC or MP3 file. A `Resource` error says why not.
- `pub fn load_data(bytes: &[u8]) -> Result<Self, Error>` - Decodes a WAV, FLAC or MP3 file that is in memory.
- `pub fn duration(&self) -> f64` - How long it is, in seconds.
- `pub fn play(&self)` - Starts the sound at its own volume and pitch, in the middle. See `play_with`.
- `pub fn play_with(&self, options: PlayOptions)` - Starts the sound, which goes on while this returns. Every call is a sound of its own: they play together. Nothing happens where there is no output.

## StreamWriter

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::StreamWriter;` | **Crate:** `elg-media`
- **Summary:** Writes to a stream from any thread.

```rust
pub struct StreamWriter { /* private fields */ }
```

**Methods:**
- `pub fn write(&self, samples: &[f32])` - Queues interleaved samples to play. A stream with a function to render does not play them. The queue holds a second: when it is full the oldest samples go.

## StyledText

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::StyledText;` | **Crate:** `elg-ui`
- **Summary:** Runs of text, each with a style of its own, in the font and the foreground colour of the environment unless the style says otherwise.
- **`elg!` DSL:** `StyledText(impl IntoIterator<Item = I>)`

```rust
pub struct StyledText { /* private fields */ }
```

**Methods:**
- `pub fn new<R: Into<TextRun>>(runs: impl IntoIterator<Item = R>) -> Self`
- `pub fn font(self, font: impl IntoProp<Font>) -> Self` - The base font of this styled text, whatever the environment says.
- `pub fn font_weight(self, weight: impl IntoProp<Weight>) -> Self` - The base weight of this styled text, keeping its family and size.
- `pub fn bold(self) -> Self`
- `pub fn italic(self, italic: impl IntoProp<bool>) -> Self` - Sets whether the base font is slanted (italic).
- `pub fn monospaced_digits(self) -> Self` - Uses tabular (equal-width) figures (`tnum = 1`) on the base font.
- `pub fn font_feature(self, feature: impl IntoProp<FontFeature>) -> Self` - Enables or configures an OpenType feature on the base font.
- `pub fn font_features(self, features: impl IntoProp<Vec<FontFeature>>) -> Self` - Configures multiple OpenType features on the base font.
- `pub fn foreground_style(self, style: impl IntoProp<ShapeStyle>) -> Self` - The base foreground fill style (colour, gradient, or backdrop) of this styled text.
- `pub fn underline(self, underline: impl IntoProp<bool>) -> Self` - Underlines the whole styled text while `underline` is true.
- `pub fn strikethrough(self, strikethrough: impl IntoProp<bool>) -> Self` - Strikes through the whole styled text while `strikethrough` is true.
- `pub fn text_shadow(self, shadow: impl IntoProp<TextShadow>) -> Self` - Draws a shadow behind the glyphs of this styled text.
- `pub fn text_shadow_with( self, options: impl FnOnce(TextShadowOptions) -> TextShadowOptions, ) -> Self` - Draws a shadow behind the glyphs of this styled text configured from `TextShadowOptions`.
- `pub fn text_stroke(self, color: impl IntoProp<Color>, width: impl IntoProp<f32>) -> Self` - Draws an outline of `color` and `width` points around the glyphs of this styled text.
- `pub fn text_outline( self, color: impl IntoProp<Color>, width: impl IntoProp<f32>, ) -> Self` - Alias for `text_stroke`.
- `pub fn line_limit(self, lines: impl IntoProp<usize>) -> Self` - At most this many lines, cut with an ellipsis when there is more. 0 is no limit.
- `pub fn multiline_text_alignment(self, alignment: impl IntoProp<TextAlignment>) -> Self` - Horizontal alignment of lines within this styled text.
- `pub fn line_spacing(self, spacing: impl IntoProp<f32>) -> Self` - Extra vertical space between consecutive lines, in points.
- `pub fn line_height(self, height: impl IntoProp<f32>) -> Self` - Explicit line box height in points, vertically centered with symmetric half-leading.
- `pub fn line_height_multiple(self, multiple: impl IntoProp<f32>) -> Self` - Multiplier applied to the font's natural line height, with symmetric half-leading.
- `pub fn tracking(self, tracking: impl IntoProp<f32>) -> Self` - Extra horizontal space between character clusters, in points.
- `pub fn truncation_mode(self, mode: impl IntoProp<TruncationMode>) -> Self` - Where an ellipsis is placed when this styled text exceeds its line limit or max height.

## Svg

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Svg;` | **Crate:** `elg-ui`
- **Summary:** A vector image rendered sharply as GPU paths at any size and display scale.
- **`elg!` DSL:** `Svg(impl Into<SvgSource>)`

```rust
pub struct Svg { /* private fields */ }
```

**Methods:**
- `pub fn new(source: impl Into<SvgSource>) -> Self` - Creates a vector image from an `SvgSource` (markup string, bytes, file path, or parsed `SvgDocument`).
- `pub fn parse(svg: impl Into<String>) -> Self` - Creates a vector image from inline SVG markup.
- `pub fn document(doc: Arc<SvgDocument>) -> Self` - Creates a vector image from a pre-parsed `SvgDocument`.
- `pub fn file(path: impl Into<PathBuf>) -> Self` - Creates a vector image from an SVG file on disk.
- `pub fn data(bytes: impl Into<Arc<[u8]>>) -> Self` - Creates a vector image from encoded UTF-8 SVG bytes.
- `pub fn resizable(self) -> Self` - Lets the SVG scale to fill its proposed layout size instead of keeping its natural size.
- `pub fn content_mode(self, mode: impl Into<ContentMode>) -> Self` - Controls how the SVG fits within its frame (`ContentMode::Fit` or `ContentMode::Fill`). When unset, the SVG's own `preserveAspectRatio` attribute applies (default: fit).
- `pub fn tint_color(self, color: impl IntoProp<Color>) -> Self` - Overrides the colour used for `currentColor` fills and strokes inside the SVG.

## SvgDocument

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::SvgDocument;` | **Crate:** `elg-ui`
- **Summary:** A parsed, immutable SVG vector document ready to render sharply at any size and DPI.

```rust
pub struct SvgDocument { /* private fields */ }
```

**Methods:**
- `pub fn parse(svg: &str) -> Result<Self, Error>` - Parses SVG markup from UTF-8 text.
- `pub fn parse_bytes(bytes: &[u8]) -> Result<Self, Error>` - Parses SVG markup from raw UTF-8 bytes.
- `pub fn size(&self) -> Size` - The document's natural size in logical points.
- `pub fn view_box(&self) -> Rect` - The document's `viewBox` in SVG user coordinates.
- `pub fn commands_in( &self, frame: Rect, current_color: Color, scale: f32, content_mode: Option<ContentMode>, ) -> Vec<Command>` - Builds GPU drawing commands for this document fitted into `frame` at display `scale`, resolving `currentColor` against `current_color`.

## SvgSource

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::SvgSource;` | **Crate:** `elg-ui`
- **Summary:** Where an Svg view gets its vector artwork from.

```rust
pub enum SvgSource {
    Markup(Arc<str>),
    Data(Arc<[u8]>),
    File(PathBuf),
    Document(Arc<SvgDocument>),
}
```

**Variants:**
- `Markup(Arc<str>)`: Inline SVG markup text.
- `Data(Arc<[u8]>)`: Raw UTF-8 SVG bytes.
- `File(PathBuf)`: A file path on disk.
- `Document(Arc<SvgDocument>)`: A pre-parsed `SvgDocument`.

## Text

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Text;` | **Crate:** `elg-ui`
- **Summary:** A run of text in the font and the foreground colour of its environment, unless it is given others.
- **`elg!` DSL:** `Text(impl IntoProp<String>)`

```rust
pub struct Text { /* private fields */ }
```

**Methods:**
- `pub fn new(content: impl IntoProp<String>) -> Self`
- `pub fn font(self, font: impl IntoProp<Font>) -> Self` - The font of this text, whatever the environment says.
- `pub fn font_weight(self, weight: impl IntoProp<Weight>) -> Self` - The weight of the font of this text, which keeps its size and family.
- `pub fn bold(self) -> Self`
- `pub fn italic(self, italic: impl IntoProp<bool>) -> Self` - Sets whether this text uses an italic face, keeping its family, size, and weight.
- `pub fn monospaced_digits(self) -> Self` - Uses tabular (equal-width) figures (`tnum = 1`) for this text.
- `pub fn font_feature(self, feature: impl IntoProp<FontFeature>) -> Self` - Enables or configures an OpenType feature for this text.
- `pub fn font_features(self, features: impl IntoProp<Vec<FontFeature>>) -> Self` - Configures multiple OpenType features for this text.
- `pub fn foreground_style(self, style: impl IntoProp<ShapeStyle>) -> Self` - The fill style (colour, gradient, or backdrop) of this text, whatever the environment says.
- `pub fn underline(self, underline: impl IntoProp<bool>) -> Self` - Draws an underline beneath this text while `underline` is true.
- `pub fn strikethrough(self, strikethrough: impl IntoProp<bool>) -> Self` - Draws a strikethrough line across this text while `strikethrough` is true.
- `pub fn text_shadow(self, shadow: impl IntoProp<TextShadow>) -> Self` - Draws a shadow behind the glyphs of this text.
- `pub fn text_shadow_with( self, options: impl FnOnce(TextShadowOptions) -> TextShadowOptions, ) -> Self` - Draws a shadow behind the glyphs of this text configured from `TextShadowOptions`.
- `pub fn text_stroke(self, color: impl IntoProp<Color>, width: impl IntoProp<f32>) -> Self` - Draws an outline of `color` and `width` points around the glyphs of this text.
- `pub fn text_outline( self, color: impl IntoProp<Color>, width: impl IntoProp<f32>, ) -> Self` - Alias for `text_stroke`.
- `pub fn line_limit(self, lines: impl IntoProp<usize>) -> Self` - At most this many lines, cut with an ellipsis when there is more. 0 is no limit.
- `pub fn multiline_text_alignment(self, alignment: impl IntoProp<TextAlignment>) -> Self` - Where the lines are in the room of the text, when it has several.
- `pub fn line_spacing(self, spacing: impl IntoProp<f32>) -> Self` - Extra vertical space between consecutive lines, in points.
- `pub fn line_height(self, height: impl IntoProp<f32>) -> Self` - Explicit line box height in points, vertically centered with symmetric half-leading.
- `pub fn line_height_multiple(self, multiple: impl IntoProp<f32>) -> Self` - Multiplier applied to the font's natural line height, with symmetric half-leading.
- `pub fn tracking(self, tracking: impl IntoProp<f32>) -> Self` - Extra horizontal space between character clusters, in points. Positive widens, negative tightens.
- `pub fn truncation_mode(self, mode: impl IntoProp<TruncationMode>) -> Self` - Where an ellipsis is placed when this text exceeds its line limit or maximum height.
- `pub fn selectable(self, selectable: impl IntoProp<bool>) -> Self` - Lets the person using the app select the text, while `selectable` is true.

## TextEdit

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TextEdit;` | **Crate:** `elg-ui`
- **Summary:** A proposed edit to a TextField or TextArea, given to an input filter before committing to the editor buffer.

```rust
pub struct TextEdit<'a> {
    pub current: &'a str,
    pub range: Range<usize>,
    pub replacement: &'a str,
}
```

**Fields:**
- `current: &'a str`: The current text before the edit.
- `range: Range<usize>`: The UTF-8 byte range in `current` being replaced (empty when inserting at the caret).
- `replacement: &'a str`: The cleaned text about to be inserted into `range`.

**Methods:**
- `pub fn proposed(&self) -> String` - The text that would result if `replacement` were spliced into `range`.

## TextInputState

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TextInputState;` | **Crate:** `elg-ui`
- **Summary:** What the platform's text input is told while an element takes text.

```rust
pub struct TextInputState {
    pub secure: bool,
    pub area: Option<(Rect, f32)>,
}
```

**Fields:**
- `secure: bool`
- `area: Option<(Rect, f32)>`: A rectangle in the window, and where the caret is across it.

## TextRun

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TextRun;` | **Crate:** `elg-ui`
- **Summary:** A stretch of a text with a style of its own.
- **`elg!` DSL:** `TextRun(impl Into<String>)`

```rust
pub struct TextRun {
    pub text: String,
    pub style: RunStyle,
    /* private fields */
}
```

**Fields:**
- `text: String`
- `style: RunStyle`

**Methods:**
- `pub fn new(text: impl Into<String>) -> Self`
- `pub fn style(self, style: RunStyle) -> Self`
- `pub fn attachment(self, view: impl IntoView) -> Self` - A view in the place of the text of the run, in a square 1.25 ems across unless `attachment_size` says otherwise. The run's text stays what a screen reader reads, and has to be there: the view is put where it is.
- `pub fn attachment_size(self, ems: f32) -> Self` - How many ems across the square of the attachment is. A size that is not a number is the default, and one is held to 0 up to 32.
- `pub fn on_tap(self, action: impl FnMut() + 'static) -> Self` - What a tap on the run does: the pointer is pressed on it with the left button and let go on it. A press on another run, or on none, and a release elsewhere, are not a tap.

## TextSelection

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TextSelection;` | **Crate:** `elg-ui`
- **Summary:** The caret and selection of a TextField or TextArea, as UTF-8 byte offsets into the text.

```rust
pub struct TextSelection {
    pub anchor: usize,
    pub caret: usize,
}
```

**Fields:**
- `anchor: usize`
- `caret: usize`

**Methods:**
- `pub const fn caret(byte: usize) -> Self` - Places the caret at `byte` with an empty selection.
- `pub const fn range(anchor: usize, caret: usize) -> Self` - Selects from `anchor` to `caret` (UTF-8 byte offsets). `anchor` may be greater than `caret` for a backward selection.
- `pub fn all(text: &str) -> Self` - Selects all of `text`.
- `pub fn from_char_offsets(text: &str, anchor: usize, caret: usize) -> Self` - Converts Unicode scalar (character) offsets into UTF-8 byte offsets in `text`.
- `pub fn char_offsets(&self, text: &str) -> (usize, usize)` - The `(anchor, caret)` positions as Unicode scalar (character) offsets in `text`.
- `pub const fn start(self) -> usize` - The lower byte offset of the selection.
- `pub const fn end(self) -> usize` - The upper byte offset of the selection.
- `pub const fn is_empty(self) -> bool` - Whether the selection is empty (caret only).
- `pub const fn byte_range(self) -> Range<usize>` - The selected byte range `start..end`.
- `pub fn slice<'a>(&self, text: &'a str) -> &'a str` - The selected slice of `text`, clamped to valid UTF-8 character boundaries.

## TextSpan

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TextSpan;` | **Crate:** `elg-ui`
- **Summary:** A stretch of the text of a field with a style of its own, given by the styler of the field.

```rust
pub struct TextSpan {
    pub begin: usize,
    pub end: usize,
    pub style: RunStyle,
    pub label: Option<String>,
}
```

**Fields:**
- `begin: usize`: The first byte, and the byte after the last: a range of the text of the field.
- `end: usize`
- `style: RunStyle`
- `label: Option<String>`: What shows in the place of the range, which is then edited as one unit: the caret goes around it, and Backspace deletes it whole, as with a mention shown as a chip while the text keeps its markup. None: the range shows its own text.

**Methods:**
- `pub fn new(begin: usize, end: usize) -> Self`
- `pub fn style(self, style: RunStyle) -> Self`
- `pub fn label(self, label: impl Into<String>) -> Self` - Shows `label` in the place of the range, which is edited as one unit.

## VideoControls

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::VideoControls;` | **Crate:** `elg-ui`
- **Summary:** Controls of a video: play and pause, a scrubber, the time, and mute.
- **`elg!` DSL:** `VideoControls(&VideoPlayer)`, `VideoControls(VideoPlayer)`

```rust
pub struct VideoControls { /* private fields */ }
```

**Methods:**
- `pub fn new(player: &VideoPlayer) -> Self`

## VideoFeed

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::VideoFeed;` | **Crate:** `elg-media`
- **Summary:** Frames pushed by the app, from any thread: what a video view shows.

```rust
pub struct VideoFeed { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn sender(&self) -> FeedSender` - What pushes frames, which can go to any thread.
- `pub fn size(&self) -> Size` - The size in pixels of the picture, zero before the first frame and after `clear`. A read that effects and computed values depend on.
- `pub fn has_frame(&self) -> bool` - Whether there is a frame. A read that effects and computed values depend on.
- `pub fn push( &self, format: PixelFormat, width: u32, height: u32, pixels: Vec<u8>, full_range: bool, )` - The same as `FeedSender::push`, from the UI thread.
- `pub fn clear(&self)` - The same as `FeedSender::clear`, from the UI thread.
- `pub fn source(&self) -> Arc<dyn FrameSource>` - What a view draws from.
- `pub fn size_state(&self) -> State<Size>` - The size of the picture, as the state a view binds to.

## VideoFeedView

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::VideoFeedView;` | **Crate:** `elg-ui`
- **Summary:** The frames of a VideoFeed, on black, fitted to the view or filling it.
- **`elg!` DSL:** `VideoFeedView(&VideoFeed)`, `VideoFeedView(VideoFeed)`

```rust
pub struct VideoFeedView { /* private fields */ }
```

**Methods:**
- `pub fn new(feed: &VideoFeed) -> Self` - A view that fits the whole picture in itself.
- `pub fn mode(self, mode: impl Into<ContentMode>) -> Self` - Fits the picture in the view or has it fill the view and be cut off.
- `pub fn mirrored(self, mirrored: bool) -> Self` - Shows the picture the other way round, left to right.

## VideoPlayer

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::VideoPlayer;` | **Crate:** `elg-media`
- **Summary:** A video and its playback.

```rust
pub struct VideoPlayer { /* private fields */ }
```

**Methods:**
- `pub fn new(source: &str) -> Self` - A player of a file, by its path (relative to the working directory or absolute), or of an `http` or `https` URL.
- `pub fn file(file: impl AsRef<Path>) -> Self` - A player of a file.
- `pub fn with_backend(backend: &Arc<dyn MediaBackend>, source: &str) -> Self` - A player of `backend`, which is what tests give.
- `pub fn play(&self)` - Starts or resumes playing.
- `pub fn pause(&self)` - Pauses, keeping the position.
- `pub fn toggle(&self)` - Pauses while playing, plays otherwise.
- `pub fn stop(&self)` - Pauses and goes back to the start.
- `pub fn seek(&self, seconds: f64)` - Moves the position to `seconds` from the start; below 0, or not a number, is the start, and infinity is the end.
- `pub fn set_volume(&self, volume: f32)` - Sets the volume, from 0 to 1: above or below is the end it is past. A number that is not one is ignored.
- `pub fn set_muted(&self, muted: bool)` - Turns the sound off, or on again at the volume it had.
- `pub fn set_looping(&self, looping: bool)` - Whether playing past the end starts over.
- `pub fn is_playing(&self) -> bool` - Whether it is playing. This and the reads below are tracked by effects and computed values.
- `pub fn is_ready(&self) -> bool` - Whether the duration and the size are known.
- `pub fn time(&self) -> f64` - The position, in seconds.
- `pub fn duration(&self) -> f64` - The length, in seconds; 0 until it is known.
- `pub fn natural_size(&self) -> Size` - The size of the picture in pixels; zero until it is known.
- `pub fn volume(&self) -> f32` - The volume, from 0 to 1.
- `pub fn is_muted(&self) -> bool`
- `pub fn is_looping(&self) -> bool`
- `pub fn error(&self) -> String` - Why it cannot play (a format it cannot read, a file that is not there, a network failure), or an empty text.
- `pub fn progress_binding(&self) -> Binding<f32>` - The position as a fraction of the length, 0 until the length is known; writing seeks.
- `pub fn volume_binding(&self) -> Binding<f32>` - The volume as a number that writing sets, for a slider.
- `pub fn feed(&self) -> &VideoFeed` - Where its frames are, for the view that shows it.

## VideoView

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::VideoView;` | **Crate:** `elg-ui`
- **Summary:** A video's picture, fitted into the view or filling it, on black.
- **`elg!` DSL:** `VideoView(&VideoPlayer)`, `VideoView(VideoPlayer)`

```rust
pub struct VideoView { /* private fields */ }
```

**Methods:**
- `pub fn new(player: &VideoPlayer) -> Self` - A view that fits the whole picture in itself.
- `pub fn mode(self, mode: impl Into<ContentMode>) -> Self` - Fits the picture in the view, or has it fill the view and be cut off.

## Weight

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Weight;` | **Crate:** `elg-ui`
- **Summary:** How heavy a font is: the named weights, and any between them, from 1 to 1000.

```rust
pub struct Weight(/* private */);
```

**Methods:**
- `pub const fn new(value: u16) -> Self` - The weight `value`, which is held to 1 to 1000.
- `pub const fn value(self) -> u16`
