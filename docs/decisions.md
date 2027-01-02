# Decisions log

Newest first. Each entry: date, decision, and why or who said it.

## 2027-01-01: Faster week planning (Sid: "Yes" to all five)

- In the week view, the Add box offers this week's days as chips (past days greyed out), plus Someday.
- Tasks by day starts open.
- The side calendar shows a dot under days that have tasks.
- Tasks remember the days they were planned for. The week view shows "Moved to Thu" on the old day.
- Tasks linked to a goal show the goal's name as a small tag.
- The morning sweep has a Someday option. Sending a task to Someday doesn't count as a push.
- Empty days in Tasks by day fold into one line; today always keeps its own line.

## 2027-01-01: +1 on goals

Sid picked a +1 button on each goal row (his words: "Maybe add +1 on goals"). Tasks can still link to a goal from the Add box. Both add up in the count.

## 2027-01-01, foundations

- Field rules (Sid: "I should not be able to put in text inside the wake time field. It should only be 4 digits and it should be in the time format. Even for sleep, no more than 3 digits."): wake takes 4 digits and shows them as hh:mm, 00:00 to 23:59; sleep takes 0 to 100; steps take up to 6 digits, with the Steps column widened to fit them (Sid wants 6); weight takes up to 3 digits and one decimal. Anything else is blocked as it's typed, with a short hint under the field.
- Change of approach: design happens in the working app on GitHub Pages, not on the canvas (Sid: "Let's forget about the product approach for now. Move ahead and get this up on pages. We design there."). Sid made the repo public for this. The app is plain HTML, CSS and JavaScript in `app/`, built on the design tokens and components, with data in localStorage until Supabase. Sweep and Add box stay as centred dialogs for now.
- Fixes from Sid's screenshot of the Add box ("What's with the sloppy design lately?"): every element now sizes with its border and padding included (the dialogs didn't, so Target and Unit touched and ran past the edge); segmented controls hug their options; Add box labels sit above their controls on one left edge; the footer hint matches the kind picked; the stuck prompt reads "Pick a day or delete it?" to match its Delete button; Wake and Steps have no placeholder, so nothing empty looks like a value.
- Morning sweep and Add box rebuilt from the components (Sid: "Start with 1"). For now both are dialogs centred over the dimmed day view; the layout is his pick. The sweep defaults every task to today, Esc means the same, and only Start my day deletes. The Add box opens with the N key.
- Every text input is a box: the check-in fields, Weight and "How was your day?". The underlined field is gone from the design system. (Sid: "Yes, all boxes".)
- The weight entry is a boxed input with "kg" inside, not an underline. (Sid: "Make it an input box instead of an underline for weight".)
- Tracker: two tiles (Avg sleep, Avg steps), then a full-width Weight tile in the same style, typed in, with its change from last week. (Sid: "2 Two plus one".) Month view: B1, the calendar wide in the middle with Goals below and Due this month on the right. (Sid: "B1 for month".)
- Week and month picks (Sid, in one reply): tracker as tiles with the change from last week ("I like your pick Tiles"); habit marks as ticks, made larger and easier to check ("Ticks nbut make it larger and more tactile to check not small"); month layout with Due this month as a side column ("B - lets work on this"), two versions on the canvas; Describe your week stays last ("Last"); month day cells show a task count and a Due marker ("A").
- Habits have a type, do or avoid. Avoid habits (like No sugar) don't show as pills on the day view; they're checked by hand in the week grid like the others, count in the weekly total and carry a small Avoid tag. The Add box asks for the type. (Sid: "Some habits are also about not doing things. Those dont show up as tasks but can be chacked or unchecked".)
- Habits: the day view keeps its habit pills, but the habit log is entered only in the week view's grid; the month view reads from the weekly log; habits are no longer linked to goals. (Sid: "Let them stay as habit pills. Log habits only in weekly view. Monthly can take from that. Unlink habits and Goals.") This replaces "Ticking a habit adds to its linked goal" below.
- Layout rule for every view: tasks and goals sit in the middle column with the other sections; each middle section collapses; the middle column scrolls and the side columns stay in view. (Sid: "Tasks and goals can also come in. The central part will change according to collapsed/opened and scroll while side stays sticky if needed. For all views".)
- Week tracker to be redesigned; three options built for Sid to pick. (Sid: "Tracker can be redesigned better use skills.")
- No mini calendar on the week view; other weeks open from the arrows and the date picker. (Sid: "no need for the calendar widget in weekly view I think".) Tracker and task counts sit on the left, week goals on the right.
- The week view is Sid's weekly overview, also for looking back at past weeks: habits as the main section, a tracker (average sleep and steps from check-ins, weight he enters), highlights, "Describe your week", goals as they are, and tasks by day collapsed. (Sid: "I want this to be my weekly overview. I have a habit of navigating to past weeks and seeing how it was based on this".)
- UI copy from the copy review, all first options (Sid: "Take your picks and move ahead"): empty Today "Nothing planned for today."; empty Someday "Tasks with no date land here."; stuck prompt "“Book a haircut” has moved 3 times. Pick a day or drop it?"; the stuck prompt's second button is "Delete"; check-in words "On track / Close / Behind"; check-in placeholders "07:00 / 0–100 / 0"; day line "How was your day?"; drag tooltip "Drag to move, or Alt + ↑/↓"; Someday tooltip "Plan for tomorrow".
- Week and month views drafted from the components, with the layout choices still open for Sid.
- Audit choices (Sid, in one reply): nav pills stay 36px as their own size ("keep 36"); "Pick a day" and "Drop" stay as they are ("No."); Alt+↑/↓ moves the focused task ("Alt+ arrows"); empty states for no tasks, all done and empty Someday ("yes"); buttons and pills shrink slightly when pressed, not with Reduce Motion ("yes"); the header wordmark is Sift ("Sift").
- Button, nav pill and habit pill labels sit 1px below geometric centre, set by one token. (Sid: "optically vertically center text. slightly above now.")
- Audit fixes (design critique, polish, design system and accessibility passes; Sid: "Run all four"): placeholder grey darkened to pass 4.5:1 on cards; field underlines use the stronger border so inputs pass 3:1; the sticky note placeholder uses its own colour; every hard-coded size in components.css now comes from a token; new tokens for focus offset, disabled opacity, motion, nav pill height and popover width.
- A dark set of colour tokens is drafted beside the light one, with the same role names, for Sid to check. The app stays light and has no theme switch yet. (Sid: "Yes, add dark set".)
- Check-in status shows as a short word under each value (Great, Okay, Low), only once a value is entered. (Sid: "I like D word under value".) The goal bands behind it are not decided yet. (Sid: "Just an example. bands come later".)
- Data model answers (Sid, in one reply):
  - Week counts use the day a task was ticked. ("Day I ticked it")
  - Moving a Someday task onto a day is not a push. ("no")
  - Habits use set days for now. ("set days for now")
  - ~~Ticking a habit adds to its linked goal. ("yes")~~ Replaced later the same day: habits and goals are unlinked.
  - Weeks start on Monday. ("Yes")
  - Goals take an optional unit. ("unit, optional")
  - Sid can type progress into a goal by hand. ("yes")
  - Drop in the sweep deletes the task. ("delete")
  - Data lives in Supabase. ("Supabase")
