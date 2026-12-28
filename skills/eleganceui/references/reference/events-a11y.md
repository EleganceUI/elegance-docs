# Elegance API Reference: Events, Focus & Accessibility

> Pointer, keyboard, drag-and-drop, gesture events, focus management, and AccessKit accessibility specs.
> 102 public symbols.

## access_id

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::access_id;` | **Crate:** `elg-ui`
- **Summary:** A number that names an element for as long as it lives: the window is 1, and elements are told apart from it.

```rust
pub fn access_id(element: ElementId) -> u64
```

## AccessibilityAction

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AccessibilityAction;` | **Crate:** `elg-platform`

```rust
pub struct AccessibilityAction {
    pub kind: AccessibilityActionKind,
    pub text: String,
    pub number: f64,
}
```

**Fields:**
- `kind: AccessibilityActionKind`
- `text: String`
- `number: f64`

**Methods:**
- `pub fn new(kind: AccessibilityActionKind) -> Self`

## AccessibilityActionKind

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::AccessibilityActionKind;` | **Crate:** `elg-platform`
- **Summary:** What a screen reader asks of a node.

```rust
pub enum AccessibilityActionKind {
    Click,
    Focus,
    Increment,
    Decrement,
    SetValue,
    SetNumeric,
    ScrollIntoView,
}
```

**Variants:**
- `Click`
- `Focus`
- `Increment`
- `Decrement`
- `SetValue`
- `SetNumeric`
- `ScrollIntoView`

## AccessibilityInfo

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AccessibilityInfo;` | **Crate:** `elg-platform`
- **Summary:** What a node is to a screen reader.

```rust
pub struct AccessibilityInfo {
    pub role: AccessRole,
    pub label: String,
    pub value: String,
    pub hint: String,
    pub placeholder: String,
    pub url: String,
    pub hidden: bool,
    pub combine: bool,
    pub covers: bool,
    pub disabled: bool,
    pub read_only: bool,
    pub toggled: Option<ToggleState>,
    pub expanded: Option<bool>,
    pub selected: bool,
    pub multiselectable: bool,
    pub active_descendant: Option<u64>,
    pub numeric: Option<f64>,
    pub minimum: Option<f64>,
    pub maximum: Option<f64>,
    pub step: Option<f64>,
    pub live: Option<LiveRegion>,
    pub can_click: bool,
    pub can_focus: bool,
    pub can_adjust: bool,
    pub can_set_value: bool,
}
```

**Fields:**
- `role: AccessRole`
- `label: String`: Its name.
- `value: String`: What a text field holds, or a slider as text.
- `hint: String`
- `placeholder: String`
- `url: String`: Destination URL for links, when known.
- `hidden: bool`: It and everything inside are left out.
- `combine: bool`: What is inside gives it its label, and is not there itself.
- `covers: bool`: Its label says what is inside as well, of which only what can be acted on is there itself.
- `disabled: bool`
- `read_only: bool`
- `toggled: Option<ToggleState>`
- `expanded: Option<bool>`
- `selected: bool`
- `multiselectable: bool`
- `active_descendant: Option<u64>`: The node id of the active descendant (for example, the active row of a list driven by a text field).
- `numeric: Option<f64>`
- `minimum: Option<f64>`
- `maximum: Option<f64>`
- `step: Option<f64>`
- `live: Option<LiveRegion>`: Live-region politeness when explicitly set on this node; `None` inherits from ancestors.
- `can_click: bool`: The actions it takes, which its element does.
- `can_focus: bool`
- `can_adjust: bool`
- `can_set_value: bool`

## AccessibilitySpec

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AccessibilitySpec;` | **Crate:** `elg-ui`
- **Summary:** What the accessibility_* modifiers set.

```rust
pub struct AccessibilitySpec {
    pub label: Option<Prop<String>>,
    pub value: Option<Prop<String>>,
    pub hint: Option<Prop<String>>,
    pub role: Option<AccessRole>,
    pub live: Option<Prop<LiveRegion>>,
    pub hidden: Option<bool>,
    pub combine: bool,
    pub action: Option<Rc<dyn Fn()>>,
    pub toggled: Option<Rc<dyn Fn() -> Option<ToggleState>>>,
    pub selected: Option<Rc<dyn Fn() -> bool>>,
    pub describe: Option<Rc<dyn Fn(&mut AccessibilityInfo)>>,
    pub perform: Option<Rc<dyn Fn(&AccessibilityAction) -> Option<Box<dyn FnOnce()>>>>,
    /* private fields */
}
```

**Fields:**
- `label: Option<Prop<String>>`
- `value: Option<Prop<String>>`
- `hint: Option<Prop<String>>`
- `role: Option<AccessRole>`
- `live: Option<Prop<LiveRegion>>`
- `hidden: Option<bool>`
- `combine: bool`
- `action: Option<Rc<dyn Fn()>>`: What a click does, for a custom control.
- `toggled: Option<Rc<dyn Fn() -> Option<ToggleState>>>`
- `selected: Option<Rc<dyn Fn() -> bool>>`
- `describe: Option<Rc<dyn Fn(&mut AccessibilityInfo)>>`: For a view made of others that is one thing to a screen reader: what it is, and what it does about what is asked of it.
- `perform: Option<Rc<dyn Fn(&AccessibilityAction) -> Option<Box<dyn FnOnce()>>>>`

**Methods:**
- `pub fn in_environment(self, environment: EnvironmentValues) -> Self` - Where the view is: what its settings read comes from the environment there.

## AccessNode

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AccessNode;` | **Crate:** `elg-platform`
- **Summary:** A node of the tree: an element, or the window.

```rust
pub struct AccessNode {
    pub id: u64,
    pub info: AccessibilityInfo,
    pub bounds: Rect,
    pub children: Vec<u64>,
}
```

**Fields:**
- `id: u64`: The same for as long as the element lives, and no other element of the process has it.
- `info: AccessibilityInfo`
- `bounds: Rect`: Where it is in the window, in points.
- `children: Vec<u64>`

## AccessRole

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::AccessRole;` | **Crate:** `elg-platform`
- **Summary:** What a node is.

```rust
pub enum AccessRole {
    None,
    Window,
    Group,
    Label,
    Heading,
    Button,
    Link,
    Toggle,
    Checkbox,
    Slider,
    Stepper,
    Progress,
    TextField,
    TextArea,
    PasswordField,
    Image,
    Video,
    List,
    ListItem,
    ListBox,
    ListBoxOption,
    ScrollView,
    Tab,
    Menu,
    MenuItem,
    PopupButton,
    Separator,
}
```

**Variants:**
- `None`
- `Window`
- `Group`
- `Label`
- `Heading`
- `Button`
- `Link`
- `Toggle`: A switch.
- `Checkbox`
- `Slider`
- `Stepper`
- `Progress`
- `TextField`
- `TextArea`: A text field of several lines.
- `PasswordField`
- `Image`
- `Video`
- `List`
- `ListItem`
- `ListBox`: A stack with rows that can be selected.
- `ListBoxOption`
- `ScrollView`
- `Tab`
- `Menu`
- `MenuItem`
- `PopupButton`: A button that opens a menu.
- `Separator`

## AccessTarget

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AccessTarget;` | **Crate:** `elg-ui`
- **Summary:** What can be done for a node besides what its element does.

```rust
pub struct AccessTarget {
    pub action: Option<Rc<dyn Fn()>>,
    pub disabled: bool,
}
```

**Fields:**
- `action: Option<Rc<dyn Fn()>>`: What a click does where the view has an action of its own.
- `disabled: bool`: A click does nothing: a disabled control, or an action of a disabled view.

## AccessTree

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::AccessTree;` | **Crate:** `elg-ui`
- **Summary:** The tree for one window, as it was when it was built.

```rust
pub struct AccessTree {
    pub nodes: Vec<AccessNode>,
    pub focus: u64,
    pub targets: HashMap<u64, AccessTarget>,
}
```

**Fields:**
- `nodes: Vec<AccessNode>`: The window first, then the rest, each after what is inside it.
- `focus: u64`: The node with focus, or the window.
- `targets: HashMap<u64, AccessTarget>`: One for each node that was added; valid until the tree is built again.

**Methods:**
- `pub fn snapshot(&self) -> AccessSnapshot` - What the platform is given: the nodes and the focus.

## build_accessibility_tree

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::build_accessibility_tree;` | **Crate:** `elg-ui`
- **Summary:** The tree of the window: the window with title and size, and what is in root, with focused, the element with focus, as the node that has it or the nearest around it.

```rust
pub fn build_accessibility_tree(
    tree: &TreeRef,
    root: ElementId,
    title: &str,
    size: Size,
    focused: Option<ElementId>,
) -> AccessTree
```

## ClickEvent

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ClickEvent;` | **Crate:** `elg-ui`
- **Summary:** A press and release of one button inside a view.

```rust
pub struct ClickEvent {
    pub location: Point,
    pub window_location: Point,
    pub button: PointerButton,
    pub modifiers: Modifiers,
    pub click_count: u32,
}
```

**Fields:**
- `location: Point`: Where it was released, from the top left corner of the view.
- `window_location: Point`
- `button: PointerButton`
- `modifiers: Modifiers`
- `click_count: u32`

## ClickOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ClickOptions;` | **Crate:** `elg-ui`
- **Summary:** Which clicks a click handler takes.

```rust
pub struct ClickOptions {
    pub button: PointerButton,
    pub count: u32,
}
```

**Fields:**
- `button: PointerButton`
- `count: u32`: 2 takes double clicks, and lets the first click go on to the handlers outside; 3 takes triple clicks, and so on.

**Methods:**
- `pub fn button(self, button: PointerButton) -> Self`
- `pub fn count(self, count: u32) -> Self`

