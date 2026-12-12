import type { Entity } from "@app/types";
import type { ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@/components/ui/data-table";
import { useEntities } from "@/hooks/useEntities";
import { ENTITY_TYPE_LABELS } from "@/lib/labels";

const columns: ColumnDef<Entity>[] = [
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
    size: 160,
    cell: ({
      row,
    }) => ENTITY_TYPE_LABELS[row.original.type],
  },
];

/** Merchants, institutions, employers, friends and household members. */
export function EntitiesTable() {
  const {
    data: entities = [], isLoading,
  } = useEntities();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-2xl font-semibold">Entities</h1>
      {isLoading
        ? <p className="text-muted-foreground">Loading…</p>
        : (
          <DataTable
            columns={columns}
            data={entities}
            sortable
            emptyMessage="No entities yet."
          />
        )}
    </div>
  );
}
