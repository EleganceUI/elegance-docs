# 2D Canvas & Direct wgpu

> Draw custom 2D vector graphics with Canvas, GraphicsContext, Path, and StrokeStyle, or composite zero-copy 3D and custom shader viewports using eleganceui-wgpu Bridge and GpuImageView.

Declarative layouts and built-in shapes cover most application screens, but data visualizations, audio waveforms, node graphs, CAD canvases, and 3D viewports need direct drawing control. Elegance gives you two high-performance drawing layers that integrate seamlessly with standard views, overlays, and frosted glass:

1. **`Canvas` + `GraphicsContext`:** Immediate-mode 2D vector drawing backed directly by Elegance's GPU display list.
2. **`eleganceui-wgpu` (`Bridge` + `GpuImageView`):** Zero-copy shared GPU textures rendered by your own `wgpu::Device` on an independent render thread.

(If you already have CPU pixel buffers or decoded YUV video frames to display, see `VideoFeed` and `VideoFeedView` in [Audio, Video & Camera](../media/audio-video-and-camera.md).)

## Immediate 2D Vector Drawing (`Canvas` & `GraphicsContext`)

`Canvas` invokes your draw closure with a `&mut GraphicsContext` whenever its size changes, a reactive `State<T>` read inside the closure updates, or the previous draw requested another frame. All drawing coordinates are in logical points; Elegance scales automatically for HiDPI displays (inspect `ctx.scale()` when aligning hairlines to physical pixels).

```rust
let amplitude = State::new(28.0_f32);
let phase = State::new(0.0_f32);

elg! {
    VStack(spacing: 12) {
        Canvas(move |ctx| {
            let size = ctx.size();
            let mid_y = size.height * 0.5;

            // Background card with gradient fill and subtle border
            ctx.draw_rect(
                Rect::new(0.0, 0.0, size.width, size.height),
                CornerRadii::all(12.0),
                LinearGradient::colors([Color::hex(0x0F172A), Color::hex(0x1E293B)])
                    .from_to(UnitPoint::TOP, UnitPoint::BOTTOM)
                    .into(),
                Color::WHITE.with_opacity(0.12),
                1.0,
            );

            // Clip all subsequent drawing inside the rounded card
            ctx.push_clip(Rect::new(0.0, 0.0, size.width, size.height), CornerRadii::all(12.0));

            // Build and stroke a custom vector Path
            let mut wave = Path::new();
            wave.move_to(Point::new(0.0, mid_y));
            let steps = 48;
            for i in 1..=steps {
                let t = i as f32 / steps as f32;
                let x = t * size.width;
                let y = mid_y + (t * std::f32::consts::TAU * 2.0 + phase.get()).sin() * amplitude.get();
                wave.line_to(Point::new(x, y));
            }

            let stroke = StrokeStyle::solid(3.0)
                .cap(LineCap::Round)
                .join(LineJoin::Round);
            ctx.stroke_path(&wave, Color::hex(0x38BDF8), &stroke);

            // Scoped 2D affine transform around the canvas center
            ctx.with_transform(
                Transform2D::rotation(phase.get().to_degrees() * 0.25)
                    .translated(size.width * 0.5, mid_y),
                |ctx| {
                    ctx.fill_rounded_rect(
                        Rect::new(-14.0, -14.0, 28.0, 28.0),
                        CornerRadii::all(6.0),
                        Color::hex(0xA855F7).with_opacity(0.85),
                    );
                },
            );

            ctx.pop_clip();
        })
        .frame(width: 360, height: 180)
        .on_drag(move |event| phase.set(event.location.x * 0.03))

        Slider(amplitude, min: 4.0, max: 64.0).frame(width: 240)
    }
}
```

### Continuous Animation Inside `Canvas`

To animate a `Canvas` continuously at display refresh rate (for example a live oscilloscope or particle view), call `ctx.request_frame()` inside the closure and read `GraphicsContext::time()` (an associated function returning elapsed seconds as `f64`). Alternatively, wrap the `Canvas` in `TimelineView::animation(|ctx| ...)` so you also get automatic `.paused(...)` and `ReducedMotionPolicy` handling.

### GraphicsContext, Path & StrokeStyle Essentials

| Option | Type | Description |
| --- | --- | --- |
| `ctx.size() / ctx.scale() / GraphicsContext::time()` | `Size / f32 / f64` | Queries logical canvas dimensions, display scale factor, and current frame-clock time in seconds. |
| `ctx.fill_rect / fill_rounded_rect / stroke_rect / draw_rect` | `Rect, CornerRadii, ShapeStyle` | Fast primitives for filled and bordered rectangles and rounded rectangles. |
| `ctx.fill_path(&path, style, FillRule) / ctx.stroke_path(&path, style, &StrokeStyle)` | `Path, ShapeStyle, StrokeStyle` | Renders arbitrary vector curves using FillRule::NonZero or EvenOdd and rich StrokeStyle options. |
| `ctx.push_clip / pop_clip / with_transform` | `Rect, Transform2D` | Pushes rounded-rectangle clip regions and scoped 2D affine transforms. |
| `Path::new / svg / move_to / line_to / quad_to / cubic_to / arc_to / trimmed` | `Path` | Builds custom vector contours, parses SVG path data strings, extracts partial subpaths, or applies path.transform(Transform2D). |
| `StrokeStyle::solid / dashed / dotted / double` | `StrokeStyle` | Configures stroke width, .cap(LineCap), .join(LineJoin), .dash([...]), .dash_phase(...), and .alignment(StrokeAlignment). |

## Zero-Copy Direct `wgpu` Rendering (`eleganceui-wgpu`)

