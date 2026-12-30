# Dates & Calendars

> Let users choose a day with DatePicker or a range of days with DateRangePicker, limit the days on offer, and work with Date without a crate of dates.

A due date, a birthday, or the nights of a stay are days, not moments. Elegance has a type for that, `Date`, and two controls that edit it: `DatePicker` for one day, and `DateRangePicker` for the days from a first to a last.

## Choosing a Day with `DatePicker`

`DatePicker` shows the day on a button that opens a calendar. Bind it to a `State<Date>` where there always is a day, or to a `State<Option<Date>>` where there can be none: the calendar then has a "Clear" button as well.

```rust
use eleganceui::prelude::*;

#[component]
fn TaskDates() -> impl IntoView {
    let start = State::new(Date::today());
    let due = State::new(None::<Date>);

    elg! {
        VStack(alignment: .leading, spacing: 12) {
            DatePicker("Start", start)
            // Not before the start, also after that has changed.
            DatePicker("Due", due, range: move || start.get().., placeholder: "No due date")
        }
        .frame(width: 280)
        .padding(16)
    }
}
```

`range` says which days there are to choose from: any range of dates, such as `Date::today()..` or `first..=last`, or a closure that returns one and follows the state that it reads. The other days are faint and cannot be chosen, and the buttons to other months stop where there is nothing left to choose.

Leave out the label where the row around it says what the day is for: `DatePicker(due)`, or `DatePicker::unlabeled(due)` without the DSL.

## Choosing a Range with `DateRangePicker`

`DateRangePicker` edits a `RangeInclusive<Date>` or a pair of dates, or an `Option` of either. The user chooses the two ends in the same calendar, in either order and also in different months, and the days up to the pointer are marked in between.

```rust
#[component]
fn Booking() -> impl IntoView {
    let stay = State::new(None::<std::ops::RangeInclusive<Date>>);
    let nights = Computed::new(move || {
        stay.get().map_or(0, |days| days.end().days_since(*days.start()))
    });

    elg! {
        VStack(alignment: .leading, spacing: 12) {
            DateRangePicker("Stay", stay, range: Date::today().., placeholder: "Choose the nights")
            Text(move || format!("{} nights", nights.get())).foreground_style(.secondary)
        }
        .frame(width: 320)
        .padding(16)
    }
}
```

The state changes once, when the range has both ends. A range that is left with only one, by Escape or by closing the calendar, leaves the state as it was.

## The Calendar in Place

With `CalendarDatePickerStyle` the calendar is part of the page and there is no button. One style does for both controls, so `.control_style(..)` sets it for all the pickers below a view:

```rust
fn planner(day: State<Date>, sprint: State<(Date, Date)>) -> impl IntoView {
    elg! {
        HStack(alignment: .top, spacing: 32) {
            DatePicker(day)
            DateRangePicker(sprint, first_weekday: .sunday)
        }
        .control_style(AnyDatePickerStyle::new(CalendarDatePickerStyle))
    }
}
```

A style of your own gets a `DatePickerConfiguration`. It has the calendar as a view, and can choose days without it, as for ranges that are asked for often:

```rust
struct ReportDates;

impl DatePickerStyle for ReportDates {
    fn make_body(&self, picker: DatePickerConfiguration) -> View {
        let last = |days: i32| {
            let picker = picker.clone();

            move || {
                let today = Date::today();

                picker.select_days(today.add_days(1 - days)..=today);
            }
        };

        elg! {
            HStack(alignment: .top, spacing: 16) {
                VStack(alignment: .leading, spacing: 8) {
                    Button("Last 7 days", last(7))
                    Button("Last 30 days", last(30))
                }
                { picker.calendar() }
            }
        }
        .into_view()
    }
}

fn report(days: State<(Date, Date)>) -> impl IntoView {
    elg! { DateRangePicker(days).style(ReportDates) }
}
```

## Keyboard and Screen Readers

The days are one stop of the keyboard, so Tab does not go through all of them:

| Key | Goes to |
|---|---|
| Arrow keys | the day or the week before and after |
| `Home`, `End` | the first and the last day of the week |
| `Page Up`, `Page Down` | the month before and after, and with `Shift` the year |
| `Return`, `Space` | chooses the day |
| `Escape` | gives up a range that has only one end, and closes the calendar otherwise |

