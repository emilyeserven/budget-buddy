#!/usr/bin/env node
// `pnpm dev` launcher that lets several checkouts (git worktrees, clones) run their dev stacks at
// the same time. Each checkout already gets its own Compose project — and therefore its own
// Postgres container and volume — because Compose names the project after the directory; what
// collided were the fixed host ports. This picks a free port *slot* (Postgres 5432, API 3001,
// Vite 5173, each + 10·slot) and threads it through every process:
//
//   POSTGRES_HOST_PORT → docker-compose.yml's published db port
//   DATABASE_URL       → migrate.ts / drizzle-kit push / the API (env beats the .env file)
//   PORT               → the API's listen port
//   API_PORT, CLIENT_PORT → vite.config.ts (dev-server port + /api proxy target)
//
// Pin a checkout to a fixed slot with DEV_PORT_SLOT=<n>. With no worktree running, slot 0 keeps
// the historical defaults (5432 / 3001 / 5173).
import { execFileSync, spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:net";
import { parseEnv } from "node:util";

const BASE = {
  pg: 5432,
  api: 3001,
  client: 5173,
};
const SLOT_STEP = 10;
const MAX_SLOTS = 20;
const DEFAULT_DATABASE_URL = "postgresql://postgres:password@localhost:5432/app";
const MIDDLEWARE_ENV = new URL("../packages/middleware/.env", import.meta.url);

function listenOnce(port, host) {
  return new Promise((resolve) => {
    const server = createServer();
    server.once("error", err => resolve(err.code === "EAFNOSUPPORT" || err.code === "EADDRNOTAVAIL"));
    server.once("listening", () => server.close(() => resolve(true)));
    server.listen({
      port,
      host,
      exclusive: true,
    });
  });
}

// Docker publishes on 0.0.0.0 while Vite binds localhost (often ::1), so probe both stacks.
async function isPortFree(port) {
  return (await listenOnce(port, "0.0.0.0")) && (await listenOnce(port, "::"));
}

// The host port this checkout's own db container already publishes, if it is running. That port is
// "taken" by us, so it shouldn't push this checkout onto a new slot on every restart.
function ownDbPort() {
  try {
    const out = execFileSync("docker", ["compose", "port", "db", "5432"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    const port = Number(out.split(":").pop());
    return Number.isInteger(port) && port > 0 ? port : undefined;
  }
  catch {
    return undefined;
  }
}

function portsForSlot(slot) {
  return {
    pg: BASE.pg + slot * SLOT_STEP,
    api: BASE.api + slot * SLOT_STEP,
    client: BASE.client + slot * SLOT_STEP,
  };
}

async function pickSlot() {
  if (process.env.DEV_PORT_SLOT !== undefined) {
    const slot = Number(process.env.DEV_PORT_SLOT);
    if (!Number.isInteger(slot) || slot < 0) throw new Error(`Invalid DEV_PORT_SLOT: ${process.env.DEV_PORT_SLOT}`);
    return slot;
  }
  const ownPg = ownDbPort();
  for (let slot = 0; slot < MAX_SLOTS; slot++) {
    const ports = portsForSlot(slot);
    const pgAvailable = ports.pg === ownPg || (await isPortFree(ports.pg));
    const slotIsFree = pgAvailable && (await isPortFree(ports.api)) && (await isPortFree(ports.client));
    if (slotIsFree) return slot;
  }
  throw new Error(`No free dev port slot found in the first ${MAX_SLOTS}; set DEV_PORT_SLOT explicitly.`);
}

// Keep the credentials / database name from the middleware .env and only swap in this slot's port.
function databaseUrlFor(pgPort) {
  const fileEnv = existsSync(MIDDLEWARE_ENV) ? parseEnv(readFileSync(MIDDLEWARE_ENV, "utf8")) : {};
  const url = new URL(process.env.DATABASE_URL ?? fileEnv.DATABASE_URL ?? DEFAULT_DATABASE_URL);
  const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (isLocal) url.port = String(pgPort);
  return url.toString();
}

function run(cmd, args, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      stdio: "inherit",
      env,
    });
    child.on("error", reject);
    child.on("exit", (code, signal) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} ${args.join(" ")} exited with ${signal ?? code}`));
    });
  });
}

// Ctrl-C reaches the children directly (same process group); just wait for them to exit.
process.on("SIGINT", () => undefined);

const slot = await pickSlot();
const ports = portsForSlot(slot);
const env = {
  ...process.env,
  POSTGRES_HOST_PORT: String(ports.pg),
  DATABASE_URL: databaseUrlFor(ports.pg),
  PORT: String(ports.api),
  API_PORT: String(ports.api),
  CLIENT_PORT: String(ports.client),
};

console.log(
  `\n[dev] port slot ${slot}: client http://localhost:${ports.client} · API http://localhost:${ports.api}`
  + ` · Postgres localhost:${ports.pg}\n`,
);

try {
  await run("docker", ["compose", "up", "--wait", "db"], env);
  await run("pnpm", ["--filter=@app/middleware", "run", "push:dev"], env);
  await run(
    "pnpm",
    [
      "exec",
      "concurrently",
      "-n",
      "types,server,ui",
      "-c",
      "yellow,blue,green",
      "pnpm --filter=@app/types --stream run dev",
      "pnpm --filter=@app/middleware --stream run dev",
      "pnpm --filter=@app/client --stream run dev",
    ],
    env,
  );
}
catch (err) {
  console.error(`[dev] ${err.message}`);
  process.exit(1);
}
