# Text Input & Rich Editing

> Build single-line inputs and multi-line editors with TextField and TextArea, add validation filters, live formatting and inline views with TextFormat, programmatic selection, and field-driven list navigation with SelectionController.

Elegance provides two core text editing controls backed by pure-Rust shaping, clipboard integration, IME composition, undo/redo, and accessibility semantics:

- **`TextField`** for single-line (or short wrapped) inputs such as search bars, credentials, URLs, and command inputs.
- **`TextArea`** for scrollable multi-line editing such as notes, commit messages, JSON payloads, or lightweight code editors.

Both controls bind directly to `State<String>` or `Binding<String>` and share the same selection, filtering, key-interception, and live formatting pipeline.

## Step 1: Forms with `TextField` and `TextArea`

Start with a realistic sign-in and profile form showing placeholder text, password masking (`.secure(true)`), length limits (`.max_length(...)`), read-only display (`.read_only(true)`), and submission on `Enter` (`.on_submit(...)`):

```rust
use eleganceui::prelude::*;

#[component]
fn AccountForm() -> impl IntoView {
    let email = State::new(String::new());
    let password = State::new(String::new());
    let api_key = State::new(String::from("elg_live_98c4a1e2"));
    let bio = State::new(String::new());
    let status = State::new(String::new());

    let submit = move || {
        if email.get().trim().is_empty() {
            status.set("Please enter an email address.".into());
        } else {
            status.set(format!("Saved profile for {}", email.get()));
        }
    };

    elg! {
        VStack(alignment: .leading, spacing: 12) {
            TextField("Email address", email).on_submit(submit)
            TextField("Password", password).secure(true).max_length(128).on_submit(submit)
            TextField("API Key", api_key).read_only(true)
            TextArea("Short bio (up to 500 characters)...", bio)
                .max_length(500)
                .frame(height: 120)
            if !status.get().is_empty() {
                Text("{status}").font(.caption).foreground_style(.secondary)
            }
        }
        .padding(16)
    }
}
```

Use `.line_limit(n)` on `TextField` when a field should grow up to a fixed number of wrapped lines without turning into a scrollable `TextArea`.

## Step 2: Constrain or Normalize Edits with `.on_input_filter(...)`

Validating after the fact is noisy when you already know what characters are legal. Attach `.on_input_filter(|edit: &TextEdit<'_>| -> Option<String>)` to inspect every proposed edit before it commits to the buffer.

`TextEdit` gives you:
- `edit.current`: the text currently in the field (`&str`).
- `edit.range`: the UTF-8 byte range (`Range<usize>`) being replaced.
- `edit.replacement`: the incoming typed or pasted slice (`&str`).
- `edit.proposed()`: convenience method returning the resulting full `String` if the edit were accepted as-is.

Return `Some(replacement)` to accept or rewrite the inserted text, or `None` to reject the edit completely:

```rust
let slug = State::new(String::new());

elg! {
    TextField("project-slug", slug)
        .on_input_filter(|edit| {
            // Reject edits that would exceed 32 ASCII bytes.
            if edit.proposed().len() > 32 {
                return None;
            }
            // Rewrite spaces to hyphens and lowercase ASCII characters.
            let cleaned: String = edit
                .replacement
                .chars()
                .filter_map(|c| match c {
                    'a'..='z' | '0'..='9' | '-' => Some(c),
                    'A'..='Z' => Some(c.to_ascii_lowercase()),
                    ' ' | '_' => Some('-'),
                    _ => None,
                })
                .collect();
            Some(cleaned)
        })
}
```

## Step 3: Live Formatting and Inline Views with `.format(...)`

