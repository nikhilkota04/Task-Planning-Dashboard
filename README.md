# Task Planning Dashboard

A modern, responsive task planning dashboard built with React, TypeScript, and Zustand. Features a Kanban board layout with drag-and-drop, dark mode, and full CRUD operations.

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
- [x] View tasks in a Kanban board (3 columns: To Do, In Progress, Done)
- [x] Create new tasks with title, description, status, priority, and due date
- [x] Edit existing tasks
- [x] Delete tasks with confirmation dialog
- [x] Mark tasks as completed / incomplete via checkbox
- [x] Filter tasks by status and priority
- [x] Search tasks by title (debounced)
- [x] Display total and completed task counts with progress bar

### Bonus
- [x] Drag-and-drop to change task status between columns
- [x] Persist data using localStorage
- [x] Bulk actions (select multiple tasks → mark as done)
- [x] Dark mode toggle (persisted, respects system preference)
- [x] Optimistic UI updates with rollback on error
- [x] Unit tests (55 tests across 7 files)

### UX
- [x] Loading states with spinner
- [x] Empty states per column
- [x] Error banner with dismiss
- [x] Smooth animations and transitions
- [x] Responsive layout (desktop / tablet / mobile)

### Accessibility
- [x] ARIA labels and roles
- [x] Keyboard navigation
- [x] Focus trapping in modals
- [x] Focus visible outlines
- [x] Screen reader support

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

| Decision | Rationale |
|---|---|
| **Zustand with slices** | Separates task state from filter state; selectors prevent unnecessary re-renders |
| **SCSS Modules** | Scoped styles, no class name collisions, full SCSS power (variables, mixins, nesting) |
| **Mock API with localStorage** | Simulates real network latency (400ms delay), data persists across sessions |
| **Optimistic updates** | Instant UI feedback; rollback mechanism on API failure |
| **@dnd-kit** | Modern, accessible, actively maintained drag-and-drop library |
| **No router** | Single-page dashboard — routing adds unnecessary complexity |
| **React.memo + selectors** | Prevents re-renders of cards/badges when unrelated state changes |

## AI Tools Usage

GitHub Copilot was used for:
- Scaffolding the initial project structure and component boilerplate
- Generating SCSS design tokens and responsive mixins
- Implementing drag-and-drop integration with @dnd-kit
- Creating the mock API service layer

All generated code was reviewed, restructured, and customized to fit the architecture.
