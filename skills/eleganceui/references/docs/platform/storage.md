# Storage, Secrets & Databases

> Give your app an id and save settings, session values, secrets, cookies, and database records with the same code on Windows, macOS, Linux, and the web.

`eleganceui::storage` keeps what your app saves. You write the same code on every platform, and each value goes where that system keeps such things: preferences, a keychain, a database file, or the browser's own storage.

| Call | Use it for | How long it lasts |
| --- | --- | --- |
| [`storage::kv()`](#settings-with-storagekv) | Settings and other small values | Until the app or the user removes it |
| [`storage::session()`](#settings-with-storagekv) | Values of the running app, such as a draft | Until the app quits. In a browser, as long as the tab, reloads included |
| [`storage::secure()`](#secrets-with-storagesecure) | Tokens, passwords, and keys | Until the app or the user removes it. [Browsers](#secrets-in-a-browser) end it sooner |
| [`storage::database`](#databases) | Many records, found by more than one key | Until the app or the user removes it |
| [`storage::web::cookies()`](#cookies-on-the-web) | What a web page shares with its server | As long as the cookie says |

## Give Your App an Id

Everything except cookies is saved under the id of your app. Set it with `App::id` before you use the storage:

```rust
use eleganceui::prelude::*;
use eleganceui::storage;

fn main() -> Result<std::process::ExitCode, Error> {
    let app = App::new();

    app.id("com.example.notes");

    // Saved values can be read before the app runs.
    let width = storage::kv().get("window.width")?.unwrap_or(800);

    app.window(WindowDesc::new("Notes").size(width, 600), Notes);
    app.run()
}
```

An id is in reverse-DNS form: two or more parts with dots between them, made of ASCII letters, digits, `-`, and `_`. Ids that differ only in upper and lower case are the same id, but spell it the same way in every version: on a Mac whose disk tells the two apart, settings may not be found under another spelling. For an app in a macOS bundle, use the bundle identifier.

> **WARNING: Keep the id for good**
> Under another id your app no longer finds what it saved. The name of the executable does not matter, so you can rename that freely. Two apps with different ids never see each other's values, even when one website serves both.

An app without an id runs, but every use of the storage returns an `ErrorKind::Usage` error. If the id is not a valid one, `App::run` returns that error too.

## On Another Thread & Without a Window (`Storage`)

The free functions (`storage::kv()`, `storage::session()`, `storage::secure()`, `storage::database::database`) save for the app on the UI thread. Any background thread—or a program that runs no app at all, such as a service or CLI tool—uses a `Storage` handle:

```rust
use eleganceui::prelude::*;
use eleganceui::storage::Storage;

fn remember_the_sync() -> Result<(), Error> {
    let storage = Storage::new("com.example.notes")?;
    let other = storage.clone();

    std::thread::spawn(move || other.kv().set("last_sync", 42));

    Ok(())
}
```

`Storage` exposes `.kv()`, `.session()`, `.secure()`, and `.database(name, schema)` with the same semantics as the free functions. Two handles with the same id address the same storage, so the UI app sees what a background `Storage::new` saved and vice versa. Async calls (`secure()`, `database(...)`) return standard futures that any executor (`tokio`, `pollster::block_on`, etc.) can drive—never block the UI thread awaiting them. On the web, `Storage` works on the page thread as well.

## Storing Data in a Custom Folder

Call `.folder(path)` on a `Storage` to place an app's saved values and databases into a directory you choose instead of the OS default—useful for isolated profiles, portable copies, or temporary workspaces:

```rust
let storage = Storage::new("com.example.notes")?.folder("/tmp/try-out");

storage.kv().set("theme", "dark")?;

// Sets both the storage location and the app id (replacing App::id).
app.storage(storage);
```

Inside the custom folder, each app gets a subdirectory named after its id (`/tmp/try-out/com.example.notes/values` on macOS as well, with `database-<name>.sqlite` beside it). Session values stay scoped to that `Storage` and its clones. Secrets always remain in the OS keychain under the app id (use a distinct id to isolate secrets). On the web, where there are no filesystem folders, `kv()` and `database(...)` on a folder-backed `Storage` return an error, and an empty path is an `ErrorKind::Usage` error.

## Settings with `storage::kv()`

`storage::kv()` and `storage::session()` have the same methods. Calls are synchronous, and a value is saved when `set` returns:

```rust
use eleganceui::prelude::*;
use eleganceui::storage;

fn save_and_read() -> Result<(), Error> {
    let kv = storage::kv();

    kv.set("sidebar.width", 240.0)?;
    kv.set("theme", "dark")?;

    let width: Option<f64> = kv.get("sidebar.width")?;
    let theme = kv.get::<String>("theme")?;
    println!("{width:?} {theme:?}");

    kv.remove("theme")?;

    for key in kv.keys()? {
        println!("{key}");
    }

    // Removes every value of this app from this store.
    kv.clear()
}
```

A value is text, a `bool`, a number (`f32`, `f64`, and integers up to `i64`, but not `u64` or `usize`), or bytes. `get` returns `None` when nothing was saved under the key, and an error when the value there is of another type.

To save a type of your own, convert it to and from `storage::Value`:

```rust
use eleganceui::storage::{FromValue, Value};

#[derive(Clone, Copy, PartialEq)]
enum Density {
    Compact,
    Comfortable,
}

impl From<Density> for Value {
    fn from(density: Density) -> Self {
        match density {
            Density::Compact => "compact".into(),
            Density::Comfortable => "comfortable".into(),
        }
    }
}

impl FromValue for Density {
    fn from_value(value: Value) -> Option<Self> {
        match String::from_value(value)?.as_str() {
            "compact" => Some(Self::Compact),
            "comfortable" => Some(Self::Comfortable),
            _ => None,
        }
    }
}
```

> **TIP: Save when a value is settled**
> Each `set` writes a file or calls another program, on the UI thread. Save at the end of a drag, not at each step of it.

### When a Call Fails

Every call returns a `Result`, and none panics. A full disk or a blocked browser storage should not keep your app from running, so show the message or go on with a default:

| `ErrorKind` | When |
| --- | --- |
| `Usage` | The app has no id, the value is of another type, or the key is empty, longer than 1024 bytes, or has control characters |
| `Platform` | The storage is full, blocked, or not supported |
| `Resource` | What is saved cannot be read. It is left as it is until you call `clear()` |

### Where Values Are Kept

| Platform | `storage::kv()` | `storage::session()` |
| --- | --- | --- |
| macOS | The preferences of the app, with `storage.` before each key. `defaults read com.example.notes` shows them | Memory |
| Windows | `%APPDATA%\<id>\values` | Memory |
| Linux | `$XDG_DATA_HOME/<id>/values`, or `~/.local/share/<id>/values` | Memory |
| Web | `localStorage`, with the id before each key | `sessionStorage` |

The file on Windows and Linux holds up to 16 MiB. It is replaced as a whole, so a crash leaves either the old values or the new ones, and two running copies of your app can save at the same time.

In a browser, expect less:

- All pages of an origin share about 5 MiB of `localStorage`, and bytes take a third more than their size.
- The user can clear it at any time, or block it. Then every call returns an error.
- Safari [deletes it](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/) after seven days in which the user opened Safari but not your site.

Nothing in `kv()` or `session()` is encrypted. Passwords and tokens belong in `storage::secure()`.

## Secrets with `storage::secure()`

`storage::secure()` keeps tokens, passwords, and keys in the place each system has for them:

| Platform | Kept in |
| --- | --- |
| macOS | The Keychain, as a password with the app's id as its service |
| Windows | The Credential Manager, as `<id>/<key>`, on this machine only |
| Linux | The Secret Service: GNOME Keyring, KWallet, or KeePassXC |
| Web | A cookie, which is [weaker](#secrets-in-a-browser) |

A keychain may ask the user for a password or for permission first, so `get`, `set`, and `remove` answer later, and your app keeps running meanwhile. In a view, await them in `ctx.spawn_future` (see [Effects, Timers & Async Tasks](../state/effects-timers-and-tasks.md)):

```rust
use eleganceui::prelude::*;
use eleganceui::storage;

#[component]
fn AccountStatus() -> impl IntoView {
    let status = State::new("Checking...".to_string());

    elg! {
        Text("{status}").task(move |ctx| {
            ctx.spawn_future(async move {
                status.set(match storage::secure().get("token").await {
                    Ok(Some(_)) => "Signed in".to_string(),
                    Ok(None) => "Signed out".to_string(),
                    Err(error) => error.to_string(),
                });
            });
        })
    }
}
```

`set` takes text, or a `Secret` that you already have:

```rust
use eleganceui::storage::{self, SecretError};

async fn sign_in(token: String) -> Result<(), SecretError> {
    storage::secure().set("token", token).await
}

async fn authorization() -> Result<Option<String>, SecretError> {
    let token = storage::secure().get("token").await?;

    Ok(token.map(|token| format!("Bearer {}", token.expose())))
}
```

A call begins at once, even before you await it, and calls are carried out in their order. What you get back is a `Secret`: its `Debug` output does not show the text, only `expose()` does, and no error message contains any of it. On every platform a secret has at most 2560 bytes and its key at most 128.

Each reason for a failure is a `SecretError` of its own, and `?` turns any of them into an `Error`:

| `SecretError` | When |
| --- | --- |
| `Unavailable` | There is no keychain, such as on a Linux system without a Secret Service, or the browser takes no cookies |
| `Locked` | The keychain is locked and the user could not be asked |
| `Refused` | The user was asked and said no |
| `TooLarge` | The secret has more than 2560 bytes |
| `Failed` | Anything else, such as an app without an id |

> **INFO: Secrets are never saved in a weaker place instead**
> When there is no keychain, the call fails and your app decides what to do, such as asking the user to sign in each time.

On macOS, only the program that saved a secret can read it without the user being asked. macOS knows a program by its signature, so while you develop an unsigned app, expect the question again after each build.

### Secrets in a Browser

A browser has no keychain for a page. There a secret is a cookie with `Secure`, `SameSite=Strict`, and the prefix `__Host-`, which protects it less:

- **Any script in the page can read it.** Only a server can set an [`HttpOnly`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie) cookie, which scripts cannot read.
- **Every request to your site carries it.** Servers limit the length of all cookies together, often to 8 KB, so keep a few short ones.
- **It ends.** Chrome keeps it for 400 days at most, Safari for seven. Be ready to ask the user to sign in again.
- **It needs HTTPS.** Current versions of Chrome also take it from `http://localhost`.

If your app has a server of its own, a session in an `HttpOnly` cookie that the server sets is the better choice.

## Databases

Use `storage::database` when your app has many records, or looks for them by more than one key. It is SQLite on desktop and IndexedDB in a browser, behind one API without SQL, and the same code finds the same records in the same order on both.

It is a Cargo feature that is off by default. SQLite is compiled into your program, so desktop builds with the feature need a C compiler:

```toml
[dependencies]
eleganceui = { git = "https://github.com/EleganceUI/elegance", branch = "main", features = ["database"] }
```

A `Schema` says which tables there are and what they are searched by. Opening a database creates it if it is not there yet:

```rust
use eleganceui::storage::database::{database, Database, DatabaseError, Query, Record, Schema};

fn schema() -> Schema {
    Schema::new(|first| {
        // The table and the field that is its key.
        first.add_table("notes", "id");
        // An index of the folder, and of the date within each folder.
        first.add_index("notes", "by_folder", ["folder", "date"]);
    })
}

async fn open_notes() -> Result<Database, DatabaseError> {
    database("notes", schema()).await
}

async fn add_note(notes: &Database) -> Result<(), DatabaseError> {
    let note = Record::new()
        .with("id", 7)
        .with("folder", "inbox")
        .with("date", 1_798_416_000)
        .with("title", "Milk");

    notes.put("notes", note).await
}

async fn latest(notes: &Database) -> Result<Vec<Record>, DatabaseError> {
    notes
        .query("notes", Query::by("by_folder").at("inbox").descending().limit(20))
        .await
}
```

Every call answers later. On desktop a database has a thread of its own, and a browser reads a large answer in parts, so your app keeps drawing meanwhile. As with secrets, a call begins before you await it, and calls are carried out in their order.

Keep the `Database` for as long as you need it, for example in a `State`. A clone is the same database (including across threads), and it closes when the last clone is dropped. If another dependency in your workspace also links SQLite (`rusqlite` or `sqlx`), Elegance accepts `rusqlite` `0.39` through `0.44` so Cargo can unify on a single version (`cargo update -p rusqlite --precise 0.39.0` if needed):

```rust
#[component]
fn LatestNotes() -> impl IntoView {
    let notes = State::new(None::<Database>);
    let titles = State::new(Vec::<String>::new());
    let problem = State::new(String::new());

    elg! {
        VStack(alignment: .leading, spacing: 6) {
            ForEach(titles, id: |title| title.clone()) { title in
                Text(title)
            }
            Text("{problem}").foreground_style(.secondary)
        }
        .task(move |ctx| {
            ctx.spawn_future(async move {
                match load().await {
                    Ok((opened, found)) => {
                        notes.set(Some(opened));
                        titles.set(found);
                    }
                    Err(error) => problem.set(error.to_string()),
                }
            });
        })
    }
}

async fn load() -> Result<(Database, Vec<String>), Error> {
    let notes = open_notes().await?;
    let mut titles = Vec::new();

    for note in latest(&notes).await? {
        titles.push(note.require("title")?);
    }

    Ok((notes, titles))
}
```

### Records and Keys

A `Record` has named fields, with the same types of values as `kv()`. Records of one table need not have the same fields. Read a field with `get`, which returns `None` when it is missing, or with `require`, which makes that an error. Both return an error when the value is of another type. A record has at most 64 MiB.

To store a type of your own, write `From<Note> for Record`, which `put` accepts, and `TryFrom<Record> for Note`.

`put` replaces the record that has the same key. A record without one of the fields of an index is in the table, but not in that index.

### Building a Query

| Option | Type | Description |
| --- | --- | --- |
| `Query::all()` | `Query` | All records, in the order of the key of the table. |
| `Query::by(index)` | `&str -> Query` | All records that the index has, in its order. |
| `.at(key)` | `impl Into<Key>` | Only those with this key: .at("inbox") for the first field of an index, or .at(("inbox", 42)) for its first two. |
| `.range(keys)` | `impl RangeBounds<K>` | Only those between two keys, such as .range(10..20) or .range(("inbox", 10)..=("inbox", 20)). |
| `.descending()` | `Query` | The last of them first. |
| `.limit(count)` | `u32` | At most this many. |

`Database::get` reads one record by its key, `query` a list, and `count` only the number of records that a query would give. Keys are ordered `false`, `true`, numbers, text, bytes. Text is ordered by code points, as `str` is in Rust, so `"Z"` comes before `"a"`.

### Changing Several Records at Once

The changes of a [`Transaction`](../../reference/storage.md) happen together or not at all:

```rust
use eleganceui::storage::database::{Database, DatabaseError, Record, Transaction};

async fn publish(notes: &Database, note: Record) -> Result<(), DatabaseError> {
    let moved = Transaction::new()
        .delete("drafts", 7)
        .put("notes", note)
        .update("folders", "inbox", |folder| {
            let folder = folder.unwrap_or_else(|| Record::new().with("name", "inbox"));
            let count: i64 = folder.get("count")?.unwrap_or(0);

            Ok(Some(folder.with("count", count + 1)))
        });

    notes.commit(moved).await
}
```

`update` receives the record that is there, if any, and returns the one to keep, or `None` to remove it. If it returns an error, nothing of the transaction is done and `commit` returns that error.

A transaction is complete before it begins, so it cannot wait for anything else. Fetch from your server first, then commit.

> **WARNING: Import Transaction and Key by name**
> The prelude has other types called `Transaction` (for animations) and `Key` (for the keyboard). Import those of the database by name, as above. With `database::*` next to `prelude::*` the names are ambiguous.

### Changing the Schema Later

Add a version with `then` when your app needs another table, index, or field. A database that an earlier version of your app left behind is upgraded step by step when it is opened:

```rust
fn schema() -> Schema {
    Schema::new(|first| {
        first.add_table("notes", "id");
        first.add_index("notes", "by_folder", ["folder", "date"]);
    })
    .then(|second| {
        second.change("notes", |note| Ok(note.with("pinned", false)));
        second.add_index("notes", "by_date", ["date"]);
    })
}
```

Once people have a version, leave it as it is and add another. A version can `add_table`, `remove_table`, `add_index`, `remove_index`, and `change` every record of a table, but not its key. An upgrade is all or nothing: after an error the database is as it was before.

### When a Database Fails

| `DatabaseError` | When, and what to do |
| --- | --- |
| `Blocked` | Another tab or another copy of the app held the database for five seconds. Try again, or ask the user to close it |
| `Outdated` | A later version of the app has upgraded the database. Ask the user to reload the page or restart the app |
| `Full` | The disk is full, or the browser gives the site no more room |
| `Damaged` | The database cannot be read |
| `Failed` | Anything else: a table that is not in the schema, an app without an id, or an error from your own `update` or `change` |

In a browser, a new version of your app may open in one tab while an old one runs in another. The old tab lets go of the database by itself, and its next call returns `Outdated`.

### Where Databases Are Kept

On desktop, each database is a file called `database-<name>.sqlite` in the folder of the app, with two more files beside it while it is open:

| Platform | Folder |
| --- | --- |
| macOS | `~/Library/Application Support/<id>` |
| Windows | `%APPDATA%\<id>` |
| Linux | `$XDG_DATA_HOME/<id>`, or `~/.local/share/<id>` |

Records are stored in a format of Elegance's own, so other SQLite tools can open the file but find no fields in it. A power failure can lose the last transactions, but never leaves part of one. The file is not encrypted.

In a browser, the database is in IndexedDB as `<id>/<name>`. It holds far more than `localStorage`, but the browser can remove it: when the user clears the site's data, when the disk runs low, or in Safari after [seven days of use](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/) without a visit to your site. Keep what must not be lost on a server too.

## Cookies on the Web

Cookies are the one browser storage that a server sees too. Use them for what you share with it, such as a language or a theme, and `storage::kv()` for everything else:

```rust
use eleganceui::prelude::*;
use eleganceui::storage::web::{cookies, Cookie, SameSite};
use std::time::Duration;

fn remember(id: &str) -> Result<(), Error> {
    let month = Duration::from_secs(30 * 24 * 60 * 60);

    cookies().set(Cookie::new("theme", "dark").max_age(month))?;
    cookies().set(
        Cookie::new("__Host-id", id)
            .same_site(SameSite::Strict)
            .secure(true),
    )?;

    let theme: Option<String> = cookies().get("theme")?;
    println!("{theme:?}");

    cookies().remove("theme")
}
```

`storage::web` is in every build, so shared code needs no `#[cfg]`. On desktop each call returns an `ErrorKind::Platform` error.

A cookie's name is used as it is, without the id of your app, so that a server finds it. Unless you call `path`, `domain`, `same_site`, `max_age`, or `expires`, a cookie is for the whole site (`Path=/`), has `SameSite=Lax`, and ends with the browser session. To end a cookie some time from now, use `max_age`, since `SystemTime::now()` panics in a browser. `expires` is for a date you already have, such as `UNIX_EPOCH + Duration::from_secs(seconds)`. Values are percent-encoded where needed and decoded when you read them.

Browsers drop a cookie they do not accept without saying so, but `set` tells you. A combination that browsers refuse, such as `SameSite::None` without `secure`, is a `Usage` error, and a cookie that is not there after it was set is a `Platform` error. The one case it cannot check is a cookie whose path the page is not under.

A page cannot do everything a server can:

- It cannot set or read an `HttpOnly` cookie, so there is no option for it.
- It sees only the name and value of a cookie, not when it ends or where it applies.
- It can remove a cookie only with the path and domain it was set with: `cookies().remove(Cookie::new("theme", "").path("/app"))`.
- Safari keeps a cookie that a page set for at most seven days, and Chrome keeps any cookie for at most 400.

## Testing What You Save

A `TestWindow` and an `AppHarness` save to a `FakeStorage` in memory, never to your own data. A `Storage` created on the test thread also uses that `FakeStorage`—create it on the test thread and pass clones to any worker threads your test spawns. Give the same `FakeStorage` to two windows to check that the second finds what the first saved:

```rust
use eleganceui::prelude::*;
use eleganceui::test::{FakeStorage, TestWindow, TestWindowOptions};

#[test]
fn the_count_is_there_after_a_restart() {
    let storage = FakeStorage::new();
    let options = || TestWindowOptions::new().storage(storage.clone());

    let mut window = TestWindow::with_options(elg! { SavedCounter() }, options());
    assert!(window.press_by_label("+"));
    drop(window);

    let window = TestWindow::with_options(elg! { SavedCounter() }, options());
    assert_eq!(window.text_labels(), ["Count: 1"]);
}
```

### FakeStorage Methods

| Option | Type | Description |
| --- | --- | --- |
| `set_error(message)` | `Option<&str>` | Makes every call fail, as a full or blocked storage does. None makes it work again. |
| `set_secret_error(error) / set_database_error(error)` | `Option<SecretError> / Option<DatabaseError>` | Makes only the secrets or only the databases fail, for example with SecretError::Locked. Databases that are already open fail too. |
| `restart()` | `` | Ends the session: the values of storage::session() go, and saved ones stay. |
| `cookies()` | `Vec<Cookie>` | The cookies with everything they were set with. They end by the time of the TestClock. |
| `install()` | `StorageSession` | Makes this the storage of the current thread until the returned value is dropped, for tests without a window. |

## Next Steps

- Load saved values into views with [Managing Local State](../state/local-state.md), and run async calls with [Effects, Timers & Async Tasks](../state/effects-timers-and-tasks.md).
- Let the user choose files of their own with the pickers in [Menu Bars & Desktop Services](menus-and-desktop-services.md#file-folder--save-dialogs-eleganceuifiles).
- Read more about `TestWindow` and `AppHarness` in [Headless Testing](headless-testing.md).

### Storage APIs

- [`Storage`](../../reference/storage.md) (struct): Thread-safe storage handle for background threads, headless tools, and custom folders (App::storage).
- [`kv`](../../reference/storage.md) (fn): The values an app saves: settings and other small ones.
- [`session`](../../reference/storage.md) (fn): Values that last as long as the app runs, or as long as the browser tab.
- [`KeyValueStore`](../../reference/storage.md) (struct): What kv() and session() return: get, set, remove, keys, and clear.
- [`secure`](../../reference/storage.md) (fn): Secrets in the keychain of the system, or in a cookie on the web.
- [`Secret`](../../reference/storage.md) (struct): A token, password, or key that Debug output does not show.
- [`database`](../../reference/storage.md) (fn): Opens a database and brings it to the last version of its schema.
- [`Database`](../../reference/storage.md) (struct): An open database: get, query, count, put, delete, and commit.
- [`Schema`](../../reference/storage.md) (struct): The tables and indexes of a database, version by version.
- [`Query`](../../reference/storage.md) (struct): Which records to read, by which index, and in which order.
- [`Record`](../../reference/storage.md) (struct): Named fields with their values.
- [`cookies`](../../reference/storage.md) (fn): The cookies of the page. An error on desktop.
- [`FakeStorage`](../../reference/testing.md) (struct): An in-memory storage for tests.
