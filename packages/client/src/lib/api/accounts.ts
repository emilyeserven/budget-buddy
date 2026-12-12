import type { AccountRow } from "@/lib/dummy/db";
import type { Account, CreateAccountInput, UpdateAccountInput } from "@app/types";

import { assertUniqueName, conflict, db, findOrThrow, latency, newId, now } from "@/lib/dummy/db";

const LABEL = "Account";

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

function assertEntitiesExist(input: UpdateAccountInput): void {
  if (input.institutionId !== undefined) findOrThrow(db.entities, input.institutionId, "Institution");
  if (input.ownerId !== undefined) findOrThrow(db.entities, input.ownerId, "Owner");
}

/** Accounts API — backed by the in-memory dummy store until the real `/api/accounts` exists. */
export const accountsApi = {
  async list(): Promise<Account[]> {
    await latency();
    return db.accounts.map(toAccount).sort((a, b) => a.name.localeCompare(b.name));
  },

  async create(input: CreateAccountInput): Promise<Account> {
    await latency();
    assertUniqueName(db.accounts, input.name, LABEL);
    assertEntitiesExist(input);
    const timestamp = now();
    const row: AccountRow = {
      id: newId("acct"),
      name: input.name,
      type: input.type,
      institutionId: input.institutionId,
      ownerId: input.ownerId,
      invertAmounts: input.invertAmounts ?? false,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    db.accounts.push(row);
    return toAccount(row);
  },

  async update(id: string, input: UpdateAccountInput): Promise<Account> {
    await latency();
    const row = findOrThrow(db.accounts, id, LABEL);
    if (input.name !== undefined) assertUniqueName(db.accounts, input.name, LABEL, id);
    assertEntitiesExist(input);
    Object.assign(row, input, {
      updatedAt: now(),
    });
    return toAccount(row);
  },

  async remove(id: string): Promise<void> {
    await latency();
    const row = findOrThrow(db.accounts, id, LABEL);
    if (db.transactions.some(t => t.accountId === id)) {
      conflict(`"${row.name}" still has transactions`);
    }
    db.accounts = db.accounts.filter(a => a.id !== id);
  },
};
