import type { TransactionRow } from "@/lib/dummy/db";
import type { CreateTransactionInput, Transaction, UpdateTransactionInput } from "@app/types";

import { db, findOrThrow, latency, newId, now } from "@/lib/dummy/db";

const LABEL = "Transaction";

/** Join account/payee/splitter names, as the real service will. */
function toTransaction(row: TransactionRow): Transaction {
  return {
    ...row,
    accountName: findOrThrow(db.accounts, row.accountId, "Account").name,
    payeeName: findOrThrow(db.entities, row.payeeId, "Payee").name,
    splitterName: row.splitterId ? findOrThrow(db.entities, row.splitterId, "Splitter").name : null,
  };
}

/** Newest first; same-day rows by time (untimed last), then name. */
function newestFirst(a: Transaction, b: Transaction): number {
  return b.date.localeCompare(a.date)
    || (b.time ?? "").localeCompare(a.time ?? "")
    || a.name.localeCompare(b.name);
}

function assertRelationsExist(input: UpdateTransactionInput): void {
  if (input.accountId !== undefined) findOrThrow(db.accounts, input.accountId, "Account");
  if (input.payeeId !== undefined) findOrThrow(db.entities, input.payeeId, "Payee");
  if (input.splitterId) findOrThrow(db.entities, input.splitterId, "Splitter");
}

/** Transactions API — backed by the in-memory dummy store until the real `/api/transactions` exists. */
export const transactionsApi = {
  async list(): Promise<Transaction[]> {
    await latency();
    return db.transactions.map(toTransaction).sort(newestFirst);
  },

  async create(input: CreateTransactionInput): Promise<Transaction> {
    await latency();
    assertRelationsExist(input);
    const timestamp = now();
    const row: TransactionRow = {
      id: newId("txn"),
      name: input.name,
      date: input.date,
      time: input.time ?? null,
      total: input.total,
      description: input.description ?? null,
      accountId: input.accountId,
      payeeId: input.payeeId,
      splitterId: input.splitterId ?? null,
      splitType: input.splitType ?? null,
      splitValue: input.splitValue ?? null,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    db.transactions.push(row);
    return toTransaction(row);
  },

  async update(id: string, input: UpdateTransactionInput): Promise<Transaction> {
    await latency();
    const row = findOrThrow(db.transactions, id, LABEL);
    assertRelationsExist(input);
    Object.assign(row, input, {
      updatedAt: now(),
    });
    return toTransaction(row);
  },

  async remove(id: string): Promise<void> {
    await latency();
    findOrThrow(db.transactions, id, LABEL);
    db.transactions = db.transactions.filter(t => t.id !== id);
  },
};
