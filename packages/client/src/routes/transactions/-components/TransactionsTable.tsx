import type { TransactionRow } from "@app/types";
import type { ColumnDef } from "@tanstack/react-table";

import { Link } from "@tanstack/react-router";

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

/** Every ingested transaction in one sortable table. Data is MOCKED for now (issue #1). */
export function TransactionsTable() {
  const {
    data: transactions, isLoading,
  } = useTransactions();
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
          <DataTable
            columns={COLUMNS}
            data={transactions ?? []}
            sortable
            emptyMessage="No transactions yet."
          />
        )}
    </div>
  );
}
