# Components

First set, 2027-01-01. Each component is built only from the tokens in `tokens.css`, and its styles live in `components.css`. See them all, in their states, on `system/index.html`. The day view in `screens/day.html` is built only from these.

The layout and UI may still change (Sid, 2027-01-01), so each component is self-contained. It knows nothing about where it sits on the page, and a change to one doesn't touch the others.

## Button

- **Purpose:** every button in the planner.
- **Anatomy:** label, icon or both; one row, never wraps.
- **Kinds:** primary (main action, like Add anything), secondary (outlined, like Drop), ghost (no border, like the date), nav pill (Today, Week, Month; 36px), icon only (tomorrow, delete, arrows).
- **Centring:** the label sits in a flex box, centred both ways, with line height 1. That puts Inter's capitals in the exact middle, which still reads slightly high, so labels move down by `--label-optical-offset` (1px). Icon-only buttons stay geometric. Side padding is equal. Arrows and the plus are drawn icons, not text characters, because characters like ‹ › sit low.
- **States:** default, hover, pressed (shrinks to `--press-scale`, not with Reduce Motion), focus, disabled.
- **Tokens:** `--size-control` (44), `--size-control-sm` (32, calendar arrows), `--space-4` side padding, `--radius-pill`, `--radius-sm` on small icon buttons, `--text-label-*`, `--color-action`, `--color-on-action`, `--color-border`, `--color-surface-muted` (hover), `--color-danger` (delete hover), `--color-focus`, `--focus-width`.

## Theme switch

- **Purpose:** turns dark mode on and off. Binary settings use a switch, not a checkbox.
- **Anatomy:** a 52 by 32px track with a 24px round thumb. The thumb shows a sun when off and a moon when on. A real checkbox input with `role="switch"` sits over it, inside a 44px hit area, with an `aria-label`.
- **States:** off, on, hover, focus (the usual ring on the track), disabled. The thumb slides; with Reduce Motion it jumps.
- **Selection:** buttons, pills, the switch, calendar days and card headers can't be text-selected, so quick clicks don't highlight the text next to them.
- **Tokens:** `--size-control-sm` (track height), `--size-checkbox` (thumb), `--radius-pill`, `--color-surface-muted` and `--color-border-strong` (off track), `--color-action` and `--color-on-action` (on), `--color-surface-raised` (thumb), `--color-text-muted` (icon), `--color-focus`.

## Checkbox

- **Purpose:** ticks off a task or habit.
- **Anatomy:** a real checkbox input, hidden, over a 24px rounded square; the tick is white.
- **States:** unchecked, checked, focus.
- **Size:** 24px box inside a 44px hit area, centred on the row's text.
- **Tokens:** `--size-checkbox` (24), `--size-control` (hit area), `--radius-xs` (6), `--border-width-control` (1.5px), `--color-border-strong`, `--color-accent` (checked fill), `--color-on-accent` (tick), `--color-focus`.

## Task row

- **Purpose:** one task in the Today list.
- **Anatomy:** drag handle, checkbox, title, then tomorrow and delete icon buttons on the right.
- **States:** unchecked, checked (muted and struck through, following the checkbox itself), hover (quiet fill, icons show), keyboard focus (icons show), long title (one line, ends in an ellipsis, full text on hover).
- **Keyboard:** Alt+↑ and Alt+↓ move the focused task up or down, and screen readers hear "moved up" or "moved down". The drag handle says so on hover.
- **Options:** a tag after the title, like "Moved 3 times"; no drag handle, for lists that aren't reordered (Someday). The hover icons take no space until they show, so titles get the full width.
- **Tokens:** `--size-row` (52), `--space-1`, `--color-border` (row line), `--color-surface-muted`, `--radius-sm`, `--color-text-muted`, `--text-body-*`.

## Empty states

- **Purpose:** one quiet line where a list has nothing to show, so it never looks broken.
- **Copy:** no tasks: "Nothing planned yet." Every task ticked: "All done for today." Empty Someday: "Nothing for someday yet."
- **Behaviour:** shows by itself from what's in the list; untick a task and "All done" goes away.
- **Tokens:** `--size-row`, `--color-text-muted`, `--color-border`, `--text-body-size`; indented to line up with task titles.

## Habit week grid

