---
name: test-structure
description: >-
  Decide how to structure a test in this app — pick the right one of the coexisting test/mock worlds
  and follow its harness recipe. Use when writing a new test and asking "how do I mock a hook / an
  API / a module here", "should this be an `app.inject` test or a component test", "how do I mock
  the toasts", "when do I use MSW", or "how do renderWithRouter / stubbed fetch / MSW fit together".
  Covers the decision rule, the middleware `node:test` recipes (`app.inject` on a minimal Fastify
  app, plain helper tests), the client `renderWithRouter` + stubbed `fetch` / `vi.mock` recipe, the
  toast-mocking seam, and MSW as a story-only tool. Notes that the middleware fake-`db` harness was
  removed with the database layer. Pairs with the `vitest-node-environment` skill (what env a new
  test runs under) and `what-not-to-test` (whether to write one at all).
---

# Test structure

> **Database paused.** The DB layer (Drizzle/Postgres), the example **Items** entity and the
> middleware **in-memory fake-`db` harness** (`tests/testDbHelpers.ts`) were removed while the app is
> prototyped on client-side dummy data. The harness and its reference test can be read from git
> history (`git show origin/main:packages/middleware/src/tests/testDbHelpers.ts`,
> `git show origin/main:packages/middleware/src/tests/items.test.ts`); bring them back when a schema
> is chosen and services query a database again.

The repo has **coexisting test/mock worlds**. They don't overlap — reaching into the wrong one is the
common failure mode this skill prevents:

1. **Middleware tests** run under the `node:test` runner. With no database, they cover the HTTP/error
   contract via `app.inject` on a minimal Fastify app, plus plain helper tests. No live server.
2. **Client tests** run under Vitest. Components mount with `render` (or `renderWithRouter` when they
   use router primitives) and are cut off from the network — by stubbing `fetch` or `vi.mock`-ing a
   hook module. Pure helpers are tested directly. No real server.
3. **Stories** mock at the **network** boundary with **MSW** (wired in `.storybook/preview.tsx`).
   MSW is a **story-only** tool here — it never appears in a `.test.*` file.

This skill picks *which* world a given test belongs to and how to wire it. Two sibling skills own the
adjacent decisions: the **`vitest-node-environment`** skill picks *what env* a client test runs under
(`node` vs jsdom, and which of the three Vitest projects it lands in), and the **`what-not-to-test`**
skill decides *whether* the test should exist at all.

## The decision

- **Testing the HTTP/error contract** (status codes, the error envelope, schema validation 400s) →
  build a tiny Fastify app in the test with just the pieces under test and use `app.inject`.
  Reference: `packages/middleware/src/tests/errorHandler.test.ts` (wires only `errorHandler` +
  throwing routes).
- **Testing pure middleware helpers / service logic that doesn't touch a database** → a plain
  `node:test` file, no fake. Put it in `packages/middleware/src/tests/*.test.ts`.
- **Testing client component behavior** (what renders, what a blur/change fires, which toast is
  recorded) → `render` under jsdom; use **`renderWithRouter`** if the component uses `<Link>` /
  router hooks; stub `fetch` or mock the hook module if it fetches. A presentational component given
  props needs none of that. Reference: `components/ui/data-table.test.tsx`.
- **Testing a pure client helper** (parser/formatter/predicate/reducer) → a `.test.ts` with the
  line-1 `// @vitest-environment node` pragma. Reference: `lib/apiError.test.ts`.
- **Feeding a story realistic data** → props built from fixtures, or MSW handlers when the component
  fetches its own data. Never MSW in a test.

**When each is wrong:**

- Don't reach for **MSW in a test** — MSW's `setupWorker`/`setupServer` is not installed in the
  Vitest setup at all. Tests stub `fetch` or mock modules; stories use MSW.
- Don't **render a component to test a pure helper**. Extract it and unit-test it directly — that
  also moves the test onto the faster node project.
