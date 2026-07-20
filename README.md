# Meeting Insight Studio

A production-quality **frontend-only** demonstration of a premium meeting-intelligence SaaS.
Everything runs in the browser — there is **no backend, no database, no API, and no external
AI service**. Simulated "AI" summaries, analytics, and meeting history are derived
deterministically from mock data, and all state persists to `localStorage`.

Built to deploy on the **Vercel Hobby plan** (or any static host) with zero server-side
infrastructure — and, in keeping with Hobby's non-commercial terms, it carries **no pricing**.

## Design language

The interface uses a **warm editorial** design language — cream paper surfaces, a Fraunces
serif display face paired with Inter, and an earthy clay + sage palette. No glassmorphism, no
neon glow, no tech grid. The goal is something calm, human and legible for a **non-technical
audience**, styled deliberately unlike the usual dark-mode developer-tool look. Dark mode is a
warm espresso variant, and the accent colour is user-switchable across seven warm hues.

The marketing site takes this further with an unusual **broadsheet-newspaper layout**: a
masthead with a folio line (today's localized date + issue number), an asymmetric multi-column
front page with an "In this issue" index and a framed "Fig. 1" of the interactive preview, true
justified newspaper columns with drop caps and column rules, a boxed pull-quote and a
"Questions & Answers" column, and **"Continued in Features →" jump-lines** that double as
navigation. Each inner page is a "section front." It's an intentionally different information
architecture from the usual centered-vertical-stack SaaS page, while staying instantly familiar
to anyone who has read a newspaper. **Light is the default theme**; the theme and language
controls live in the footer rather than the header.

## Highlights

- **Multi-page marketing site** — Home (a broadsheet front page), Features, How it works, Our
  story and Contact, each a real route (a newspaper "section front") with a shared layout.
  Interactive framed preview, editorial typography, a "Q&A" column and a working (local-only)
  contact form. Every button leads somewhere.
- **Localization** — the whole marketing site and workspace chrome switch live between
  **English and Spanish** from the footer; even the hero preview and the folio date translate.
- **Meeting editor** — searchable transcript with speaker tags, collapsible sections,
  highlights, inline comments, editable lines, action-item creation and keyboard shortcuts.
- **AI Insights panel** — summary, decisions, risks, action items and next steps that
  **re-generate whenever the transcript changes** (a deterministic engine scans the text; no
  model or network is involved).
- **Kanban** — drag-and-drop board (dnd-kit) with priorities, assignees, labels, filters and
  animated reordering.
- **Decisions** — sortable, filterable table (TanStack Table) with an editing side sheet.
- **Risks** — a likelihood × impact matrix with owned, status-tracked risk cards.
- **Timeline** — a zoomable, scrollable line of meetings, decisions, deadlines and risks.
- **Analytics** — Recharts dashboards (meeting load, task throughput, workload, speaker
  participation, risk score) built to accessible, colorblind-safe standards with table views.
- **Calendar** — month / week / day views with drag-to-reschedule events.
- **Settings** — live theme switching, seven accent colors, density, reduced motion,
  language and notification preferences.
- **Global** — command palette (⌘/Ctrl+K), fuzzy global search (Fuse.js), toast
  notifications, context menus, loading skeletons, a floating action button, tooltips,
  animated empty states, resizable panels, keyboard navigation, undo/redo, a demo-mode
  banner and a simulated notification feed.

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · shadcn/ui + Radix · Framer Motion ·
React Router · React Hook Form + Zod · Recharts · dnd-kit · TanStack Table · Sonner ·
date-fns · Lucide · react-resizable-panels · Fuse.js · Fraunces + Inter (Fontsource).

## Getting started

```bash
npm install
npm run dev        # start the dev server
npm run build      # type-check + production build to dist/
npm run preview    # preview the production build
```

## Deploying to Vercel

This is a static SPA. Import the repository into Vercel and use the defaults:

- **Framework preset:** Vite
- **Build command:** `npm run build`
- **Output directory:** `dist`

`vercel.json` rewrites all non-asset routes to `index.html` so client-side routing
(deep links like `/app/analytics`) works on refresh. No environment variables or
server functions are required.

## Architecture

```
src/
  components/
    layout/     app shell, sidebar, topbar, command palette, FAB, notifications
    shared/     reusable pieces (stat cards, charts, avatars, badges, empty states)
    ui/         shadcn/ui primitives
    dialogs/    global create/edit dialogs (meeting, task, event)
  features/     feature-based folders (marketing, meetings, tasks, decisions, risks,
                timeline, analytics, calendar, settings)
  store/        React context providers (settings, data + undo/redo, notifications, overlays)
  hooks/        reusable hooks (shortcuts, media query, insights, fake loading)
  lib/          utilities (fake-AI engine, search index, dates, storage, i18n, constants)
  data/         seeded demo data (people, transcripts, workspace seed)
  types/        shared domain types
```

### The "AI"

`src/lib/fake-ai.ts` is the entire intelligence layer. It scans transcript sentences for
decision / risk / action-item language and assembles a summary, topic list and risk score.
Because it is deterministic and synchronous, editing a transcript line visibly changes the
insights — with a short simulated "thinking" shimmer — and never touches the network.

### Data & persistence

A single reducer in `src/store/data-context.tsx` holds the workspace with snapshot-based
**undo/redo** and debounced write-through to `localStorage`. Use the profile menu or
Settings → *Reset demo data* to restore the seeded workspace at any time.

### Localization

Short UI strings (navigation, actions, page descriptions) live in `src/lib/i18n.ts`;
long-form marketing copy lives in `src/features/marketing/content.ts`. Both are fully
translated into English and Spanish, and the language is switched live from the menu in the
nav or topbar (persisted with the rest of the settings). To add a language, extend the
`Language` union in `src/types` and fill in the two dictionaries.

## Keyboard shortcuts

Press `?` anywhere in the workspace for the full list. Highlights: `⌘/Ctrl+K` command
palette, `⌘/Ctrl+Z` undo, `g` then `m/t/d/r/l/a/c/s` to navigate, `n` then `m/t/e` to create.

---

This is a design and engineering demo. The testimonials and company names are fictional, and
the AI output is simulated. There is no pricing — the app is a non-commercial demonstration.