- **Purpose:** the main section of the week view, and the only place habits are logged, by hand: every habit by day, its total and the week total. Avoid habits carry a small "Avoid" tag and count like the others; a tick means it was kept.
- **Anatomy:** a real table: habit names down the side, Mon to Sun across with today's letter in bold, a Total column and a This week row.
- **Marks:** large check boxes (32px box in a 44px hit area, in 52px rows). Empty: not done. Green with a white tick: done; the tick draws in as you check it (180ms, off with Reduce Motion) and the box shrinks slightly while pressed. Dark outline: today. Dashed and faded: days still to come, which can't be checked. Space toggles a focused box; each box is named like "Walk 20 minutes, Tue". Totals update as you check.
- **Tokens:** `--size-control` (row), `--size-checkbox` (mark), `--radius-xs`, `--color-accent`, `--color-accent-soft`, `--color-text-subtle`, `--color-border-strong`, `--color-border`.

## Highlight list

- **Purpose:** short lines Sid adds by hand, like the week's highlights.
- **Anatomy:** one line per item with delete on hover, an empty line ("No highlights yet.") and an add row ("Add a highlight").
- **Tokens:** `--size-row`, `--space-3`, `--color-border`, `--color-surface-muted`; delete is the icon button.

## Short note field

- **Purpose:** a few lines of free text, like "Describe your week". Not a journal: 280 characters at most.
- **Tokens:** `--border-width`, `--color-border-strong`, `--radius-md`, `--space-3`, `--space-4`, `--text-body-*`.

## Collapsible section

- **Purpose:** every section in the middle column of each view (Today, Habits, Goals, Tasks by day, Highlights, Describe your week, Due this month). Open by default, except Tasks by day on the week view.
- **Anatomy:** a heading, a short summary on the right ("10 tasks, 6 done, 1 stuck") and a chevron; the whole heading row is the toggle, with a line under the section.
- **Keyboard and screen readers:** built on the native details element, so Tab reaches the heading, Enter or Space opens and closes it, and its open or closed state is announced.

## Week tracker

- **Purpose:** the week's numbers, on the left of the week view. Average sleep and steps are worked out from the check-ins; weight is typed in (kg).
- **Anatomy:** two tiles, Avg sleep and Avg steps, then a full-width Weight tile with a boxed input (44px, border, 8px corners, focus ring, "kg" inside). Each shows an arrow for the change from last week.
- **Tokens:** `--color-bg` tiles on the card's `--color-surface`, `--radius-md`, `--space-3`, `--text-title-size` for the tile value, `--text-caption-size` for labels and change.

## Layout rule

Every view has a middle column of collapsible sections that grows and shrinks with what's open and scrolls with the page. Side columns stay in view while the middle scrolls (sticky). Day has both sides, week has the left side only, month has the right side only (Due this month).

On touch screens, the hover-only icons on task and highlight rows (tomorrow, delete) always show, since there's no hover.

## Week day

- **Purpose:** one day's tasks in the week view.
- **Anatomy:** a small head with the day and date ("Friday 1 Jan · Today") and the task count, then task rows. An empty day shows "Nothing planned."
- **Tokens:** `--size-control-sm` (head), `--text-label-size`, `--color-text-muted`; task rows as above.

## Month grid

- **Purpose:** the month at a glance in the month view.
- **Anatomy:** weekday names, then one cell per day: the date, a task count ("4 tasks") and a "Due" marker. The due item's name is in the cell's accessible name and in the Due this month card, so nothing is cut off. Days from the months either side are greyed.
- **States:** day, hover, today (filled rounded square on the date), outside the month.
- **Tokens:** `--size-control` (cell height is twice it), `--size-control-sm` (date), `--radius-sm`, `--color-border`, `--color-action`, `--color-on-action`, `--color-text-subtle`, `--text-caption-size`.

Counts (Done, Pending, Stuck) and Due this month reuse the goal row: a name on the left and a number or date on the right.

## Add a task

- **Purpose:** the last row of the Today list.
- **Anatomy:** plus icon lined up with the checkboxes above, text field with a placeholder.
- **Tokens:** `--size-row`, `--size-control`, `--color-text-subtle` (placeholder), `--text-body-*`.

## Goal row

- **Purpose:** one goal in the This week or This month card.
- **Anatomy:** name on the left, count on the right. No bars or dots.
- **Variants:** counted ("3 of 5") and open-ended ("6 done").
- **+1 button:** a small text button after the count adds 1 to the goal's own progress (for goals like "3 sessions" that don't need a task each time). It shows on hover or focus, always on touch, and keeps its space so nothing shifts. A confirmation with Undo follows each tap.
- **Rules:** one line; the name ends in an ellipsis, the count never wraps and uses tabular figures.
- **Tokens:** `--space-4` gap, `--text-body-*`, `--text-label-size`, `--color-text-muted`.

## Habit pill

- **Purpose:** a habit to tick off today.
- **Anatomy:** checkbox and name in a 44px pill, 12px padding on both sides and 8px between the box and the name.
- **States:** off, on.
- **Tokens:** `--size-control`, `--radius-pill`, `--color-surface`, `--color-border`, plus the checkbox tokens.

