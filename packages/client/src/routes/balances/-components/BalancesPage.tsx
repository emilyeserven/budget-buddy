import type { OwnerBalances } from "@app/types";

import { OwnerBalancesTable } from "./OwnerBalancesTable";

import { useBalances } from "@/hooks/useBalances";

const NO_BALANCES: OwnerBalances[] = [];

/**
 * Who owes whom from split transactions (issue #41): one table per account owner, listing everyone
 * who owes them. Data is MOCKED for now (issue #1).
 */
export function BalancesPage() {
  const {
    data: balances = NO_BALANCES, isLoading,
  } = useBalances();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Balances</h1>
      {isLoading && <p className="text-muted-foreground">Loading…</p>}
      {!isLoading && balances.length === 0 && (
        <p className="text-muted-foreground">No one owes anything yet. Split a transaction to start a balance.</p>
      )}
      {balances.map(owner => (
        <OwnerBalancesTable
          key={owner.owner}
          balances={owner}
        />
      ))}
    </div>
  );
}
