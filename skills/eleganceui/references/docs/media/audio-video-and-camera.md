# Audio, Video & Camera

> Play audio files, stream real-time PCM samples, record from microphones with live level meters, play video with built-in controls, capture live cameras, and push custom VideoFeed frames.

Elegance ships an integrated media layer (`elg-media` paired with native backends in `elg-platform`) that keeps audio decoding, microphone capture, video decoding, and camera frame acquisition off the UI thread while exposing reactive state that binds directly into `elg!` views.

Every controller (`AudioPlayer`, `AudioRecorder`, `VideoPlayer`, `Camera`, `VideoFeed`) is cheaply cloneable via internal reference counting, so you can share handles between button callbacks, reactive text closures, and background threads without manual locks.

## Audio Playback (`AudioPlayer` & `Sound`)

Use `AudioPlayer` for music, podcasts, voice notes, or any track where the user needs play/pause, seeking, volume control, or looping. Its getters (`is_playing()`, `time()`, `duration()`, `volume()`) read reactive state, and `time_binding()` / `volume_binding()` plug directly into `Slider`:

```rust
let player = AudioPlayer::new("assets/audio/ambient.ogg")?;
player.set_looping(true);

let toggle_player = player.clone();
let status_player = player.clone();
let time_binding = player.time_binding();
let volume_binding = player.volume_binding();
let duration = player.duration().max(0.01) as f32;

elg! {
    VStack(alignment: .leading, spacing: 10) {
        HStack(spacing: 12) {
            Button(
                Text(move || if status_player.is_playing() { "Pause" } else { "Play" }.to_string()),
                move || toggle_player.toggle(),
            )
            Text(move || format!("{:.1}s / {:.1}s", player.time(), player.duration()))
                .monospaced_digits()
                .foreground_style(.secondary)
        }

        Slider(time_binding, min: 0.0, max: duration)
        HStack(spacing: 8) {
            Image("speaker-high")
            Slider(volume_binding, min: 0.0, max: 1.0).frame(width: 140)
        }
    }
    .padding(16)
}
```

For short one-shot UI sound effects (clicks, alerts, game hits) that may overlap cleanly, load a `Sound` once with `Sound::load(path)` or `Sound::load_data(bytes)` and trigger `sound.play()` or `sound.play_with(PlayOptions { volume: 0.8, pitch: 1.0, pan: 0.0 })`.

## Real-Time PCM Audio Streaming (`AudioStream` & `StreamWriter`)

When you synthesize audio in code (a synthesizer, voice chat decoder, or procedural sound engine), open an `AudioStream` and push interleaved `f32` samples in `-1.0..=1.0` from a dedicated audio worker thread via `StreamWriter`:

```rust
let stream = AudioStream::new(AudioStreamOptions {
    sample_rate: 48_000,
    channels: 2,
    ..AudioStreamOptions::default()
});
let writer: StreamWriter = stream.writer();
stream.start();

// From a synthesis or decoder thread, push interleaved stereo frames:
let mut phase = 0.0_f32;
let mut chunk = vec![0.0_f32; 480 * 2];
for frame in chunk.chunks_exact_mut(2) {
    let sample = (phase * std::f32::consts::TAU).sin() * 0.2;
    frame[0] = sample;
    frame[1] = sample;
    phase = (phase + 440.0 / 48_000.0) % 1.0;
}
writer.write(&chunk);
```

You can inspect `stream.queued_frames()` to apply backpressure, call `stream.clear()` to flush queued audio on seek, or supply an `on_render` callback in `AudioStreamOptions` to pull samples directly on the audio callback thread.

## Microphone Recording & Device Enumeration (`AudioRecorder`)

Record microphone input with `AudioRecorder`, display a live RMS input level meter with `.level()`, and export standard PCM WAV data with `.save_wav(...)`, `.wav()`, or the standalone `encode_wav(&samples, sample_rate, channels)` helper. Enumerate hardware devices with `audio_input_devices()` and `audio_output_devices()`.

```rust
let inputs = audio_input_devices();
let chosen_id = inputs
    .iter()
    .find(|d| d.is_default)
    .map(|d| d.id.clone())
    .unwrap_or_default();

let recorder = AudioRecorder::new(AudioRecorderOptions {
    device_id: chosen_id,
    sample_rate: 44_100,
    channels: 1,
    keeps_samples: true,
    max_samples: Some(44_100 * 60), // Cap recording buffer at 60 seconds
    on_samples: None,
});

let rec_btn = recorder.clone();
let rec_save = recorder.clone();
let rec_ui = recorder.clone();
let rec_level = recorder.clone();

elg! {
    VStack(alignment: .leading, spacing: 10) {
        HStack(spacing: 10) {
            Button(
                Text(move || if rec_ui.is_recording() { "Stop" } else { "Record" }.to_string()),
                move || rec_btn.toggle(),
            )
            Button("Export WAV", move || {
                let _ = rec_save.save_wav("recording.wav");
            })
        }

        // Live meter bar driven by recorder.level() (0.0..=1.0)
        Progress(move || rec_level.level())
            .frame(width: 240)

        Text(move || format!("Recorded {:.1}s", recorder.duration()))
            .font(.caption)
            .monospaced_digits()
    }
}
```

If you only want to forward live microphone chunks to a speech recognizer or network encoder without retaining them in memory, set `keeps_samples: false` and provide an `on_samples` callback in `AudioRecorderOptions`.

## Video Playback (`VideoPlayer`, `VideoView` & `VideoControls`)

