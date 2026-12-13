import type { InstitutionRow } from "@app/types";
import type { ColumnDef } from "@tanstack/react-table";

/** Read-only column defs for the Institutions table. */
export const INSTITUTION_COLUMNS: ColumnDef<InstitutionRow>[] = [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    id: "accounts",
    header: "Accounts",
    accessorFn: institution => institution.accountNames.join(", "),
  },
  {
    id: "csvFormats",
    header: "CSV formats",
    accessorFn: institution => institution.csvFormatNames.join(", "),
    meta: {
      fill: true,
    },
  },
];
