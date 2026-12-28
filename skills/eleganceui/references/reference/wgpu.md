# Elegance API Reference: Direct wgpu Integration

> Zero-copy shared GPU textures between custom wgpu render threads and Elegance views.
> 9 public symbols.

## Bridge

- **Kind:** `struct` | **Import:** `use eleganceui_wgpu::Bridge;` | **Crate:** `eleganceui-wgpu`
- **Summary:** A producer device with the frames it shares with Elegance's renderer, and the bound on them.

```rust
pub struct Bridge { /* private fields */ }
```

**Methods:**
- `pub async fn new(adapter: &Adapter, config: Config) -> Result<(Self, GpuImage), Error>` - Opens a device of its own on `adapter`, and makes the image to show its frames in.
- `pub unsafe fn from_device( device: Device, queue: Queue, config: Config, ) -> Result<(Self, GpuImage), Error>` - Attaches a device that the caller opened, which must have what the platform shares images with (on Vulkan, `VK_KHR_external_memory_fd`, which wgpu enables where there is one; `VK_KHR_external_semaphore_fd` makes the renderer wait on the GPU instead of the CPU, and wgpu does not enable it).
- `pub fn device(&self) -> &Device` - The device that frames are drawn with: make the pipelines, buffers and textures of the drawing with it.
- `pub fn resize(&mut self, width: u32, height: u32) -> Result<(), Error>` - Sets the size of the frames from now on. The frames that exist keep theirs, and the image stays where it is: it shows the next frame at its new size. Zero, or more than the device makes, is `InvalidConfig` and leaves the size as it was.
- `pub fn clear(&self)` - Shows nothing but black until the next frame, and lets go of the frame that was shown.
- `pub fn in_flight(&self) -> usize` - How many frames are in use: being drawn, shown, still read by the renderer, or quarantined. Images that the renderer gave back and that wait to be drawn into again are not counted, though they hold their places in `Config::max_frames`.
- `pub fn quarantined(&self) -> usize` - How many of those the renderer gave back in a state that it could not vouch for, so that they are kept for the life of the process (and keep their place in the budget).
- `pub unsafe fn render_raw( &mut self, encode: impl FnMut(&Device, &mut CommandEncoder, &Texture), ) -> Result<(), Error>` - Draws a frame with `encode` and publishes it: the device, an encoder and the texture to draw into. Without a free place in the budget it is `Error::Busy`.
- `pub fn copy_from(&mut self, source: &Texture) -> Result<(), Error>` - Copies mip 0 of `source`, a texture of this device of the size and the format of the frames, single-sampled and with `COPY_SRC`, into a new frame and publishes it: a copy on the GPU.
- `pub fn clear_color(&mut self, color: Color) -> Result<(), Error>` - Publishes a frame of one colour, as it is written to the texture (sRGB-encoded, with straight alpha).
- `pub fn render(&mut self, encode: impl FnOnce(&mut RenderFrame<'_>)) -> Result<(), Error>` - Draws a frame and publishes it, without the drawing getting the texture of the frame or its encoder. Make resources with `device`; `render_raw` is for what the restricted `RenderFrame` cannot do.

## Config

- **Kind:** `struct` | **Import:** `use eleganceui_wgpu::Config;` | **Crate:** `eleganceui-wgpu`

```rust
pub struct Config {
    pub width: u32,
    pub height: u32,
    pub origin: GpuImageOrigin,
    pub format: TextureFormat,
    pub max_frames: usize,
}
```

**Fields:**
- `width: u32`
- `height: u32`
- `origin: GpuImageOrigin`: Which corner the first row of the frames is at.
- `format: TextureFormat`: `Bgra8Unorm` or `Rgba8Unorm`. The bytes of the colour hold sRGB-encoded values, with straight alpha.
- `max_frames: usize`: The frames that exist at once: the one that is shown, those the producer is making, those the renderer has not yet given back, and those that are quarantined.

## GpuImage

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::GpuImage;` | **Crate:** `elg-media`
- **Summary:** A picture that a producer fills from any thread with frames in GPU memory: what a GPU image view shows.

```rust
pub struct GpuImage { /* private fields */ }
```

**Methods:**
- `pub fn new( width: u32, height: u32, origin: GpuImageOrigin, ) -> Result<Self, GpuImageError>` - A picture that shows `width` by `height` pixels' room until the first frame, with the first row of its frames at `origin`. A size with no area is an error.
- `pub fn sender(&self) -> GpuImageSender` - What publishes frames, which can go to any thread.
- `pub fn natural_size(&self) -> Size` - The size in pixels of the frame, or of the room it was made with before one comes. A read that effects and computed values depend on.
- `pub fn size_state(&self) -> State<Size>` - The size of the picture, as the state a view binds to.
- `pub fn origin(&self) -> GpuImageOrigin` - Where the first row of the frames is.
- `pub fn source(&self) -> Arc<dyn FrameSource>` - What a view draws from.

## GpuImageFrame

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::GpuImageFrame;` | **Crate:** `elg-media`
- **Summary:** What a producer hands over for one frame.