- Don't try to test a route against a **live server**. Route-level concerns (validation, error shape)
  are covered with `app.inject` on a minimal app; logic lives in services and is tested directly.

### Middleware: `node:test` notes

The middleware `test` script passes `--experimental-test-module-mocks`, so `mock.module(...)` is
available. ES module imports are cached process-wide, so a `mock.module` must run **before** the
module that imports the mocked one is first imported — install the mock, then `await import(...)` the
module under test. **Partial mock** for a transitively-imported module you only want to tweak:
`namedExports` replaces a module wholesale, so re-import the real one and spread it:

```ts
const real = await import("@/services/someService");
mock.module("@/services/someService", {
  namedExports: { ...real, someExport: async () => ({ /* canned */ }) },
});
```

## Client: renderWithRouter + a network cut-off

`renderWithRouter(ui, { paths? })` (`packages/client/src/test-utils/router.tsx`) mounts `ui` at the
index route of a minimal in-memory TanStack Router inside a fresh `QueryClient` (`retry: false` for
queries and mutations). It's **async** — always `await` it (the mount is wrapped in `act` to flush
the router's settle). Pass `paths` for every route a rendered `<Link>` targets.

The query cache is **empty**, so any real data hook that runs will hit `fetch`.
There is currently no data-fetching component (the Items reference — `ItemsManager.test.tsx`,
`hooks/useItems.ts`, `lib/api/` — was removed with the DB layer; read it with
`git show origin/main:packages/client/src/routes/items/-components/ItemsManager.test.tsx`). When one
returns, cut it off one of two ways (`Widget` / `useWidgets` / `makeWidget` below are placeholders):

**A. Stub `fetch` and let the real hooks run.** This exercises the real hook + API-module path, and
you assert on the request the component made:

```ts
function stubApi(widgets = [makeWidget()]) {
  const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    if (method === "GET") return Response.json(widgets);
    if (method === "PATCH") return Response.json(widgets[0]);
    return new Response(null, { status: 204 });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}
afterEach(() => { vi.unstubAllGlobals(); });

it("auto-saves the description on blur", async () => {
  const fetchMock = stubApi();
  await renderWithRouter(<WidgetsManager />);
  const textarea = await screen.findByLabelText("Description");
  fireEvent.change(textarea, { target: { value: "New text" } });
  fireEvent.blur(textarea);
  await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(
    "/api/widgets/widget-1", expect.objectContaining({ method: "PATCH" })));
});
```

**B. `vi.mock` the hook module** when the hook's network behavior is irrelevant and you want canned
`data` / a synchronous `mutate`. Mock **every** export the component imports from that module —
the list hook *and* each mutation — or the unmocked one runs for real against an unstubbed `fetch`:

```ts
vi.mock("@/hooks/useWidgets", () => ({
  useWidgets: () => ({ data: [makeWidget()], isLoading: false }),
  useCreateWidget: () => ({ mutate: vi.fn(), isPending: false }),
  useUpdateWidget: () => ({ mutate: (vars, opts) => opts?.onSuccess?.(makeWidget({ id: vars.id, ...vars.input })) }),
  useDeleteWidget: () => ({ mutate: vi.fn() }),
}));
```

Match the mock path to the component's own import form (`@/hooks/…` vs a relative path).

Both `vi.stubGlobal` and `vi.mock` move the file into the isolated `mocked` Vitest project (see the
**`vitest-node-environment`** skill). That's fine when needed — but where the test can stay mock-free
(e.g. a presentational component given props, like `components/ui/data-table.test.tsx`), it rides
the faster non-isolated project. A plain `vi.fn()` callback prop does **not** count as a mock.

**Fixtures come from `make*` factories** in `test-utils/factories.ts`. That file was removed along
with its only factory (`makeItem`); recreate it when the first shared entity type lands. Never
re-list a shared entity's fields inline: an inline literal silently drifts when the type gains/loses
a field and only surfaces as a typecheck failure. When you add a shared entity type, add its factory
in the same change. (A factory self-test is itself not worth writing — see **`what-not-to-test`**.)

