import type { Transaction } from "@app/types";
import type { ColumnDef } from "@tanstack/react-table";

import { describeSplit } from "../-utils/describeSplit";

import { DataTable } from "@/components/ui/data-table";
import { useTransactions } from "@/hooks/useTransactions";
import { formatMoney } from "@/lib/labels";
import { cn } from "@/lib/utils";

const columns: ColumnDef<Transaction>[] = [
  {
    accessorKey: "date",
    header: "Date",
    size: 110,
  },
  {
    accessorKey: "name",
    header: "Name",
    size: 220,
    meta: {
      fill: true,
    },
  },
  {
    accessorKey: "payeeName",
    header: "Payee",
    size: 190,
  },
  {
    accessorKey: "total",
    header: "Total",
    size: 110,
    cell: ({
      row,
    }) => (
      <span
        className={cn("tabular-nums", row.original.total > 0 && `
          text-green-600
          dark:text-green-400
        `)}
      >
        {formatMoney(row.original.total)}
      </span>
    ),
  },
  {
    accessorKey: "accountName",
    header: "Account",
    size: 180,
  },
  {
    id: "split",
    header: "Split",
    size: 140,
    cell: ({
      row,
    }) => describeSplit(row.original),
  },
  {
    accessorKey: "description",
    header: "Bank description",
    size: 240,
    cell: ({
      row,
    }) => (
      <span
        className="
          block max-w-60 truncate font-mono text-xs text-muted-foreground
        "
        title={row.original.description ?? undefined}
      >
        {row.original.description ?? ""}
      </span>
    ),
  },
];

/** Every transaction across all accounts, newest first, in one sortable table. */
export function TransactionsTable() {
  const {
    data: transactions = [], isLoading,
  } = useTransactions();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Transactions</h1>
      {isLoading
        ? <p className="text-muted-foreground">Loading…</p>
        : (
          <DataTable
            columns={columns}
            data={transactions}
            sortable
            emptyMessage="No transactions yet."
          />
        )}
    </div>
  );
}
