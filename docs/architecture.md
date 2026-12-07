# Architecture — Residency-Aware Placement UI

> Status: **DRAFT for approval**. No code yet. This document covers Assignment 1, Task 1 (architectural design). Later it feeds the README, the project-structure description and the technical report.

## 1. Functional requirements

The app is the client for a data-and-computation placement simulator for hybrid medical systems. The assignment's generic modules map onto the domain like this:

| Assignment module         | Feature in this app                           | What the user does                                                                                                                                                 |
| ------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Authentication & profile  | `auth`                                        | Demo login, view and edit profile, log out                                                                                                                         |
| Project / task management | `scenarios`                                   | Create scenarios; manage **nodes** (jurisdiction, capacity, cost, latency), **data objects** (sensitivity class) and **compute tasks** (type, latency requirement) |
| Dashboard & analytics     | `analytics`                                   | Compare strategies (all-local, all-cloud, hybrid) on cost, mean/p95 latency and residency compliance                                                               |
| Data visualization        | `runs` (placement map) + `analytics` (charts) | See which node and jurisdiction each data object and task was placed on; see violations                                                                            |
| Notifications & settings  | `notifications`, `settings`                   | Get notified when a run finishes or violates residency; set language (RU/EN), theme, objective weights                                                             |

Non-functional requirements:

- Modules can be developed and demoed independently. Features never import each other.
- Server state goes through a single REST layer (mocked with MSW). Every request shows loading, success, error and empty states.
- Bilingual UI (RU default, EN).
- All data is synthetic. Results from the mock engine are labelled as demonstration-only.

## 2. Technology choices

| Concern              | Choice                                                                        | Why                                                                                                    |
| -------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| UI                   | React 19 + TypeScript (strict)                                                | Named in the brief; types document the domain                                                          |
| Build                | Vite                                                                          | Fast dev server; native ESM                                                                            |
| Routing              | React Router (data router)                                                    | Nested layouts, protected routes, lazy-loaded pages                                                    |
| Server state         | **RTK Query**                                                                 | Caching, tag-based invalidation, polling, generated hooks with built-in status flags                   |
| Client state         | **Redux Toolkit** slices                                                      | Session, notifications and settings; DevTools time-travel makes state updates predictable and demoable |
| Cross-feature events | RTK `listenerMiddleware` + shared event actions                               | Lets features react to each other without importing each other                                         |
| Mock API             | MSW v2                                                                        | Real `fetch` calls intercepted in the browser; no separate server to run                               |
| i18n                 | react-i18next                                                                 | Namespace per feature                                                                                  |
| Charts               | Recharts                                                                      | Declarative, React-native API                                                                          |
| Styling              | CSS Modules + design tokens (CSS custom properties)                           | No UI-kit lock-in; the visual system is designed separately                                            |
| Quality              | ESLint (with import-boundary rules), Prettier, Vitest + React Testing Library | Architecture rules are enforced by tooling, not by convention                                          |

## 3. Architectural style

The app is **feature-based with layers**, a simplified Feature-Sliced Design. There are five layers, and imports may only point **downward**:

```
app  →  pages  →  features  →  entities  →  shared
```

| Layer      | Responsibility                                                                                                                                  | May import                                   |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `app`      | Bootstrap: store, router, providers, app shell, listener registration                                                                           | everything below                             |
| `pages`    | Route-level composition. Assembles features and passes data between them through props                                                          | features, entities, shared                   |
| `features` | One user-facing capability each: UI, model (slice/listeners), API endpoints                                                                     | entities, shared (**never another feature**) |
| `entities` | Domain types and pure rules: `Node`, `DataObject`, `ComputeTask`, `Scenario`, `Run`, `Jurisdiction`, `SensitivityClass`, `isPlacementAllowed()` | shared                                       |
| `shared`   | Domain-agnostic: base API, UI kit, hooks, i18n setup, utils, config                                                                             | nothing in `src`                             |

Rules:

