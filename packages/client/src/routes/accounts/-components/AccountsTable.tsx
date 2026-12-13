import type { AccountRow } from "@app/types";

import { ACCOUNT_COLUMNS } from "./accountColumns";

import { DataTable } from "@/components/ui/data-table";
import { useAccounts } from "@/hooks/useAccounts";

const NO_ACCOUNTS: AccountRow[] = [];

/** Every account in one sortable, read-only table. Data is MOCKED. */
export function AccountsTable() {
  const {
    data: accounts = NO_ACCOUNTS, isLoading,
  } = useAccounts();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Accounts</h1>
      {isLoading
        ? <p className="text-muted-foreground">Loading…</p>
        : (
          <DataTable
            columns={ACCOUNT_COLUMNS}
            data={accounts}
            sortable
            emptyMessage="No accounts yet."
          />
        )}
    </div>
  );
}