- Button and pill labels are centred on Inter's cap height, with equal side padding; arrows and the plus are icons. (Sid: "button text does not look centered anywhere".) Habit pills have even padding. (Sid: "habit pill padding".)
- Side cards use dividers between sections and list items. (Sid: "Use dividers in side cards as needed".)
- The date picker's month dropdown uses 3-letter names for every month, so each one fits. (Sid: "If month name is too long for date picker use first 3 letters only".)
- The sticky note's text area has no focus ring while typing. (Sid: "no need for focus box on sticky note when im typing".)
- Design tokens v1 approved as they stand, including the merged and new values. (Sid: "Looks good, components".)
- Checkboxes are 24px rounded squares (6px corners, 1.5px outline) inside a 44px hit area, filled green with a white tick when done. (Sid: "checkboxes look too tiny and not square. fix it".) The outline colour was darkened so it reaches 3:1 contrast on white.
- First component set added to the design system page and design/components.md. Components are self-contained, because the layout and UI may still change.
- The planner is called Project Sift. It replaces the working name Project Dumper. (Sid: "Call it Project Sift.") The GitHub repo keeps its old name until Sid renames it.
- Look for now: layout H (split: open greeting and Today list in the middle, cards in the side columns) with the H1 Clean white colours and Inter. The paper background is dropped. (Sid: "H1 clean white.")
- Header shows the date and time instead of a greeting, at 24px. Ontario and Berlin times sit above the calendar, with a divider between them and the month.
- Today's date in the calendar is a rounded square, not a circle.
- Goal cards show the goal name and count only. No bars or dots. (Sid: "Dots look ugly as hell", then "Remove the bars. Just show the goals and two out of four or whatever.")
- The date between the day arrows opens a date picker: month and year dropdowns, previous and next month, a month grid and a Today link. Picking a day opens that day. (Sid: "when I click on that, I want a calendar to open up", then "Yes.")
- Phone is a lighter companion: today's list, habits, check-in and the add box. Week and month views stay on desktop. More can move to the phone later if Sid misses it. (Sid: "I agree.")
- Light mode first. Dark mode may come someday, so colour tokens are named by role, not by colour, and dark mode can slot in later. (Sid: "I see it wanting it someday.")
- Font: move off Inter and try something new. Options shown on the design canvas, Sid picks. (Sid: "Try something new.")
- Font: Inter for now, after seeing the options. (Sid: "Let's stick to inter for now.")
- Task rows: drag handle on the left. A move-to-tomorrow icon and delete sit on the right and show only on hover or keyboard focus. Tomorrow counts as a push. No pick-a-day option on the row for now. (Sid: "Only show delete icon on hover", "Add it", "just an icon will do" and "no need for a pick a date to postpone to option for now".)
- Stuck prompt for a task already in today offers only Pick a day or Drop.
- Accessibility: WCAG AA contrast and full keyboard use on desktop. (Sid: "Yeah, that's fine.")
- Data model drafted in `docs/data-model.md`. Items marked "to confirm" are still open.

