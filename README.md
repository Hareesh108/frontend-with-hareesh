# Learn Frontend with Hareesh

Learn Frontend with Hareesh is a hands-on frontend engineering challenge platform for developers practicing complex React, state management, UI implementation, performance, and frontend architecture problems.

## Features

- Dashboard with challenge totals and progress by difficulty
- Twelve-week practice activity heatmap showing distinct challenges practiced per day
- Basic, Intermediate, and Advanced challenge categories
- Custom category and subcategory management
- Challenge search and difficulty filters
- Challenge creation, editing, duplication, bookmarking, completion, and deletion
- Sandpack React playground with live preview
- Per-challenge implementation persistence
- Multiple reference solutions with trade-offs and code comparison
- Per-challenge acceptance and engineering self-review checklists, saved locally
- JSON import, export, and restore-to-default data controls
- Light and dark themes
- Responsive sidebar navigation
- Keyboard-first global challenge search

## Global Challenge Search

Press `Cmd + K` on macOS or `Ctrl + K` on Windows and Linux to open the command palette.

Search matches challenge titles, descriptions, tags, difficulty, categories, and subcategories. Use the arrow keys to select a result and press `Enter` to open it. Press `Escape` or click outside the dialog to close it.

## Engineering Self-Review

Each challenge includes checkable acceptance criteria and a reusable frontend quality checklist covering keyboard access, accessibility, responsive layouts, UI states, edge cases, and performance. Review progress is stored with that challenge in LocalStorage; code is not uploaded for review.

This feature takes inspiration from [Frontend Mentor's AI code review](https://www.frontendmentor.io/challenges), while keeping the review manual, transparent, and local to your browser.

## Tech Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Shadcn UI
- Zustand with LocalStorage persistence
- Sandpack
- Lucide React
- Zod
- Bun

## Getting Started

Install dependencies:

```bash
bun install
```

Start the development server:

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Commands

```bash
bun run dev
bun run lint
bun run build
bun run start
```

## Data Storage

Categories, challenges, implementations, solutions, bookmarks, completion status, and theme preferences are stored locally in the browser with Zustand and LocalStorage.

Use **Settings** to export or import application data, or restore the sample challenge library.

## Project Structure

- `app/` - Next.js App Router pages and layouts
- `components/` - application, workspace, solution, and management components
- `lib/` - Zustand store, sample data, types, and utilities
- `app/globals.css` - Tailwind and application styles
