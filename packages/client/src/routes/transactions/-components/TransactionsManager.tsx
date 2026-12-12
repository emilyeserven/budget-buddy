import type { Transaction } from "@app/types";
import type { ColumnDef } from "@tanstack/react-table";

import { TransactionForm } from "./TransactionForm";
import { describeSplit } from "../-utils/describeSplit";

import { AutoSaveInput } from "@/components/AutoSaveInput";
import { DeleteButton } from "@/components/DeleteButton";
import { RowCard } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { useDeleteTransaction, useTransactions, useUpdateTransaction } from "@/hooks/useTransactions";
import { describeError } from "@/lib/apiError";
import { notifyFieldSaved, notifyFieldSaveError } from "@/lib/autoSave";
import { formatMoney } from "@/lib/labels";
import { cn } from "@/lib/utils";

function NameCell({
  transaction,
}: { transaction: Transaction }) {
  const update = useUpdateTransaction();
  return (
    <AutoSaveInput
      aria-label={`Name of ${transaction.name} on ${transaction.date}`}
      value={transaction.name}
      onSave={name => update.mutate({
        id: transaction.id,
        input: {
          name,
        },
      }, {
        onSuccess: () => notifyFieldSaved("Name"),
        onError: err => notifyFieldSaveError("Name", describeError(err)),
      })}
    />
  );
}

function DeleteCell({
  transaction,
}: { transaction: Transaction }) {
  const remove = useDeleteTransaction();
  return (
    <DeleteButton
      name={`${transaction.name} on ${transaction.date}`}
      disabled={remove.isPending}
      onDelete={() => remove.mutate(transaction.id)}
    />
  );
}

const columns: ColumnDef<Transaction>[] = [
  {
    accessorKey: "date",
    header: "Date",
    size: 110,
  },
  {
    id: "name",
    accessorKey: "name",
    header: "Name",
    size: 220,
    meta: {
      fill: true,
    },
    cell: ({
      row,
    }) => <NameCell transaction={row.original} />,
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
    size: 208,
    cell: ({
      row,
    }) => (
      <span
        className="
          block max-w-52 truncate font-mono text-xs text-muted-foreground
        "
        title={row.original.description ?? undefined}
      >
        {row.original.description ?? ""}
      </span>
    ),
  },
  {
    id: "delete",
    header: "",
    size: 56,
    cell: ({
      row,
    }) => <DeleteCell transaction={row.original} />,
  },
];

/** Every transaction across all accounts, newest first, in one sortable table. */
export function TransactionsManager() {
  const {
    data: transactions = [], isLoading,
  } = useTransactions();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Transactions</h1>
      <RowCard className="p-4">
        <TransactionForm />
      </RowCard>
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
