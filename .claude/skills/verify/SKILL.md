---
name: verify
description: >-
  Verify a change before committing — run the static gate (lint / typecheck / tests for the changed
  packages) and, for anything user-visible, run the app locally and drive it in a browser: dev
  servers, the client-side dummy data the prototype runs on, and Playwright screenshots. Use when asked to "verify", "check this works", "run the app", "take a
  screenshot", "test it end to end", or right before a commit.
---

# Verifying a change

Two layers: the **static gate** always, then **run the app** whenever the change is user-visible
(UI or API behavior). Tests passing is not proof a page works.

## 0. Static gate

```bash
pnpm verify:changed      # lint + typecheck + tests, only for packages changed vs origin/main
```

`scripts/verify-changed.mjs` diffs `packages/` against the merge-base with `origin/main` (override
with `VERIFY_BASE=<ref>`) plus uncommitted changes, builds `@app/types`, typechecks the changed
packages, runs `pnpm lint` (always from the repo root), then tests: the client via
`vitest run --changed <merge-base>` (only tests whose import graph touches a changed module), the
other packages via their full `test` script (the gateway has none). If it can't resolve the
merge-base it falls back to comparing against `HEAD` only.

The full gate CI runs (`.github/workflows/ci.yml`), when you want certainty:

```bash
pnpm typecheck
pnpm --filter=@app/types build && pnpm lint
pnpm --filter=@app/client test
pnpm --filter=@app/middleware test
pnpm --filter=@app/types test
pnpm build && pnpm --filter=@app/client build-storybook   # CI's build job — Storybook is gated here
```

Also relevant to a push: the pre-push hook (`scripts/prepush-merged-typecheck.mjs`) typechecks the
branch merged with `origin/main`; `pnpm fallow` is the dead-code / complexity audit the
`fallow-audit` workflow runs (see the **`fallow`** skill). If tests fail, see **`test-structure`** /
**`vitest-node-environment`** — never skip or loosen a test to go green (**`what-not-to-test`**).

## 1. Dev servers

There is no database right now: the DB layer was removed while the app is prototyped on client-side
dummy data, so there's nothing to install, push, or seed, and no `.env` is required. `pnpm dev`
(types + middleware + client, no Docker) works, or run each server in the background:

```bash
pnpm --filter=@app/middleware dev   # API on :3001 (health: GET /healthz)
pnpm --filter=@app/client dev       # Vite on :5173, proxies /api to :3001
```

The middleware currently only serves the health probes (`/healthz`, `/api/healthz`) and, with docs
enabled (the default outside production), Swagger at `http://localhost:3001/docs`. For a client-only
change the middleware is optional.

## 2. Purposeful data

Pages render whatever client-side dummy data they're built on, so set up the state the change needs
in that data (or in the component's props/story) rather than through an API. Storybook
(`pnpm --filter=@app/client storybook`, see the **`storybook-story`** skill) is often the quickest way to look at a
component in a specific state.

## 3. Drive it with Playwright

Playwright is NOT a repo dependency — don't add it. Install `playwright-core` in the session
scratchpad (`npm init -y && npm install playwright-core`) and launch a pre-installed Chromium (in the
remote sandbox: `/opt/pw-browsers/chromium`):

```js
import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: "dark" });
await page.goto("http://localhost:5173/", { waitUntil: "networkidle" });
await page.screenshot({ path: "<scratchpad>/home-dark.png", fullPage: true });
```

Gotchas:
- `text=Foo` is substring-matching; descriptions and labels often contain the same word, so prefer
  `getByText("Foo", { exact: true })`, `getByRole`, or `getByLabel`.
- Auto-save fields persist **on blur** — after `fill`, blur the field (`press("Tab")`) and wait for
  the save to land (its toast, or the request with `page.waitForResponse(...)` once it hits an API)
  before asserting or screenshotting.
- Check both themes: pass `colorScheme: "light" | "dark"` at `newPage` time.
- Check phone width too (`viewport: { width: 390, height: 844 }`) for any layout change.
- Save screenshots to the scratchpad, not the repo, and look at them before reporting.
