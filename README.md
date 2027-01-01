# Project Sift

Working name. A personal planner, built like a product, with one user: Sid.

It covers a day, week and month view with goals, habits, tasks and a daily check-in. It is not a notes app or a journal.

## What's here

- `docs/brief.md`: the problem, what the planner must do and what's out of scope
- `docs/decisions.md`: a dated log of every decision
- `docs/open-questions.md`: what still needs an answer
- `docs/data-model.md`: what the planner stores and how each screen reads it (draft)
- `design/`: design system tokens, components and the screen files
- `app/`: the app itself. Plain HTML, CSS and JavaScript with no build step. It uses `design/tokens.css` and `design/components.css` directly and keeps its data in the browser (localStorage) until Supabase is set up.

## Live app

https://whattamenon.github.io/Project-Sift/ (GitHub Pages, from the `gh-pages` branch). Data stays in the browser you use it in.

## Design canvases

- Look and screens: https://claude.ai/artifact/QATmb6zSWaVxnK44kznZYu
- Early sketches: https://claude.ai/artifact/8djZFEGpjo51bcfksbX1Pm

## How we work

Each step is written here and logged in `docs/decisions.md` before the next one starts:
brief, foundations and data model, information architecture, design system, screens, build.
