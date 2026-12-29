# Elegance API Reference: Storage

> Settings, session values, secrets, cookies, and databases that an app saves under its id.
> 31 public symbols.

## Answer

- **Kind:** `struct` | **Import:** `use eleganceui::storage::Answer;` | **Crate:** `elg-platform`
- **Summary:** What a storage that can take its time answers with: a future of a T.

```rust
pub struct Answer<T> { /* private fields */ }
```

## Cookie

- **Kind:** `struct` | **Import:** `use eleganceui::storage::web::Cookie;` | **Crate:** `elg-platform`
- **Summary:** A cookie to set: a name, a value, and what the browser does with it.

```rust
pub struct Cookie {
    pub name: String,
    pub value: String,
    pub expiry: Expiry,
    pub path: String,
    pub domain: Option<String>,
    pub secure: bool,
    pub same_site: SameSite,
    pub partitioned: bool,
}
```

**Fields:**
- `name: String`: Letters, digits and ``!#$%&'*+-.^_`|~``. It is used as it is, without the id of the app, so that a server finds it.
- `value: String`: Any text. What a cookie cannot hold is percent-encoded (`%20`).
- `expiry: Expiry`
- `path: String`: The pages and requests that see it are those under this path: all of the site with `/`, which it is at first.
- `domain: Option<String>`: The domain whose subdomains see it as well. None is the host of the page alone.
- `secure: bool`: Whether it is sent over HTTPS alone, and can be set by a page that came over HTTPS alone (or from `localhost`, in most browsers).
- `same_site: SameSite`
- `partitioned: bool`: Whether a page in a frame has it apart for each site that the frame is in. It asks for `secure`.

**Methods:**
- `pub fn new(name: impl Into<String>, value: impl Into<String>) -> Self` - A cookie for the whole site, that ends with the session of the browser and has `SameSite=Lax`.
- `pub fn max_age(self, age: Duration) -> Self` - Keeps it for `age`. Browsers have a limit of their own: Chrome's is 400 days, and Safari's is seven days for a cookie that a page set.
- `pub fn expires(self, time: SystemTime) -> Self` - Keeps it until `time`, with the limits of `max_age`.
- `pub fn path(self, path: impl Into<String>) -> Self`
- `pub fn domain(self, domain: impl Into<String>) -> Self`
- `pub fn secure(self, secure: bool) -> Self`
- `pub fn same_site(self, same_site: SameSite) -> Self`
- `pub fn partitioned(self, partitioned: bool) -> Self`

## cookies

- **Kind:** `fn` | **Import:** `use eleganceui::storage::web::cookies;` | **Crate:** `elg-platform`
- **Summary:** The cookies of the page.

```rust
pub fn cookies() -> Cookies
```

## Cookies

- **Kind:** `struct` | **Import:** `use eleganceui::storage::web::Cookies;` | **Crate:** `elg-platform`
- **Summary:** The cookies of the page that the app is in.

```rust
pub struct Cookies { /* private fields */ }
```

**Methods:**
- `pub fn get(&self, name: &str) -> Result<Option<String>>` - The value of the cookie `name`, and none where the page sees no such cookie. Of several, with other paths, it is the one that the browser gives first, which is that of the longest path.
- `pub fn all(&self) -> Result<Vec<(String, String)>>` - The names and the values of all the cookies that the page sees, in the order of the browser.
- `pub fn set(&self, cookie: Cookie) -> Result<()>` - Sets `cookie`, in place of one of the same name, path and domain.
- `pub fn remove(&self, cookie: impl Into<Cookie>) -> Result<()>` - Removes a cookie. It needs the path and the domain that it was set with: `remove("theme")` removes one that has the path `/` and no domain, and `remove(Cookie::new("theme", "").path("/app"))` one of that path. One that is partitioned is another cookie than one that is not, and is named by a `Cookie` too. A browser does not say whether there was one.

## database

- **Kind:** `fn` | **Import:** `use eleganceui::storage::database::database;` | **Crate:** `elg-platform`
- **Summary:** Opens the database name of the app, and makes it where it is not there.

```rust
pub fn database(
    name: &str,
    schema: Schema,
) -> impl Future<Output = Result<Database, DatabaseError>> + use<>
```

## Database

