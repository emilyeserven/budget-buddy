import type { TransactionRow } from "@/lib/dummy/db";
import type { Transaction } from "@app/types";

import { db, findOrThrow, latency } from "@/lib/dummy/db";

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

/** Transactions API — backed by the in-memory dummy store until the real `/api/transactions` exists. */
export const transactionsApi = {
  async list(): Promise<Transaction[]> {
    await latency();
    return db.transactions.map(toTransaction).sort(newestFirst);
  },
};