1. **Public API per slice.** Each feature or entity exposes only what its `index.ts` exports. Deep imports are lint errors.
2. **No feature-to-feature imports.** Cross-feature needs are met by (a) page composition, (b) shared event actions plus listeners, or (c) RTK Query cache tags.
3. **Container / Presenter inside features.** Containers (`*Container.tsx`) call hooks and select state. Presenters (`ui/*.tsx`) are pure props-in, JSX-out components and can be tested in isolation.
4. **Three-way separation of concerns:** UI (`ui/`), business logic (`model/`, pure functions in `entities/*/lib`), data access (`api/`, RTK Query endpoints only).

## 4. Diagrams

### 4.1 Layers and modules

```mermaid
flowchart TB
  subgraph APP[app]
    store[Redux store + listenerMiddleware]
    router[Router + ProtectedRoute]
    shell[App shell / layout]
  end

  subgraph PAGES[pages]
    pDash[DashboardPage]
    pScen[ScenariosPage / ScenarioEditorPage]
    pRun[RunResultPage]
    pAna[AnalyticsPage]
    pSet[SettingsPage / ProfilePage]
    pLogin[LoginPage]
  end

  subgraph FEATURES[features]
    fAuth[auth]
    fScen[scenarios]
    fRuns[runs]
    fAna[analytics]
    fNotif[notifications]
    fSet[settings]
  end

  subgraph ENTITIES[entities]
    eScen[scenario · node · data-object · compute-task]
    eRun[run · placement · metrics]
  end

  subgraph SHARED[shared]
    api[baseApi RTK Query]
    ui[UI kit · QueryState]
    lib[hooks · i18n · events · utils]
  end

  MSW[(MSW mock REST API<br/>synthetic data + demo engine)]

  APP --> PAGES --> FEATURES --> ENTITIES --> SHARED
  api -. fetch /api/* .-> MSW
```

### 4.2 Cross-feature communication: a run finishes

`runs` does not know `notifications` or `analytics` exist.

```mermaid
sequenceDiagram
  participant U as User
  participant R as runs (RunLauncherContainer)
  participant API as RTK Query (baseApi)
  participant M as MSW mock API
  participant L as listenerMiddleware
  participant N as notifications slice
  participant A as analytics (cached queries)

  U->>R: Start run (scenario, strategy, weights)
  R->>API: startRun mutation
  API->>M: POST /api/scenarios/:id/runs
  M-->>API: 202 {runId, status: queued}
  loop polling every 1s until done/failed
    R->>API: getRun(runId)
    API->>M: GET /api/runs/:id
  end
  M-->>API: {status: done, result}
  R->>L: dispatch runFinished({runId, violations})
  L->>N: notificationAdded("Run finished" / "Residency violation")
  API-->>A: tag 'Run' invalidated → analytics refetches
```

## 5. Project structure

```
src/
├── app/
│   ├── main.tsx              # entry point: starts the mock API, renders <AppProviders/>
│   ├── providers/            # AppProviders: store, i18n, router
│   ├── store.ts              # configureStore, typed hooks
│   ├── listeners.ts          # registers feature listeners (the cross-feature wiring)
│   ├── router.tsx            # routes, lazy pages, ProtectedRoute
│   └── layout/               # AppShell, Sidebar, TopBar
├── pages/
│   ├── dashboard/  login/  scenarios/  scenario-editor/
│   ├── run-result/  analytics/  settings/  profile/
├── features/
│   ├── auth/
│   │   ├── api/authApi.ts            # injectEndpoints: login, me
│   │   ├── model/authSlice.ts        # session, token
│   │   ├── ui/LoginForm.tsx          # presenter
│   │   ├── LoginFormContainer.tsx    # container
│   │   └── index.ts                  # public API
│   ├── scenarios/   (api · model · ui · containers · index.ts)
│   ├── runs/        (launcher, status polling, placement map)
│   ├── analytics/   (strategy comparison, charts)
│   ├── notifications/ (slice, listeners, toast, inbox)
│   └── settings/    (language, theme, objective weights; persisted)
├── entities/
│   ├── scenario/   # types: Scenario, Node, DataObject, ComputeTask
│   ├── run/        # types: Run, Placement, Metrics; lib: compliance helpers
│   └── residency/  # Jurisdiction, SensitivityClass, isPlacementAllowed()
├── shared/
│   ├── api/        # baseApi (createApi, tagTypes), error normalisation
│   ├── model/      # rootReducer (combineSlices), listenerMiddleware, appEvents, typed hooks
│   ├── ui/         # Button, Card, Table, Badge, QueryState, EmptyState…
│   ├── lib/        # hooks (useDebounce, usePersistedState), events.ts
│   ├── i18n/       # i18next init, locales/{ru,en}/common.json
│   └── config/     # env, constants
├── mocks/
│   ├── browser.ts  # MSW worker setup
│   ├── handlers/   # auth, scenarios, runs, analytics
│   ├── db/         # in-memory store, synthetic seed data
│   └── engine/     # demo placement strategies (NOT the thesis model)
└── vite-env.d.ts
```

