import type { Entity } from "@app/types";

import { useMemo, useState } from "react";

import { EditEntityDialog } from "./EditEntityDialog";
import { buildEntityColumns } from "./entityColumns";

import { DataTable } from "@/components/ui/data-table";
import { useEntities } from "@/hooks/useEntities";

const NO_ENTITIES: Entity[] = [];

/** Every entity in one sortable table; click a row to edit it in a dialog. Data is MOCKED (issue #18). */
export function EntitiesTable() {
  const {
    data: entities = NO_ENTITIES, isLoading,
  } = useEntities();
  const [selectedId, setSelectedId] = useState<string>();
  const columns = useMemo(() => buildEntityColumns(entities), [entities]);
  const selected = entities.find(entity => entity.id === selectedId);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Entities</h1>
      {isLoading
        ? <p className="text-muted-foreground">Loading…</p>
        : (
          <DataTable
            columns={columns}
            data={entities}
            sortable
            onRowClick={entity => setSelectedId(entity.id)}
            emptyMessage="No entities yet."
          />
        )}
      <EditEntityDialog
        entity={selected}
        entities={entities}
        onClose={() => setSelectedId(undefined)}
      />
    </div>
  );
}
