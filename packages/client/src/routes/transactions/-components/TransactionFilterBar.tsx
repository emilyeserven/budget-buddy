import type { TransactionFilters } from "../-utils/filterTransactions";
import type { TransactionRow } from "@app/types";

import { useMemo } from "react";

import { NO_TRANSACTION_FILTERS, isTransactionFiltered } from "../-utils/filterTransactions";

import { FilterBar } from "@/components/FilterBar";
import { MultiSelectCombobox } from "@/components/MultiSelectCombobox";
import { optionsFrom } from "@/lib/filterOptions";

interface TransactionFilterBarProps {
  /** Every transaction (unfiltered) — the source of the payee and account options. */
  transactions: TransactionRow[];
  filters: TransactionFilters;
  onChange: (filters: TransactionFilters) => void;
}

/** Payee and Account multi-select filters for the Transactions table. */
export function TransactionFilterBar({
  transactions, filters, onChange,
}: TransactionFilterBarProps) {
  // Options come from the loaded (mocked) rows; a real endpoint should return them render-ready.
  const payeeOptions = useMemo(
    () => optionsFrom(transactions, row => row.payee, row => row.payeeName),
    [transactions],
  );
  const accountOptions = useMemo(
    () => optionsFrom(transactions, row => row.account, row => row.accountName),
    [transactions],
  );

  return (
    <FilterBar
      isFiltered={isTransactionFiltered(filters)}
      onClear={() => onChange(NO_TRANSACTION_FILTERS)}
    >
      <MultiSelectCombobox
        label="Payee"
        options={payeeOptions}
        selected={filters.payees}
        onChange={payees => onChange({
          ...filters,
          payees,
        })}
      />
      <MultiSelectCombobox
        label="Account"
        options={accountOptions}
        selected={filters.accounts}
        onChange={accounts => onChange({
          ...filters,
          accounts,
        })}
      />
    </FilterBar>
  );
}
