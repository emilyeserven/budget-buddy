import type { SplitRuleListRow } from "../-utils/splitRuleForm";
import type { ColumnDef } from "@tanstack/react-table";

/** Read-only column defs for the Split rules table. */
export const SPLIT_RULE_COLUMNS: ColumnDef<SplitRuleListRow>[] = [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    id: "conditions",
    header: "Conditions",
    accessorFn: rule => rule.conditions.join("; "),
    cell: ({
      row,
    }) => (
      <ul className="space-y-0.5">
        {row.original.conditions.map(condition => <li key={condition}>{condition}</li>)}
      </ul>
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