## 2027-01-01

- Working name is Project Dumper until a real name is picked.
- Built like a product, with Sid as the only user.
- Design system comes before more screens: tokens, then components, then screens rebuilt from them.
- Docs, tokens and later the app live in this repo. The design canvas stays for visual review.
- Tasks get drag handles to reorder them.
- The look (option D: cream paper, soft green, dark greeting panel) is no longer locked. We may revisit it before components.
- It's a planner, not a journal. No notes, clippings or lists.
- Day view is home. Today stays one open list.
- Goals are broad areas. Tasks can feed them, but linking is optional.
- Habits show a weekly total (for example "19 of 28") with dot rows under it, in the week view.
- Week task counts: Done, Pending (includes pushed) and Stuck (pushed 3 or more times).
- Daily check-in: wake time, sleep score, steps and mood. No out-of-bed time.
- Clock and calendar on the day view are must-haves.
- Every side card on the day view can collapse.
- "How was your day?" is one line. The sticky note is separate.
- One-off monthly items are tasks with a due date, not goals.

## Week view order (2 Jan 2027)
- Sid: "Let's get tasks up top, habits in maybe a card below that." Order is now Tasks by day, Habits card, Goals, Highlights, Describe your week.
- Habits card look: Sid picked the big section heading with the week's count ("The big heading works.") over the small side-card label.

## Habits in past weeks (2 Jan 2027)
- Sid: "Yes. Past weeks, not future weeks." Habits (Do and Avoid) can be ticked in past weeks and the current week; future days stay locked. A habit now shows in weeks before the one it was added in.

## Quick fixes from the 2 Jan call
- Add box: Cancel button; Escape or a click outside closes it. Hint now matches the When pick.
- Edit or delete a habit or goal by clicking its name; Delete has Undo.
- Due dates: "Due" row in the Add box (No due date / Pick a date); open tasks show "Due Fri, 15 Jan".
- Off-today bar on day, week and month views ("Viewing a past day: ..."), with Back to today / this week / this month (Sid: "Yep, you can do that.").
- Someday rows get a Today button (Sid: "Do it.").
- Task edit (Sid: "Yes, add task edit"): click a task's name to change its name, day, due date and goal; Delete has Undo. Drag and tick are unchanged.
- Habits tab (Sid: "Okay, build it."; "Don't remove it from the week for now."): Habits sits next to Today, Week and Month, with a Week / Month toggle, tickable, same data as everywhere. Month view lists each habit's count with a link to the tab. Week view's habits card is unchanged. Month layout pending Sid's pick: A strip (default) or B calendar per habit (?hm=b).

## Habits tab layout (2 Jan 2027)
- Sid picked layout A, Stacked, from three canvas options: the week or month first, then Trends (share done each week and by weekday, last 12 weeks), then a row per habit (12-week line, last 30 days, current and best run).
- Avoid habits count in the charts; a kept day counts as done.
- Month is an overview only: a dot per day, nothing to tick. Ticking stays in Week. The calendar variant (?hm=b) is gone.
- Totals sit at heading size beside the section title ("17 of 38 this week"), with the label small.
- No sample data in the app (Sid: "remove the sample data now"); the charts fill in from real ticks after two weeks.

## Waist in the week tracker (2 Jan 2027)
- Sid's ask: "Add Waist (cm) with weight to weekly". Weight and Waist now sit side by side as two tiles under sleep and steps, each typed once a week with one decimal, saved per week, with the change from last week.
