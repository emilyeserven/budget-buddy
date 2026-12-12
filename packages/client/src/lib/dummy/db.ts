import type { Account, Entity, Transaction } from "@app/types";

import { seedAccounts, seedEntities } from "./seedEntities";
import { seedTransactions } from "./seedTransactions";

import { ApiError } from "@/lib/apiError";

/**
 * The in-memory "database" behind the dummy API (`lib/api/*`). It stands in for the server while the
 * schema is being designed: rows are stored normalized (ids only), and the API modules join names and
 * compute totals on read, the way middleware services will. It is read-only for now.
 */

export type EntityRow = Entity;
export type AccountRow = Omit<Account, "institutionName" | "ownerName" | "balance" | "transactionCount">;
export type TransactionRow = Omit<Transaction, "accountName" | "payeeName" | "splitterName">;

export const db: {
  readonly entities: readonly EntityRow[];
  readonly accounts: readonly AccountRow[];
  readonly transactions: readonly TransactionRow[];
} = {
  entities: seedEntities(),
  accounts: seedAccounts(),
  transactions: seedTransactions(),
};

/** Simulated network latency, so loading states show. Zero under Vitest. */
const LATENCY_MS = import.meta.env.MODE === "test" ? 0 : 150;

/** Wait out the simulated latency. Every dummy API call awaits this first. */
export function latency(): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, LATENCY_MS));
}

/** Find a row by id or throw the 404 the real API would send. */
export function findOrThrow<T extends { id: string }>(rows: readonly T[], id: string, label: string): T {
  const row = rows.find(r => r.id === id);
  if (!row) {
    throw new ApiError(`${label} not found`, "notFound", undefined, {
      entity: label,
    });
  }
  return row;
}
