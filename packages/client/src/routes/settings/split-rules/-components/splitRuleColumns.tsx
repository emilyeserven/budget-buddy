import type { SplitRuleListRow } from "../-utils/splitRuleForm";
import type { ColumnDef } from "@tanstack/react-table";

/** Read-only column defs for the Split rules table. */
export const SPLIT_RULE_COLUMNS: ColumnDef<SplitRuleListRow>[] = [
  {
    id: "conditions",
    header: "Conditions",
    accessorFn: rule => [rule.name, ...rule.conditions].filter(Boolean).join("; "),
    // The rule's name, when it has one, heads its condition lines.
    cell: ({
      row,
    }) => (
      <div className="space-y-1">
        {row.original.name && <p className="font-medium">{row.original.name}</p>}
        <ul className="space-y-0.5">
          {row.original.conditions.map(condition => <li key={condition}>{condition}</li>)}
        </ul>
      </div>
    ),
    meta: {
      fill: true,
    },
  },
  {
    accessorKey: "splitterName",
    header: "Split with",
  },
  {
    accessorKey: "share",
    header: "Share",
  },
];
