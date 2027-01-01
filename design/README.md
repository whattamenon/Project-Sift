# Design

Tokens and component specs go here once the foundations are settled.

- `tokens.css` and `tokens.md`: colour, spacing, type, radii, sizes and shadow, named by role (v1, approved)
- `components/`: one spec per component with its states
- `components.md`: each component's purpose, parts, states and the tokens it uses
- `components.css`: the components' styles, shared by the design system page and the screens
- `screens/day.html`, `screens/week.html`, `screens/month.html`: the three views, built only from tokens and components. The nav links them, and the theme switch in the header shows dark mode.
- `system/index.html`: the design system page. Open it in a browser to see every token and component.

## Known component requirements

- Task row: checkbox with a check mark when done, drag handle, optional goal tag, bigger tap area.
- Habit: reads as a tick-off, not a button.
- Card: collapsible header.

## Text and layout rules

- Labels and titles stay on one line. Long ones end in an ellipsis, with the full text on hover.
- Counts (like "3 of 5") never wrap and use tabular figures.
- Goal cards show only the goal name and its count on one line, like "2 of 4", or "6 done" for goals without a number. No progress bars, tracks or dots. Every row has the same height and gap. (Sid: "Remove the bars. Just show the goals and two out of four or whatever.")
