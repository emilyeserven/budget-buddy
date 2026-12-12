# Budget Buddy

A self-hostable personal-finance app on a full-stack TypeScript base: a **Fastify** API, a
**React 19 + Vite + TanStack Router/Query + Tailwind 4 + shadcn/ui** client, and a
single-container **gateway** for production.

> **Status: prototyping on dummy data.** There is no database yet. Features are built against
> client-side dummy data until the data model settles; the schema (and the API routes that serve
> it) comes after.

It is designed to deploy on modest hardware, including a **Raspberry Pi 4/5** (64-bit OS), and to be
vibe-coded with [Claude Code](https://code.claude.com/): the `.claude/skills/` folder holds recipes
for the common changes (write tests, add stories, keep complexity down, run a cleanup sweep).

> This core was extracted from [eeSimple Bookmarks](https://github.com/emilyeserven/eesimple-bookmarks),
> which itself mirrors the tooling of
> [course-tracker](https://github.com/emilyeserven/course-tracker).

## Architecture

```
packages/
  types/       @app/types       shared TypeScript types (built to dist, native ESM)
  middleware/  @app/middleware  Fastify API: routes/ (health only for now), utils/, tests/
  client/      @app/client      React app: routes/ (file-based), components/, hooks/, lib/, stores/, test-utils/
  gateway/     @app/gateway     production entrypoint: spawns + proxies the API, serves the client
```

Build order: types → middleware → client. The gateway has no build step.

## Local development

Requirements: Node 22, pnpm 10 (`corepack enable`).

```bash
cp packages/middleware/.env.example packages/middleware/.env   # optional overrides
pnpm install
pnpm dev          # runs types, API and client together
```

- Client: http://localhost:5173 (proxies `/api` to the middleware)
- API: http://localhost:3001 — Swagger UI at http://localhost:3001/docs
- Storybook: `pnpm --filter=@app/client storybook` → http://localhost:6006

### Useful commands

```bash
pnpm build            # build types → middleware → client
pnpm test             # run all package tests
pnpm typecheck        # strict type checking across packages
pnpm lint / lint:fix  # ESLint (always run from the repo root)
pnpm verify:changed   # lint + typecheck + test only the changed packages
pnpm fallow           # dead-code / duplication / complexity audit
```

## Deploying

In production a single Docker image (the repo-root `Dockerfile`) runs the **gateway** on port
**3000**. On boot it spawns the API as a child process (restarting it with backoff), proxies
`/api/*` to it, and serves the client build with an SPA fallback. No configuration is required; the
health check path is **`/healthz`**.

### Docker Compose (any Linux host)

```bash
docker compose up -d --build                     # app on http://localhost:3000
```

Override `GATEWAY_HOST_PORT`, `DOCS_ENABLED`, etc. via a `.env` file next to `docker-compose.yml`.

### Raspberry Pi

Supported: **Raspberry Pi 4 or 5 with a 64-bit OS** (Raspberry Pi OS 64-bit / Ubuntu arm64), 2 GB+
RAM (4 GB recommended), Docker Engine with the Compose plugin v2.24+. Every image in the stack is
multi-arch (`node:22-bookworm-slim`). 32-bit OSes are not
supported.

Two ways to run it:

1. **Pull a prebuilt image (recommended).** The `Docker image` workflow
   (`.github/workflows/docker-publish.yml`) cross-builds `linux/amd64` + `linux/arm64` and pushes to
   GitHub Container Registry on every release (or run it manually from the Actions tab). On the Pi:

   ```bash
   APP_IMAGE=ghcr.io/<owner>/<repo>:latest \
     docker compose -f docker-compose.yml -f docker-compose.pi.yml up -d
   ```

   (For a private image, `docker login ghcr.io` first with a token that has `read:packages`.)

2. **Build on the Pi.** `docker compose up -d --build` works too; the first build takes a while.
   Storybook is skipped by default (`BUILD_STORYBOOK=0`) because it needs ~1.5 GB of RAM to build.

What's tuned for small hardware out of the box (all overridable via env):

| Setting | Default | Where |
|---|---|---|
| Node heap cap per process | `--max-old-space-size=384` | `NODE_OPTIONS` (compose) |
| API boot wait before the gateway gives up waiting | `120000` ms | `MIDDLEWARE_WAIT_TIMEOUT_MS` |
| Container health check start period | `120s` | `Dockerfile` `HEALTHCHECK` |
| Storybook in the image | off | `BUILD_STORYBOOK` build arg |

Tip: add swap (e.g. 1–2 GB) if you build on a 2 GB Pi.

### Coolify (or any Dockerfile PaaS)

1. New Application → this repo → **Build Pack: Dockerfile**.
2. Expose port **3000**, health check path **`/healthz`**.
3. Optional: `DOCS_ENABLED=true` to expose `/docs` (the API is unauthenticated —
   enable deliberately), `BUILD_STORYBOOK=1` as a build argument to include `/storybook`.

With the **Docker Compose** build pack instead, Coolify deploys `docker-compose.yml` as-is.

## Environment variables

| Variable | Purpose |
|---|---|
| `PORT` | Gateway port (default `3000`); the API listens on `MIDDLEWARE_PORT` (default `3001`) |
| `DOCS_ENABLED` | Serve Swagger at `/docs` and Storybook at `/storybook`. Unset = on in dev, off in production |
| `MIDDLEWARE_WAIT_TIMEOUT_MS` | How long the gateway waits for the API's `/healthz` (default `60000`, compose sets `120000`) |
| `LOG_LEVEL` | API log level (default `info`; `debug` logs request params/bodies) |
| `GATEWAY_HOST_PORT`, `BUILD_STORYBOOK`, `NODE_OPTIONS`, `APP_IMAGE` | docker-compose only |

## Releases

Versioning and `CHANGELOG.md` are automated by
[release-please](https://github.com/googleapis/release-please) from Conventional Commit messages
(`feat: …`, `fix: …`). Commit messages are linted by commitlint and PR titles by the `PR Title`
workflow. Each release also publishes the multi-arch Docker image (see `release-please.yml` → `docker-publish.yml`).
