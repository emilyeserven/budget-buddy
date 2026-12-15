import type { TransactionRow } from "@app/types";

import { matchesSelection } from "@/lib/filterOptions";

/** Selected payee, account and owner ids; an empty list doesn't filter on that field. */
export interface TransactionFilters {
  payees: string[];
  accounts: string[];
  owners: string[];
}

export const NO_TRANSACTION_FILTERS: TransactionFilters = {
  payees: [],
  accounts: [],
  owners: [],
};

export const isTransactionFiltered = (filters: TransactionFilters): boolean =>
  [filters.payees, filters.accounts, filters.owners].some(selection => selection.length > 0);

/** Rows matching any selected payee AND any selected account AND any selected owner. */
export function filterTransactions(rows: TransactionRow[], filters: TransactionFilters): TransactionRow[] {
  return rows.filter(row =>
    matchesSelection(filters.payees, row.payee)
    && matchesSelection(filters.accounts, row.account)
    && matchesSelection(filters.owners, row.owner));
}
