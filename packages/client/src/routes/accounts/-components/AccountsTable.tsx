import type { AccountRow, Entity } from "@app/types";

import { useState } from "react";

import { ACCOUNT_COLUMNS } from "./accountColumns";
import { EditAccountDialog } from "./EditAccountDialog";

import { DataTable } from "@/components/ui/data-table";
import { useAccounts } from "@/hooks/useAccounts";
import { useEntities } from "@/hooks/useEntities";

const NO_ACCOUNTS: AccountRow[] = [];
const NO_ENTITIES: Entity[] = [];

/** Every account in one sortable table; click a row to edit it in a dialog. Data is MOCKED. */
export function AccountsTable() {
  const {
    data: accounts = NO_ACCOUNTS, isLoading,
  } = useAccounts();
  const {
    data: entities = NO_ENTITIES,
  } = useEntities();
  const [selectedId, setSelectedId] = useState<string>();
  const selected = accounts.find(account => account.id === selectedId);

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
            onRowClick={account => setSelectedId(account.id)}
            emptyMessage="No accounts yet."
          />
        )}
      <EditAccountDialog
        account={selected}
        entities={entities}
        onClose={() => setSelectedId(undefined)}
      />
    </div>
  );
}
