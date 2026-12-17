import type { AccountRow, Entity } from "@app/types";

import { useState } from "react";

import { PlusIcon } from "lucide-react";

import { AddSplitRuleDialog } from "./AddSplitRuleDialog";
import { SPLIT_RULE_COLUMNS } from "./splitRuleColumns";
import { toListRows } from "../-utils/splitRuleForm";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { useAccounts } from "@/hooks/useAccounts";
import { useEntities } from "@/hooks/useEntities";
import { useSplitRuleStore } from "@/stores/splitRuleStore";

const NO_ENTITIES: Entity[] = [];
const NO_ACCOUNTS: AccountRow[] = [];

/**
 * Settings → Split rules (issue #40): every rule in a table, plus an "Add rule" dialog. Rules live
 * in client state only and aren't applied to transactions yet.
 */
export function SplitRulesManager() {
  const [isAdding, setAdding] = useState(false);
  const rules = useSplitRuleStore(state => state.rules);
  const {
    data: entities = NO_ENTITIES,
  } = useEntities();
  const {
    data: accounts = NO_ACCOUNTS,
  } = useAccounts();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">Split rules</h1>
          <p className="text-sm text-muted-foreground">Split transactions with someone automatically when they match a rule&apos;s conditions.</p>
        </div>
        <Button onClick={() => setAdding(true)}>
          <PlusIcon />
          Add rule
        </Button>
      </div>
      <DataTable
        columns={SPLIT_RULE_COLUMNS}
        data={toListRows(rules, entities, accounts)}
        emptyMessage="No split rules yet."
      />
      <AddSplitRuleDialog
        open={isAdding}
        onOpenChange={setAdding}
        entities={entities}
        accounts={accounts}
      />
    </div>
  );
}