When you need custom WGSL shaders, 3D geometry, MSAA depth buffers, or compute pipelines, use the companion **`eleganceui-wgpu`** crate alongside `GpuImageView`.

Instead of copying rendered frames back through CPU RAM, `eleganceui-wgpu` allocates OS-shareable GPU memory (Vulkan external memory, Metal `IOSurface`, or DirectX 12 shared handles) on the same physical adapter Elegance uses and hands finished textures straight to Elegance's compositor. That means your 3D viewport can live inside rounded corners, drop shadows, scroll views, or frosted-glass HUD overlays with zero CPU readback.

### Step 1: Create a `Bridge` and `GpuImage`

Use `eleganceui_wgpu::request_adapter(&instance)` so your producer picks the exact same physical GPU adapter as Elegance's UI renderer, then initialize a `Bridge` with `Config`:

```rust
use eleganceui::prelude::*;
use eleganceui_wgpu::{
    Bridge, Config, Error as BridgeError, GpuImageError, GpuImageOrigin,
    RenderAttachments, request_adapter, wgpu,
};

let instance = wgpu::Instance::new(wgpu::InstanceDescriptor::new_without_display_handle());
let adapter = pollster::block_on(request_adapter(&instance))?;

let (mut bridge, gpu_image) = pollster::block_on(Bridge::new(
    &adapter,
    Config {
        width: 800,
        height: 600,
        origin: GpuImageOrigin::TopLeft,
        format: wgpu::TextureFormat::Bgra8Unorm,
        max_frames: 4,
    },
))?;
```

### Step 2: Render Frames on Your Producer Thread

Move `bridge` to a dedicated render thread, create pipelines with `bridge.device()`, resize when the UI reports new physical pixel dimensions (`bridge.resize(width, height)`), and encode frames inside `bridge.render(|frame| ...)`:

```rust
let mut attachments = RenderAttachments::new(4, Some(wgpu::TextureFormat::Depth24Plus));

// Inside your render loop:
let result = bridge.render(|frame| {
    let size = frame.size();
    let aspect = size.width as f32 / size.height.max(1) as f32;
    let uniforms = compute_camera_matrix(aspect);

    frame.write_buffer(&uniform_buffer, 0, &uniforms);
    frame.render_pass_with(
        &mut attachments,
        wgpu::Color { r: 0.07, g: 0.08, b: 0.11, a: 1.0 },
        |pass| {
            pass.set_pipeline(&pipeline);
            pass.set_bind_group(0, &bind_group, &[]);
            pass.set_vertex_buffer(0, vertex_buffer.slice(..));
            pass.draw(0..36, 0..1);
        },
    );
});

match result {
    Ok(()) => {}
    // Backpressure or UI renderer device not yet initialized: skip this tick
    Err(BridgeError::Busy | BridgeError::Publish(GpuImageError::DeviceUnavailable)) => {}
    Err(err) => eprintln!("GPU render error: {err}"),
}
```

If you do not need MSAA or a depth buffer, use `frame.render_pass(RenderPassOptions { label: Some("scene"), clear, multisample: None, depth_stencil: None }, |pass| ...)` directly.

### Step 3: Composite with `GpuImageView`

Pass `&gpu_image` into `GpuImageView` anywhere in your `elg!` tree. Wire `.on_size_change(...)` to forward physical `PixelSize` updates to your render thread so the viewport always renders at native 1:1 display resolution:

```rust
elg! {
    ZStack(alignment: .bottom_leading) {
        GpuImageView(&gpu_image)
            .mode(.fill)
            .corner_radius(12)
            .on_size_change(move |pixel_size| {
                let _ = resize_tx.send(pixel_size);
            })

        Text("Live 3D Viewport")
            .font(.caption)
            .padding(horizontal: 10, vertical: 6)
            .background_in(ThemeColor::GlassRegular, RoundedRectangle(8))
            .backdrop_blur_in(ThemeBlur::Xl, RoundedRectangle(8), |o| o.saturation(1.6))
            .padding(12)
    }
}
```

> **WARNING: Stop your producer thread before exiting and match the adapter**
> Always acquire your `wgpu::Adapter` via `eleganceui_wgpu::request_adapter` because cross-device texture sharing only works on one physical GPU. On application shutdown, signal and `join()` your render thread inside `Drop` before the process tears down the graphics driver. For a complete interactive spinning-cube reference with drag-to-orbit and scroll-to-zoom, inspect `examples/wgpu-direct/` in the repository.

### Canvas & Direct wgpu APIs

- [`Canvas`](../../reference/paint-shapes.md) (struct): Immediate-mode 2D vector drawing view backed by Elegance GPU display lists.
- [`GraphicsContext`](../../reference/paint-shapes.md) (struct): 2D drawing context supporting shapes, paths, gradients, clips, transforms, and frame timing.
- [`Path`](../../reference/paint-shapes.md) (struct): Vector path builder with lines, Beziers, arcs, SVG path parsing, trimming, and transforms.
- [`StrokeStyle`](../../reference/paint-shapes.md) (struct): Stroke width, caps, joins, dash patterns, and alignment configuration.
- [`Bridge`](../../reference/wgpu.md) (struct): Zero-copy shared GPU texture producer in eleganceui-wgpu.
- [`Config`](../../reference/wgpu.md) (struct): Initial dimensions, origin, pixel format, and swap-ring size for Bridge::new.
- [`RenderAttachments`](../../reference/wgpu.md) (struct): Managed MSAA color and depth attachments resized automatically with the Bridge.
- [`GpuImageView`](../../reference/wgpu.md) (struct): Composites a shared GpuImage seamlessly inside any Elegance view hierarchy.
