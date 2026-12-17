import type { BalanceTransaction, DebtorBalance, OwnerBalances, TransactionRow } from "@app/types";

import { shareAmount, toCents } from "@app/types";

import { transactionsApi } from "./transactions";

/**
 * Balances API — MOCKED (issue #41). Worked out from the mocked transactions on every read; once
 * there's a server this aggregation moves to a middleware service and only this module changes.
 */

/** Newest first (dates are `YYYY-MM-DD`, so they sort as strings). */
const byDateDesc = (a: BalanceTransaction, b: BalanceTransaction) => b.date.localeCompare(a.date);

interface DebtorDraft {
  name: string;
  transactions: BalanceTransaction[];
}

interface OwnerDraft {
  name: string;
  debtors: Map<string, DebtorDraft>;
}

/** The draft for `key`, created with `create()` the first time it's asked for. */
function getOrAdd<K, V>(map: Map<K, V>, key: K, create: () => V): V {
  const existing = map.get(key);
  if (existing) return existing;
  const created = create();
  map.set(key, created);
  return created;
}

/** File each non-owner share of one transaction under its owner and splitter. */
function addTransaction(owners: Map<string, OwnerDraft>, transaction: TransactionRow) {
  const shares = (transaction.splits ?? []).filter(split => split.entity !== transaction.owner);
  if (shares.length === 0) return;
  const owner = getOrAdd(owners, transaction.owner, () => ({
    name: transaction.ownerName,
    debtors: new Map(),
  }));
  // An expense (negative total) adds to what's owed; a split refund or income lowers it.
  const direction = transaction.total < 0 ? 1 : -1;
  for (const split of shares) {
    const debtor = getOrAdd(owner.debtors, split.entity, () => ({
      name: split.entityName,
      transactions: [],
    }));
    debtor.transactions.push({
      id: transaction.id,
      name: transaction.name,
      date: transaction.date,
      accountName: transaction.accountName,
      owed: (direction * toCents(shareAmount(split, transaction.total))) / 100,
    });
  }
}

function toDebtorBalance([entity, draft]: [string, DebtorDraft]): DebtorBalance {
  const cents = draft.transactions.reduce((sum, transaction) => sum + toCents(transaction.owed), 0);
  return {
    entity,
    entityName: draft.name,
    totalOwed: cents / 100,
    transactions: draft.transactions.sort(byDateDesc),
  };
}

/**
 * Who owes each account owner, from the transactions' splits: one entry per owner with anyone in a
 * split besides them, each splitter's shares summed to the cent. Owners and splitters are sorted by
 * name.
 */
export function computeBalances(transactions: readonly TransactionRow[]): OwnerBalances[] {
  const owners = new Map<string, OwnerDraft>();
  for (const transaction of transactions) addTransaction(owners, transaction);
  return [...owners]
    .map(([owner, draft]) => ({
      owner,
      ownerName: draft.name,
      debtors: [...draft.debtors]
        .map(toDebtorBalance)
        .sort((a, b) => a.entityName.localeCompare(b.entityName)),
    }))
    .sort((a, b) => a.ownerName.localeCompare(b.ownerName));
}

export const balancesApi = {
  list: async (): Promise<OwnerBalances[]> => computeBalances(await transactionsApi.list()),
};
