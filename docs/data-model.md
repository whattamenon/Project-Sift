# Data model (draft)

Drafted 2027-01-01 from `docs/brief.md` and `docs/decisions.md`. Sid answered every open point the same day; his answers are logged in `docs/decisions.md`.

## In plain words

The planner keeps six kinds of things.

- **Tasks** are the things to do. A task sits on a day, or on no day at all, which puts it in Someday. It can have a due date, it can be pushed to a later day, and after 3 pushes it counts as stuck. It can feed a goal, but it doesn't have to.
- **Habits** are things to do regularly. The habit log is entered by hand in the week view's habit grid, and that log is the only record of habits, which gives the weekly total ("19 of 28"). The month view reads from it. The day view's habit pills have their own ticks that don't feed the log.
- **Goals** are broad areas for a week or a month. A goal can have a number to reach, with an optional unit like km or pages, or be open-ended, which shows a count. Progress comes from linked tasks and numbers Sid types in himself. Habits don't feed goals. A week goal can sit under a month goal.
- **Check-ins** are one per day: wake time, sleep score, steps and mood.
- **Day entries** are one per day too: the one line for "How was your day?" and the sticky note.
- **Week entries** are one per week: the weight, the highlights and a short description of the week.

Notes, clippings and lists are out of scope, so they have no place here.

## Entities

### Task

| Field | Type | Notes |
|---|---|---|
| id | id | |
| title | text | Required |
| date | date or empty | The day it's planned for. Empty means Someday |
| due_date | date or empty | A deadline, separate from the planned day. One-off monthly items use this |
| order | number | Position in its day's list, changed by the drag handle |
| done | yes / no | |
| done_at | date and time or empty | When it was ticked. Week counts use this day, not the planned date |
| push_count | number | Goes up by 1 each time the task moves to a later day. 3 or more means stuck |
| goal_id | goal or empty | Optional link to a goal |
| created_at | date and time | |

Stuck isn't stored. It's worked out from `push_count` (3 or more) and `done` (not done). Moving a Someday task onto a day is not a push.

### Habit

| Field | Type | Notes |
|---|---|---|
| id | id | |
| name | text | Required |
| type | do or avoid | Do: something to do, like Walk 20 minutes. Avoid: something not to do, like No sugar. Avoid habits don't show as pills on the day view; in the week grid a tick means it was kept |
| frequency | days of the week | Set days the habit is due, like Mon, Wed, Fri. "Every day" is all seven. "3 times a week, any days" is not needed for now |
| order | number | Position in the habits card |
| archived | yes / no | Stops it showing without losing its history |

### Habit log

The record of habits, entered by hand in the week view's habit grid. One row for each day a habit was done.

| Field | Type | Notes |
|---|---|---|
| habit_id | habit | |
| date | date | One entry per habit per day |

The weekly total is entries this week out of the days each habit was due. For example, 4 habits due every day gives "19 of 28". The month view adds up the weeks in that month from this log.

### Day habit check

The ticks on the day view's habit pills. Kept per day for that view only; they don't change the habit log.

| Field | Type | Notes |
|---|---|---|
| habit_id | habit | |
| date | date | One per habit per day |

### Goal

| Field | Type | Notes |
|---|---|---|
| id | id | |
| title | text | Required |
| period | week or month | |
| period_start | date | The Monday of the week (weeks start on Monday), or the 1st of the month |
| target | number or empty | A number to reach. Empty means open-ended and shows a count |
| unit | text or empty | Optional, for example "km" or "pages". Shown after the count, like "12 of 20 km" |
| parent_goal_id | goal or empty | A week goal can sit under a month goal |
| order | number | Position in its card |

Progress is worked out from two sources in that week or month: done tasks linked to the goal (1 each) and progress entries Sid types in himself. Habits are not linked to goals.

### Goal progress entry

Progress typed in by hand, for example 5 km run.

| Field | Type | Notes |
|---|---|---|
| id | id | |
| goal_id | goal | |
| date | date | The day it counts for |
| amount | number | In the goal's unit. Can be a decimal, like 5.5 |
| created_at | date and time | |

### Check-in

One per day.

| Field | Type | Notes |
|---|---|---|
| date | date | Unique |
| wake_time | time or empty | |
| sleep_score | number 0 to 100, or empty | Three digits at most, checked on entry |
| steps | number or empty | |
| mood | 1, 2 or 3, or empty | The three faces, from low to good |

### Day entry

One per day.

| Field | Type | Notes |
|---|---|---|
| date | date | Unique |
| day_line | text or empty | "How was your day?", one line |
| sticky_note | text or empty | Something to keep for that day |

### Week

One per week, for what Sid adds to the week view by hand.

| Field | Type | Notes |
|---|---|---|
| week_start | date | The Monday. Unique |
| weight_kg | number or empty | Entered by Sid, one decimal place |
| highlights | list of short text | Happenings he adds; each can be deleted |
| description | text or empty | "Describe your week", up to 280 characters |

Average sleep score and average steps are not stored. They're worked out from that week's check-ins, counting only days with a value. The change from last week, for all three, is worked out by comparing with the previous Week.

## How each screen reads from this

- **Day view (home):** tasks with that date, sorted by `order`; do habits due that day as pills with their day habit check (not the habit log); avoid habits don't show; week and month goals covering that date with their progress; that day's check-in and day entry; Someday = tasks with no date. The stuck prompt shows tasks on that day with 3 or more pushes.
- **Week view:** the weekly overview, also for past weeks. Habits are the main section: the habit log, entered here by hand, by day, with each total and the week total. Tracker: average sleep and steps from the check-ins, and the week's weight. Highlights and the description come from the Week entry. Tasks by day are collapsed by default. Done counts tasks ticked that week (by `done_at`); Pending (includes pushed) and Stuck count undone tasks planned in that week; week goals for that week.
- **Month view:** month goals with their progress; habit figures add up the weekly habit log; "Due this month" = tasks whose `due_date` falls in that month.
- **Morning sweep:** yesterday's (and older) tasks that aren't done. Today moves them to today and adds 1 to `push_count`. Pick a day moves them to that day and adds 1. Drop deletes the task, so it doesn't show in any count.
- **Add box:** makes a task, a habit (with its type, do or avoid) or a goal. A task with no date goes to Someday.
- **Phone companion:** reads the same data for today's list, habits, the check-in and the add box.

## Storage

The data lives in Supabase (free tier), so the PC and the phone read and write the same data. How sign-in and sync work is decided at build time.
