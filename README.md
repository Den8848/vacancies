# Vacancies

A single-page app for browsing job vacancies: search with filters and pagination, a details page, and saving vacancies with a heart. The UI is in Ukrainian and follows the provided Figma design at 375 px and 1280 px.

**Demo:** <https://vacancies-board.vercel.app>

## Features

- **List** with a text search, a city filter, a minimum salary and a remote-only checkbox. Pagination collapses distant pages into ellipses.
- **Shareable state.** Filters and the page live in the URL, so a link, a reload or the browser's back and forward buttons restore the exact view.
- **Details page** with a back link that returns to the list with the same filters.
- **Saving** with a heart from both the list and the details page. The heart updates instantly and rolls back if the request fails.
- **Every state is designed:** loading skeletons, an empty result with "reset filters", errors with "retry", and a not-found screen.
- **Accessible:**
  - full keyboard support and visible focus;
  - focus moves to the new content after navigation;
  - screen readers hear the result count after a search;
  - semantic HTML throughout.

## Tech stack

| Area           | Choice                                                      | Why                                                                                                                  |
| -------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Core           | React 18, TypeScript (strict), Vite                         | Matches the company stack. `strict` plus `noUncheckedIndexedAccess` catch mistakes at compile time.                  |
| Routing        | React Router 7 (library mode)                               | Two pages and a 404. The details route is lazy-loaded into its own chunk.                                            |
| Server state   | TanStack Query 5                                            | Caching, loading and error states, request cancellation and optimistic updates, without hand-written effects.        |
| Global state   | None                                                        | Server state lives in TanStack Query and filter state in the URL, so a Redux-style store would have nothing to hold. |
| Forms          | React Hook Form + Zod                                       | Validates the filters form (the salary must be a whole number ≥ 0).                                                  |
| Validation     | Zod                                                         | Also validates API responses, URL params and environment variables: data from outside is checked, not trusted.       |
| Styling        | SCSS Modules + CSS custom properties                        | Design tokens are CSS variables. SCSS is only used for breakpoint mixins and nesting.                                |
| Controls       | Native `<select>` and checkbox                              | The design needs nothing they can't do. Native controls give the best mobile UX and accessibility out of the box.    |
| Formatting     | `Intl` API                                                  | Numbers, dates, relative time and Ukrainian plurals with no extra libraries, since the UI has a single language.     |
| Icons and font | vite-plugin-svgr, @fontsource/inter                         | SVG icons are React components. The Inter font is bundled (Cyrillic and Latin subsets only), with no external CDN.   |
| Testing        | Vitest, React Testing Library, user-event, MSW              | Tests use the real routes and network-level API mocks, the same way a user meets the app.                            |
| Tooling        | ESLint (typescript-eslint, react-hooks, jsx-a11y), Prettier | Type-aware linting and accessibility rules run in CI.                                                                |

## Getting started

Requirements: **Node.js 22** (see `.nvmrc`) and npm.

```bash
npm ci
cp .env.example .env.local   # then set VITE_API_BASE_URL
npm run dev                  # http://localhost:5173
```

### Environment variables

| Variable            | Description                                     |
| ------------------- | ----------------------------------------------- |
| `VITE_API_BASE_URL` | Base URL of the vacancies API, ending in `/api` |

The value is validated with Zod at startup (`src/shared/config/env.ts`). If it is missing or malformed, the app fails immediately with a clear message instead of failing on the first request.

### Scripts

| Command                | What it does                                     |
| ---------------------- | ------------------------------------------------ |
| `npm run dev`          | Start the dev server                             |
| `npm run build`        | Type-check and build for production into `dist/` |
| `npm run preview`      | Serve the production build locally               |
| `npm run lint`         | Run ESLint                                       |
| `npm run format`       | Format the code with Prettier                    |
| `npm run format:check` | Check formatting without writing (used in CI)    |
| `npm run typecheck`    | Run the TypeScript compiler without emitting     |
| `npm test`             | Run tests in watch mode                          |
| `npm run test:run`     | Run tests once                                   |
| `npm run test:e2e`     | Run Playwright smoke tests on a production build |
| `npm run analyze`      | Build and open a bundle size report              |

## Architecture

```
src/
  app/        providers, router, root layout, route error page, global styles
  pages/      VacanciesPage, VacancyDetailsPage, NotFoundPage (thin: composition only)
  features/
    vacancies/  api (requests, Zod schemas, query keys), hooks, components, lib
    favorites/  useToggleFavorite, FavoriteButton
  shared/
    api/      httpClient, ApiError
    config/   env, route paths
    ui/       design-system components (Button, Input, Select, Pagination, ...)
    lib/      formatters, pluralization, pagination range
    styles/   tokens, mixins, reset, global styles
  test/       MSW server and handlers, fixtures, renderWithProviders
```

Dependency rules:

- Pages import features, features import `shared`, and `shared` imports nothing above it.
- Each feature exposes a public API through its `index.ts`, and other code imports only from there.
- `favorites` depends on `vacancies` and never the other way round. The vacancy card and the details page expose a slot for the favorite button, and the pages fill it.

## Key decisions

### The URL is the single source of truth for filters

`useVacancyFilters` parses `q`, `city`, `salaryFrom`, `remote` and `page` from the URL with Zod.