- **Kind:** `struct` | **Import:** `use eleganceui::storage::database::Database;` | **Crate:** `elg-platform`
- **Summary:** An open database, which database gives.

```rust
pub struct Database { /* private fields */ }
```

**Methods:**
- `pub fn get(&self, table: &str, key: impl Into<Key>) -> DatabaseAnswer<Option<Record>>` - The record of `table` with this key.
- `pub fn query(&self, table: &str, query: Query) -> DatabaseAnswer<Vec<Record>>` - The records of `table` that `query` means, in its order.
- `pub fn count(&self, table: &str, query: Query) -> DatabaseAnswer<u64>` - How many records `query` would give.
- `pub fn put(&self, table: &str, record: impl Into<Record>) -> DatabaseAnswer<()>` - Keeps `record` in `table`, in place of the one with its key.
- `pub fn delete(&self, table: &str, key: impl Into<Key>) -> DatabaseAnswer<()>` - Removes the record of `key` from `table`. One that is not there is no error.
- `pub fn commit(&self, transaction: Transaction) -> DatabaseAnswer<()>` - Does the changes of `transaction`, all of them or none.

## DatabaseAnswer

- **Kind:** `type` | **Import:** `use eleganceui::storage::database::DatabaseAnswer;` | **Crate:** `elg-platform`
- **Summary:** What a call of a database answers.

```rust
pub type DatabaseAnswer<T> = Answer<Result<T, DatabaseError>>;
```

## DatabaseError

- **Kind:** `enum` | **Import:** `use eleganceui::storage::database::DatabaseError;` | **Crate:** `elg-platform`
- **Summary:** Why a call of a database failed.

```rust
pub enum DatabaseError {
    Blocked,
    Outdated,
    Full,
    Damaged(String),
    Failed(Error),
}
```

**Variants:**
- `Blocked`: Another tab or another running copy of the app holds the database: one that has an older version of it open and does not let go, or one that is writing for seconds. Try again, or ask the person to close it.
- `Outdated`: A later version of the app has upgraded the database, before it was opened or since. This one can't use it any more: ask the person to load the page again, or to start the app again.
- `Full`: The disk is full, or what the browser gives the site is.
- `Damaged(String)`: The database is damaged. The text says how.
- `Failed(Error)`: Anything else: a table that the schema does not have, a storage that is blocked, and an error that an upgrade or `Transaction::update` gave.

## Expiry

- **Kind:** `enum` | **Import:** `use eleganceui::storage::web::Expiry;` | **Crate:** `elg-platform`
- **Summary:** How long a browser keeps a cookie.

```rust
pub enum Expiry {
    Session,
    After(Duration),
    At(SystemTime),
}
```

**Variants:**
- `Session`: Until the browser is closed. Many browsers that open the tabs of the last time again bring it back too.
- `After(Duration)`: For so long from when it is set.
- `At(SystemTime)`: Until this time.

## FromValue

- **Kind:** `trait` | **Import:** `use eleganceui::storage::FromValue;` | **Crate:** `elg-platform`
- **Summary:** A type that a saved value can be read as.

```rust
pub trait FromValue: Sized
```

**Methods:**
- `fn from_value(value: Value) -> Option<Self>` - Reads `value`, or gives nothing where it is not of this type or does not fit it.

## Key

- **Kind:** `struct` | **Import:** `use eleganceui::storage::database::Key;` | **Crate:** `elg-platform`
- **Summary:** The value that a record is found by, or the values, in their order, where an index has several fields.

```rust
pub struct Key(/* private */);
```

**Methods:**
- `pub fn of(values: impl IntoIterator<Item = Value>) -> Self` - A key of any number of values. One of none is refused where it is used, as it would mean every record.

## KeyValueStore

- **Kind:** `struct` | **Import:** `use eleganceui::storage::KeyValueStore;` | **Crate:** `elg-platform`
- **Summary:** Values that are kept under a key: settings and other small ones.

```rust
pub struct KeyValueStore { /* private fields */ }
```

