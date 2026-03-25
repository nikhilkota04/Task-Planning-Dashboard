# Task Planning Dashboard

A modern, responsive task planning dashboard built with React, TypeScript, and Zustand. Features a Kanban board layout with drag-and-drop, dark mode, and full CRUD operations.

## Demo

https://github.com/user-attachments/assets/d91f8649-f4c0-4023-88ea-e01c969dd763


## Tech Stack

| Category | Technology |
|---|---|
| Framework | React 19 |
| Language | TypeScript |
| Build Tool | Vite 6 |
| State Management | Zustand (with slices + selectors) |
| Styling | SCSS Modules |
| Drag & Drop | @dnd-kit/core + @dnd-kit/sortable |
| Icons | Lucide React |
| IDs | uuid |
| Testing | Vitest + @testing-library/react + happy-dom |
| Commits | Commitizen (cz-conventional-changelog) |

## Getting Started

### Prerequisites

- Node.js ≥18
- npm ≥9

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### Build

```bash
npm run build
```

### Commit

```bash
npx cz
```

### Testing

```bash
# Run tests in watch mode
npm test

# Single run
npm run test:run
```

**Test suite: 7 files, 55 tests**

| File | Tests | Coverage |
|---|---|---|
| `storage.test.ts` | 5 | `loadFromStorage` / `saveToStorage`, namespacing, null & invalid JSON |
| `taskService.test.ts` | 9 | CRUD operations, `reorderTasks`, error cases for missing tasks |
| `store.test.ts` | 15 | All task actions (optimistic + rollback), `reorderTask`, `bulkMarkDone`, all filter actions |
| `useDebounce.test.ts` | 4 | Initial value, pre/post delay updates, timer reset on rapid changes |
| `Header.test.tsx` | 6 | Rendering, callbacks, theme toggle label |
| `TaskCard.test.tsx` | 9 | Rendering, edit/delete actions, checkbox toggle, selection, due date |
| `TaskStats.test.tsx` | 4 | Counts, percentage, progress bar aria attributes |

**Stack:** Vitest + @testing-library/react + happy-dom

## Features

### Core

- **Kanban Board** — Tasks are organized into three columns (To Do, In Progress, Done), each showing a live count badge. Columns display contextual empty states when no tasks match.

- **Create Task** — Open a modal form to add a new task with title, description, status, priority, and optional due date. Title is validated (minimum 3 characters) with inline error messages.

- **Edit Task** — Click the edit button on any card to modify all fields in the same modal form. Changes are applied optimistically for instant feedback.

- **Delete Task** — Removing a task triggers a confirmation dialog to prevent accidental deletions. The card is removed optimistically and restored if the operation fails.

- **Toggle Completion** — Each card has a checkbox to toggle between completed and incomplete. Completed tasks show a strikethrough style for clear visual distinction.

- **Filter by Status & Priority** — Dropdown filters let you narrow down tasks by status (To Do / In Progress / Done) or priority (Low / Medium / High). Filters combine with AND logic and can be cleared in one click.

- **Search** — A debounced (300ms) search bar filters tasks by title in real time, preventing unnecessary re-renders during fast typing.

- **Progress Stats** — A stats bar displays total tasks, completed count, and a visual progress bar with percentage. The bar uses proper ARIA attributes (`role="progressbar"`, `aria-valuenow`) for accessibility.

### Bonus

- **Drag & Drop** — Powered by `@dnd-kit`. Drag tasks between columns to change status or reorder within the same column. Includes keyboard sensor support, drag overlays, and drop-zone highlighting.

- **localStorage Persistence** — All tasks are stored under a namespaced key (`task-planning-dashboard:tasks`) so data survives page refreshes. Falls back to seed data on first visit.

- **Bulk Actions** — Select multiple task cards via checkboxes, then click "Mark Done" to batch-update their status. Selection count is shown in the filter bar and clears automatically after the action.

- **Dark Mode** — Toggle between light and dark themes via a sun/moon icon. The preference is persisted to localStorage and respects the system color scheme on first load.

- **Optimistic UI Updates** — Every mutation (create, edit, delete, move, reorder, bulk mark done) is applied to the UI immediately. If the mock API call fails, the previous state is rolled back and an error banner is shown.

- **Unit Tests** — 55 tests across 7 files covering storage utilities, the mock API service, Zustand store actions (including optimistic + rollback paths), hooks, and component rendering/interactions.

### UX

- **Loading States** — A full-page spinner with "Loading tasks…" appears during initial data fetch. Form buttons show "Saving…" / "Deleting…" and disable while a request is in flight.

- **Empty States** — Each Kanban column shows a contextual illustration and message when it has no tasks, guiding the user to create or drag tasks in.

- **Error Banner** — API failures surface as a dismissible banner at the top of the page with an `alert` role for screen readers.

- **Animations & Transitions** — Cards animate on status change (e.g., a "just done" pulse), drag overlays follow the cursor smoothly, and modals fade in/out.

- **Responsive Layout** — The board adapts from a multi-column desktop layout to a stacked mobile view using SCSS flexbox and breakpoint variables.

### Accessibility

- **ARIA Labels & Roles** — Interactive elements carry descriptive labels; the progress bar uses `role="progressbar"` with `aria-valuenow`/`aria-valuemin`/`aria-valuemax`.

- **Keyboard Navigation** — All actions (create, edit, delete, drag) are reachable via keyboard. The drag-and-drop library includes a dedicated keyboard sensor.

- **Focus Trapping** — Modals trap focus so Tab cycles only through modal controls. Focus returns to the triggering element on close.

