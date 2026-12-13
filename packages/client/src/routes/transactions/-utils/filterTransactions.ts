import type { TransactionRow } from "@app/types";

import { matchesSelection } from "@/lib/filterOptions";

/** Selected payee and account ids; an empty list doesn't filter on that field. */
export interface TransactionFilters {
  payees: string[];
  accounts: string[];
}

export const NO_TRANSACTION_FILTERS: TransactionFilters = {
  payees: [],
  accounts: [],
};

export const isTransactionFiltered = (filters: TransactionFilters): boolean =>
  filters.payees.length > 0 || filters.accounts.length > 0;

/** Rows matching any selected payee AND any selected account. */
export function filterTransactions(rows: TransactionRow[], filters: TransactionFilters): TransactionRow[] {
  return rows.filter(row =>
    matchesSelection(filters.payees, row.payee) && matchesSelection(filters.accounts, row.account));
}