**Methods:**
- `pub fn get<T: FromValue>(&self, key: &str) -> Result<Option<T>>` - The value of `key`, and none where nothing was saved under it. A value that cannot be read as a `T` is an error, not none: it is there, and was saved as something else.
- `pub fn set(&self, key: &str, value: impl Into<Value>) -> Result<()>` - Saves `value` under `key`, in place of the one it had.
- `pub fn remove(&self, key: &str) -> Result<()>` - Removes `key` and its value. A key that is not there is no error.
- `pub fn keys(&self) -> Result<Vec<String>>` - The keys that have a value, in the order of their characters.
- `pub fn clear(&self) -> Result<()>` - Removes every value of this store. Those of other apps are left alone, and so are those of the other store.

## kv

- **Kind:** `fn` | **Import:** `use eleganceui::storage::kv;` | **Crate:** `elg-platform`
- **Summary:** The values that the app saves, which are there the next time it runs: in UserDefaults on macOS, in a file in the app's folder of %APPDATA% on Windows and of $XDG_DATA_HOME on Linux, and in localStorage on the web.

```rust
pub fn kv() -> KeyValueStore
```

## MAX_KEY_BYTES

- **Kind:** `constant` | **Import:** `use eleganceui::storage::MAX_KEY_BYTES;` | **Crate:** `elg-platform`
- **Summary:** The longest key, in bytes.

```rust
pub const MAX_KEY_BYTES: usize = 1024;
```

## MAX_RECORD_BYTES

- **Kind:** `constant` | **Import:** `use eleganceui::storage::database::MAX_RECORD_BYTES;` | **Crate:** `elg-platform`
- **Summary:** The largest record, with the names of its fields (64 MiB).

```rust
pub const MAX_RECORD_BYTES: usize = 67_108_864;
```

## MAX_SECRET_BYTES

- **Kind:** `constant` | **Import:** `use eleganceui::storage::MAX_SECRET_BYTES;` | **Crate:** `elg-platform`
- **Summary:** The largest secret, in bytes: what the Credential Manager of Windows takes, and a cookie as well.

```rust
pub const MAX_SECRET_BYTES: usize = 2560;
```

## MAX_SECRET_KEY_BYTES

- **Kind:** `constant` | **Import:** `use eleganceui::storage::MAX_SECRET_KEY_BYTES;` | **Crate:** `elg-platform`
- **Summary:** The longest key of a secret, in bytes.

```rust
pub const MAX_SECRET_KEY_BYTES: usize = 128;
```

## Query

- **Kind:** `struct` | **Import:** `use eleganceui::storage::database::Query;` | **Crate:** `elg-platform`
- **Summary:** Records of a table: all of them or those in a range, in the order of the key of the table or of an index.

```rust
pub struct Query { /* private fields */ }
```

**Methods:**
- `pub fn all() -> Self` - All records, by the key of the table.
- `pub fn by(index: &str) -> Self` - All records that `index` has, by it. Those that it has the same values of are by the key of the table.
- `pub fn at(self, key: impl Into<Key>) -> Self` - Those with this key. Of an index with several fields it can be the first of them alone.
- `pub fn range<K: Into<Key> + Clone>(self, range: impl RangeBounds<K>) -> Self` - Those with a key in `range`, in place of an earlier one. A key of the first fields of an index alone stands for all that begin with it: `..="b"` has them, and `.."b"` has not.
- `pub fn descending(self) -> Self` - The last of them first.
- `pub fn limit(self, limit: u32) -> Self` - At most `limit` of them, the first in the order of the query.

## Record

- **Kind:** `struct` | **Import:** `use eleganceui::storage::database::Record;` | **Crate:** `elg-platform`
- **Summary:** A record of a table: a value for each of its fields.

```rust
pub struct Record { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self` - A record without fields.
- `pub fn with(self, name: &str, value: impl Into<Value>) -> Self` - The record with `value` in the field `name`.
- `pub fn set(&mut self, name: &str, value: impl Into<Value>)` - Puts `value` in the field `name`, in place of the one it had.
- `pub fn remove(&mut self, name: &str) -> Option<Value>` - Takes the field `name` out.
- `pub fn get<T: FromValue>(&self, name: &str) -> Result<Option<T>>` - The value of the field `name`, and none where the record has no such field. A value that cannot be read as a `T` is an error.
- `pub fn require<T: FromValue>(&self, name: &str) -> Result<T>` - The value of a field that every record has: one without it is an error.
- `pub fn fields(&self) -> impl Iterator<Item = (&str, &Value)>` - The names of the fields and their values, in the order of the names.
- `pub fn to_bytes(&self) -> Result<Vec<u8>>` - The record as a backend keeps it.
- `pub fn from_bytes(bytes: &[u8]) -> Result<Self, DatabaseError>` - Reads what `to_bytes` wrote.

