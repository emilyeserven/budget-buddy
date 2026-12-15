import type { TransactionRow } from "@app/types";
import type { ColumnDef } from "@tanstack/react-table";

import { useMemo, useState } from "react";

import { Link } from "@tanstack/react-router";

import { TransactionDetailsSheet } from "./TransactionDetailsSheet";
import { TransactionFilterBar } from "./TransactionFilterBar";
import { TransactionUrlLink } from "./TransactionUrlLink";
import { NO_TRANSACTION_FILTERS, filterTransactions, isTransactionFiltered } from "../-utils/filterTransactions";
import { formatSplit } from "../-utils/format";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { useTransactions } from "@/hooks/useTransactions";
import { formatCurrency } from "@/lib/format";

const COLUMNS: ColumnDef<TransactionRow>[] = [
  {
    accessorKey: "date",
    header: "Date",
    cell: ({
      row,
    }) => <span className="whitespace-nowrap tabular-nums">{row.original.date}</span>,
  },
  {
    accessorKey: "time",
    header: "Time",
    cell: ({
      row,
    }) => <span className="whitespace-nowrap tabular-nums">{row.original.time}</span>,
  },
  {
    accessorKey: "name",
    header: "Name",
    cell: ({
      row,
    }) => (
      <span className="inline-flex items-center gap-1.5">
        {row.original.url && <TransactionUrlLink url={row.original.url} />}
        {row.original.name}
      </span>
    ),
  },
  {
    accessorKey: "payeeName",
    header: "Payee",
  },
  {
    accessorKey: "accountName",
    header: "Account",
  },
  {
    accessorKey: "ownerName",
    header: "Owner",
  },
  {
    accessorKey: "total",
    header: "Total",
    cell: ({
      row,
    }) => <span className="whitespace-nowrap tabular-nums">{formatCurrency(row.original.total)}</span>,
  },
  {
    id: "split",
    header: "Split",
    accessorFn: row => formatSplit(row),
  },
  {
    accessorKey: "description",
    header: "Description",
    meta: {
      fill: true,
    },
  },
];

const NO_TRANSACTIONS: TransactionRow[] = [];

/**
 * Every ingested transaction in one sortable table, filterable by payee, account and owner; click a row to
 * see its details in a drawer. Data is MOCKED for now (issue #1).
 */
export function TransactionsTable() {
  const {
    data: transactions = NO_TRANSACTIONS, isLoading,
  } = useTransactions();
  const [filters, setFilters] = useState(NO_TRANSACTION_FILTERS);
  const visible = useMemo(() => filterTransactions(transactions, filters), [transactions, filters]);
  const [selectedId, setSelectedId] = useState<string>();
  // Looked up in the unfiltered list so the drawer stays open when the filters change.
  const selected = transactions.find(transaction => transaction.id === selectedId);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Transactions</h1>
        <Button
          asChild
          variant="outline"
        >
          <Link to="/import">Import CSV</Link>
        </Button>
      </div>
      {isLoading
        ? <p className="text-muted-foreground">Loading…</p>
        : (
          <>
            <TransactionFilterBar
              transactions={transactions}
              filters={filters}
              onChange={setFilters}
            />
            <DataTable
              columns={COLUMNS}
              data={visible}
              sortable
              onRowClick={row => setSelectedId(row.id)}
              emptyMessage={isTransactionFiltered(filters) ? "No transactions match these filters." : "No transactions yet."}
            />
          </>
        )}
      <TransactionDetailsSheet
        transaction={selected}
        onClose={() => setSelectedId(undefined)}
      />
    </div>
  );
}