## ClipboardBackend

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::ClipboardBackend;` | **Crate:** `elg-ui`
- **Summary:** Where clipboard data is read from and put: the system clipboard of a window.

```rust
pub trait ClipboardBackend
```

**Methods:**
- `fn text(&self) -> Option<String>` - The text on the clipboard; none where there is none.
- `fn set_text(&self, text: &str)`
- `fn html(&self) -> Option<String>` - The HTML fragment on the clipboard; none where there is none or the backend lacks HTML.
- `fn set_html(&self, _html: &str, _alt_text: Option<&str>)` - Puts `html` on the clipboard, optionally with a plain-text fallback `alt_text`.
- `fn image(&self) -> Option<ClipboardImage>` - The RGBA image on the clipboard; none where there is none or the backend lacks images.
- `fn set_image(&self, _image: &ClipboardImage)` - Puts an RGBA `image` on the clipboard.
- `fn files(&self) -> Option<Vec<PathBuf>>` - The list of file paths on the clipboard; none where there are none or unsupported.
- `fn set_files(&self, _paths: &[PathBuf])` - Puts a list of file `paths` on the clipboard.
- `fn clear(&self)` - Clears the clipboard.

## ClipboardHandle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ClipboardHandle;` | **Crate:** `elg-ui`
- **Summary:** The clipboard of the window that the views below are in.

```rust
pub struct ClipboardHandle { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn connect(&self, backend: Rc<dyn ClipboardBackend>)` - Connects it to `backend`, instead of what it was connected to.
- `pub fn is_connected(&self) -> bool`
- `pub fn text(&self) -> Option<String>` - The text on the clipboard.
- `pub fn set_text(&self, text: &str)` - Puts `text` on the clipboard.
- `pub fn html(&self) -> Option<String>` - The HTML fragment on the clipboard.
- `pub fn set_html(&self, html: &str, alt_text: Option<&str>)` - Puts `html` on the clipboard, optionally with a plain-text fallback `alt_text`.
- `pub fn image(&self) -> Option<ClipboardImage>` - The RGBA image on the clipboard.
- `pub fn set_image(&self, image: &ClipboardImage)` - Puts an RGBA `image` on the clipboard.
- `pub fn files(&self) -> Option<Vec<PathBuf>>` - The file paths on the clipboard.
- `pub fn set_files(&self, paths: &[PathBuf])` - Puts a list of file `paths` on the clipboard.
- `pub fn clear(&self)` - Clears the clipboard.

## ClipboardImage

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ClipboardImage;` | **Crate:** `elg-platform`
- **Summary:** Tightly packed 8-bit RGBA pixel data for the system clipboard.

```rust
pub struct ClipboardImage {
    pub width: u32,
    pub height: u32,
    pub pixels: Vec<u8>,
}
```

**Fields:**
- `width: u32`
- `height: u32`
- `pixels: Vec<u8>`: Tightly packed RGBA bytes (`width * height * 4` bytes).

**Methods:**
- `pub fn new(width: u32, height: u32, pixels: Vec<u8>) -> Result<Self, Error>` - Builds a validated clipboard image from `width`, `height`, and tightly packed RGBA `pixels`.
- `pub fn is_valid(&self) -> bool` - Whether `width`, `height`, and `pixels` form a valid, bounded RGBA image.

## CubicKeyframe

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::CubicKeyframe;` | **Crate:** `elg-ui`
- **Summary:** A smooth cubic-spline keyframe moving to target over duration seconds.
- **`elg!` DSL:** `CubicKeyframe(impl Number)`, `CubicKeyframe(impl Number, impl Number)`

```rust
pub struct CubicKeyframe { /* private fields */ }
```

**Methods:**
- `pub fn new(target: impl Number, duration: impl Number) -> Self` - Creates a cubic keyframe moving to `target` over `duration` seconds.
- `pub fn duration(self, seconds: impl Number) -> Self` - Sets the duration in seconds (for `CubicKeyframe(target, duration: 0.3)` in `elg!`).

## default_format

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::default_format;` | **Crate:** `elg-ui`
- **Summary:** The text for value with decimals digits after the point, or as many as it needs, up to 6, for none.

```rust
pub fn default_format(value: f64, decimals: Option<usize>) -> String
```

## default_parse

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::default_parse;` | **Crate:** `elg-ui`
- **Summary:** The number that text is, ignoring spaces and tabs around it; none for what is not a finite number.

```rust
pub fn default_parse(text: &str) -> Option<f64>
```

## DispatchGuard

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DispatchGuard;` | **Crate:** `elg-ui`
- **Summary:** While it lives, removals wait.

```rust
pub struct DispatchGuard { /* private fields */ }
```

## DragActivation

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::DragActivation;` | **Crate:** `elg-ui`
- **Summary:** How a press on a draggable view activates an in-app drag session.

```rust
pub enum DragActivation {
    Automatic,
    Immediate,
    LongPress,
}
```

**Variants:**
- `Automatic`: Mouse and pen start after moving past `minimum_distance`; touch starts after holding still for `hold_duration` so touch scrolling in `ScrollView` is not hijacked.
- `Immediate`: Any pointer source starts after moving past `minimum_distance`.
- `LongPress`: Any pointer source starts after holding still for `hold_duration`.

## DragAxis

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::DragAxis;` | **Crate:** `elg-ui`
- **Summary:** Primary motion axis for touch-vs-scroll disambiguation and directional drag gestures.

```rust
pub enum DragAxis {
    Horizontal,
    Vertical,
}
```

**Variants:**
- `Horizontal`
- `Vertical`

## DragEvent

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DragEvent;` | **Crate:** `elg-ui`
- **Summary:** A drag that is going on.

```rust
pub struct DragEvent {
    pub location: Point,
    pub start_location: Point,
    pub translation: Point,
    pub velocity: Point,
    pub button: PointerButton,
    pub modifiers: Modifiers,
}
```

**Fields:**
- `location: Point`: Where the pointer is.
- `start_location: Point`: Where the press went down.
- `translation: Point`: How far the pointer moved since the press.
- `velocity: Point`: Points a second, over the last moments of the drag.
- `button: PointerButton`
- `modifiers: Modifiers`: Held when the press went down.

## DraggableOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DraggableOptions;` | **Crate:** `elg-ui`
- **Summary:** Configuration for a draggable view.

```rust
pub struct DraggableOptions {
    pub button: PointerButton,
    pub activation: DragActivation,
    pub minimum_distance: f32,
    pub hold_duration: f64,
    pub hold_tolerance: f32,
    pub preview_offset: Point,
    /* private fields */
}
```

**Fields:**
- `button: PointerButton`
- `activation: DragActivation`
- `minimum_distance: f32`: Distance in points the pointer must move before starting a slop-activated drag.
- `hold_duration: f64`: Seconds the press must be held still before starting a hold-activated drag.
- `hold_tolerance: f32`: Maximum drift in points allowed during a hold before giving up on starting a drag.
- `preview_offset: Point`: Offset of the drag preview from the pointer in window points.

**Methods:**
- `pub fn new() -> Self`
- `pub fn button(self, button: impl Into<PointerButton>) -> Self` - The pointer button that starts a drag. Defaults to `PointerButton::Left`.
- `pub fn activation(self, activation: impl Into<DragActivation>) -> Self` - How a press activates a drag on mouse, pen, and touch. Defaults to `DragActivation::Automatic`.
- `pub fn minimum_distance(self, distance: impl Number) -> Self` - Distance in points the pointer must travel before a slop-activated drag begins.
- `pub fn hold_duration(self, seconds: f64) -> Self` - Seconds the press must be held still before a hold-activated drag begins.
- `pub fn hold_tolerance(self, distance: impl Number) -> Self` - Maximum distance in points the pointer may wander while holding before cancelling the hold.
- `pub fn preview<V: IntoView>(self, preview: impl Fn() -> V + 'static) -> Self` - Custom preview view rendered in the window's floating layer at the pointer while dragging.
- `pub fn preview_offset(self, offset: impl Into<Point>) -> Self` - Offset in window points applied to the drag preview relative to the pointer.
- `pub fn dragging(self, dragging: impl IntoBinding<bool>) -> Self` - Reactive binding set to `true` while this view is actively being dragged and `false` when it ends.
- `pub fn on_begin(self, action: impl FnMut() + 'static) -> Self` - Runs when the drag session starts.
- `pub fn on_end(self, action: impl FnMut(DragOutcome) + 'static) -> Self` - Runs when the drag session ends with its `DragOutcome`.

