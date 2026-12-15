import type { Transaction, TransactionUpdate } from "@app/types";

import { MOCK_TRANSACTIONS } from "./transactions";

/**
 * In-memory, mutable copy of {@link MOCK_TRANSACTIONS} — the mock "database" behind
 * `lib/api/transactions.ts` (issue #5). Resets on page reload; tests reset it via
 * `resetTransactionStore`.
 */
let transactions: Transaction[] = structuredClone(MOCK_TRANSACTIONS);

export function getTransactions(): Transaction[] {
  return transactions;
}

/** Merge one update into its transaction, dropping the split fields once nobody splits it. */
function applyUpdate(transaction: Transaction, update: TransactionUpdate): Transaction {
  // An `undefined` in the update means "unset", so drop those keys rather than storing them.
  const merged = Object.fromEntries(Object.entries({
    ...transaction,
    ...update,
  }).filter(([, value]) => value !== undefined)) as unknown as Transaction;
  if (merged.splitter === undefined) {
    delete merged.splitType;
    delete merged.splitValue;
  }
  return merged;
}

/** Apply a partial update to one transaction (an unknown id changes nothing) and return it. */
export function updateTransaction(update: TransactionUpdate): Transaction | undefined {
  transactions = transactions.map(transaction =>
    (transaction.id === update.id ? applyUpdate(transaction, update) : transaction));
  return transactions.find(transaction => transaction.id === update.id);
}

/** Restore the seed data (test fresh-world reset). */
export function resetTransactionStore(): void {
  transactions = structuredClone(MOCK_TRANSACTIONS);
}
