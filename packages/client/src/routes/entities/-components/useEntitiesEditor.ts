import type { SetEntityField } from "./entityColumns";
import type { EntityDraft } from "../-utils/entityDraft";
import type { Entity } from "@app/types";

import { useCallback, useState } from "react";

import { applyDraft, draftToUpdates, isFieldDirty, setEntityField } from "../-utils/entityDraft";

import { useEntities, useUpdateEntities } from "@/hooks/useEntities";

const NO_ENTITIES: Entity[] = [];

/** A `special` default split needs both a split type and a value before it can be saved. */
function isIncompleteSpecialSplit(entity: Entity): boolean {
  const isSpecial = entity.defaultSplit === "special";
  return isSpecial && (!entity.specialSplitType || entity.specialSplitValue === undefined);
}

/**
 * State for the Entities table's Edit mode. Edits accumulate in a draft (so changed cells can be
 * shaded) and are saved together with one mutation — a deliberate exception to the per-field
 * auto-save convention, since the page is a bulk-edit grid (issue #18).
 */
export function useEntitiesEditor() {
  const {
    data: entities = NO_ENTITIES, isLoading,
  } = useEntities();
  const updateEntities = useUpdateEntities();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<EntityDraft>({});

  const rows = applyDraft(entities, draft);
  const changedCount = Object.keys(draft).length;
  const hasInvalidRow = rows.some(entity => entity.name.trim() === "" || isIncompleteSpecialSplit(entity));

  const setField = useCallback<SetEntityField>((id, field, value) => {
    const original = entities.find(entity => entity.id === id);
    if (original) setDraft(current => setEntityField(current, original, field, value));
  }, [entities]);

  function exitEditing() {
    setDraft({});
    setEditing(false);
  }

  function save() {
    updateEntities.mutate(draftToUpdates(draft), {
      onSuccess: exitEditing,
    });
  }

  return {
    entities,
    rows,
    isLoading,
    editing,
    changedCount,
    canSave: changedCount > 0 && !hasInvalidRow && !updateEntities.isPending,
    isDirty: (entity: Entity, columnId: string) => isFieldDirty(draft, entity.id, columnId),
    setField,
    startEditing: () => setEditing(true),
    cancel: exitEditing,
    save,
  };
}