## DragGesture

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DragGesture;` | **Crate:** `elg-ui`
- **Summary:** Dragging with the pointer.

```rust
pub struct DragGesture { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn with_options(options: DragOptions) -> Self`
- `pub fn axis(self, axis: impl Into<DragAxis>) -> Self` - Requires movement to begin primarily along `axis`; orthogonal movement yields cleanly.
- `pub fn minimum_distance(self, distance: f32) -> Self` - How far the pointer must move, in points, before the drag begins.
- `pub fn on_began(self, action: impl FnMut(&DragEvent) + 'static) -> Self` - Runs when the drag begins.
- `pub fn on_changed(self, action: impl FnMut(&DragEvent) + 'static) -> Self` - Runs when the drag begins and each time the pointer moves during it.
- `pub fn on_ended(self, action: impl FnMut(&DragEvent) + 'static) -> Self`
- `pub fn on_cancelled(self, action: impl FnMut() + 'static) -> Self` - Runs when the drag is given up: a view that went, was disabled, or lost the press to something else.

## DragOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DragOptions;` | **Crate:** `elg-ui`
- **Summary:** When a drag begins.

```rust
pub struct DragOptions {
    pub minimum_distance: f32,
    pub button: PointerButton,
    pub hold: f64,
    pub hold_tolerance: f32,
    pub axis: Option<DragAxis>,
}
```

**Fields:**
- `minimum_distance: f32`: How far the pointer moves, in points, before the drag begins; 0 begins it on the press.
- `button: PointerButton`: The button that drags.
- `hold: f64`: Hold, then drag: how long the press must be held, in seconds, within `hold_tolerance` points, before the drag can begin. It then begins at once, where the pointer is, and follows it. A press that moves sooner is left to the rest. 0 is no hold.
- `hold_tolerance: f32`
- `axis: Option<DragAxis>`: When set, the drag only recognizes if initial movement past `minimum_distance` is primarily along this axis. Movement starting along the orthogonal axis fails the drag cleanly so an enclosing scroll view or orthogonal gesture can take over.

## DragOutcome

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::DragOutcome;` | **Crate:** `elg-ui`
- **Summary:** How an in-app drag session finished.

```rust
pub enum DragOutcome {
    Dropped,
    Missed,
    Cancelled,
}
```

**Variants:**
- `Dropped`: A drop destination accepted the payload.
- `Missed`: The pointer was released with no accepting destination under it.
- `Cancelled`: The drag was cancelled by Escape, pointer cancellation, or source removal/disabling.

**Methods:**
- `pub fn was_dropped(self) -> bool` - Whether a drop destination accepted the payload.

## DropDestinationOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DropDestinationOptions;` | **Crate:** `elg-ui`
- **Summary:** Configuration for a typed drop destination accepting payloads of type T.

```rust
pub struct DropDestinationOptions<T: 'static> { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn is_targeted(self, targeted: impl IntoBinding<bool>) -> Self` - Reactive binding set to `true` while a valid drag is targeting this destination and `false` otherwise.
- `pub fn on_targeted(self, action: impl FnMut(bool) + 'static) -> Self` - Called with `true` when this view becomes the active drop target and `false` when it stops.
- `pub fn on_move(self, action: impl FnMut(&T, Point) + 'static) -> Self` - Called with the dragged payload and local pointer location as the pointer moves over this target.
- `pub fn validate(self, predicate: impl FnMut(&T, Point) -> bool + 'static) -> Self` - Predicate tested with the payload and local pointer location before targeting or dropping. Returning `false` skips this destination so enclosing destinations may accept the drag.

## DropOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::DropOptions;` | **Crate:** `elg-ui`
- **Summary:** What a view does with what is dropped on it.

```rust
pub struct DropOptions { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn files(self, action: impl FnMut(&[PathBuf], Point) + 'static) -> Self` - Takes files that are dropped on the view, with the drop position in the view's own coordinates. Use `eleganceui::desktop::read_file` to read dropped files on every platform: in a browser, which gives a dropped file's bytes rather than a filesystem path, each path refers to the in-memory copy kept by the page.
- `pub fn text(self, action: impl FnMut(&str, Point) + 'static) -> Self` - Takes text that is dropped on the view, where the window system gives the text of a drop.
- `pub fn targeted(self, action: impl FnMut(bool) + 'static) -> Self` - Hears whether the view is the one that a drop that goes on would land on: true as the drag comes over it, and false as it goes elsewhere, is let go of, or ends.
- `pub fn is_targeted(self, is_targeted: impl IntoBinding<bool>) -> Self` - Binding counterpart to `targeted`: automatically set to true while a matching drag hovers over this view and cleared to false on leave, cancel, or drop.
- `pub fn accepts_files(&self) -> bool` - Whether these options handle dropped files.
- `pub fn accepts_text(&self) -> bool` - Whether these options handle dropped text.

## edit_key

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::edit_key;` | **Crate:** `elg-ui`
- **Summary:** The key that an item of a role gives the view with focus: what editing is done with.

```rust
pub fn edit_key(role: MenuRole) -> Option<KeyboardShortcut>
```

## element_of_access_id

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::element_of_access_id;` | **Crate:** `elg-ui`
- **Summary:** The element a number names, if it is live and within root's subtree.

```rust
pub fn element_of_access_id(
    id: u64,
    tree: &TreeRef,
    root: ElementId,
) -> Option<ElementId>
```

## EventBinding

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::EventBinding;` | **Crate:** `elg-ui`
- **Summary:** What an element with a handler gives the dispatcher.

```rust
pub struct EventBinding { /* private fields */ }
```

## EventDispatcher

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::EventDispatcher;` | **Crate:** `elg-ui`
- **Summary:** The input of one window, as it reaches the views in it.

```rust
pub struct EventDispatcher { /* private fields */ }
```

**Methods:**
- `pub fn set_keymap(&mut self, keymap: Option<Keymap>)` - The keymap whose shortcuts work in the window.
- `pub fn key_taken(&self) -> KeyTaken` - Who took the last key.
- `pub fn command(&mut self, command: &str) -> bool` - Does a command of the keymap as a key that is bound to it would, for a menu that it was chosen in.
- `pub fn new(tree: &TreeRef, root: ElementId, focus: FocusManager) -> Self`
- `pub fn take_copied(&mut self) -> Option<String>` - The text to put on the clipboard that keys have asked for since this was last called.
- `pub fn focus(&self) -> &FocusManager`
- `pub fn consumed(&self) -> bool` - Whether the event of the last call that takes one was handled: a handler took it, or the dispatcher acted on it itself. False when nothing heard it. A call a handler threw in counts as handled.
- `pub fn pointer_inside(&self) -> bool` - Whether the pointer is over the window.
- `pub fn pointer_style(&self) -> PointerStyle` - The shape of the pointer where it is: that of the innermost view under it with one, or along the view a press is captured by while it is.
- `pub fn drags_window_at(&self, location: Point) -> bool` - Whether pressing at `location` moves the window: the innermost handler there is a window drag area.
- `pub fn drag_areas(&self) -> Vec<Rect>` - Disjoint rectangles in window points where pressing moves the window.
- `pub fn next_deadline(&self) -> Option<f64>` - When the next change of hover is due, on the clock of `seconds_now`.
- `pub fn pointer_moved(&mut self, location: Point) -> bool` - The pointer moved over the window.
- `pub fn pointer_moved_with(&mut self, location: Point, modifiers: Modifiers) -> bool` - The pointer moved while the keys of `modifiers` were held.
- `pub fn pointer_moved_with_source( &mut self, location: Point, modifiers: Modifiers, source: PointerSource, ) -> bool` - The pointer of `source` moved while the keys of `modifiers` were held.
- `pub fn pointer_button( &mut self, kind: PointerKind, location: Point, button: PointerButton, click_count: u32, modifiers: Modifiers, ) -> bool` - A button of the pointer went down or up. Clicks are counted by the platform.
- `pub fn pointer_button_with_source( &mut self, kind: PointerKind, location: Point, button: PointerButton, click_count: u32, modifiers: Modifiers, source: PointerSource, ) -> bool` - A button of the pointer of `source` went down or up. Clicks are counted by the platform.
- `pub fn pointer_cancel( &mut self, location: Point, button: PointerButton, source: PointerSource, ) -> bool` - The active pointer press was cancelled by the system without a release.
- `pub fn pointer_left(&mut self) -> bool` - The pointer left the window. A press that is going on keeps the pointer.
- `pub fn set_menu_navigation(&mut self, enabled: bool)` - Up and Down move focus like Tab and Shift+Tab, and Home and End go to the first and last stop, for the keys that nothing took: for menus.
- `pub fn set_opened_from(&mut self, opened_from: Option<OpenedFrom>)` - Says that the window is a popup that was opened from a view of another.
- `pub fn key(&mut self, event: KeyEvent) -> bool` - A key went down or up. It goes to the view that has focus and then to the views around it; with no focus, to the root of the window alone. Then the window copies selected text with it or moves in a menu.
- `pub fn text_input(&mut self, event: &TextInputEvent) -> bool` - Text typed, or composed by an input method. It goes to the view that has focus and the views around it, and is dropped when nothing has focus.
- `pub fn scroll(&mut self, event: ScrollEvent) -> bool` - The wheel or a touch pad scrolled, with the location in the window.
- `pub fn magnify(&mut self, event: MagnifyEvent) -> bool` - A pinch. Its `scale` is worked out here, from the deltas since it began.
- `pub fn rotate(&mut self, event: RotateEvent) -> bool` - A twist. Its `degrees` are worked out here, from the deltas since it began.
- `pub fn two_finger_double_tap(&mut self, location: Point) -> bool` - A tap of two fingers, twice.
- `pub fn input(&mut self, event: &InputEvent) -> bool` - Gives the dispatcher what the platform says the user did.
- `pub fn tick(&mut self) -> bool` - Tells the handlers whose hover delay has passed.
- `pub fn revalidate(&mut self) -> bool` - After elements were added or removed: lets go of what has gone, and looks again at what is under the pointer.
- `pub fn release_disabled(&mut self) -> bool` - Ends the press of views that became disabled, and takes focus from a view that cannot have it any more. Every other call does this first; this is for when no event comes, as when a timer disabled a view.

## EventHandler

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::EventHandler;` | **Crate:** `elg-ui`
- **Summary:** Receives the events of one mounted view.

```rust
pub trait EventHandler
```

**Methods:**
- `fn pointer(&mut self, _event: &PointerEvent, _frame: Rect) -> EventResult` - A pointer event over the view, or for the view that captured the pointer. `location` is in the window's coordinates, `frame` is where the view is.
- `fn hover(&mut self, _inside: bool) -> EventResult` - The pointer entered or left the view, after the hover delay.
- `fn pointer_style(&self, _location: Point) -> PointerStyle`
- `fn scroll(&mut self, _event: &ScrollEvent, _frame: Rect) -> EventResult`
- `fn magnify(&mut self, _event: &MagnifyEvent) -> EventResult`
- `fn rotate(&mut self, _event: &RotateEvent) -> EventResult`
- `fn two_finger_double_tap(&mut self, _location: Point) -> EventResult`
- `fn key(&mut self, _event: &KeyEvent) -> EventResult`
- `fn command(&mut self, _command: &str) -> EventResult` - Does a command, which is what a shortcut of the keymap asks for.
- `fn key_context(&self) -> Option<String>` - The words that contexts of the keymap know the view by.
- `fn plain_shortcuts(&self) -> Option<bool>` - Whether shortcuts with no modifiers work in the view though text is typed there, if the view says.
- `fn focusable(&self) -> bool` - Whether the view takes keyboard focus, by Tab and by clicks.
- `fn phase(&self) -> EventPhase` - The phase in which it hears the events that have two.
- `fn focus_role(&self) -> FocusRole`
- `fn focus(&mut self, _focused: bool) -> EventResult` - The view gained or lost keyboard focus.
- `fn accepts_text_input(&self) -> bool` - Whether the focused view takes text input.
- `fn text_input(&mut self, _event: &TextInputEvent) -> EventResult`
- `fn secure_text_input(&self) -> bool` - Whether the text input of the platform is for a secret: no learning of what is typed, and no input method.
- `fn text_input_area(&self) -> Option<(Rect, f32)>` - Where the text is put, as a rectangle in the window and where the caret is across it, for the input method to show what it has next to it.
- `fn hover_delay(&self) -> Option<HoverDelay>` - The delay of this handler alone; `None` uses the environment's.
- `fn covers_frame(&self) -> bool` - Whether the view is hit anywhere in its frame, and not only where its content is.
- `fn drags_window(&self) -> bool` - Whether pressing on the view moves the window.
- `fn drop_binding(&self) -> Option<DropBinding>` - What the view does with a drop, if it takes any.
- `fn recognizer(&mut self) -> Option<&mut dyn GestureRecognizer>` - The gesture recognizer this is, if it is one.

## EventModifier

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::EventModifier;` | **Crate:** `elg-ui`
- **Summary:** A modifier of an app's own that handles the events of its content.

```rust
pub trait EventModifier: 'static
```

**Methods:**
- `fn make_handler(&self) -> Handler` - A new handler for the view that is mounted, so that it can keep what it needs of a press or a gesture. Called each time the modified view is mounted.

## EventPhase

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::EventPhase;` | **Crate:** `elg-ui`
- **Summary:** Which handlers of a route hear an event first: those of the Capture phase, from the outermost element in, then those of the Bubble phase, from the innermost element out.

```rust
pub enum EventPhase {
    Capture,
    Bubble,
}
```

**Variants:**
- `Capture`
- `Bubble`

## EventResult

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::EventResult;` | **Crate:** `elg-ui`
- **Summary:** What a handler did with an event.

```rust
pub struct EventResult {
    pub consumed: bool,
    pub redraw: bool,
    pub cancellable: bool,
}
```

**Fields:**
- `consumed: bool`: The event goes no further. Consuming a `Down` captures the pointer: the handler then receives the moves and the `Up` wherever the pointer goes.
- `redraw: bool`: What the handler shows changed, so a frame is needed.
- `cancellable: bool`: With `consumed` on a `Down`: gestures around the view may take the press over, and the handler then gets `Cancel`. For presses that are clicks; handlers that follow the pointer themselves, like a slider, leave it off.

**Methods:**
- `pub fn consumed() -> Self`
- `pub fn consumed_if(consumed: bool) -> Self`

## EventTarget

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::EventTarget;` | **Crate:** `elg-ui`
- **Summary:** One element's handler, as it is now.

```rust
pub struct EventTarget { /* private fields */ }
```

**Methods:**
- `pub fn id(&self) -> ElementId`
- `pub fn enabled(&self) -> bool`
- `pub fn pointer(&self, event: &PointerEvent, frame: Rect) -> EventResult`
- `pub fn hover(&self, inside: bool) -> EventResult`
- `pub fn scroll(&self, event: &ScrollEvent, frame: Rect) -> EventResult`
- `pub fn focus(&self, focused: bool) -> EventResult`
- `pub fn key(&self, event: &KeyEvent) -> EventResult`
- `pub fn command(&self, command: &str) -> EventResult` - Does a command of the keymap.
- `pub fn text_input(&self, event: &TextInputEvent) -> EventResult`
- `pub fn magnify(&self, event: &MagnifyEvent) -> EventResult`
- `pub fn rotate(&self, event: &RotateEvent) -> EventResult`
- `pub fn two_finger_double_tap(&self, location: Point) -> EventResult`
- `pub fn pointer_style(&self, location: Point) -> PointerStyle`
- `pub fn focusable(&self) -> bool`
- `pub fn secure_text_input(&self) -> bool`
- `pub fn text_input_area(&self) -> Option<(Rect, f32)>`
- `pub fn accepts_text_input(&self) -> bool`
- `pub fn phase(&self) -> EventPhase`
- `pub fn focus_role(&self) -> FocusRole` - How the element takes part in keyboard focus. A disabled view that takes focus out of what is inside it still does.
- `pub fn covers_frame(&self) -> bool`
- `pub fn drags_window(&self) -> bool`
- `pub fn hover_delay(&self) -> HoverDelay` - The delay before this handler hears hover changes: its own, or the environment's.

## FocusHandle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FocusHandle;` | **Crate:** `elg-ui`
- **Summary:** A handle for programmatic focus traversal, inspection, saving, and restoration.

```rust
pub struct FocusHandle { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self` - Creates an unbound focus handle to pass to `.focus_scope_with` or `.focus_trap_with`.
- `pub fn from_manager(focus: FocusManager) -> Self` - Creates a window-level handle backed by `focus`.
- `pub fn from_environment(environment: &EnvironmentValues) -> Option<Self>` - Returns the nearest enclosing focus scope handle from `FocusScopeKey`, or else a window-level handle from `FocusKey`.
- `pub fn is_attached(&self) -> bool` - Whether this handle is connected to a live window focus manager (and live scope, if bound).
- `pub fn focus_manager(&self) -> Option<FocusManager>` - The underlying window `FocusManager`, if attached.
- `pub fn scope(&self) -> Option<ElementId>` - The element id of the scope this handle is bound to, if any.
- `pub fn focus(&self) -> bool` - Moves focus to the first focusable element in this scope (or window), showing the focus ring.
- `pub fn focus_first(&self) -> bool` - Moves focus to the first focusable element in this scope (or the active window stops).
- `pub fn focus_last(&self) -> bool` - Moves focus to the last focusable element in this scope (or the active window stops).
- `pub fn focus_next(&self) -> bool` - Moves focus forward to the next stop in this scope (or the active window stops), wrapping around.
- `pub fn focus_previous(&self) -> bool` - Moves focus backward to the previous stop in this scope (or the active window stops), wrapping around.
- `pub fn clear(&self) -> bool` - Clears keyboard focus in the window.
- `pub fn contains_focus(&self) -> bool` - Whether focus is currently inside this handle's scope (or anywhere in the window if unbound).
- `pub fn focus_visible(&self) -> bool` - Whether keyboard focus is currently visible inside this scope (or anywhere in the window if unbound to a scope). A tracked reactive read.
- `pub fn save(&self) -> Option<SavedFocus>` - Saves the current window focus and stores it on this handle for `Self::restore_saved`.
- `pub fn restore(&self, saved: &SavedFocus) -> bool` - Restores focus to `saved`.
- `pub fn restore_saved(&self) -> bool` - Restores focus to the snapshot last saved on this handle (either via `Self::save` or automatically when an attached focus scope/trap activated).

## FocusManager

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FocusManager;` | **Crate:** `elg-ui`
- **Summary:** The keyboard focus of one window.

```rust
pub struct FocusManager { /* private fields */ }
```

**Methods:**
- `pub fn new(tree: &TreeRef) -> Self`
- `pub fn set_root(&self, root: ElementId)` - Sets the root element of the window for window-wide programmatic traversal.
- `pub fn handle(&self) -> FocusHandle` - Returns a window-level `FocusHandle` backed by this manager.
- `pub fn selection(&self) -> &SelectionSlot` - The selected text of the window.
- `pub fn focused(&self) -> Option<ElementId>` - The element that has focus, if it is still in the tree.
- `pub fn ring_visible(&self) -> bool` - Whether the focus ring shows: for focus that came by the keyboard or from the app, and not for the focus of a press.
- `pub fn focus_visible(&self) -> bool` - Whether an element currently has focus and the keyboard focus ring should be visible.
- `pub fn is_focus_visible_in(&self, scope: ElementId) -> bool` - Whether keyboard focus is currently inside `scope` and should show a focus indicator.
- `pub fn set_focus_visible(&self, visible: bool) -> bool` - Sets whether the keyboard focus ring is visible on the currently focused element. Returns whether visibility changed.
- `pub fn clear(&self) -> bool` - Clears keyboard focus in the window.
- `pub fn navigated(&self) -> bool` - Whether focus last came by Tab, and not by a press or from the app.
- `pub fn accepts_text_input(&self) -> bool` - Whether the element that has focus takes text input.
- `pub fn text_input(&self) -> Option<TextInputState>` - How the platform's text input is to be, if the element that has focus takes text input: for a secret or not, and where the text is.
- `pub fn focus(&self, element: Option<ElementId>, visible: bool, navigated: bool) -> bool` - Gives focus to `element`, or to nothing, and tells the handlers that lost and gained it. `visible` shows the focus ring, and `navigated` says it came by Tab. Returns whether anything changed that a frame has to show. An element that has no handler of events cannot have focus.
- `pub fn active_trap(&self) -> Option<ElementId>` - The topmost active focus trap scope, if any is currently mounted and visible.
- `pub fn active_stops(&self) -> Vec<ElementId>` - The stops that Tab and `Self::focus_next` / `Self::focus_previous` traverse right now, respecting any modal sheet in front and any active focus trap.
- `pub fn focus_next(&self) -> bool` - Moves focus forward to the next active stop (respecting focus traps and sheets), showing the focus ring and scrolling the element into view.
- `pub fn focus_previous(&self) -> bool` - Moves focus backward to the previous active stop (respecting focus traps and sheets), showing the focus ring and scrolling the element into view.
- `pub fn focus_next_in(&self, scope: ElementId) -> bool` - Moves focus forward to the next stop inside `scope`, wrapping around.
- `pub fn focus_previous_in(&self, scope: ElementId) -> bool` - Moves focus backward to the previous stop inside `scope`, wrapping around.
- `pub fn focus_first(&self, scope: ElementId) -> bool` - Focuses the first focusable stop inside `scope`, showing the focus ring and scrolling it into view.
- `pub fn focus_last(&self, scope: ElementId) -> bool` - Focuses the last focusable stop inside `scope`, showing the focus ring and scrolling it into view.
- `pub fn save(&self) -> SavedFocus` - Where focus is now, to [give it back](Self::give_back) after something else had it, as a sheet.
- `pub fn give_back(&self, saved: &SavedFocus) -> bool` - Puts focus where it was as it was saved. Where the element that had it is gone, and was not made again, focus is nowhere, and Tab goes on from there.
- `pub fn restore(&self, saved: &SavedFocus) -> bool` - Restores focus to a previously `saved` position. Alias for `Self::give_back`.
- `pub fn contains_focus(&self, scope: ElementId) -> bool` - Whether the element that has focus is `scope` or inside it.
- `pub fn first_focusable(&self, scope: ElementId) -> Option<ElementId>` - The first element in `scope`, inside it in tree order and then the scope itself, that can take focus.
- `pub fn watch(&self, scope: ElementId, changed: impl Fn(bool) + 'static)` - Calls `changed` with true when focus moves into `scope` and with false when it moves out.
- `pub fn watch_visible(&self, scope: ElementId, changed: impl Fn(bool) + 'static)` - Calls `changed` with true when keyboard-visible focus enters `scope` (or becomes visible while inside `scope`) and with false when focus leaves `scope` or switches to non-visible focus.
- `pub fn release_gone(&self)` - Lets go of what belongs to elements that are no longer in the tree: focus, active traps, and the watches of scopes. Those that follow focus are told. Focus stays where it is if the element that had it was made again.
- `pub fn order(&self, root: ElementId) -> Vec<ElementId>` - The elements Tab goes through, in tree order, found in one walk of the tree below `root`.

## FocusRingStyle

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FocusRingStyle;` | **Crate:** `elg-ui`
- **Summary:** Themeable overrides for keyboard focus rings in a view subtree.

```rust
pub struct FocusRingStyle {
    pub color: Option<Color>,
    pub width: Option<f32>,
    pub offset: Option<f32>,
    pub corner_radius: Option<f32>,
}
```

**Fields:**
- `color: Option<Color>`: Override color for the focus ring.
- `width: Option<f32>`: Override stroke width in points (`0.0` disables the ring).
- `offset: Option<f32>`: Override gap (offset) outside the focused element's frame in points.
- `corner_radius: Option<f32>`: Override corner radius in points.

**Methods:**
- `pub fn new() -> Self`
- `pub fn none() -> Self` - Disables automatic focus ring painting (sets stroke width to `0.0`).
- `pub fn color(self, color: impl Into<Color>) -> Self`
- `pub fn width(self, width: f32) -> Self`
- `pub fn offset(self, offset: f32) -> Self`
- `pub fn corner_radius(self, corner_radius: f32) -> Self`
- `pub fn merged_with(self, overrides: Self) -> Self` - Combines this style with `overrides`, keeping fields from `self` where `overrides` leaves them unset.

## FocusRingTokens

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FocusRingTokens;` | **Crate:** `elg-ui`
- **Summary:** Resolved focus ring tokens for the current environment.

```rust
pub struct FocusRingTokens {
    pub color: Color,
    pub width: f32,
    pub offset: f32,
    pub corner_radius: f32,
}
```

**Fields:**
- `color: Color`
- `width: f32`
- `offset: f32`
- `corner_radius: f32`

## FocusRole

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::FocusRole;` | **Crate:** `elg-ui`
- **Summary:** What an element does for keyboard focus.

```rust
pub enum FocusRole {
    Plain,
    Scope,
    Blocks,
    KeepsOnPress,
}
```

**Variants:**
- `Plain`: It is a stop of its own when its handler says it is focusable.
- `Scope`: A view that tracks whether focus is inside it: a stop of its own only when nothing inside it is focusable.
- `Blocks`: The view and everything inside it are out of keyboard focus.
- `KeepsOnPress`: A press on the view or inside it leaves focus where it is, though Tab comes to what is in it: for what is about the view with focus, such as a menu bar.

## FocusScopeOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FocusScopeOptions;` | **Crate:** `elg-ui`
- **Summary:** Configuration for FocusExt::focus_scope_with.

```rust
pub struct FocusScopeOptions {
    pub trap: Prop<bool>,
    pub auto_focus: bool,
    pub restore_focus: bool,
    pub handle: Option<FocusHandle>,
}
```

**Fields:**
- `trap: Prop<bool>`: Whether Tab / Shift+Tab traversal is trapped inside this scope.
- `auto_focus: bool`: Whether mounting or activating the scope moves focus inside it when focus is outside.
- `restore_focus: bool`: Whether unmounting or deactivating the scope restores focus to where it was previously.
- `handle: Option<FocusHandle>`: Optional handle to bind to this scope for programmatic traversal and restoration.

**Methods:**
- `pub fn new() -> Self`
- `pub fn trap(self, trap: impl IntoProp<bool>) -> Self` - Whether Tab / Shift+Tab traversal is trapped inside this scope.
- `pub fn auto_focus(self, auto_focus: bool) -> Self` - Whether mounting or activating the scope moves focus inside it when focus is outside.
- `pub fn restore_focus(self, restore_focus: bool) -> Self` - Whether unmounting or deactivating the scope restores focus to where it was before.
- `pub fn handle(self, handle: FocusHandle) -> Self` - Binds `handle` to this scope so callers can traverse or restore focus programmatically.

## FocusTrapOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::FocusTrapOptions;` | **Crate:** `elg-ui`
- **Summary:** Configuration for FocusExt::focus_trap_with.

```rust
pub struct FocusTrapOptions {
    pub auto_focus: bool,
    pub restore_focus: bool,
    pub handle: Option<FocusHandle>,
}
```

**Fields:**
- `auto_focus: bool`: Whether activating the trap moves focus inside it when focus is outside (default `true`).
- `restore_focus: bool`: Whether deactivating or unmounting the trap restores previous focus (default `true`).
- `handle: Option<FocusHandle>`: Optional handle to bind to this trap scope for programmatic traversal and restoration.

**Methods:**
- `pub fn new() -> Self`
- `pub fn auto_focus(self, auto_focus: bool) -> Self` - Whether activating the trap moves focus inside it when focus is outside.
- `pub fn restore_focus(self, restore_focus: bool) -> Self` - Whether deactivating or unmounting the trap restores previous focus.
- `pub fn handle(self, handle: FocusHandle) -> Self` - Binds `handle` to this trap scope so callers can traverse or restore focus programmatically.

## Gesture

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::Gesture;` | **Crate:** `elg-ui`
- **Summary:** What a view recognizes in the way its events come.

```rust
pub trait Gesture: 'static
```

**Methods:**
- `fn handler(&self, options: GestureOptions) -> Rc<RefCell<dyn EventHandler>>` - The handler that recognizes it, for one mount of a view.

## GestureOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::GestureOptions;` | **Crate:** `elg-ui`

```rust
pub struct GestureOptions {
    pub priority: GesturePriority,
    pub simultaneous: bool,
}
```

**Fields:**
- `priority: GesturePriority`
- `simultaneous: bool`: Recognizes alongside whatever has the press, without taking it, and is not cancelled when the others recognize.

**Methods:**
- `pub fn priority(self, priority: impl Into<GesturePriority>) -> Self`
- `pub fn simultaneous(self, simultaneous: bool) -> Self`

## GesturePhase

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::GesturePhase;` | **Crate:** `elg-platform`
- **Summary:** Where a gesture that comes in steps is.

```rust
pub enum GesturePhase {
    None,
    Began,
    Changed,
    Ended,
    Cancelled,
}
```

**Variants:**
- `None`: A plain event, that is not a step of a gesture.
- `Began`
- `Changed`
- `Ended`
- `Cancelled`

## GesturePriority

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::GesturePriority;` | **Crate:** `elg-ui`
- **Summary:** How a gesture competes with others for a press.

```rust
pub enum GesturePriority {
    Normal,
    High,
}
```

**Variants:**
- `Normal`: The innermost gesture that recognizes the press takes it.
- `High`: Offered the press before the gestures inside its view, and may take it from controls that keep their presses.

## GestureRecognizer

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::GestureRecognizer;` | **Crate:** `elg-ui`
- **Summary:** A pointer gesture: it watches presses on its view without taking them, until it recognizes one and takes it over.

```rust
pub trait GestureRecognizer
```

**Methods:**
- `fn observe(&mut self, event: &PointerEvent, frame: Rect) -> bool` - The press's down, moves and up, in the coordinates of the window with the frame of the view. True takes the press over.
- `fn deadline(&self) -> Option<f64>` - When it wants `expire`, on the clock of `elg_core::seconds_now`.
- `fn expire(&mut self) -> bool` - The deadline passed. True takes the press over.
- `fn reset(&mut self)` - The press ended without this taking it, or something else took it.
- `fn options(&self) -> GestureOptions`

## Handler

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Handler;` | **Crate:** `elg-ui`
- **Summary:** The handler that an EventModifier makes for one mounted view.

```rust
pub struct Handler(/* private */);
```

**Methods:**
- `pub fn new(handler: impl EventHandler + 'static) -> Self`

## HistoryBackend

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::HistoryBackend;` | **Crate:** `elg-platform`
- **Summary:** Platform history backend consumed by the UI router.

```rust
pub trait HistoryBackend
```

**Methods:**
- `fn current(&self) -> String` - Returns the current application-relative URL (always starting with `/`).
- `fn push(&self, url: &str)` - Pushes a new entry onto the history stack, discarding any forward entries.
- `fn replace(&self, url: &str)` - Replaces the current entry in place without adding a history step.
- `fn back(&self) -> bool` - Steps backward one entry if possible. Returns `true` if a step occurred or was initiated.
- `fn forward(&self) -> bool` - Steps forward one entry if possible. Returns `true` if a step occurred or was initiated.
- `fn can_go_back(&self) -> bool` - Whether stepping backward is currently possible.
- `fn can_go_forward(&self) -> bool` - Whether stepping forward is currently possible.
- `fn peek_back(&self) -> Option<String>` - Returns the URL that `back` would navigate to if known synchronously.
- `fn peek_forward(&self) -> Option<String>` - Returns the URL that `forward` would navigate to if known synchronously.
- `fn external_url(&self, app_url: &str) -> String` - Formats an application-relative URL into its external URL (including `base_path` or `#` prefix in hash mode) for links, accessibility metadata, and opening in a new tab.
- `fn subscribe(&self, listener: HistoryListener) -> HistorySubscription` - Subscribes to external history events (such as browser `popstate` / `hashchange` or deep links). Dropping the returned `HistorySubscription` unsubscribes.

## HistoryDirection

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::HistoryDirection;` | **Crate:** `elg-platform`
- **Summary:** Direction of a history transition reported by a HistoryBackend.

```rust
pub enum HistoryDirection {
    Forward,
    Back,
    Replace,
}
```

**Variants:**
- `Forward`: Pushed a new entry or stepped forward in history.
- `Back`: Stepped backward in history.
- `Replace`: Replaced the current entry in place.

## HistoryEvent

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::HistoryEvent;` | **Crate:** `elg-platform`
- **Summary:** An external history navigation (for example browser Back/Forward popstate or an OS deep link).

```rust
pub struct HistoryEvent {
    pub url: String,
    pub direction: HistoryDirection,
}
```

**Fields:**
- `url: String`
- `direction: HistoryDirection`

## HistoryMode

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::HistoryMode;` | **Crate:** `elg-platform`
- **Summary:** How URLs are represented in the browser address bar on the Web and formatted for external links.

```rust
pub enum HistoryMode {
    Path { base_path: String },
    Hash,
}
```

**Variants:**
- `Path { base_path: String }`: Clean URL paths (for example `/channels/general?q=hi#top`), optionally rooted under `base_path` (for example `"/app"`).
- `Hash`: Hash-based URLs (`#/channels/general?q=hi`) for static hosts without SPA fallback.

**Methods:**
- `pub fn path() -> Self` - Clean path mode rooted at `/`.
- `pub fn with_base_path(base_path: impl Into<String>) -> Self` - Clean path mode rooted under `base_path` (normalized to a leading `/` with no trailing `/`, or empty when rooted at `/`).
- `pub fn hash() -> Self` - Hash mode (`#/...`).
- `pub fn to_external(&self, app_url: &str) -> String` - Converts an application-relative URL (such as `/settings?tab=1`) into the external URL written to the browser address bar or exposed on links.
- `pub fn from_external(&self, pathname: &str, search: &str, hash: &str) -> String` - Converts browser `location.pathname`, `location.search`, and `location.hash` into an application-relative URL always starting with `/`.

## HistorySubscription

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::HistorySubscription;` | **Crate:** `elg-platform`
- **Summary:** RAII subscription returned by HistoryBackend::subscribe.

```rust
pub struct HistorySubscription { /* private fields */ }
```

**Methods:**
- `pub fn new(unsubscribe: impl FnOnce() + 'static) -> Self`
- `pub fn empty() -> Self` - A no-op subscription that holds nothing.

## HoverDelay

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::HoverDelay;` | **Crate:** `elg-ui`
- **Summary:** How long the pointer must rest on a view before it counts as hovered, and how long after it left before it stops counting, in seconds.

```rust
pub struct HoverDelay {
    pub enter: f64,
    pub exit: f64,
}
```

**Fields:**
- `enter: f64`
- `exit: f64`

**Methods:**
- `pub fn enter(self, seconds: f64) -> Self` - Seconds the pointer rests before hovering starts.
- `pub fn exit(self, seconds: f64) -> Self` - Seconds it lingers before hovering ends.

## KeyBinding

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::KeyBinding;` | **Crate:** `elg-ui`
- **Summary:** The keys of a command.

```rust
pub struct KeyBinding { /* private fields */ }
```

**Methods:**
- `pub fn new(keys: impl Into<KeySequence>, command: impl Into<Rc<str>>) -> Self`
- `pub fn nothing(keys: impl Into<KeySequence>) -> Self` - Takes the keys away from the bindings that came before, there and in what is around: they are for no command.
- `pub fn context(self, context: KeyContext) -> Self` - Where the keys are for the command. Without it that is everywhere.
- `pub fn repeats(self, repeats: bool) -> Self` - Whether the command runs again and again while the keys are held down.
- `pub fn before_views(self, before: bool) -> Self` - Whether the command has its turn before the views have the key, as for a list of suggestions beside a text that uses the arrow keys itself.
- `pub fn keys(&self) -> &KeySequence`
- `pub fn command(&self) -> Option<&str>` - The command, or none if this takes the keys away.

## KeyboardShortcut

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::KeyboardShortcut;` | **Crate:** `elg-ui`
- **Summary:** A key with the modifiers held for it.

```rust
pub struct KeyboardShortcut {
    pub key: Key,
    pub modifiers: Modifiers,
}
```

**Fields:**
- `key: Key`
- `modifiers: Modifiers`

**Methods:**
- `pub fn primary(key: Key) -> Self` - The key with the modifier that shortcuts are made with: Command on macOS, Control elsewhere.

## KeyContext

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::KeyContext;` | **Crate:** `elg-ui`
- **Summary:** Where a binding is for its command: by the words that the views around the one with focus have, which key_context gives them.

```rust
pub struct KeyContext(/* private */);
```

## KeyEvent

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::KeyEvent;` | **Crate:** `elg-ui`

```rust
pub struct KeyEvent {
    pub kind: KeyKind,
    pub key: Key,
    pub modifiers: Modifiers,
    pub repeat: bool,
}
```

**Fields:**
- `kind: KeyKind`
- `key: Key`
- `modifiers: Modifiers`
- `repeat: bool`: The system repeats the key that is held.

**Methods:**
- `pub fn new(kind: KeyKind, key: Key) -> Self`

## KeyframeAnimatorOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::KeyframeAnimatorOptions;` | **Crate:** `elg-ui`
- **Summary:** Playback and anchor options for KeyframeAnimatorExt.

```rust
pub struct KeyframeAnimatorOptions {
    pub playback: KeyframePlayback,
    pub anchor: UnitPoint,
}
```

**Fields:**
- `playback: KeyframePlayback`
- `anchor: UnitPoint`

**Methods:**
- `pub fn repeating(self, repeating: bool) -> Self` - Plays forever when `true`, or once when `false`.
- `pub fn repeat_count(self, count: i32) -> Self` - Plays `count` times (at least once).
- `pub fn autoreverses(self, autoreverses: bool) -> Self` - Runs backwards on every second play when `true`.
- `pub fn delay(self, seconds: impl Number) -> Self` - Waits `seconds` before playback begins.
- `pub fn anchor(self, anchor: impl Into<UnitPoint>) -> Self` - Anchor point for scale, rotation, and skew (defaults to `UnitPoint::CENTER`).

## KeyframeTrack

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::KeyframeTrack;` | **Crate:** `elg-ui`
- **Summary:** Builder for a single property track inside a KeyframeTimeline, usable in both plain Rust and elg!:
- **`elg!` DSL:** `KeyframeTrack(impl Into<KeyframeProperty>)`, `KeyframeTrack { children... }`

```rust
pub struct KeyframeTrack { /* private fields */ }
```

**Methods:**
- `pub fn new(property: impl Into<KeyframeProperty>) -> Self` - Starts a track animating `property`.
- `pub fn initial(self, value: impl Number) -> Self` - Sets an explicit initial value at `t = 0`, overriding the property's neutral default.
- `pub fn segment(self, segment: impl Into<KeyframeSegment<f32>>) -> Self` - Appends a single keyframe segment.
- `pub fn keyframes(self, views: impl IntoIterator<Item = View>) -> Self` - Appends keyframes built as views inside an `elg!` block.
- `pub fn into_track(self) -> PropertyTrack` - Unwraps the underlying `PropertyTrack`.

## KeyKind

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::KeyKind;` | **Crate:** `elg-ui`

```rust
pub enum KeyKind {
    Down,
    Up,
}
```

**Variants:**
- `Down`
- `Up`

## Keymap

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Keymap;` | **Crate:** `elg-ui`
- **Summary:** Which keys do what in an app.

```rust
pub struct Keymap(/* private */);
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn set_defaults(&self, bindings: Vec<KeyBinding>) -> &Self` - Sets the bindings that the app comes with, in place of those it had.
- `pub fn set_own(&self, bindings: Vec<KeyBinding>) -> &Self` - Sets the bindings that a person made, which win over those that the app comes with.
- `pub fn keys_of(&self, command: &str) -> Vec<KeySequence>` - The keys that a command has, to show them: those that a person gave it come first, and then those that the app comes with and that were not given to something else. It is a tracked read.

## KeymapError

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::KeymapError;` | **Crate:** `elg-ui`
- **Summary:** What is wrong with the text of keys or of a context.

```rust
pub struct KeymapError(/* private */);
```

## KeySequence

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::KeySequence;` | **Crate:** `elg-ui`
- **Summary:** One key with its modifiers, or several of them that are pressed one after the other.

```rust
pub struct KeySequence(/* private */);
```

**Methods:**
- `pub fn keys(&self) -> &[KeyboardShortcut]` - The keys, in the order that they are pressed in.
- `pub fn text(&self) -> String` - The keys as they are shown to people, as in a menu: `Ctrl+K Ctrl+S`, or `⌘K ⌘S` with Apple's keys.

## KeyTaken

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::KeyTaken;` | **Crate:** `elg-ui`
- **Summary:** Who took a key.

```rust
pub enum KeyTaken {
    ByView,
    ByShortcut,
    ByApp,
}
```

**Variants:**
- `ByView`: A view, or nothing at all.
- `ByShortcut`: A shortcut that is for something in the window.
- `ByApp`: The app, or a shortcut that is for what is around the window: a menu that was open is not what one is about any more.

## LinearKeyframe

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::LinearKeyframe;` | **Crate:** `elg-ui`
- **Summary:** A linear keyframe moving to target over duration seconds.
- **`elg!` DSL:** `LinearKeyframe(impl Number)`, `LinearKeyframe(impl Number, impl Number)`

```rust
pub struct LinearKeyframe { /* private fields */ }
```

**Methods:**
- `pub fn new(target: impl Number, duration: impl Number) -> Self` - Creates a linear keyframe moving to `target` over `duration` seconds.
- `pub fn duration(self, seconds: impl Number) -> Self` - Sets the duration in seconds (for `LinearKeyframe(target, duration: 0.2)` in `elg!`).

## LiveRegion

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::LiveRegion;` | **Crate:** `elg-platform`
- **Summary:** How changes to a node or its descendants are announced by a screen reader without moving focus.

```rust
pub enum LiveRegion {
    Off,
    Polite,
    Assertive,
}
```

**Variants:**
- `Off`: Changes are not announced automatically.
- `Polite`: Changes are announced when the screen reader is idle.
- `Assertive`: Changes are announced immediately, interrupting current speech.

## LongPressGesture

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::LongPressGesture;` | **Crate:** `elg-ui`
- **Summary:** Holding a press still.

```rust
pub struct LongPressGesture { /* private fields */ }
```

**Methods:**
- `pub fn new(action: impl FnMut() + 'static) -> Self` - Runs `action` when the press has been held for half a second.
- `pub fn with_options(action: impl FnMut() + 'static, options: LongPressOptions) -> Self`

## LongPressOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::LongPressOptions;` | **Crate:** `elg-ui`
- **Summary:** How long a long press is held, and what may happen meanwhile.

```rust
pub struct LongPressOptions {
    pub duration: f64,
    pub maximum_distance: f32,
    pub button: PointerButton,
    pub pressing: Option<Rc<dyn Fn(bool)>>,
}
```

**Fields:**
- `duration: f64`: Seconds held.
- `maximum_distance: f32`: How far the pointer may wander, in points, before the press stops counting.
- `button: PointerButton`
- `pressing: Option<Rc<dyn Fn(bool)>>`: Told true when a press that could become the long press goes down, and false when it lifts, moves away or is taken by something else: for a highlight while it is held.

## MagnifyEvent

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MagnifyEvent;` | **Crate:** `elg-ui`
- **Summary:** A pinch.

```rust
pub struct MagnifyEvent {
    pub location: Point,
    pub scale: f32,
    pub delta: f32,
    pub phase: GesturePhase,
}
```

**Fields:**
- `location: Point`
- `scale: f32`: Since the gesture began: 2 is twice as big.
- `delta: f32`: Since the last event, as a factor.
- `phase: GesturePhase`

## MagnifyGesture

- **Kind:** `type` | **Import:** `use eleganceui::prelude::MagnifyGesture;` | **Crate:** `elg-ui`

```rust
pub type MagnifyGesture = PhasedGesture<MagnifyEvent>;
```

## match_shortcut

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::match_shortcut;` | **Crate:** `elg-ui`
- **Summary:** The id of the first item with an action that shortcut is the shortcut of; 0 for none.

```rust
pub fn match_shortcut(menus: &[MenuItemShown], shortcut: &KeyboardShortcut) -> u32
```

## MemoryHistory

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MemoryHistory;` | **Crate:** `elg-platform`
- **Summary:** In-memory HistoryBackend used on Desktop and in headless unit/integration tests.

```rust
pub struct MemoryHistory { /* private fields */ }
```

**Methods:**
- `pub fn new(initial_url: impl Into<String>) -> Self` - Creates an in-memory history seeded with `initial_url` in `HistoryMode::Path` mode.
- `pub fn with_mode(initial_url: impl Into<String>, mode: HistoryMode) -> Self` - Creates an in-memory history seeded with `initial_url` and `mode`.
- `pub fn entries(&self) -> Vec<String>` - Returns a snapshot of all entries currently in the history stack.
- `pub fn index(&self) -> usize` - Returns the index of the active entry within `entries`.
- `pub fn mode(&self) -> HistoryMode` - Returns the active `HistoryMode`.
- `pub fn simulate_external(&self, url: impl Into<String>, direction: HistoryDirection)` - Simulates an external navigation (such as browser `popstate` or an OS deep link) and notifies all active subscribers.

## Modifiers

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::Modifiers;` | **Crate:** `elg-platform`
- **Summary:** Which of the keys that change what other keys mean are held.

```rust
pub struct Modifiers {
    pub shift: bool,
    pub control: bool,
    pub alt: bool,
    pub super_key: bool,
}
```

**Fields:**
- `shift: bool`
- `control: bool`
- `alt: bool`
- `super_key: bool`: Command on macOS, the Windows key elsewhere.

## MonitorInfo

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MonitorInfo;` | **Crate:** `elg-platform`
- **Summary:** Information about a physical or logical display monitor.

```rust
pub struct MonitorInfo {
    pub name: Option<String>,
    pub bounds: Rect,
    pub work_area: Rect,
    pub scale_factor: f32,
    pub refresh_rate_millihertz: Option<u32>,
    pub is_primary: bool,
}
```

**Fields:**
- `name: Option<String>`: Human-readable display name reported by the system, if available.
- `bounds: Rect`: Full bounds of the display in logical desktop coordinates.
- `work_area: Rect`: Usable work area in logical desktop coordinates (excluding taskbars, docks, and menu bars where the system reports them; equals `bounds` otherwise).
- `scale_factor: f32`: Pixels per logical point on this monitor.
- `refresh_rate_millihertz: Option<u32>`: Refresh rate in thousandths of a hertz (for example `60_000` for 60 Hz), if known.
- `is_primary: bool`: Whether this is the system's primary display.

**Methods:**
- `pub fn position(&self) -> Point` - Top-left position of the monitor in logical desktop coordinates.
- `pub fn size(&self) -> Size` - Logical width and height of the monitor in points.

## MoveKeyframe

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::MoveKeyframe;` | **Crate:** `elg-ui`
- **Summary:** An instant zero-duration jump to target.
- **`elg!` DSL:** `MoveKeyframe(impl Number)`

```rust
pub struct MoveKeyframe { /* private fields */ }
```

**Methods:**
- `pub fn new(target: impl Number) -> Self` - Creates an instant jump to `target`.

## open_path

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::open_path;` | **Crate:** `elg-platform`
- **Summary:** Opens path with the system's default application.

```rust
pub fn open_path(path: impl AsRef<Path>) -> Result<(), Error>
```

## open_url

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::open_url;` | **Crate:** `elg-platform`
- **Summary:** Opens url in the system's default browser or handler (or a new browser tab on the web).

```rust
pub fn open_url(url: &str) -> Result<(), Error>
```

## perform_access_request

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::perform_access_request;` | **Crate:** `elg-ui`
- **Summary:** Does what a screen reader asked of a node of tree, which was built from the elements under root.

```rust
pub fn perform_access_request(
    elements: &TreeRef,
    root: ElementId,
    focus: &FocusManager,
    tree: &AccessTree,
    target: u64,
    action: &AccessibilityAction,
) -> bool
```

## PhasedGesture

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PhasedGesture;` | **Crate:** `elg-ui`
- **Summary:** A pinch or twist, which comes in phases.

```rust
pub struct PhasedGesture<E> { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self`
- `pub fn on_began(self, action: impl FnMut(&E) + 'static) -> Self`
- `pub fn on_changed(self, action: impl FnMut(&E) + 'static) -> Self`
- `pub fn on_ended(self, action: impl FnMut(&E) + 'static) -> Self`
- `pub fn on_cancelled(self, action: impl FnMut() + 'static) -> Self`

## PointerButton

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::PointerButton;` | **Crate:** `elg-platform`

```rust
pub enum PointerButton {
    Left,
    Middle,
    Right,
    Back,
    Forward,
    Other,
}
```

**Variants:**
- `Left`
- `Middle`
- `Right`
- `Back`
- `Forward`
- `Other`

## PointerEvent

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::PointerEvent;` | **Crate:** `elg-ui`
- **Summary:** A pointer event.

```rust
pub struct PointerEvent {
    pub kind: PointerKind,
    pub location: Point,
    pub button: PointerButton,
    pub click_count: u32,
    pub modifiers: Modifiers,
    pub window_location: Point,
    pub source: PointerSource,
}
```

**Fields:**
- `kind: PointerKind`
- `location: Point`
- `button: PointerButton`: The button that went down or up.
- `click_count: u32`: 2 for the second click of a double click, and so on.
- `modifiers: Modifiers`
- `window_location: Point`: Always in the window's coordinates.
- `source: PointerSource`: What kind of pointing device produced this event.

**Methods:**
- `pub fn new(kind: PointerKind, location: Point) -> Self` - An event at `location` of the left button, for a single click.

## PointerKind

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::PointerKind;` | **Crate:** `elg-ui`

```rust
pub enum PointerKind {
    Down,
    Up,
    Move,
    Cancel,
    Hover,
}
```

**Variants:**
- `Down`
- `Up`
- `Move`: Only sent to the handler that captured the pointer.
- `Cancel`: The press is over without a release: whatever it began is given up.
- `Hover`: The pointer moved over the view while nothing had it captured.

## PointerSource

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::PointerSource;` | **Crate:** `elg-platform`
- **Summary:** What kind of pointing device produced a pointer event.

```rust
pub enum PointerSource {
    Mouse,
    Touch,
    Pen,
}
```

**Variants:**
- `Mouse`
- `Touch`
- `Pen`

## PointerStyle

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::PointerStyle;` | **Crate:** `elg-ui`
- **Summary:** The shape of the mouse pointer over a view.

```rust
pub enum PointerStyle {
    Automatic,
    Arrow,
    Pointer,
    Text,
    Crosshair,
    Move,
    Wait,
    Progress,
    ResizeHorizontal,
    ResizeVertical,
    ResizeNwse,
    ResizeNesw,
    NotAllowed,
}
```

**Variants:**
- `Automatic`: No style of its own: the views around it decide.
- `Arrow`
- `Pointer`: A hand, over what can be clicked.
- `Text`: The I-beam, over text to select or edit.
- `Crosshair`
- `Move`
- `Wait`: Busy: nothing can be done until it is over.
- `Progress`: Busy, but input still works.
- `ResizeHorizontal`
- `ResizeVertical`
- `ResizeNwse`: The corners from the top left to the bottom right.
- `ResizeNesw`: The corners from the top right to the bottom left.
- `NotAllowed`

## reveal_in_file_manager

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::reveal_in_file_manager;` | **Crate:** `elg-platform`
- **Summary:** Reveals path in the system file manager (Finder on macOS, Explorer on Windows, or the desktop file manager on Linux).

```rust
pub fn reveal_in_file_manager(path: impl AsRef<Path>) -> Result<(), Error>
```

## RotateEvent

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::RotateEvent;` | **Crate:** `elg-ui`
- **Summary:** A twist of two fingers.

```rust
pub struct RotateEvent {
    pub location: Point,
    pub degrees: f32,
    pub delta: f32,
    pub phase: GesturePhase,
}
```

**Fields:**
- `location: Point`
- `degrees: f32`: Since the gesture began, clockwise.
- `delta: f32`: Since the last event.
- `phase: GesturePhase`

## RotateGesture

- **Kind:** `type` | **Import:** `use eleganceui::prelude::RotateGesture;` | **Crate:** `elg-ui`

```rust
pub type RotateGesture = PhasedGesture<RotateEvent>;
```

## SavedFocus

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::SavedFocus;` | **Crate:** `elg-ui`
- **Summary:** Where the focus of a window was at some moment, to give it back: see FocusManager::save.

```rust
pub struct SavedFocus { /* private fields */ }
```

## ScrollEvent

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ScrollEvent;` | **Crate:** `elg-ui`
- **Summary:** A scroll of the wheel or a touch pad.

```rust
pub struct ScrollEvent {
    pub location: Point,
    pub window_location: Point,
    pub dx: f32,
    pub dy: f32,
    pub precise: bool,
    pub modifiers: Modifiers,
    pub phase: GesturePhase,
    pub momentum: bool,
    pub time: f64,
}
```

**Fields:**
- `location: Point`
- `window_location: Point`
- `dx: f32`
- `dy: f32`
- `precise: bool`: Fine distances, as a touch pad gives, and not those of the notches of a wheel.
- `modifiers: Modifiers`
- `phase: GesturePhase`
- `momentum: bool`: The coasting that follows a touch pad gesture.
- `time: f64`: When it happened, on the clock of `elg_core::seconds_now`; 0 if unknown.

**Methods:**
- `pub fn new(location: Point, dx: f32, dy: f32) -> Self`

## Selection

- **Kind:** `trait` | **Import:** `use eleganceui::prelude::Selection;` | **Crate:** `elg-ui`
- **Summary:** What holds which rows are selected: the key of one row or none, or a set of keys.

```rust
pub trait Selection: Clone + 'static
```

**Methods:**
- `fn keys(&self) -> Vec<Self::Key>` - The keys that are selected. A tracked read.
- `fn set_keys(&self, keys: Vec<Self::Key>)` - Makes `keys` the selection; with one row, the first.

## SelectionOptions

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::SelectionOptions;` | **Crate:** `elg-ui`
- **Summary:** What a selection does besides selecting.

```rust
pub struct SelectionOptions<K> { /* private fields */ }
```

**Methods:**
- `pub fn on_activate(self, on_activate: impl FnMut(&K) + 'static) -> Self` - Called with the key of the row that Enter or a double click activates.
- `pub fn row_style(self, style: impl RowStyle) -> Self` - Overrides the style of rows in this selection.
- `pub fn controller(self, controller: SelectionController) -> Self` - Connects this selectable stack to `controller` so a `TextField` or `TextArea` can drive its selection and activation while keeping focus.

## SelectionSlot

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::SelectionSlot;` | **Crate:** `elg-ui`
- **Summary:** Which text of a window is selected.

```rust
pub struct SelectionSlot { /* private fields */ }
```

**Methods:**
- `pub fn selected(&self) -> Option<ElementId>` - The text that is selected, if it is still in the tree.
- `pub fn clear(&self) -> bool` - Clears the selection of the selected text. Returns whether there was one.
- `pub fn copy_text(&self) -> Option<String>` - The text that is selected, as it would be copied: none when the window has no selected text that is still there, or its selection is empty.
- `pub fn select_all(&self) -> bool` - Selects all of the selected text, if the window has one. Returns whether it has.

## shortcut_text

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::shortcut_text;` | **Crate:** `elg-ui`
- **Summary:** A shortcut as it is written next to an item: Ctrl+Shift+Z, and ⇧⌘Z with Apple's keys (a page in a browser on a Mac: macOS shows its menus itself).

```rust
pub fn shortcut_text(shortcut: &KeyboardShortcut) -> String
```

## SpringKeyframe

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::SpringKeyframe;` | **Crate:** `elg-ui`
- **Summary:** A spring-driven keyframe moving toward target over duration seconds with velocity continuity.
- **`elg!` DSL:** `SpringKeyframe(impl Number)`, `SpringKeyframe(impl Number, impl Number)`

```rust
pub struct SpringKeyframe { /* private fields */ }
```

**Methods:**
- `pub fn new(target: impl Number, duration: impl Number) -> Self` - Creates a spring keyframe moving toward `target` over `duration` seconds with `Spring::smooth()`.
- `pub fn duration(self, seconds: impl Number) -> Self` - Sets the duration in seconds (for `SpringKeyframe(target, duration: 0.4, spring: .bouncy)`).
- `pub fn spring(self, spring: impl Into<Spring>) -> Self` - Sets the spring parameters (for example `.smooth`, `.snappy`, or `.bouncy` in `elg!`).

## standard_shortcut

- **Kind:** `fn` | **Import:** `use eleganceui::prelude::standard_shortcut;` | **Crate:** `elg-ui`
- **Summary:** The shortcut that a role has where the item has none of its own.

```rust
pub fn standard_shortcut(role: MenuRole) -> Option<KeyboardShortcut>
```

## TextInputEvent

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::TextInputEvent;` | **Crate:** `elg-ui`

```rust
pub enum TextInputEvent {
    Commit(String),
    Composition { text: String, cursor: usize },
}
```

**Variants:**
- `Commit(String)`: Text to insert.
- `Composition { text: String, cursor: usize }`: The input method's text in progress, which replaces the previous one; empty ends it. The cursor is in bytes into the text.

## ToggleState

- **Kind:** `enum` | **Import:** `use eleganceui::prelude::ToggleState;` | **Crate:** `elg-platform`
- **Summary:** The state of a toggle or a check box.

```rust
pub enum ToggleState {
    Off,
    On,
    Mixed,
}
```

**Variants:**
- `Off`
- `On`
- `Mixed`

## TwoFingerDoubleTapGesture

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::TwoFingerDoubleTapGesture;` | **Crate:** `elg-ui`
- **Summary:** Two fingers tapping twice, which usually zooms to fit.

```rust
pub struct TwoFingerDoubleTapGesture { /* private fields */ }
```

**Methods:**
- `pub fn new(action: impl FnMut(Point) + 'static) -> Self`

## ValueKeyframeAnimator

- **Kind:** `struct` | **Import:** `use eleganceui::prelude::ValueKeyframeAnimator;` | **Crate:** `elg-ui`
- **Summary:** Drives a ValueTimeline<T> on the frame clock and hands the continuously interpolated value as a reactive Signal<T> to its content closure.
- **`elg!` DSL:** `ValueKeyframeAnimator(ValueTimeline<T>)`

```rust
pub struct ValueKeyframeAnimator<T: Interpolate + PartialEq + 'static> { /* private fields */ }
```

**Methods:**
- `pub fn new<V: IntoView>( timeline: ValueTimeline<T>, content: impl Fn(Signal<T>) -> V + 'static, ) -> Self` - Creates an animator that plays `timeline` once on mount (matching `KeyframeAnimator`).
- `pub fn repeating(self, repeating: bool) -> Self` - Plays forever when `true`, or once when `false`.
- `pub fn repeat_count(self, count: i32) -> Self` - Plays `count` times (at least once).
- `pub fn autoreverses(self, autoreverses: bool) -> Self` - Runs backwards on every second play when `true`.
- `pub fn delay(self, seconds: impl Number) -> Self` - Waits `seconds` before playback begins.
- `pub fn paused(self, paused: impl IntoProp<bool>) -> Self` - Pauses playback while `paused` is `true` (zero idle wakeups while paused).
- `pub fn active(self, active: impl IntoProp<bool>) -> Self` - Plays `timeline` while `active` is `true` and resets to its initial value when `false`.
- `pub fn trigger(self, trigger: impl AnimationValue + Clone) -> Self` - Stays idle at the initial value until `trigger` changes, then replays `timeline`.
- `pub fn reduced_motion(self, policy: impl Into<ReducedMotionPolicy>) -> Self` - Sets how this animator responds when `ReducedMotionKey` is enabled.