## Side card

- **Purpose:** the shell for every side card (check-in, goals, calendar, Someday, sticky note).
- **Anatomy:** header with the card name and a chevron, then the body. The header is a button that collapses the card.
- **States:** open, closed.
- **Divider:** a 1px line in `--color-border` splits sections or list items inside a card, with the body's 16px gap above and below. Used between the check-in fields and the mood faces, between the time zones and the month, and between goal rows and Someday items. Not under the card header.
- **Tokens:** `--color-surface`, `--radius-lg`, `--space-5` padding, `--space-4` body gap, `--text-label-*`, `--color-text-muted`.

## Mini calendar

- **Purpose:** the month at a glance, with two other time zones.
- **Anatomy:** Ontario and Berlin times, a divider, month name with previous and next arrows, a 7-column grid of 32px days.
- **States:** day, day hover, today (filled rounded square).
- **Tokens:** `--size-control-sm` (day cells and arrows), `--space-1` grid gap, `--radius-sm` (today), `--color-action` and `--color-on-action` (today), `--color-border` (divider), `--text-label-size`, `--text-caption-size` (weekday letters).

## Date picker

- **Purpose:** open any past or future day from the date between the day arrows.
- **Anatomy:** previous arrow, month dropdown (3-letter names, like Sep, so every month fits), year dropdown, next arrow, the month grid (same as the mini calendar), then a hint and a Today link.
- **States:** closed (ghost button with the date), open (popover). Esc closes it.
- **Tokens:** `--color-surface-raised`, `--shadow-popover`, `--radius-lg`, `--space-5` padding, `--size-control-sm` (dropdowns), `--radius-sm`, plus the mini calendar tokens.

## Stuck-task prompt

- **Purpose:** shows under Today when a task has moved 3 times.
- **Anatomy:** one sentence, then Pick a day (primary) and Drop (secondary).
- **Tokens:** `--color-surface-muted`, `--radius-md`, `--space-4` and `--space-5` padding, `--text-label-size`, plus the button tokens.

## Sticky note

- **Purpose:** one note kept for the day.
- **Anatomy:** side card shell in yellow, with a text area.
- **Focus:** the text area shows no focus ring while typing; the caret is enough in one large field. This is the only control without a focus ring.
- **Tokens:** `--color-sticky`, `--color-sticky-text`, `--color-sticky-muted` (title), plus the side card tokens.

## Segmented control

- **Purpose:** pick one of two to four options, like When (Today, Tomorrow, Pick a date, Someday) or a task's place in the sweep.
- **Anatomy:** a pill track in `--color-surface-muted` with 4px inside it. It is as wide as its options, never stretched. The picked option is a raised white pill with a hairline border.
- **States:** off (muted text), hover (main text), picked, focus ring on the picked option, press scale. In the sweep, a picked Delete turns `--color-danger`.
- **Accessibility:** real radio buttons in a labelled group, so arrow keys move the pick and screen readers hear the group name.
- **Tokens:** `--size-control` (44px outer height), `--space-1`, `--space-4`, `--radius-pill`, `--text-label-size`, `--label-optical-offset`.

## Day toggles

- **Purpose:** the set days of a habit.
- **Anatomy:** seven 44px round toggles, M to S. On is filled with `--color-action`; off is an outline in `--color-border-strong`.
- **Accessibility:** each day is a real checkbox named with the full day, like "Monday".

## Dialog

- **Purpose:** the shell for the morning sweep and the Add box.
- **Anatomy:** a 560px (`--size-dialog`) white box with 32px padding, `--radius-lg`, `--shadow-dialog`, over a `--color-scrim` backdrop that dims the day view. It sits 96px from the top. A footer under a hairline holds a short hint on the left and the main button on the right.
- **Behaviour:** the build opens it with the native dialog element, so focus stays inside and the day view behind is inert. Esc closes it.
- **Tokens:** `--size-dialog`, `--space-6`, `--space-5`, `--radius-lg`, `--shadow-dialog`, `--color-scrim`, `--color-surface-raised`.

## Morning sweep

- **Purpose:** the first time Sid opens the planner each day, tasks from earlier days that aren't done get a place.
- **Anatomy:** title with the count ("4 tasks left from yesterday"), one line saying they all move to today, then one row per task: name, a small line under it (Moved once, From yesterday, or "Stuck, moved 3 times" in `--color-status-bad`), and a segmented control Today / Pick a day / Delete. Footer: a live summary ("2 to today, 1 to Sat, 2 Jan, 1 deleted") and Start my day.
- **Behaviour:** Today is picked for every task by default. Pick a day opens the date picker, and the small line then says where it moves. A picked Delete strikes the name through. Start my day applies the picks: Today and Pick a day add 1 to `push_count`, Delete removes the task. Esc moves everything to today, the default, and deletes nothing.
- **Long names:** the row keeps 212px for the name; a longer name ends with an ellipsis.

