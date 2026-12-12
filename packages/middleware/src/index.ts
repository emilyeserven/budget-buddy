import "dotenv/config";
import { buildApp, docsEnabled } from "@/app";

const port = Number(process.env.PORT ?? 3001);
const host = process.env.HOST ?? "0.0.0.0";

const app = await buildApp();

// The production gateway proxies `/api/*` to this process and waits on `/healthz`. Any future boot
// steps (seeds, backfills) must run AFTER `listen` so a slow step on modest hardware (a Raspberry
// Pi) never leaves the gateway unable to reach the upstream.
try {
  await app.listen({
    port,
    host,
  });
  app.log.info(`API ready on http://${host}:${port}${docsEnabled() ? " (docs at /docs)" : ""}`);
}
catch (err) {
  app.log.error(err);
  process.exit(1);
}