- **Focus Visible Outlines** — Custom `:focus-visible` outlines ensure keyboard users always see which element is active.

- **Screen Reader Support** — Status changes, error messages, and progress updates are announced to assistive technology through appropriate ARIA roles.

## Project Structure

```
src/
├── components/
│   ├── __tests__/       # Component tests (Header, TaskCard, TaskStats)
│   ├── ui/              # Reusable primitives (Button, Input, Modal, Badge, etc.)
│   ├── Header/          # App header with theme toggle + new task button
│   ├── TaskStats/       # Total/completed counter + progress bar
│   ├── TaskFilters/     # Search + status/priority filters + bulk actions
│   ├── TaskBoard/       # Kanban board with 3 columns + drag-and-drop
│   ├── TaskCard/        # Individual task card (draggable)
│   ├── TaskForm/        # Create/Edit task modal form
│   ├── ConfirmDialog/   # Delete confirmation modal
│   └── ErrorBanner/     # Error notification banner
├── hooks/
│   ├── __tests__/       # useDebounce tests
│   ├── useSelectors.ts  # Zustand selectors (perf-optimized)
│   ├── useDebounce.ts   # Debounced value hook
│   └── useTheme.ts      # Dark/light mode toggle
├── services/
│   ├── __tests__/       # taskService tests
│   └── taskService.ts   # Mock API (CRUD + simulated latency + localStorage)
├── store/
│   ├── __tests__/       # Store + filter slice tests
│   ├── index.ts         # Combined Zustand store
│   ├── taskSlice.ts     # Tasks state + actions (optimistic updates)
│   └── filterSlice.ts   # Filter state + actions
├── types/
│   ├── task.ts          # TypeScript interfaces + constants
│   └── index.ts         # Re-exports
├── utils/
│   ├── __tests__/       # Storage util tests
│   ├── storage.ts       # localStorage helpers
│   └── seed.ts          # Initial mock data
├── styles/
│   ├── _variables.scss  # Design tokens (colors, spacing, breakpoints)
│   └── global.scss      # CSS reset + theme variables + base styles
├── App.tsx              # Root layout
├── App.module.scss      # App-level styles
├── main.tsx             # Entry point
└── vite-env.d.ts        # SCSS module type declarations
```

## Architecture Decisions

### Zustand (Slices Pattern)

Zustand was chosen over Redux for its minimal boilerplate while still keeping state predictable. The store is split into two slices — `taskSlice` (tasks, loading, error, and all CRUD/bulk actions) and `filterSlice` (search query, status filter, priority filter) — composed together via `create()`:

```ts
export const useAppStore = create<AppStore>()((...a) => ({
  ...createTaskSlice(...a),
  ...createFilterSlice(...a),
}));
```

Custom selectors in `useSelectors.ts` derive filtered/sorted data and are consumed by components individually, so a change to filters never re-renders the header, and a new task never re-renders the filter bar.

### SCSS Modules

Every component has a co-located `.module.scss` file. Class names are locally scoped at build time, eliminating naming collisions without a CSS-in-JS runtime cost. Shared design tokens (colors, spacing, breakpoints, shadows) live in `_variables.scss` and are imported where needed, keeping theming centralized. Nesting and mixins reduce repetition for responsive breakpoints and state variants.

### Optimistic UI Updates

All mutations follow the same pattern:

1. **Snapshot** the current state.
2. **Apply** the change to the store immediately (the user sees instant feedback).
3. **Call** the mock API in the background.
4. **On failure**, roll back to the snapshot and surface an error banner.

This gives the dashboard a near-zero latency feel while guaranteeing data consistency — if `taskService` throws, the UI reverts to its last known-good state.

### @dnd-kit

`@dnd-kit` was chosen over older libraries (e.g., `react-beautiful-dnd`, which is no longer maintained) for its modern React architecture, built-in accessibility (keyboard sensor, screen reader announcements), and fine-grained control over drag overlays, collision detection, and sortable strategies. The board uses both **cross-column drops** (status change) and **same-column reorder** (array splice + persist).

### Mock API (`taskService.ts`)

Since this is a frontend-only project, the service layer simulates a real backend:

| Endpoint | Behaviour |
|---|---|
| `fetchTasks()` | Reads tasks from localStorage (falls back to seed data on first visit) |
| `createTask(input)` | Generates a UUID, attaches a `createdAt` timestamp, appends to stored array |
| `updateTask(id, input)` | Merges partial input into the existing task; throws if the ID is missing |
| `deleteTask(id)` | Filters the task out; throws if the ID doesn't exist |
| `reorderTasks(tasks)` | Persists the full reordered array after a drag-and-drop |

Every function awaits a **400 ms simulated delay** (`setTimeout` wrapped in a `Promise`) so loading spinners and optimistic rollbacks can be observed just like they would against a real API. All data is read from and written to localStorage under the namespaced key `task-planning-dashboard:tasks`, so tasks persist across page reloads without any external server.

### Other Decisions

| Decision | Rationale |
|---|---|
| **No router** | Single-page dashboard — routing adds unnecessary complexity |
| **React.memo + selectors** | Prevents re-renders of cards/badges when unrelated state changes |
| **Commitizen** | Enforces conventional commits for a clean, parseable git history |

## AI Tools Usage

GitHub Copilot was used for:
- Scaffolding the initial project structure and component boilerplate
- Generating SCSS design tokens and responsive mixins
- Implementing drag-and-drop integration with @dnd-kit
- Creating the mock API service layer

All generated code was reviewed, restructured, and customized to fit the architecture.