A screen reader hears the whole date that the keys are at, such as "Thursday, 24 December 2026".

## Other Languages

The button shows `24 Dec 2026`, or `24 – 30 Dec 2026` for a range. `format` writes it in another way, and `first_weekday` says where a week begins (Monday unless set):

```rust
fn localized(due: State<Option<Date>>, stay: State<Option<(Date, Date)>>) -> impl IntoView {
    elg! {
        VStack(alignment: .leading, spacing: 12) {
            DatePicker("Fällig", due, placeholder: "Kein Datum")
                .format(|date| format!("{}.{}.{}", date.day(), date.month(), date.year()))
            DateRangePicker("Aufenthalt", stay, placeholder: "Kein Zeitraum")
                .format(|first, last| format!("{} Nächte", last.days_since(first)))
        }
    }
}
```

> **NOTE: The calendar itself is in English**
> The names of the months and the days in the calendar, and "Today" and "Clear" below it, are in English. For another language, draw a calendar in a `DatePickerStyle` of your own, with `days()`, `offers(date)` and `select(date)` of the configuration.

## Working with `Date`

`Date` is a day of the calendar from the year 1 to 9999, without a time or a time zone. It is `Copy`, can be compared, and goes on by days and months:

```rust
fn invoice_dates(issued: Date) -> (Date, Date) {
    let due = issued.add_days(30);
    // The last day of the month that it is due in.
    let closing = due.start_of_month().add_months(1).add_days(-1);

    (due, closing)
}

fn is_weekend(date: Date) -> bool {
    matches!(date.weekday(), Weekday::Saturday | Weekday::Sunday)
}
```

It is written as `2026-12-30`, and read from that. So `to_string()` and `parse::<Date>()` are all it takes to save one, and it can be a parameter of a route:

```rust
#[derive(Route, Clone, PartialEq)]
enum CalendarRoute {
    #[route("/", view: MonthView)]
    Month,

    #[route("/day/:date", view: DayView)]
    Day { date: Date },
}
```

`Date::today()` is the day where the user is. It is not a tracked read: a view that has to change at midnight needs a timer. In a test, [`TestClock::set_today`](../platform/headless-testing.md) says which day it is.

### DatePicker & DateRangePicker Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `DatePicker(label, date) / DatePicker(date)` | `impl IntoLabel, impl IntoDateBinding` | - | Chooses a Date, or an Option<Date>, which can be cleared. |
| `DateRangePicker(label, days) / DateRangePicker(days)` | `impl IntoLabel, impl IntoDateRangeBinding` | - | Chooses a RangeInclusive<Date> or a (Date, Date), or an Option of either, by its two ends. |
| `.range(range)` | `impl IntoDateBounds` | `..` | The days there are to choose from: any range of dates, or a closure that returns one. |
| `.first_weekday(weekday)` | `impl Into<Weekday>` | `.monday` | The day that weeks begin on. |
| `.format(f)` | `Fn(Date) -> String, Fn(Date, Date) -> String for a range` | - | How the button writes what is chosen. |
| `.placeholder(text)` | `impl IntoProp<String>` | `"No date", "No dates"` | What the button says where nothing is chosen. |
| `.style(style)` | `impl DatePickerStyle` | `DefaultDatePickerStyle` | A button that opens a calendar, or CalendarDatePickerStyle for the calendar in place. |

### Date APIs

- [`DatePicker`](../../reference/controls.md) (struct): Chooses a day in a calendar.
- [`DateRangePicker`](../../reference/controls.md) (struct): Chooses the first and the last day of a range in the same calendar.
- [`Date`](../../reference/controls.md) (struct): A day of the calendar without a time or a time zone.
- [`Weekday`](../../reference/controls.md) (enum): A day of the week.
- [`CalendarDatePickerStyle`](../../reference/styles-tokens.md) (struct): The calendar in place, without a button.
- [`DatePickerConfiguration`](../../reference/controls.md) (struct): What a DatePickerStyle of your own draws either picker from.
