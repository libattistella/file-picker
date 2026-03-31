# File Picker – Stack AI

A **Next.js 16** file-picker UI that connects to cloud-storage providers (Google Drive) through the [Stack AI API](https://www.stack-ai.com/). Users can browse a connection's file tree, select resources, create a **Knowledge Base**, and track the indexing status of every file.

---

## Table of Contents

1. [Tech Stack & Key Choices](#tech-stack--key-choices)
2. [Why React Query over SWR](#why-react-query-over-swr)
3. [Project Architecture](#project-architecture)
4. [Getting Started (Local Development)](#getting-started-local-development)
5. [Deployment Guide (Vercel)](#deployment-guide-vercel)

---

## Tech Stack & Key Choices

| Layer               | Technology              | Rationale                                                  |
| ------------------- | ----------------------- | ---------------------------------------------------------- |
| **Framework**       | Next.js 16 (App Router) | Server components, API route handlers, file-system routing |
| **Language**        | TypeScript 5            | End-to-end type safety                                     |
| **Server State**    | TanStack React Query v5 | See [below](#why-react-query-over-swr)                     |
| **UI Components**   | shadcn/ui (Radix Nova)  | Accessible, composable, copy-paste primitives              |
| **Styling**         | Tailwind CSS v4         | Utility-first, zero-runtime CSS                            |
| **Icons**           | Lucide React            | Tree-shakeable, consistent icon set                        |
| **Package Manager** | pnpm                    | Fast installs, strict peer deps, workspace support         |

---

## Why React Query over SWR

Both TanStack React Query (RQ) and Vercel's SWR are excellent data-fetching libraries, but this project benefits specifically from capabilities that RQ provides out of the box:

### 1. Infinite Query Primitives

The Stack AI connections API is cursor-paginated. RQ's `useInfiniteQuery` offers first-class `getNextPageParam`, `fetchNextPage`, and `pages` array support. SWR requires manual page-array management via `useSWRInfinite`, with no built-in concept of a cursor chain.

```ts
// React Query — first-class infinite pagination
useInfiniteQuery({
  queryKey: ["connections", connectionId, "resources", resourceId],
  queryFn: ({ pageParam }) => fetchPage(pageParam),
  getNextPageParam: (last) => last.nextCursor ?? null,
  initialPageParam: null,
});
```

### 2. Fine-Grained Cache Manipulation

When a Knowledge Base is created the app seeds optimistic data for several cache entries at once (`setQueryData`, `removeQueries`, `invalidateQueries`). RQ's `QueryClient` exposes a rich imperative API for this; SWR's `mutate` is limited to a single key at a time and has no `removeQueries` equivalent.

### 3. Conditional Polling with `refetchInterval`

KB sync status requires polling that **stops** once all resources are indexed. RQ's `refetchInterval` accepts a function that receives the query state and returns a dynamic interval (or `false` to stop). SWR's `refreshInterval` is a static number — dynamic polling requires a custom wrapper.

### 4. Query Prefetching on Hover

`queryClient.prefetchInfiniteQuery()` lets us warm the cache when the user hovers over a folder, making expansion feel instant. SWR's `preload` can achieve something similar but doesn't integrate as deeply with the infinite-query pattern.

### 5. Structural Sharing & Render Optimization

RQ performs structural sharing of results by default, preventing unnecessary re-renders when data is refetched but unchanged. SWR v2 added partial support, but RQ's implementation is more mature, particularly with infinite queries.

### 6. DevTools

`@tanstack/react-query-devtools` provides a visual cache inspector for every query key, which is critical for debugging the multi-level tree cache in this project.

---

## Project Architecture

```
src/
├── app/                         # Next.js App Router
│   ├── layout.tsx               # Root layout (fonts, QueryProvider, TooltipProvider)
│   ├── page.tsx                 # Entry point → <FilePicker />
│   └── api/                     # Server-side API route handlers (BFF proxy)
│       ├── connections/         # GET connections, GET children by resource_id
│       └── knowledge-bases/     # CRUD KB, GET KB children, POST sync, DELETE resource
│
├── components/
│   ├── filePicker/              # <FilePicker /> — top-level layout (sidebar + explorer)
│   ├── connectionsExplorer/     # Sidebar listing connections (desktop + mobile)
│   ├── resourcesExplorer/       # Main file tree, filter toolbar, KB status bar
│   │   ├── context/             # ResourcesContext — KB state, optimistic updates
│   │   ├── hooks/               # useTableControls, useTreeFilter, useResourceSelection
│   │   └── components/          # ResourceTreeNode, ResourceItem, TableToolbar, etc.
│   ├── providers/               # React Query provider (client boundary)
│   └── ui/                      # shadcn/ui primitives
│
├── hooks/                       # Shared data-fetching hooks
│   ├── useConnections.ts        # useQuery — list connections
│   ├── useResources.ts          # useInfiniteQuery — list resources + prefetch
│   └── useKnowledgeBases.ts     # useQuery/useMutation — KB CRUD, sync, status
│
├── lib/
│   ├── api.ts                   # apiFetch (server), clientFetch (client)
│   ├── auth.ts                  # Supabase password auth, token caching
│   ├── constants.ts             # API_URL, AUTH_URL, credentials
│   └── utils.ts                 # cn(), keysToCamel(), keysToSnake()
│
├── types/
│   ├── schema.ts                # Domain types (Connection, Resource, KnowledgeBase)
│   ├── api.ts                   # PaginatedResponse<T>, ApiError
│   └── index.ts                 # Re-exports
│
└── styles/
    └── globals.css              # Tailwind v4 import + CSS variables
```

---

## Getting Started (Local Development)

### Prerequisites

| Tool        | Minimum Version         |
| ----------- | ----------------------- |
| **Node.js** | 18.x (20.x recommended) |
| **pnpm**    | 9.x                     |

If you don't have pnpm:

```bash
npm install -g pnpm
```

### 1. Clone & Install

```bash
git clone <repo-url>
cd file-picker
pnpm install
```

### 2. Configure Environment Variables

Create a **`.env.local`** file in the project root with the following variables:

```env
# Stack AI API
API_URL=https://api.stack-ai.com

# Supabase Auth (Stack AI's auth provider)
AUTH_URL=https://sb.stack-ai.com
AUTH_KEY=<your-supabase-anon-key>
AUTH_EMAIL=<your-stack-ai-email>
AUTH_PASSWORD=<your-stack-ai-password>
```

> **Security note:** These credentials are only used server-side in API route handlers. They are never sent to the browser. The Next.js BFF (Backend-For-Frontend) pattern keeps secrets safe.

### 3. Run the Dev Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). The page auto-updates as you edit files.

### 4. Other Scripts

| Command      | Description             |
| ------------ | ----------------------- |
| `pnpm build` | Production build        |
| `pnpm start` | Start production server |
| `pnpm lint`  | Run ESLint              |

---

## Candidate Improvements for Next Releases

### Test Coverage

The project currently has no automated tests. Recommended additions:

- **Unit tests** for pure helpers (tree-filter logic in `useTreeFilter`, selection logic in `useResourceSelection`).
- **Component tests** for `ResourceItem`, `ResourceTreeNode`, and `KnowledgeBaseStatus` using **React Testing Library** — covering checked states, loading skeletons, and status badge variants.
- **Integration tests** for the React Query hooks (`useResources`, `useKnowledgeBases`) with a mocked `clientFetch`, asserting optimistic updates, polling stop conditions, and cache invalidation sequences.
- **E2E tests** for the full file-picker flow (browse → select → create KB → watch sync complete) using **Playwright**.

### Search and Filters Persisted in the URL

Currently the toolbar's search text and filters live only in component state and are lost on navigation or page refresh. Improvements:

- Serialize `search`, `filters`, and the active `connectionId` into URL search params (e.g. `?connection=abc&view=tree&q=report`).
- Use Next.js `useRouter` / `useSearchParams` to read and write params so deep links remain shareable and browser back/forward works as expected.

### Multi-Connection Support

The current sidebar lists all connections but the explorer only shows one at a time. Future work:

- Allow users to open multiple connections side by side (split-pane or tabbed layout).
- Merge selections across connections into a single Knowledge Base.

### Error Boundaries

Unexpected errors in the tree, status bar, or mutation callbacks currently surface as unhandled exceptions. Future additions:

- Wrap `ResourcesExplorer` and `ConnectionsExplorer` in React **`ErrorBoundary`** components (e.g. via `react-error-boundary`) to catch render-time errors and show a recoverable fallback UI instead of a blank screen.
- Add per-query `onError` callbacks (or a global `QueryCache` error handler) to surface network/API failures as inline toast notifications.