`VideoPlayer` decodes video files or URLs through the OS media pipeline and pushes frames into an internal `VideoFeed`. Pair `VideoView(&player)` with the built-in `VideoControls(&player)` transport bar, or build your own scrubber using `player.progress_binding()` and `player.volume_binding()`:

```rust
let player = VideoPlayer::file("assets/clips/demo.mp4");
player.set_looping(true);
let err_player = player.clone();

elg! {
    VStack(spacing: 8) {
        VideoView(&player)
            .mode(.fit)
            .frame(width: 480, height: 270)
            .corner_radius(10)

        VideoControls(&player)

        // Empty, and so nothing to see, until the file cannot be played
        Text(move || err_player.error())
            .font(.caption)
            .foreground_style(.danger)
    }
}
```

## Live Camera Capture (`Camera` & `CameraView`)

Discover connected webcams with `camera_devices()`, create a `Camera` with `CameraOptions`, call `camera.start()` in response to user intent, and display the live preview in `CameraView(&camera)`:

```rust
let devices = camera_devices();
let camera = Camera::new(CameraOptions {
    device_id: devices.first().map(|d| d.id.clone()).unwrap_or_default(),
    width: 1280,
    height: 720,
    mirrored: true,
});

let start_cam = camera.clone();
let stop_cam = camera.clone();
let snap_cam = camera.clone();

elg! {
    VStack(spacing: 10) {
        CameraView(&camera)
            .mode(.fill)
            .frame(width: 360, height: 240)
            .corner_radius(12)

        HStack(spacing: 8) {
            Button("Start Camera", move || start_cam.start())
            Button("Stop", move || stop_cam.stop()).style(BorderedButtonStyle)
            Button("Snapshot", move || {
                if let Some(bgra_bytes) = snap_cam.snapshot() {
                    println!("Captured {} bytes", bgra_bytes.len());
                }
            })
            .style(BorderedButtonStyle)
        }
    }
}
```

> **INFO: Camera permissions and explicit startup**
> Constructing `Camera::new(...)` does not activate the hardware immediately. Call `camera.start()` when the user opens the camera preview so OS permission prompts appear at an expected moment, and always check `camera.error()` to display a clear message if permission is denied or no device is attached.

## Custom Frame Streams (`VideoFeed`, `FeedSender` & `VideoFeedView`)

When you produce frames yourself (for example from a software video decoder, a WebRTC peer, a screen capture loop, or a CPU simulation), create a `VideoFeed`, hand its `FeedSender` to your worker thread, and render frames reactively with `VideoFeedView(&feed)`:

```rust
let feed = VideoFeed::new();
let sender: FeedSender = feed.sender();

std::thread::spawn(move || {
    let (width, height) = (320_u32, 180_u32);
    let mut pixels = vec![0_u8; (width * height * 4) as usize];
    // Fill BGRA bytes (B, G, R, A per pixel; alpha is ignored)
    for px in pixels.chunks_exact_mut(4) {
        px.copy_from_slice(&[240, 160, 40, 255]);
    }
    sender.push(PixelFormat::Bgra, width, height, pixels, true);
});

elg! {
    VideoFeedView(&feed)
        .mode(.fit)
        .frame(width: 320, height: 180)
}
```

`VideoFeed` accepts `PixelFormat::Bgra`, `PixelFormat::Nv12`, `PixelFormat::Yuy2`, and `PixelFormat::I420`, performing YUV-to-RGB conversion on the GPU when you push planar YUV frames. For zero-copy GPU textures generated with your own `wgpu::Device`, see [2D Canvas & Direct wgpu](../visuals/canvas-and-wgpu.md).

### Media Controllers & Views

| Option | Type | Description |
| --- | --- | --- |
| `AudioPlayer` | `elg-media` | File playback with play/pause/seek/looping and reactive time_binding() and volume_binding(). |
| `AudioStream / StreamWriter` | `elg-media` | Low-latency PCM output stream fed interleaved f32 samples from any thread. |
| `AudioRecorder` | `elg-media` | Microphone capture with live level() metering, sample streaming, and WAV export via save_wav() or encode_wav(). |
| `VideoPlayer / VideoView / VideoControls` | `elg-media / elg-ui` | Hardware-backed video decoding, aspect-fit/fill rendering, and ready-made transport controls. |
| `Camera / CameraView / camera_devices` | `elg-media / elg-ui` | Live webcam capture with device enumeration, mirroring, and still snapshots. |
| `VideoFeed / FeedSender / VideoFeedView` | `elg-media / elg-ui` | Thread-safe frame queue accepting BGRA, NV12, YUY2, or I420 pixel buffers. |

### Audio, Video & Camera APIs

- [`AudioPlayer`](../../reference/text-media.md) (struct): Reactive audio file player with seeking, looping, and slider bindings.
- [`AudioStream`](../../reference/text-media.md) (struct): Real-time PCM output stream paired with StreamWriter.
- [`AudioRecorder`](../../reference/text-media.md) (struct): Microphone recorder with live input level, WAV export, and device selection.
- [`encode_wav`](../../reference/text-media.md) (fn): Encodes interleaved f32 PCM samples into standard WAV bytes.
- [`VideoPlayer`](../../reference/text-media.md) (struct): Video decoding and playback controller.
- [`VideoView`](../../reference/text-media.md) (struct): Displays frames from a VideoPlayer with ContentMode scaling.
- [`VideoControls`](../../reference/text-media.md) (struct): Built-in play/pause, timeline scrubber, and volume bar for VideoPlayer.
- [`Camera`](../../reference/text-media.md) (struct): Live camera capture controller paired with CameraView.
- [`VideoFeed`](../../reference/text-media.md) (struct): Custom frame stream for BGRA and YUV buffers.
