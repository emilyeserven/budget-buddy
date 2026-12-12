---
name: tanstack-routes
description: >-
  TanStack Router file-based routing conventions for the client — how route files are named
  (`index`, `$param`, `_pathless` layouts, `route.tsx`, `(group)` folders, `_` un-nesting, `$` splat,
  `-` ignored files), where route-only code lives (`-components` / `-utils` / `-constants` folders
  colocated with the route, promoted up the tree as it gets shared, and moved to `src/components` /
  `src/lib` once unrelated branches share it), typed search params, redirects, and regenerating
  `routeTree.gen.ts`. Use when asked to "add a page/route", "add a detail/edit page", "add a nested or
  layout route", "where should this component/helper live", "move a component next to its route",
  "why isn't my route showing up", "the route tree is out of date", or "add a ?tab= search param".
---

# TanStack Router routes: naming + colocation

The client uses **file-based routing**: every file under `packages/client/src/routes/` is a route
unless its name (or a parent folder's name) starts with `-`. The `tanstackRouter` Vite plugin
(`packages/client/vite.config.ts`, `autoCodeSplitting: true`) generates
`packages/client/src/routeTree.gen.ts` from the folder. Official reference:
[TanStack Router — File Naming Conventions](https://tanstack.com/router/latest/docs/framework/react/routing/file-naming-conventions).

**Never hand-edit `routeTree.gen.ts`.** It regenerates during `pnpm dev` / `pnpm build`, or on demand:

```bash
pnpm --filter=@app/client routeTree
```

Commit the regenerated file with the route change. CI typechecks against it, so a stale tree fails
`pnpm typecheck` (`<Link to>` and `createFileRoute("…")` paths are type-checked against it).

## Current tree

```
routes/
  __root.tsx                  root route (RouterContext with queryClient) → RootLayout
  -rootLayout.tsx             ignored by the generator: the root's layout component
  index.tsx                   "/"
```

That's the whole tree while the app is prototyped on client-side dummy data (the example `/items`
route and its colocated `-components/ItemsManager*` files were removed with the DB layer; see
`git show origin/main:packages/client/src/routes/items/index.tsx`). The examples below use a
placeholder `widgets` route.

## File naming

| Name | Meaning | Example → URL |
|---|---|---|
| `__root.tsx` | The root route. Exactly one. | `routes/__root.tsx` |
| `index.tsx` | The index of its folder (the page at the folder's own URL). | `widgets/index.tsx` → `/widgets` |
| `foo.tsx` / `foo/index.tsx` | A static segment. | `about.tsx` → `/about` |
| `a.b.tsx` (flat dots) | Nesting without folders: each `.` is a `/`. | `widgets.$widgetId.tsx` → `/widgets/:widgetId` |
| `$param` | A dynamic segment, read with `Route.useParams()`. | `widgets/$widgetId.tsx` → `/widgets/:widgetId` |
| `route.tsx` | The **layout** route for a folder: it renders `<Outlet />` and wraps every file in that folder. | `widgets/route.tsx` wraps `widgets/index.tsx` and `widgets/$widgetId.tsx` |
| `_name` (prefix) | **Pathless layout**: wraps its children but adds no URL segment. | `widgets/_hub.tsx` + `widgets/_hub.gallery.tsx` → `/widgets/gallery` |
| `name_` (suffix) | **Un-nest**: the URL keeps the segment but the route doesn't render inside that segment's layout. | `widgets_.$widgetId.edit.tsx` → `/widgets/:widgetId/edit`, not wrapped by `widgets/route.tsx` |
| `(group)` folder | Organizes files only; no URL segment and no layout. | `(admin)/settings/index.tsx` → `/settings` |
| `$.tsx` | Splat / catch-all; the rest of the path is in `params._splat`. | `files/$.tsx` → `/files/*` |
| `-name` (prefix) | **Ignored by the generator.** Not a route; use it for colocated code. | `-rootLayout.tsx`, `-components/` |

The id you pass to `createFileRoute` must match the file's generated id. Write the file with an empty
`createFileRoute()` and run `routeTree`, or copy the id from `routeTree.gen.ts`. Index ids end in `/`
(`createFileRoute("/widgets/")`), and `(group)` / `_` ids keep those tokens (`"/(admin)/settings/"`,
`"/widgets_/$widgetId/edit"`). `<Link to>` takes the clean URL (`"/widgets"`, `"/settings"`).

**Folders vs flat dots.** Both styles produce the same tree; pick per subtree and stay consistent.
**Use folders whenever the route has colocated code** (a `-components` folder needs a folder to sit
in), so most feature routes end up as folders. Flat dots are fine for leaf routes that have none.

**Anything that isn't a route must be `-`-prefixed**, or live in a `-` folder. That includes tests and
stories that sit near routes. A stray `routes/widgets/foo.test.tsx` triggers a "does not export a Route"
warning on every generate. Put it in `-components/` instead.

## Writing a route file

Keep the route file thin: it declares the route and wires the page component. Logic and JSX live in
`-components` (or `src/components`).

```tsx
// routes/widgets/$widgetId.tsx
import { createFileRoute } from "@tanstack/react-router";

import { WidgetDetail } from "./-components/WidgetDetail";

export const Route = createFileRoute("/widgets/$widgetId")({
  component: WidgetDetailPage,
});

function WidgetDetailPage() {
  const { widgetId } = Route.useParams();
  return <WidgetDetail id={widgetId} />;
}
```

- **Data**: while the DB is paused, pages render client-side dummy data. Once an API exists again,
  fetch with the TanStack Query hooks in `src/hooks/` (see **`client-data-hooks`**), not route
  `loader`s. The router context carries `queryClient` (`__root.tsx`) if a loader is ever
  needed to prefetch.
- **Typed search params**: declare `validateSearch` so `Route.useSearch()` is typed and junk input
  falls back to a default. Use a zod schema or a small hand-written validator:

  ```tsx
  const TABS = ["details", "history"] as const;
  type Tab = typeof TABS[number];

  export const Route = createFileRoute("/widgets/$widgetId")({
    validateSearch: (search: Record<string, unknown>): { tab: Tab } => ({
      tab: TABS.includes(search.tab as Tab) ? search.tab as Tab : "details",
    }),
    component: WidgetDetailPage,
  });
  ```

  Prefer a `?tab=` search param over one route file per tab.
- **Redirects**: `beforeLoad: () => { throw redirect({ to: "/widgets" }); }`. Use it for an index that
  should forward to a default child, and for old URLs kept alive after a rename.
- **Layouts** (`route.tsx` / `_pathless`) render `<Outlet />` where the child goes. Put shared chrome
  here (a header, a tab strip), not repeated in every child.
- **Lint**: route files are exempt from `react-refresh/only-export-components` (they export `Route`).
  `-`-prefixed files and folders are **not** exempt, so they stay normal component modules
  (`eslint.config.js`).
- **Navigation**: add top-level pages to `NAV_ITEMS` in `src/components/AppSidebar.tsx`.

## Colocation: `-components`, `-utils`, `-constants`

Code that only routes use lives **next to the route that uses it**, in `-` folders the generator
ignores:

```
routes/widgets/
  index.tsx
  $widgetId.tsx
  -components/   React components (with their .test.tsx / .stories.tsx beside them)
  -utils/        pure helpers (with their .test.ts beside them)
  -constants/    constants, option lists, as-const tuples
```

Placement rules, applied the same way to components, utils, and constants:

1. **Used by a single route → that route's own `-components` / `-utils` / `-constants` folder.**
   Don't put single-route code in `src/components/` or `src/lib/`.
2. **Used by a parent route and others under it → promote it to the highest `-` folder that covers
   every user.** That's the folder of the nearest route that is an ancestor of all of them. Example:
   used by `widgets/index.tsx` and `widgets/$widgetId.tsx` → `widgets/-components/`. Used by
   `widgets/$widgetId/index.tsx` and `widgets/$widgetId/edit.tsx` → `widgets/$widgetId/-components/`.
   Promote **only as high as needed**: if two siblings under `widgets/` share it, it goes in
   `widgets/-components/`, not the root's.
3. **Used across `-` folders that don't share the same direct parent route → move it to the shared
   app folders**: components → `src/components/`, utils and constants → `src/lib/`. Don't reach
   across branches (`routes/settings/-components/` importing from `routes/widgets/-components/`), and
   don't park cross-branch code in the root `routes/-components/`.
4. **Moving goes both ways.** When the last user outside a folder goes away, move the code back down
   to the route that still uses it.
5. **Move the whole unit**: the component plus its `.test.tsx` and `.stories.tsx`, or the helper plus
   its `.test.ts`. Use `@/…` imports for app-wide code (`@/lib/notifications`, `@/test-utils/router`)
   and relative `./` imports within a `-` folder, so the move only touches the files that actually
   import it.

Shared building blocks (`src/components/ui/` primitives, `AppSidebar`, `ThemeToggle`, app-wide hooks
in `src/hooks/`, stores, `src/lib/`) are not route-scoped and stay where they are.

Tooling already handles `-` folders: Vitest and Storybook glob the whole of `src/`, and fallow reaches
route files through `routeTree.gen.ts` (via `main.tsx`), so an unused file in a `-components` folder is
still reported as dead code. Don't add a `routes/**` entry glob to `.fallowrc.jsonc`: it would mark
every colocated file as an entry point and hide dead code.

## Adding a page (checklist)

1. Create the route file (`routes/<path>/index.tsx` or `$param.tsx`), plus `route.tsx` if the folder
   needs a shared layout.
2. Put its component(s) in the route's `-components/`, with a test and story beside them (see
   **`test-structure`**, **`storybook-story`**).
3. `pnpm --filter=@app/client routeTree`, then fix the `createFileRoute` id if the generator renamed it.
4. Add a `NAV_ITEMS` entry if it's top-level.
5. `pnpm typecheck && pnpm lint && pnpm --filter=@app/client test`.

For a whole new entity (API + hooks + page), start from **`add-entity`** (paused until a DB schema is
chosen), which calls into this skill for its route step.