## 6. State management

| State                                 | Where     | Tool                                         |
| ------------------------------------- | --------- | -------------------------------------------- |
| Scenarios, nodes, data objects, tasks | server    | RTK Query (`Scenario`, `Node`… tags)         |
| Runs and results                      | server    | RTK Query (`Run` tag, polling while running) |
| Analytics summaries                   | server    | RTK Query (invalidated by `Run`)             |
| Session (user, token)                 | client    | `authSlice` (persisted to `localStorage`)    |
| Notifications                         | client    | `notificationsSlice` (fed by listeners)      |
| Settings (lang, theme, weights)       | client    | `settingsSlice` (persisted)                  |
| Form drafts, UI toggles               | component | `useState` / `useReducer`                    |

Every request renders through the shared `<QueryState>` component, which maps `isLoading`, `isError`, empty data and success to consistent UI. A **"simulate API errors"** switch in Settings makes MSW fail a share of requests, so error states can be shown live during the defense.

## 7. Mock REST API (contract)

| Method             | Path                                 | Purpose                                                 |
| ------------------ | ------------------------------------ | ------------------------------------------------------- |
| POST               | `/api/auth/login`                    | Demo login, returns user + token                        |
| GET                | `/api/auth/me`                       | Current user                                            |
| GET / POST         | `/api/scenarios`                     | List / create scenarios                                 |
| GET / PUT / DELETE | `/api/scenarios/:id`                 | Scenario with nodes, data objects, tasks                |
| POST               | `/api/scenarios/:id/runs`            | Start a run `{strategy, weights}` → `202 {runId}`       |
| GET                | `/api/scenarios/:id/runs`            | Runs of a scenario                                      |
| GET                | `/api/runs/:id`                      | Run status and result (placements, metrics, violations) |
| GET                | `/api/analytics/summary?scenarioId=` | Metrics per strategy for comparison                     |

The demo engine in `mocks/engine` implements three deterministic strategies:

- **all-local:** everything on clinic edge nodes.
- **all-cloud:** everything on the cheapest cloud, including foreign ones, so identifiable data creates violations.
- **hybrid:** identifiable data stays on RK nodes; pseudonymised data may go to the national cloud; aggregated data may go anywhere.

It computes cost, mean/p95 latency and violation share from node attributes. It exists only to drive the UI and is labelled as such. When the real optimiser (Python, MILP / heuristic) exists, it replaces MSW behind the same contract.

## 8. Enforcing the architecture

- ESLint `import/no-restricted-paths` (or `eslint-plugin-boundaries`) encodes the layer rules and the no-feature-to-feature rule.
- Path aliases `@app`, `@pages`, `@features`, `@entities`, `@shared` keep imports readable and lintable.
- The root reducer and listener middleware live in `shared/model`, not in `app`. Features inject their slices (`slice.injectInto(rootReducer)`) and subscribe to events (`startAppListening`) without importing the `app` layer.
- Unit tests cover entity rules (`isPlacementAllowed`), slices and listeners, and presenters with RTL.

## 9. Alternatives (for the report)

| Alternative                                                      | Trade-off versus the chosen approach                                                                      |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Layered by technical type (`components/`, `services/`, `store/`) | Simpler at the start, but features spread across folders and coupling grows unnoticed                     |
| Context API instead of Redux Toolkit                             | No dependency, but no cache, polling or DevTools; re-render scope is hard to control as state grows       |
| Micro-frontends (Module Federation)                              | True independent deployment, but too much runtime and tooling overhead for one team and one app           |
| Angular (standalone + DI)                                        | Built-in DI and structure, but the brief allows React and RTK Query covers async state with less ceremony |
