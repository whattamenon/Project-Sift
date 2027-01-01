# Design

Tokens and component specs go here once the foundations are settled.

- `tokens.json`: spacing, type, radii, colour (named by role, not colour)
- `components/`: one spec per component with its states

## Known component requirements

- Task row: checkbox with a check mark when done, drag handle, optional goal tag, bigger tap area.
- Habit: reads as a tick-off, not a button.
- Card: collapsible header.

## Text and layout rules

- Labels and titles stay on one line. Long ones end in an ellipsis, with the full text on hover.
- Counts (like "3 of 5") never wrap and use tabular figures.
- Progress bars span the full width of their card, with the same height and gap on every row.
- Goals without a number show their count and a row of dots in place of the bar, one dot per task done (4px dots, 4px apart, accent colour), up to 12. The dots sit in the same 4px lane as the bars, so every row has the same height. (Sid: "Dots is fine.")