### Asserting toasts: one seam

- **Prefer mock-free:** assert on the real `notificationStore` — every toast is recorded there, e.g.
  `useNotificationStore.getState().notifications[0]?.message` equals `"Updated Description"`. The
  store is reset between files by `test-utils/resetStores.ts`.
- **If you must spy**, mock only through the shared seam `test-utils/toastSpies.ts`, which stands in
  for `lib/notifications` (the middle layer):

  ```ts
  import { notifyError, notifySuccess, resetToastSpies } from "../test-utils/toastSpies";
  vi.mock("../lib/notifications", async () => await import("../test-utils/toastSpies"));
  beforeEach(() => { resetToastSpies(); });
  ```

  Reference: `lib/autoSave.test.ts`. **Never** `vi.mock` `lib/autoSave` (its real field wording —
  "Updated <label>" / "Couldn't save <label>: <cause>" — should stay under test) or `sonner`
  directly. The only exception is the test of the sonner layer itself, `lib/notifications.test.ts`.

**Environment.** Most `.test.tsx` files render, so they stay on jsdom. A test with no
`render`/`renderHook` and no DOM globals can take the line-1 `// @vitest-environment node` pragma —
the **`vitest-node-environment`** skill owns that call. The shared `test-utils/setup.ts` runs for
both envs; its jsdom stubs and fresh-world reset are guarded by `if (typeof window !== "undefined")`.

**Opening Radix menus under jsdom.** The setup stubs let Radix portals mount, but jsdom won't deliver
the pointer-driven open. Open with a keyboard event, then click the revealed item:
`fireEvent.keyDown(trigger, { key: "ArrowDown" })` for a Select (`role="option"`),
`fireEvent.keyDown(trigger, { key: " " })` for a DropdownMenu (`role="menuitem"`).

## Stories: MSW

Stories mock at the **network** boundary. MSW is wired globally in
`packages/client/.storybook/preview.tsx` (`initialize({ onUnhandledRequest: "bypass" })` +
`mswLoader`), alongside the `withQueryClient` / `withRouter` decorators — the Storybook analogues of
the test harness, so real data hooks can run against MSW in a story.

There is currently **no shared handler module**: `test-utils/story-mocks.ts` (`apiHandlers`,
`sampleItems`) was removed with the Items entity, and every current story is props-only. When a
component that fetches its own data returns, recreate a shared handler list (built from the `make*`
factories) and opt in per story; a per-story override puts its handler **first** and spreads the
defaults after it:

```tsx
import { http, HttpResponse } from "msw";
import { apiHandlers } from "../test-utils/story-mocks";
const meta = { component: WidgetsManager, parameters: { msw: { handlers: apiHandlers } } };
// per-story override:
export const Empty: Story = {
  parameters: { msw: { handlers: [http.get("/api/widgets", () => HttpResponse.json([])), ...apiHandlers] } },
};
```

The previous version is at `git show origin/main:packages/client/src/test-utils/story-mocks.ts`.

**Story-only, guaranteed:** `msw` / `http` / `HttpResponse` are imported only in `.stories.tsx` files
and story-mock modules — there is no `from "msw"` in any `.test.*` file. Keep the two apart. See the
**`storybook-story`** skill for the story file conventions.

## See also

- **`vitest-node-environment`** — which env (`node` vs jsdom) and which Vitest project a client test
  lands in; the fresh-world reset rules for the non-isolated projects.
- **`what-not-to-test`** — whether a test should exist at all.
- **`toast-notifications`** — the toast/auto-save wording the seam above asserts.
- **`add-entity`** / **`add-endpoint`** — scaffolds (paused with the DB layer) whose test steps
  follow these recipes.
