import type { EditableEntityField, EntityChanges } from "../-utils/entityDraft";
import type { Entity } from "@app/types";

import { useState } from "react";

import { isEntitySavable, isFieldChanged, setEntityChange, toEntityUpdate } from "../-utils/entityDraft";

import { useUpdateEntity } from "@/hooks/useEntities";

/**
 * Draft state for the edit-entity dialog. Edits accumulate (so changed fields can be shaded) and are
 * saved together by Save — a deliberate exception to per-field auto-save, matching issue #18.
 */
export function useEditEntityForm(entity: Entity, onSaved: () => void) {
  const updateEntity = useUpdateEntity();
  const [changes, setChanges] = useState<EntityChanges>({});
  const draft: Entity = {
    ...entity,
    ...changes,
  };
  const hasChanges = Object.keys(changes).length > 0;

  function setField<K extends EditableEntityField>(field: K, value: Entity[K]) {
    setChanges(current => setEntityChange(current, entity, field, value));
  }

  function save() {
    updateEntity.mutate(toEntityUpdate(entity.id, changes), {
      onSuccess: onSaved,
    });
  }

  return {
    draft,
    setField,
    isChanged: (field: EditableEntityField) => isFieldChanged(changes, field),
    canSave: hasChanges && isEntitySavable(draft) && !updateEntity.isPending,
    save,
  };
}