## SameSite

- **Kind:** `enum` | **Import:** `use eleganceui::storage::web::SameSite;` | **Crate:** `elg-platform`
- **Summary:** To which requests a browser adds a cookie, by where they come from.

```rust
pub enum SameSite {
    Strict,
    Lax,
    None,
}
```

**Variants:**
- `Strict`: Those that the pages of the site make.
- `Lax`: Those as well that open a page of the site from another one, by a link.
- `None`: All, those that pages of other sites make included. It asks for `Cookie::secure`.

## Schema

- **Kind:** `struct` | **Import:** `use eleganceui::storage::database::Schema;` | **Crate:** `elg-platform`
- **Summary:** The versions that a database has had, from the first to the one that the app uses.

```rust
pub struct Schema { /* private fields */ }
```

**Methods:**
- `pub fn new(first: impl FnOnce(&mut Version<'_>)) -> Self` - The first version, which `first` makes the tables of.
- `pub fn then(self, next: impl FnOnce(&mut Version<'_>)) -> Self` - The version after this one, with what `next` changes.
- `pub fn version(&self) -> u32` - How many versions there are, which is the number of the last.

## Secret

- **Kind:** `struct` | **Import:** `use eleganceui::storage::Secret;` | **Crate:** `elg-platform`
- **Summary:** A token, a password or a key, as text.

```rust
pub struct Secret(/* private */);
```

**Methods:**
- `pub fn new(text: impl Into<String>) -> Self`
- `pub fn expose(&self) -> &str` - The text. Give it to what needs it, and to nothing that writes it down.
- `pub fn into_text(self) -> String`

## SecretAnswer

- **Kind:** `type` | **Import:** `use eleganceui::storage::SecretAnswer;` | **Crate:** `elg-platform`
- **Summary:** What a call of the secure storage answers.

```rust
pub type SecretAnswer<T> = Answer<Result<T, SecretError>>;
```

## SecretError

- **Kind:** `enum` | **Import:** `use eleganceui::storage::SecretError;` | **Crate:** `elg-platform`
- **Summary:** Why the secure storage did not do what it was asked.

```rust
pub enum SecretError {
    Unavailable(String),
    Locked,
    Refused,
    TooLarge,
    Failed(Error),
}
```

**Variants:**
- `Unavailable(String)`: There is no keychain: a Linux system without a Secret Service, a person without a keychain, or a page whose cookies the browser does not take. The text says which.
- `Locked`: The keychain is locked, and the person could not be asked to unlock it.
- `Refused`: The person was asked, and said no or closed the question.
- `TooLarge`: The secret is larger than `MAX_SECRET_BYTES`.
- `Failed(Error)`: Anything else, such as an app without an id.

## secure

- **Kind:** `fn` | **Import:** `use eleganceui::storage::secure;` | **Crate:** `elg-platform`
- **Summary:** The secrets of the app, in what the system has for them: the Keychain on macOS, the Credential Manager on Windows, the Secret Service on Linux (GNOME Keyring, KWallet), and cookies with Secure, SameSite=Strict and the prefix __Host- on the web, which are weaker: see the guide.

```rust
pub fn secure() -> SecureStorage
```

## SecureStorage

- **Kind:** `struct` | **Import:** `use eleganceui::storage::SecureStorage;` | **Crate:** `elg-platform`
- **Summary:** Secrets that are kept under a key: tokens, passwords and keys.

```rust
pub struct SecureStorage { /* private fields */ }
```

**Methods:**
- `pub fn get(&self, key: &str) -> SecretAnswer<Option<Secret>>` - The secret under `key`, and none where nothing was saved under it.
- `pub fn set(&self, key: &str, secret: impl Into<Secret>) -> SecretAnswer<()>` - Saves `secret` under `key`, in place of the one it had.
- `pub fn remove(&self, key: &str) -> SecretAnswer<()>` - Removes `key` and its secret. A key that is not there is no error.

## session

