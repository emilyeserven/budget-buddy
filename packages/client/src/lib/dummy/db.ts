import type { Account, Entity, Transaction } from "@app/types";

import { seedAccounts, seedEntities } from "./seedEntities";
import { seedTransactions } from "./seedTransactions";

import { ApiError } from "@/lib/apiError";

/**
 * The in-memory "database" behind the dummy API (`lib/api/*`). It stands in for the server while the
 * schema is being designed: rows are stored normalized (ids only), and the API modules join names and
 * compute totals on read, the way middleware services will. Everything resets on page reload.
 */

export type EntityRow = Entity;
export type AccountRow = Omit<Account, "institutionName" | "ownerName" | "balance" | "transactionCount">;
export type TransactionRow = Omit<Transaction, "accountName" | "payeeName" | "splitterName">;

interface DummyDb {
  entities: EntityRow[];
  accounts: AccountRow[];
  transactions: TransactionRow[];
}

function createSeed(): DummyDb {
  return {
    entities: seedEntities(),
    accounts: seedAccounts(),
    transactions: seedTransactions(),
  };
}

export const db: DummyDb = createSeed();

let idCounter = 0;

/** Restore the seed data (tests register this as a reset; also handy from the console). */
export function resetDummyDb(): void {
  Object.assign(db, createSeed());
  idCounter = 0;
}

/** A new row id. Not `crypto.randomUUID`, which is missing on plain-http LAN hosts (a Pi). */
export function newId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

export const now = () => new Date().toISOString();

/** Simulated network latency, so loading states show. Zero under Vitest. */
const LATENCY_MS = import.meta.env.MODE === "test" ? 0 : 150;

/** Wait out the simulated latency. Every dummy API call awaits this first. */
export function latency(): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, LATENCY_MS));
}

/** Find a row by id or throw the 404 the real API would send. */
export function findOrThrow<T extends { id: string }>(rows: T[], id: string, label: string): T {
  const row = rows.find(r => r.id === id);
  if (!row) {
    throw new ApiError(`${label} not found`, "notFound", undefined, {
      entity: label,
    });
  }
  return row;
}

/** Throw the 409 the real API would send when another row already has this name. */
export function assertUniqueName(rows: { id: string;
  name: string; }[], name: string, label: string, exceptId?: string): void {
  const clash = rows.some(r => r.id !== exceptId && r.name.toLowerCase() === name.toLowerCase());
  if (clash) {
    throw new ApiError(`A ${label.toLowerCase()} named "${name}" already exists`, "duplicateName", undefined, {
      entity: label,
      name,
    });
  }
}

/** Throw the 409 the real API would send when deleting a row that others still reference. */
export function conflict(message: string): never {
  throw new ApiError(message, "conflict");
}