- An invalid value falls back to its default on its own, so one broken parameter does not reset the others.
- Default and empty values are dropped from the URL to keep links short and canonical.
- Changing a filter resets the page to 1.

The form is synced with the URL through React Hook Form's `values`, so back and forward update the fields. The search is applied on submit, as in the design, not on every keystroke.

### Data layer

- **`httpClient`** builds the URL from the base address and the query params, skipping empty ones. It throws `ApiError(status, message)` on non-2xx responses, reading the message from both error formats the API uses. It parses every response with a Zod schema, so types are inferred from the schemas and a contract change fails loudly at the boundary.
- **Query keys** come from a factory: `vacancyKeys.all / lists() / list(params) / details() / detail(id)`.
- **QueryClient defaults:** 30 s `staleTime`, no refetch on window focus, one retry. There is never a retry on 4xx or on a schema mismatch, because repeating the request cannot fix either.
- **List:** uses `keepPreviousData`, so the current results stay on screen, dimmed, while the next page loads.
- **Details:** start from the list cache when you come from the list, so they render instantly.

### Optimistic saving

`useToggleFavorite` does the following:

1. Cancels in-flight vacancy queries.
2. Snapshots the cache.
3. Updates every cached list (any filters, any page) and the details entry at once.
4. Restores the snapshot if the request fails.
5. Invalidates the lists and the details when the request settles. With rapid repeated clicks, only the last settled toggle refetches, so an earlier response cannot overwrite a newer optimistic state.

### Styling

- All values from the design live in `tokens.css` as custom properties: colors, typography, spacing, radii and sizes. Components never hard-code them.
- Responsive typography is handled by the tokens themselves, so components just apply a text style.
- On mobile, the vacancy card dissolves its wrappers with `display: contents` and places every element on one CSS grid. The DOM stays the same for both layouts, with no duplicated markup.

### Bundle

- The details page is a separate chunk.
- `sideEffects` in `package.json` lists the files that really run code on import: styles, the entry point and the env check. This lets the bundler move everything the details page alone uses out of the main chunk, even though it is imported through the feature's `index.ts`.

## Testing

```bash
npm run test:run
```

- **Unit tests:**
  - formatters: salary, relative time, date, plural forms;
  - the pagination range;
  - parsing and serializing filters;
  - smaller helpers.
- **Component tests:** `VacancyCard` (badges, location, salary, link), `FavoriteButton` (`aria-pressed`), `Pagination`.
- **Integration tests** render the real routes against MSW:
  - the list renders;
  - submitting the search updates the URL and the request;
  - invalid salary input;
  - syncing with browser history;
  - empty and error states with retry;
  - pagination;
  - details with a back link that keeps the filters;
  - 404 and malformed ids;
  - optimistic saving and rollback on a 500.

Tests query the DOM by role, label and text, as a user would. There are no snapshot tests and no tests of implementation details. A request without a mock handler fails the test.

### End-to-end smoke tests

```bash
npx playwright install chromium   # once
npm run test:e2e
```

Playwright builds the app, serves it with `vite preview` and runs in Chromium on a desktop and a mobile viewport. The API is mocked by intercepting the network, so the real API is never called. The tests cover:

- list → details → save → back, with the filters kept;
- a direct visit and a reload on the details route;
- the not-found screen;
- loading the details page as a separate chunk;
- a mobile layout guard: jsdom cannot see layout, so this is the only test that would catch a broken grid.

CI (GitHub Actions) runs the formatting check, lint, typecheck, tests and build on every push and pull request to `main`.

## What I intentionally didn't do, and why

- **A "saved vacancies" page.** It is in neither the design nor the brief. The API only lets you toggle the flag.
- **Company logos.** The API returns size placeholder images (for example a "120×120" tile), not real logos, so the avatar always shows the company's initial on a color picked deterministically from the company name.
- **Notifications.** If saving fails, the heart quietly rolls back. The design has no toast component, and adding one would mean inventing UI.
- **i18n.** The interface has a single language, so plain strings and `Intl` are enough. A translation layer would be overhead with no benefit.
- **Error monitoring and analytics (Sentry and similar).** These are out of scope for a test task. The route error boundary is where reporting would plug in.
- **SSR.** A client-side SPA meets the requirements. There is no SEO requirement for search results here.
- **Running e2e in CI, or more e2e scenarios.** The smoke suite is a local safety net. The detailed scenarios already live in the faster integration tests.
- **Design gaps, filled in restrained ways:**
  - hover and focus states;
  - the checked checkbox;
  - the validation error;
  - the empty and error states;
  - the input placeholders;
  - an extra breakpoint at 768–1023 px so the filters row does not get cramped.

  None of these were in the design, so each follows the existing tokens.

- **Smaller bundle via `zod/mini`.** It would save about 25 kB gzipped, at the cost of rewriting every schema in its functional API. I didn't think that trade-off was worth it here.
- **A Content Security Policy.** `vercel.json` sets the basic security headers (`nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`). A CSP would have to list the API origin in `connect-src`, but the API address comes from an environment variable, so a static CSP would either hardcode it or have to be too loose to be worth it.

### A note on the API address

`VITE_API_BASE_URL` is not a secret. Like any `VITE_*` variable, it is embedded in the client bundle and visible in the browser's network tab. That is expected for an SPA calling a public API. It is kept out of the repository only so the code doesn't depend on one specific deployment.