```rust
pub struct GpuImageFrame {
    pub format: GpuImageFormat,
    pub width: u32,
    pub height: u32,
    pub native: Box<dyn NativeFrame>,
    pub token: u64,
    pub release: ReleaseFn,
}
```

**Fields:**
- `format: GpuImageFormat`
- `width: u32`
- `height: u32`
- `native: Box<dyn NativeFrame>`: The memory, as the platform of the producer says what it is.
- `token: u64`: Comes back in the release, to know which frame it is of.
- `release: ReleaseFn`: Called once, from any thread, after the frame was accepted and nothing shows or keeps it any more; possibly before the call that handed the frame over returns. A frame that was not accepted is given back instead, and its release is never called. It must not block or call into the library.

## GpuImageSender

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::GpuImageSender;` | **Crate:** `elg-media`
- **Summary:** Publishes frames to a GpuImage from any thread.

```rust
pub struct GpuImageSender { /* private fields */ }
```

**Methods:**
- `pub fn publish( &self, frame: GpuImageFrame, ) -> Result<(), (GpuImageError, GpuImageFrame)>` - Shows `frame` in place of the one before, which is let go of. If the frame cannot be accepted it is given back with the reason, its release is not called, and what is shown is as it was. After an accepted frame exactly one release follows.
- `pub fn clear(&self)` - Shows nothing but black until the next frame, and lets go of the frame that was shown. The size stays what it was.

## GpuImageView

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::GpuImageView;` | **Crate:** `elg-ui`
- **Summary:** The frames that a producer published to a GpuImage, on black, fitted to the view or filling it.
- **`elg!` DSL:** `GpuImageView(&GpuImage)`, `GpuImageView(GpuImage)`

```rust
pub struct GpuImageView { /* private fields */ }
```

**Methods:**
- `pub fn new(image: &GpuImage) -> Self` - A view that fits the whole picture in itself.
- `pub fn mode(self, mode: impl Into<ContentMode>) -> Self` - Fits the picture in the view or has it fill the view and be cut off.

## RenderAttachments

- **Kind:** `struct` | **Import:** `use eleganceui_wgpu::RenderAttachments;` | **Crate:** `eleganceui-wgpu`
- **Summary:** Lazily cached attachments for RenderFrame::render_pass_with.

```rust
pub struct RenderAttachments { /* private fields */ }
```

**Methods:**
- `pub fn new(sample_count: u32, depth_format: Option<TextureFormat>) -> Self`

## RenderFrame

- **Kind:** `struct` | **Import:** `use eleganceui_wgpu::RenderFrame;` | **Crate:** `eleganceui-wgpu`
- **Summary:** Restricted recording access to one shared GPU frame.

```rust
pub struct RenderFrame<'a> { /* private fields */ }
```

**Methods:**
- `pub fn size(&self) -> Extent3d`
- `pub fn write_buffer(&mut self, buffer: &Buffer, offset: u64, data: &[u8])` - Stage a CPU-to-GPU buffer update before subsequent passes in this frame. The buffer must belong to the bridge's device and allow `COPY_DST`; both `offset` and `data.len()` must be multiples of `wgpu::COPY_BUFFER_ALIGNMENT` (4 bytes). wgpu validates alignment, bounds and usage; this never maps image pixels.
- `pub fn render_pass_with( &mut self, attachments: &mut RenderAttachments, clear: Color, encode: impl FnOnce(&mut RenderPass<'_>), )` - Record a pass using lazily sized, reusable MSAA and depth/stencil attachments. The shared output is always stored (resolved when multisampling). Pipeline compatibility and invalid configurations use wgpu validation.
- `pub fn render_pass( &mut self, options: RenderPassOptions<'_>, encode: impl FnOnce(&mut RenderPass<'_>), )` - Record a color pass without exposing the shared output or its encoder. A multisample/depth attachment, if supplied, must have matching dimensions and sample count. Invalid combinations are reported through wgpu validation.

## RenderPassOptions

- **Kind:** `struct` | **Import:** `use eleganceui_wgpu::RenderPassOptions;` | **Crate:** `eleganceui-wgpu`
- **Summary:** Attachments for a pass rendering into the bridge's private output texture.

```rust
pub struct RenderPassOptions<'a> {
    pub label: Option<&'a str>,
    pub clear: Color,
    pub multisample: Option<&'a TextureView>,
    pub depth_stencil: Option<RenderPassDepthStencilAttachment<'a>>,
}
```

**Fields:**
- `label: Option<&'a str>`
- `clear: Color`: RGB is written to the UNORM target as supplied (sRGB-encoded, straight alpha).
- `multisample: Option<&'a TextureView>`: Optional multisampled color attachment; it resolves directly into the output.
- `depth_stencil: Option<RenderPassDepthStencilAttachment<'a>>`
