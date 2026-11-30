# Task Tracker Redesign

## Goal

Replace the starter's plain HTML table (Times New Roman, fixed 900px width, inline styles) with the "Weekly Task Queue" design: a card-based layout, a purple accent, clear priority badges, overdue highlighting, and a toolbar with search and sort.

## What changed

| File | Change |
|---|---|
| `client/index.html` | Fixed broken `<link>` tags (curly quotes) so the Plus Jakarta Sans font loads. Added a viewport meta tag. |
| `client/src/main.jsx` | Imports `./App.css`. Without this import, the stylesheet is never applied. |
| `client/src/App.css` | New stylesheet. Design tokens are colour and typography values. Fixed the curly quotes in `font-family`. Added styles for the subtitle, error banner, toolbar, search, sort, checkbox, overdue label, empty state and small-screen layout. |
| `client/src/App.jsx` | Rewritten UI. Same data flow, plus search, sort, overdue detection, error handling and input validation. |
| `REDESIGN.md` | This document. |

## Design system

**Colours**

| Token | Value | Used for |
|---|---|---|
| Background | `#F4F5F9` | Page |
| Surface | `#FFFFFF` | Cards, inputs |
| Border | `#E5E7EB` / `#D1D5DB` | Card and input borders |
| Text | `#1F2430` | Primary text |
| Muted | `#6B7280` | Secondary text, table headers |
| Accent | `#5B4BDB` | Primary button, active filter, checkboxes |
| Danger | `#DC2626` / `#FEF2F2` | Delete button, overdue, error banner, high priority |
| Warning | `#F59E0B` / `#FFFBEB` | Medium priority |
| Success | `#16A34A` / `#F0FDF4` | Low priority |

**Typography:** Plus Jakarta Sans (Google Fonts, weights 400 to 700), with `system-ui` as the fallback.

**Layout:** a single centred column, `max-width: 900px`. Cards use a 10px radius and a 1px border, with no shadow.

## Component structure

```
App
├── header        title, subtitle (total · left · completed)
├── error banner  dismissible, shown on any failed request
├── task form     card: title, priority, due date, "+ Add Task"
├── filter bar    All / Active / Done tabs with counts
│                 search input and sort select
└── task table    card containing:
    ├── row       checkbox · title (or inline edit) · priority badge · due date · actions
    └── empty state
```

The app is still a single component. It is small enough that splitting it would add more indirection than it removes. If the app grows, the natural splits are `TaskForm`, `TaskToolbar` and `TaskRow`.

## Behaviour changes

| Area | Before | After |
|---|---|---|
| Filtering | All / Active / Done | Same, now with counts in each tab |
| Search | None | Case-insensitive match on the title |
| Sorting | Fixed (newest first) | Newest, Oldest, Priority, Due date |
| Overdue | Not shown | Due date is in the past and the task is not done. Shown in red. |
| Priority display | Coloured text | Badge with an arrow (↑ High, — Medium, ↓ Low) |
| Empty due date | Blank cell | "No due date" in muted text |
| Add / edit with blank title | Allowed | Rejected (`required` in the form, `trim()` in JS) |
| Failed API calls | Silently ignored | Error banner, click to dismiss |
| Inline edit | Enter did nothing | Enter saves, Escape cancels, the field auto-focuses |
| State updates | `setTasks([task, ...tasks])` (stale closure risk) | `setTasks(prev => …)` |

## Known limitations

- **Overdue uses the browser's local date.** A task due today is not overdue. The comparison is a string compare on `YYYY-MM-DD`, which is correct for that format.
- **Due date sort puts tasks with no date last.** This is done with a `"9999"` sentinel.
- **Priority sort is high to low.** Ties keep the order from the previous sort step, which is not guaranteed to be stable across browsers. Add a secondary key (e.g. `id`) if this matters.
- **Inline edit only changes the title.** Priority and due date can't be edited after creation. This matches the original app.
- **Icons are inline SVG**, so there is no icon dependency. Only Edit and Delete have icons. The Add button uses a plain `+`.
- **Search and sort run on the full list in memory.** This is fine for a starter app. For thousands of tasks, move filtering to the API.
- **No automated tests** cover the UI.

## Verification checklist

Run `npm run dev`, open http://localhost:5173, and check:

- [ ] The title uses Plus Jakarta Sans (check in DevTools → Computed → font-family).
- [ ] The page background is `#F4F5F9` and the table sits inside a white card.
- [ ] Adding a task with only spaces does nothing.
- [ ] Adding a task with a past due date shows a red "Overdue" label.
- [ ] Checking a task strikes it through and moves it between Active and Done counts.
- [ ] Search narrows the list as you type. Clearing it restores the list.
- [ ] Each sort option reorders the rows.
- [ ] Edit → Enter saves, Escape cancels, Cancel discards.
- [ ] Stopping the API server and then adding a task shows the error banner.
- [ ] Resize below 720px: the toolbar wraps and nothing overflows horizontally.

## Next steps

1. Add `aria-label`s to the icon-only controls and check colour contrast on the muted text (`#6B7280` on `#F4F5F9`).
2. Move `PRIORITY_ORDER`, `PRIORITY_LABEL` and the `validate` rules to a shared file so the client and server agree.
3. Add a confirmation step for delete.
4. Consider dark mode by moving the colour tokens to CSS custom properties on `:root`.

# Tools
1. Claude 
Prompt: You are a senior developer, update this code (old app.jsx) to create this ui(screenshot of the one we agreed on as a group), do not add extra functionalities.

2. One thing ai got wrong.
Nothing 