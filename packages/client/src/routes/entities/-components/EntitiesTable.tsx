import { useMemo } from "react";

import { buildEntityColumns } from "./entityColumns";
import { useEntitiesEditor } from "./useEntitiesEditor";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";

/**
 * Every entity in one table. **Edit** makes the table inline-editable; changed cells are shaded
 * until **Save** commits them (or **Cancel** discards them). Data is MOCKED for now (issue #18).
 */
export function EntitiesTable() {
  const editor = useEntitiesEditor();
  const {
    editing, entities, setField,
  } = editor;
  // Memoized: flexRender mounts each `cell` function as a component, so fresh column defs on every
  // keystroke would remount the editors and drop focus.
  const columns = useMemo(() => buildEntityColumns({
    editing,
    entities,
    setField,
  }), [editing, entities, setField]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Entities</h1>
        {editor.editing
          ? (
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={editor.cancel}
              >
                Cancel
              </Button>
              <Button
                disabled={!editor.canSave}
                onClick={editor.save}
              >
                {editor.changedCount > 0 ? `Save (${editor.changedCount})` : "Save"}
              </Button>
            </div>
          )
          : (
            <Button
              variant="outline"
              disabled={editor.isLoading}
              onClick={editor.startEditing}
            >
              Edit
            </Button>
          )}
      </div>
      {editor.isLoading
        ? <p className="text-muted-foreground">Loading…</p>
        : (
          <DataTable
            columns={columns}
            data={editor.rows}
            sortable
            sortingLocked={editor.editing}
            isCellHighlighted={editor.isDirty}
            emptyMessage="No entities yet."
          />
        )}
    </div>
  );
}
