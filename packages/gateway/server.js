// Production gateway.
//
// A single Fastify entrypoint that:
//   1. spawns the middleware API as a child process and respawns it with backoff,
//   2. proxies `/api/*` to the middleware,
//   3. serves the client's static build (with SPA fallback),
//   4. serves the Storybook static build at `/storybook` when DOCS_ENABLED is on,
//   5. exposes `/healthz` for orchestrators.
//
// It needs no required configuration in production.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import fastifyHttpProxy from "@fastify/http-proxy";
import fastifyStatic from "@fastify/static";
import Fastify from "fastify";

const here = dirname(fileURLToPath(import.meta.url));
const appRoot = join(here, "..", "..");
const middlewareDir = join(appRoot, "packages", "middleware");
const clientDist = join(appRoot, "packages", "client", "dist");
const storybookDist = join(appRoot, "packages", "client", "storybook-static");

const GATEWAY_PORT = Number(process.env.PORT ?? 3000);
const MIDDLEWARE_PORT = Number(process.env.MIDDLEWARE_PORT ?? 3001);
const MIDDLEWARE_URL = `http://127.0.0.1:${MIDDLEWARE_PORT}`;

// How long to wait for the middleware's /healthz to come up before starting the gateway anyway.
// Generous by default so modest hardware (e.g. a Raspberry Pi) has time to boot the API.
const MIDDLEWARE_WAIT_TIMEOUT_MS = Number(process.env.MIDDLEWARE_WAIT_TIMEOUT_MS ?? 60_000);

// Whether to proxy the Swagger/OpenAPI docs (`/docs`) through to the middleware, and serve the
// Storybook static build (`/storybook`) from this gateway. `DOCS_ENABLED` overrides explicitly
// (`true`/`1` on, `false`/`0` off); when unset it defaults to on outside production and off in
// production. The middleware parses this same flag the same way to decide whether to register the
// docs at all — keep the two in sync (see packages/middleware/src/app.ts).
function docsEnabled() {
  const flag = process.env.DOCS_ENABLED;
  if (flag === undefined || flag === "") return (process.env.NODE_ENV ?? "production") !== "production";
  return flag === "true" || flag === "1";
}
const DOCS_ENABLED = docsEnabled();

let middlewareChild = null;
let shuttingDown = false;
let restartDelay = 500;
const MAX_RESTART_DELAY = 16_000;

function startMiddleware() {
  middlewareChild = spawn(process.execPath, [join(middlewareDir, "dist", "index.js")], {
    cwd: middlewareDir,
    stdio: "inherit",
    env: {
      ...process.env,
      NODE_ENV: process.env.NODE_ENV ?? "production",
      PORT: String(MIDDLEWARE_PORT),
      HOST: "127.0.0.1",
    },
  });

  middlewareChild.on("exit", (code, signal) => {
    middlewareChild = null;
    if (shuttingDown) return;
    console.error(
      `[gateway] middleware exited (code=${code}, signal=${signal}); restarting in ${restartDelay}ms`,
    );
    setTimeout(startMiddleware, restartDelay);
    restartDelay = Math.min(restartDelay * 2, MAX_RESTART_DELAY);
  });

  // Reset the backoff once the process has stayed up for a while.
  setTimeout(() => {
    restartDelay = 500;
  }, 30_000);
}

async function waitForMiddleware(timeoutMs = MIDDLEWARE_WAIT_TIMEOUT_MS) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${MIDDLEWARE_URL}/healthz`);
      if (res.ok) return true;
    }
    catch {
      // not up yet
    }
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  return false;
}

async function startGateway() {
  const app = Fastify({
    logger: false,
  });

  await app.register(fastifyHttpProxy, {
    upstream: MIDDLEWARE_URL,
    prefix: "/api",
    rewritePrefix: "/api",
    // @fastify/reply-from defaults to 10 s, which is too short for slow upstream work on modest
    // hardware (a Raspberry Pi). Raise or lower to taste.
    undici: {
      headersTimeout: 70_000,
      bodyTimeout: 70_000,
    },
  });

  // Swagger UI lives on the middleware at `/docs` (HTML, `/docs/json`, `/docs/yaml`, `/docs/static/*`
  // all sit under that one prefix). It's only reachable through the gateway when we proxy it, and
  // only worth proxying when the middleware actually registered it — both are gated on DOCS_ENABLED.
  // Registering this proxy also means `/docs` no longer falls through to the SPA index.html below.
  if (DOCS_ENABLED) {
    await app.register(fastifyHttpProxy, {
      upstream: MIDDLEWARE_URL,
      prefix: "/docs",
      rewritePrefix: "/docs",
    });
  }

  app.get("/healthz", async () => ({
    status: "ok",
  }));

  if (existsSync(clientDist)) {
    await app.register(fastifyStatic, {
      root: clientDist,
      wildcard: false,
    });

    // Storybook's static build, served under `/storybook` and gated on DOCS_ENABLED like the docs.
    // `decorateReply: false` because the client registration above already owns `reply.sendFile`
    // (used by the SPA fallback). `redirect: true` sends `/storybook` → `/storybook/` so Storybook's
    // relative asset URLs resolve. Built into the image unconditionally; only the serving is gated.
    if (DOCS_ENABLED && existsSync(storybookDist)) {
      await app.register(fastifyStatic, {
        root: storybookDist,
        prefix: "/storybook/",
        decorateReply: false,
        redirect: true,
        wildcard: false,
      });
    }

    // SPA fallback: serve index.html for client-side navigation routes.
    // Only respond with the app shell when the request explicitly accepts text/html (i.e. a
    // browser navigation). Asset requests — JS, CSS, fonts, images — and the browser's service
    // worker update fetch all send `Accept: */*` without text/html, so missing assets (e.g. sw.js
    // or share-target-sw.js absent from the build) get a proper 404 rather than the HTML shell.
    // Serving HTML for a service worker script causes Chrome to report "An unknown error occurred
    // when fetching the script" because the MIME type is wrong for a SW registration/update.
    app.setNotFoundHandler((req, reply) => {
      if (req.method === "GET" && !req.url.startsWith("/api")) {
        const accept = req.headers.accept ?? "";
        if (accept.includes("text/html")) {
          return reply.sendFile("index.html");
        }
      }
      return reply.code(404).send({
        message: "Not found",
      });
    });
  }
  else {
    console.warn(`[gateway] client build not found at ${clientDist} — serving API only.`);
  }

  await app.listen({
    port: GATEWAY_PORT,
    host: "0.0.0.0",
  });
  console.log(`[gateway] listening on http://0.0.0.0:${GATEWAY_PORT}`);
}

function shutdown(signal) {
  shuttingDown = true;
  if (middlewareChild) middlewareChild.kill(signal);
  process.exit(0);
}

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => shutdown(signal));
}

startMiddleware();
if (await waitForMiddleware()) {
  console.log(`[gateway] middleware healthy at ${MIDDLEWARE_URL}`);
}
else {
  // Don't fail the boot — the gateway still serves the client and will proxy successfully once the
  // middleware recovers — but say so plainly. Until then, every `/api` request returns
  // `ECONNREFUSED ${MIDDLEWARE_PORT}`; the usual causes are the middleware crash-looping (look for
  // "[gateway] middleware exited" above — a SIGKILL there means it was out-of-memory killed) or a
  // boot step that never finished.
  console.error(
    `[gateway] middleware did not become healthy at ${MIDDLEWARE_URL} within ${MIDDLEWARE_WAIT_TIMEOUT_MS}ms; `
    + "/api requests will fail with ECONNREFUSED until it does. Check the middleware logs above.",
  );
}
await startGateway();