Both `TextField` and `TextArea` support rich inline styling and inline view replacement through `.format(|text: &TextFormat| ...)`—the exact same formatting function you can pass to read-only [`Text::format`](../media/typography-and-fonts.md#formatting-dynamic-strings-with-formattextformat). Whenever the buffer (or any reactive `State` read inside the formatter) changes, Elegance calls your formatter once rather than on every frame.

`TextFormat` dereferences to `&str` and offers two primitives over any UTF-8 byte `RangeBounds<usize>`:

- **`text.style(range, |t| ...)`** applies any character-level `Text` modifier (`.bold()`, `.italic()`, `.font(...)`, `.font_family(...)`, `.font_weight(...)`, `.foreground_style(...)`, `.highlight(...)`, `.tracking(...)`, `.underline(...)`, `.strikethrough(...)`). Overlapping ranges compose automatically, with later calls winning on conflicting properties.
- **`text.replace(range, view)`** renders an arbitrary Elegance view (such as a mention pill or tag chip) in place of `range` while keeping the underlying plain text intact for your `State<String>` binding and clipboard copy. Inside an input, the caret steps around the replaced view as a single atomic unit and `Backspace` deletes the whole range at once.

```rust
#[component]
fn TagChip(tag: String) -> impl IntoView {
    elg! {
        Text(tag)
            .font_weight(.medium)
            .foreground_style(.accent)
            .padding(horizontal: 6)
            .background_in(.outline, Capsule())
    }
}

fn format_query(text: &TextFormat) {
    let mut offset = 0;

    for part in text.split_inclusive(' ') {
        let token = part.trim_end_matches(' ');
        let begin = offset;
        let end = begin + token.len();

        if let Some(colon) = token.find(':') {
            text.style(begin..begin + colon + 1, |t| {
                t.font_weight(.semibold)
                    .foreground_style(Color::rgb(0.22, 0.56, 0.98))
            });
        } else if token.starts_with('#') && token.len() > 1 {
            text.replace(begin..end, elg! { TagChip(tag: token.to_owned()) });
        }
        offset += part.len();
    }
}

#[component]
fn FilterSearchBar(query: State<String>) -> impl IntoView {
    elg! { TextField("Search (e.g. status:open #ui)", query).format(format_query) }
}
```

> **INFO: UTF-8 byte offsets and safety**
> `TextFormat` ranges and `TextSelection` both use UTF-8 byte offsets into the string (matching `str::find`, `match_indices`, and regex matches). `TextFormat` automatically clamps out-of-bounds indices back to valid UTF-8 character boundaries and skips empty or overlapping replacement ranges rather than panicking. Still, compute offsets from `str` indices so multi-byte Unicode text aligns accurately.

## Step 4: Reading and Controlling Selection (`TextSelection`)

Bind `.selection(State<TextSelection>)` to observe or move the caret and selection range programmatically. For example, a Markdown toolbar button can wrap the currently selected range in `**...**` and reposition the caret:

```rust
let notes = State::new(String::from("Write bold ideas here."));
let sel = State::new(TextSelection::caret(0));

let wrap_bold = move || {
    let current = notes.get();
    let range = sel.get().byte_range();
    let selected = &current[range.clone()];

    let mut next = String::with_capacity(current.len() + 4);
    next.push_str(&current[..range.start]);
    next.push_str("**");
    next.push_str(selected);
    next.push_str("**");
    next.push_str(&current[range.end..]);

    notes.set(next);
    sel.set(TextSelection::range(range.start + 2, range.end + 2));
};

elg! {
    VStack(alignment: .leading, spacing: 8) {
        Button("Bold", wrap_bold).style(BorderedButtonStyle)
        TextArea("Notes...", notes)
            .selection(sel)
            .frame(height: 140)
    }
}
```

`TextSelection` provides `TextSelection::caret(byte)`, `TextSelection::range(anchor, caret)`, `TextSelection::all(&text)`, `TextSelection::from_char_offsets(&text, anchor, caret)`, `.start()`, `.end()`, `.is_empty()`, and `.slice(&text)`.

## Step 5: Command Palettes with `SelectionController`

In a search bar, command palette, or `@mention` picker, the user types in a `TextField` (or `TextArea`) while pressing `Up`, `Down`, and `Enter` to navigate and activate items in a results list below, without ever losing text focus.

`SelectionController` wires the two together cleanly and publishes the `active_descendant` accessibility relation automatically:

```rust
#[component]
fn CommandPalette(commands: Vec<String>) -> impl IntoView {
    let query = State::new(String::new());
    let chosen = State::new(None::<String>);
    let controller = SelectionController::new();
    let list_controller = controller.clone();

    let filtered = Computed::new(move || {
        let needle = query.get().to_lowercase();
        commands
            .iter()
            .filter(|cmd| cmd.to_lowercase().contains(&needle))
            .cloned()
            .collect::<Vec<_>>()
    });

    elg! {
        VStack(alignment: .leading, spacing: 8) {
            TextField("Type a command...", query)
                .selection_controller(controller.clone())

            ScrollView {
                LazyVStack(spacing: 2) {
                    ForEach(filtered, id: |cmd| cmd.clone()) { cmd in
                        Text(cmd.clone())
                            .padding(horizontal: 10, vertical: 6)
                            .frame(max_width: .infinity, alignment: .leading)
                    }
                }
                .selection_with(chosen, |options| {
                    options
                        .controller(list_controller)
                        .on_activate(|cmd: &String| {
                            // Run the chosen command here.
                            let _ = cmd;
                        })
                })
            }
            .frame(height: 200)
        }
        .padding(12)
    }
}
```

When the list is mounted and enabled, `Up`, `Down`, `Home`, `End`, and `Enter` pressed inside the `TextField` forward to the list via `controller`, scrolling the active row into view automatically. When the list is unmounted or disabled, those keys return to normal text editing.

> **TIP: Intercept custom shortcuts with .on_key(...)**
> Attach `.on_key(|event: &KeyEvent| -> bool)` when you need field-specific key handling such as `Tab` completion or `Ctrl+Enter` message sending in a `TextArea`. Return `true` to consume the key event or `false` to let the editor process it normally.

### TextField & TextArea Builders

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `.secure(bool)` | `impl IntoProp<bool>` | `false` | TextField only. Masks characters for password entry and suppresses plain-text copy. |
| `.read_only(bool)` | `impl IntoProp<bool>` | `false` | Allows focus, selection, and copying while preventing edits. |
| `.max_length(limit)` | `impl IntoProp<usize>` | - | Caps input length cleanly during typing and paste operations. |
| `.on_submit(action)` | `impl FnMut() + 'static` | - | Invoked when the user submits the field. |
| `.on_input_filter(filter)` | `impl FnMut(&TextEdit<'_>) -> Option<String>` | - | Intercepts edits before commit; return Some(text) to accept/transform or None to reject. |
| `.format(fn)` | `impl Fn(&TextFormat) + 'static` | - | Styles byte ranges with Text modifiers and replaces ranges with atomic inline views whenever text or tracked state changes. |
| `.selection(binding)` | `impl IntoBinding<TextSelection>` | - | Two-way binding for caret position and selected UTF-8 byte range. |
| `.selection_controller(controller)` | `SelectionController` | - | Forwards list-navigation keys to a .selection_with(...) stack while keeping focus in the field. |

### Text Input APIs

- [`TextField`](../../reference/controls.md) (struct): Single-line or line-limited editable text field.
- [`TextArea`](../../reference/controls.md) (struct): Scrollable multi-line text editor with styling and selection bindings.
- [`TextEdit`](../../reference/text-media.md) (struct): Proposed edit payload passed to .on_input_filter(...).
- [`TextFormat`](../../reference/text-media.md) (struct): Formatter passed to .format(...) for styling byte ranges and embedding atomic inline views.
- [`TextSelection`](../../reference/text-media.md) (struct): Caret and selection anchor in UTF-8 byte offsets.
- [`SelectionController`](../../reference/controls.md) (struct): Links a TextField or TextArea to a selectable ForEach stack.
- [`Accessibility & Live Regions`](../input/accessibility-and-live-regions.md) (article): Learn how text fields, active_descendant, and validation messages announce to assistive technology.