## Add box

- **Purpose:** one place to add a task, a habit or a goal.
- **Opening:** the Add anything button in the header, or the N key when no text field has focus. The button shows the key.
- **Anatomy:** a large input box first (focus starts there), then Task / Habit / Goal, then the fields for that kind, each with its label above it, so every control starts on the same left edge:
  - Task: When (Today, Tomorrow, Pick a date, Someday) and an optional Goal. Someday means no date.
  - Habit: Type (Do or Avoid) and Days (all seven on to start).
  - Goal: For (This week or This month) and an optional Target with its Unit, two equal boxes with a 12px gap. No target means an open-ended goal that shows a count.
- **Footer:** one hint for the kind picked (Task: "Someday means no date." Habit: "Avoid habits are ticked in the week grid." Goal: "No target? It shows a count instead.") at label size, and the button, which reads Add task, Add habit or Add goal.
- **Keyboard:** Tab moves through the input, the kind and the fields; arrow keys change a picked option; Enter adds; Esc closes.

## Input box

- **Purpose:** the one text input style, used by the check-in fields, Weight and "How was your day?". There is no underlined variant.
- **Anatomy:** 44px tall box with a 1px `--color-border-strong` border, `--radius-sm` corners and `--color-surface-raised` fill. A unit such as "kg" sits inside, on the right. Clicking anywhere in the box puts the cursor in the field.
- **States:** hover darkens the border to `--color-text-muted`; focus shows the standard focus ring around the whole box.
- **Tokens:** `--size-control`, `--space-2` padding (`--space-3` for a plain text box), `--border-width`, `--radius-sm`, `--focus-width`, `--focus-offset`, `--text-body-size`, tabular numbers.

## Check-in fields

- **Purpose:** the morning check-in.
- **Anatomy:** wake time (sun icon), sleep score 0 to 100 (moon icon) and steps (footsteps icon) in three equal columns, a divider, then three mood faces.
- **Status after a value is typed:** a short word under the value, Great, Okay or Low, in `--color-status-good`, `--color-status-ok` or `--color-status-bad`, at caption size. No word until a value is entered. The word's line is kept even when empty, so the three columns stay the same height. The input points to the word with `aria-describedby`, so screen readers hear it. Goal bands are not decided; `app/config/checkin-goals.json` holds placeholders only.
- **States:** field empty (placeholder) or filled; mood face off or picked. The faces are real radio buttons, so one pick at a time and arrow keys move between them.
- **Tokens:** `--size-control` (input boxes and faces), columns of 66, 66 and 84px with `--space-2` between them, so Steps fits 6 digits in the 280px column, `--radius-pill` (faces), `--focus-width` (picked face outline), `--text-caption-size` (labels).

## How was your day?

- **Purpose:** one sentence at the end of the day. Not a journal.
- **Anatomy:** a single-line input box, full width.
- **Tokens:** the input box tokens, `--color-text-subtle` (placeholder), `--text-body-*`.

## Unified from H1

These differed across the day view and now follow one rule:

- Icon buttons had 24, 16 and 8px corners; now pill, or `--radius-sm` for 32px arrows.
- Fields were 40, 48 and 32px tall; now 44, with 32 for dropdowns.
- Checkboxes were 22px and nearly round; now a 24px square with 6px corners.
- The stuck prompt had 12px corners beside 16px cards; it keeps `--radius-md` on purpose, since it sits inside a card.
- Day arrows were bordered in one place and borderless in another; now secondary for the day arrows and ghost for small calendar arrows.
- H1 had no focus state; every control now has the same focus ring.
- The popover used the grey card colour; it's now white with a shadow.

## Week planning bits

- **Goal tag:** a small outlined pill after a task's title with the goal's name. Ellipsis past 160px.
- **Moved line:** a muted task row with no checkbox and "Moved to Thu" on the right. It shows on the day a task was planned for before it moved.
- **Folded days:** one row, "Tuesday 5 Jan to Sunday 10 Jan" on the left and "Nothing planned" on the right. Today always gets its own row, in the today style.
- **Calendar dot:** 4px dot under a day that has tasks; the number moves up 1px to make room. On today it uses the on-action colour.
- **Day chips:** the segmented control with 12px side padding so seven days and Someday fit the Add box. Past days use the disabled opacity.
