import type { Entity, EntityType } from "@app/types";

import { useMemo, useState } from "react";

import { ENTITY_TYPES } from "@app/types";

import { EditEntityDialog } from "./EditEntityDialog";
import { buildEntityColumns } from "./entityColumns";
import { ENTITY_TYPE_LABELS } from "../-utils/formatEntity";

import { FilterBar } from "@/components/FilterBar";
import { MultiSelectCombobox } from "@/components/MultiSelectCombobox";
import { DataTable } from "@/components/ui/data-table";
import { useEntities } from "@/hooks/useEntities";
import { matchesSelection } from "@/lib/filterOptions";

const NO_ENTITIES: Entity[] = [];
const NO_TYPES: EntityType[] = [];
const TYPE_OPTIONS = ENTITY_TYPES.map(type => ({
  value: type,
  label: ENTITY_TYPE_LABELS[type],
}));

/**
 * Every entity in one sortable table, filterable by type; click a row to edit it in a dialog. Data is
 * MOCKED (issue #18).
 */
export function EntitiesTable() {
  const {
    data: entities = NO_ENTITIES, isLoading,
  } = useEntities();
  const [selectedId, setSelectedId] = useState<string>();
  const [types, setTypes] = useState(NO_TYPES);
  const visible = useMemo(() => entities.filter(entity => matchesSelection(types, entity.type)), [entities, types]);
  const columns = useMemo(() => buildEntityColumns(entities), [entities]);
  const selected = entities.find(entity => entity.id === selectedId);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Entities</h1>
      {isLoading
        ? <p className="text-muted-foreground">Loading…</p>
        : (
          <>
            <FilterBar
              isFiltered={types.length > 0}
              onClear={() => setTypes(NO_TYPES)}
            >
              <MultiSelectCombobox
                label="Type"
                options={TYPE_OPTIONS}
                selected={types}
                onChange={selected => setTypes(selected as EntityType[])}
              />
            </FilterBar>
            <DataTable
              columns={columns}
              data={visible}
              sortable
              onRowClick={entity => setSelectedId(entity.id)}
              emptyMessage={types.length > 0 ? "No entities match these filters." : "No entities yet."}
            />
          </>
        )}
      <EditEntityDialog
        entity={selected}
        entities={entities}
        onClose={() => setSelectedId(undefined)}
      />
    </div>
  );
}
