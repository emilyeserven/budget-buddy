import type { AccountRow } from "@app/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ACCOUNT_TYPE_LABELS } from "../-utils/formatAccount";

/** Read-only column defs for the Accounts table. */
export const ACCOUNT_COLUMNS: ColumnDef<AccountRow>[] = [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    id: "type",
    header: "Type",
    accessorFn: account => ACCOUNT_TYPE_LABELS[account.type],
  },
  {
    accessorKey: "institutionName",
    header: "Institution",
  },
  {
    accessorKey: "ownerName",
    header: "Owner",
  },
  {
    id: "csvFormat",
    header: "CSV formats",
    accessorFn: account => account.csvFormatNames.join(", "),
    meta: {
      fill: true,
    },
  },
];
