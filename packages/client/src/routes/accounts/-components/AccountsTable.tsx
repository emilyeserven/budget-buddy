import type { Account } from "@app/types";
import type { ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@/components/ui/data-table";
import { useAccounts } from "@/hooks/useAccounts";
import { ACCOUNT_TYPE_LABELS, formatMoney } from "@/lib/labels";

const columns: ColumnDef<Account>[] = [
  {
    accessorKey: "name",
    header: "Name",
    meta: {
      fill: true,
    },
  },
  {
    accessorKey: "type",
    header: "Type",
    size: 120,
    cell: ({
      row,
    }) => ACCOUNT_TYPE_LABELS[row.original.type],
  },
  {
    accessorKey: "institutionName",
    header: "Institution",
    size: 200,
  },
  {
    accessorKey: "ownerName",
    header: "Owner",
    size: 110,
  },
  {
    accessorKey: "balance",
    header: "Balance",
    size: 120,
    cell: ({
      row,
    }) => <span className="tabular-nums">{formatMoney(row.original.balance)}</span>,
  },
  {
    accessorKey: "transactionCount",
    header: "Txns",
    size: 70,
  },
  {
    accessorKey: "invertAmounts",
    header: "Inverted",
    size: 90,
    cell: ({
      row,
    }) => (row.original.invertAmounts ? "Yes" : ""),
  },
];

/** Cards and bank accounts with their computed balances. */
export function AccountsTable() {
  const {
    data: accounts = [], isLoading,
  } = useAccounts();
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <h1 className="text-2xl font-semibold">Accounts</h1>
      {isLoading
        ? <p className="text-muted-foreground">Loading…</p>
        : (
          <DataTable
            columns={columns}
            data={accounts}
            sortable
            emptyMessage="No accounts yet."
          />
        )}
    </div>
  );
}