- **Kind:** `fn` | **Import:** `use eleganceui::storage::session;` | **Crate:** `elg-platform`
- **Summary:** The values that last as long as the app runs, and are never written to a disk by it.

```rust
pub fn session() -> KeyValueStore
```

## Storage

- **Kind:** `struct` | **Import:** `use eleganceui::storage::Storage;` | **Crate:** `elg-platform`
- **Summary:** What an app saves, on any thread and in a program that runs no app: a service, a command line tool, or a thread that works beside the window.

```rust
pub struct Storage { /* private fields */ }
```

**Methods:**
- `pub fn new(id: &str) -> Result<Self>` - The storage of the app with this id, which has the form that `App::id` takes: `com.example.notes`. Another is a usage error.
- `pub fn folder(self, folder: impl AsRef<Path>) -> Self` - The same app with its saved values and its databases in `folder`, apart from those that it has elsewhere: for a second copy of an app, or a test that is to leave no trace. They are in a folder in it with the id of the app, which is made as something is saved. A path that is relative begins where the program is now.
- `pub fn kv(&self) -> KeyValueStore` - The values that are there the next time the app runs, as `kv` gives them.
- `pub fn session(&self) -> KeyValueStore` - The values that last as long as the program runs, as `session` gives them. They go when the app ends, where there is one.
- `pub fn secure(&self) -> SecureStorage` - The secrets, as `secure` gives them.
- `pub fn database( &self, name: &str, schema: Schema, ) -> impl Future<Output = Result<Database, DatabaseError>> + use<>` - Opens the database `name`, as `database` does.

## Transaction

- **Kind:** `struct` | **Import:** `use eleganceui::storage::database::Transaction;` | **Crate:** `elg-platform`
- **Summary:** Changes of a database that happen together or not at all: Database::commit does them, in their order.

```rust
pub struct Transaction { /* private fields */ }
```

**Methods:**
- `pub fn new() -> Self` - One without changes.
- `pub fn put(self, table: &str, record: impl Into<Record>) -> Self` - Keeps `record` in `table`, in place of the one with its key.
- `pub fn delete(self, table: &str, key: impl Into<Key>) -> Self` - Removes the record of `key` from `table`. One that is not there is no error.
- `pub fn update( self, table: &str, key: impl Into<Key>, change: impl FnOnce(Option<Record>) -> Result<Option<Record>> + Send + 'static, ) -> Self` - Gives the record of `key` to `change`, or none where there is none, and keeps what it returns in its place. It is removed where that is none. Nobody else changes the record in between.

## Value

- **Kind:** `enum` | **Import:** `use eleganceui::storage::Value;` | **Crate:** `elg-platform`
- **Summary:** A value of the key-value store: text, a number, a yes or no, or bytes.

```rust
pub enum Value {
    Text(String),
    Integer(i64),
    Number(f64),
    Bool(bool),
    Bytes(Vec<u8>),
}
```

**Variants:**
- `Text(String)`
- `Integer(i64)`: A number that was given as an integer.
- `Number(f64)`: A number that was given as a floating-point one.
- `Bool(bool)`
- `Bytes(Vec<u8>)`

## Version

- **Kind:** `struct` | **Import:** `use eleganceui::storage::database::Version;` | **Crate:** `elg-platform`
- **Summary:** One version of a Schema, and what it changes in the one before it, in the order of the calls.

```rust
pub struct Version<'a> { /* private fields */ }
```

**Methods:**
- `pub fn add_table(&mut self, name: &str, key: &str)` - Makes the table `name`, whose records are known by their field `key`: each has a value in it that no other has.
- `pub fn remove_table(&mut self, name: &str)` - Removes the table `name` with all its records.
- `pub fn add_index<'f>( &mut self, table: &str, name: &str, fields: impl IntoIterator<Item = &'f str>, )` - Makes the index `name` of `table`, by which its records are found and sorted by `fields`, the first of them first. A record that does not have all of them is not in the index, and several can have the same values.
- `pub fn remove_index(&mut self, table: &str, name: &str)` - Removes the index `name` of `table`. The records stay.
- `pub fn change( &mut self, table: &str, change: impl Fn(Record) -> Result<Record> + Send + Sync + 'static, )` - Puts what `change` makes of it in the place of every record of `table`. The key of a record stays the same. An error ends the upgrade, and leaves the database as it was before it.
