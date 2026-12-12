import type { AccountRow } from "@/lib/dummy/db";
import type { Account } from "@app/types";

import { db, findOrThrow, latency } from "@/lib/dummy/db";

/** Join names and compute totals, as the real service will. */
function toAccount(row: AccountRow): Account {
  const transactions = db.transactions.filter(t => t.accountId === row.id);
  const balance = transactions.reduce((sum, t) => sum + t.total, 0);
  return {
    ...row,
    institutionName: findOrThrow(db.entities, row.institutionId, "Entity").name,
    ownerName: findOrThrow(db.entities, row.ownerId, "Entity").name,
    balance: Math.round(balance * 100) / 100,
    transactionCount: transactions.length,
  };
}

/** Accounts API — backed by the in-memory dummy store until the real `/api/accounts` exists. */
export const accountsApi = {
  async list(): Promise<Account[]> {
    await latency();
    return db.accounts.map(toAccount).sort((a, b) => a.name.localeCompare(b.name));
  },
};
