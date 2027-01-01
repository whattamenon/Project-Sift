# Design tokens

First draft, 2027-01-01, approved by Sid ("Looks good, components"). Taken from the day view in H1 Clean white. Built to change: the look changes here, in one place.

Names say what a value is for. Components use only these names. The values live in `tokens.css`. See them all on `system/index.html`.

## Colour

| Token | Light | Dark (to check) | Where it's used | Note |
|---|---|---|---|---|
| `--color-bg` | `#FFFFFF` | `#161615` | Root of the day view |  |
| `--color-surface` | `#F6F6F5` | `#1F1F1E` | Side cards, habit pills |  |
| `--color-surface-raised` | `#FFFFFF` | `#2A2A28` | Date picker popover | White with a shadow, so it lifts off the cards |
| `--color-surface-muted` | `#EFEFED` | `#2C2C2A` | Stuck prompt, selected mood, hover |  |
| `--color-border` | `#E5E5E3` | `#353533` | Row dividers, inputs, calendar divider |  |
| `--color-border-strong` | `#8A8A87` | `#7C7C78` | Empty checkboxes | Darkened from #A3A3A0 so checkbox edges reach 3:1 on white |
| `--color-text` | `#1A1A1A` | `#EDEDEA` | Tasks, headings, numbers |  |
| `--color-text-muted` | `#5F5F5F` | `#ABABA6` | Labels, counts, section titles |  |
| `--color-text-subtle` | `#6E6E6B` | `#93938E` | Input placeholders | 4.5:1 on cards (darkened from #767674) |
| `--color-action` | `#1A1A1A` | `#EDEDEA` | Today tab, + Add anything, today marker |  |
| `--color-on-action` | `#F6F6F5` | `#1A1A1A` | Button labels, today's number |  |
| `--color-accent` | `#4F7A5C` | `#7FB08E` | Ticked tasks and habits |  |
| `--color-on-accent` | `#FFFFFF` | `#121A14` | Tick inside done boxes |  |
| `--color-accent-soft` | `#E8F0EA` | `#22302A` | Kept for later |  |
| `--color-sticky` | `#F6E9C4` | `#E6D49E` | Sticky note card | Stays yellow in dark mode |
| `--color-sticky-text` | `#23211D` | `#23211D` | Sticky note text |  |
| `--color-sticky-muted` | `#5E5A52` | `#5A5446` | Sticky note card title |  |
| `--color-danger` | `#B3261E` | `#F0877C` | Delete icon on hover |  |
| `--color-status-good` | `#4F7A5C` | `#8CC29C` | Check-in word when a value meets the goal | Same green as the accent |
| `--color-status-ok` | `#9A6410` | `#DDB05A` | Check-in word in the middle band | Calm amber, 4.6:1 on cards |
| `--color-status-bad` | `#B4493F` | `#EE9384` | Check-in word below the goal | Softer than the delete red |
| `--color-focus` | `#4F7A5C` | `#8CC29C` | Keyboard focus outline, 2px |  |
| `--color-scrim` | `rgba(26, 26, 26, 0.32)` | `rgba(0, 0, 0, 0.6)` | Behind the sweep and the Add box | Dims the day view so the dialog stands out |

Dark values are a first draft for Sid to check: warm near-black, not pure black, every text pair at 4.5:1 or more and every control edge at 3:1 or more. The sticky note stays yellow. The popover shadow is darker in dark mode.

## Spacing

Every padding, gap and margin uses this scale.

| Token | Value | Where it's used |
|---|---|---|
| `--space-1` | 4px | Calendar cell gaps, arrow pairs |
| `--space-2` | 8px | Pill gaps, nav gaps, header groups |
| `--space-3` | 12px | Gaps inside task rows, pill padding |
| `--space-4` | 16px | Card body gaps, button side padding |
| `--space-5` | 24px | Card padding, column gaps in cards |
| `--space-6` | 32px | Column gaps, section gaps, page top |
| `--space-7` | 48px | Page side and bottom padding |

## Type

Inter, weights 400, 500 and 600. Numbers use tabular figures.

| Token | Size | Line height | Weight | Where it's used | Note |
|---|---|---|---|---|---|
| `--text-caption` | 12px | 1.4 | 500 | Weekday letters, small labels | 13px labels rounded to 12 |
| `--text-label` | 14px | 1.4 | 500 | Section titles, counts, buttons, calendar numbers |  |
| `--text-body` | 16px | 1.4 | 400 | Tasks, goals, Someday, habits | 15px goal and Someday text rounded to 16 |
| `--text-title` | 20px | 1.3 | 600 | Today and Habits headings | 22px and 18px headings merged to 20 |
| `--text-heading` | 24px | 1.3 | 500 | Date and time headline |  |

## Radius

| Token | Value | Where it's used |
|---|---|---|
| `--radius-xs` | 6px | Checkboxes |
| `--radius-sm` | 8px | Calendar cells, today marker, inputs, small icon buttons |
| `--radius-md` | 12px | Stuck prompt, sticky field |
| `--radius-lg` | 16px | Cards, date picker popover |
| `--radius-pill` | 999px | Buttons, pills, nav tabs |

## Sizes and borders

| Token | Value | Where it's used |
|---|---|---|
| `--size-control-sm` | 32px | Calendar cells, month arrows, dropdowns |
| `--size-control` | 44px | Buttons, icon buttons, pills, mood faces, fields |
| `--size-row` | 52px | Task rows |
| `--size-checkbox` | 24px | Checkboxes, inside a 44px hit area |
| `--size-nav` | 36px | Nav pills (Today, Week, Month) |
| `--size-popover` | 296px | Date picker width, same as the right column |
| `--size-dialog` | 560px | Sweep and Add box width |
| `--border-width` | 1px | Hairlines and field underlines |
| `--border-width-control` | 1.5px | Checkbox outline |
| `--focus-width` | 2px | Focus ring |
| `--focus-offset` | 2px | Gap between a control and its focus ring |
| `--label-optical-offset` | 1px | Moves button, nav pill and habit pill labels down, because Inter's capitals read slightly high when centred |

## State and motion

| Token | Value | Where it's used |
|---|---|---|
| `--opacity-disabled` | 0.4 | Disabled buttons and switches |
| `--duration-fast` | 150ms | Switch thumb and press feedback; off with Reduce Motion |
| `--press-scale` | 0.97 | Buttons, pills and mood faces while pressed; off with Reduce Motion |

## Shadow

| Token | Value | Where it's used |
|---|---|---|
| `--shadow-popover` | `0 8px 24px rgba(0, 0, 0, 0.12)` | Date picker popover |
| `--shadow-dialog` | `0 16px 48px rgba(0, 0, 0, 0.18)` | Sweep and Add box |

## Merged or rounded from H1

- Type: 13px became 12px, 15px became 16px, 17px (the Planner name) became 16px semibold, and 18px and 22px headings became 20px.
- Line height: 1.5 on the stuck prompt and sticky note became 1.4.
- Radius: 24px buttons and pills became a true pill (999px).
- Checkbox: 22px and nearly round became a 24px square with 6px corners and a darker outline (Sid: "checkboxes look too tiny and not square").
- The popover is white (`surface-raised`) with a shadow, not the grey card colour.
- Spacing needed no rounding.
