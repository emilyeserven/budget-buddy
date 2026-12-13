import type { Entity, EntityUpdate } from "@app/types";

/** Entity fields the edit dialog can change. */
export type EditableEntityField = Exclude<keyof Entity, "id" | "entries">;

/** Unsaved edits to one entity. A field present here differs from the saved entity. */
export type EntityChanges = Partial<Pick<Entity, EditableEntityField>>;

/** Record `field = value`, dropping it when it equals the saved value so a revert is no longer a change. */
function withChange<K extends EditableEntityField>(
  changes: EntityChanges,
  original: Entity,
  field: K,
  value: Entity[K],
): EntityChanges {
  const others = Object.entries(changes).filter(([key]) => key !== field);
  return Object.fromEntries(value === original[field] ? others : [...others, [field, value]]);
}

/**
 * Apply one field edit plus its knock-on effects: moving the default split off `special` also
 * clears the special-split fields (as saving would), so the dropped values show as changed.
 */
export function setEntityChange<K extends EditableEntityField>(
  changes: EntityChanges,
  original: Entity,
  field: K,
  value: Entity[K],
): EntityChanges {
  const next = withChange(changes, original, field, value);
  const leavesSpecialSplit = field === "defaultSplit" && value !== "special";
  if (!leavesSpecialSplit) return next;
  return withChange(withChange(next, original, "specialSplitType", undefined), original, "specialSplitValue", undefined);
}

export function isFieldChanged(changes: EntityChanges, field: EditableEntityField): boolean {
  return Object.hasOwn(changes, field);
}

/** The changes as an update payload, with an edited name trimmed. */
export function toEntityUpdate(id: string, changes: EntityChanges): EntityUpdate {
  return {
    id,
    ...changes,
    ...(changes.name === undefined
      ? {}
      : {
        name: changes.name.trim(),
      }),
  };
}

/** A drafted entity can be saved once it has a name and, for a Special split, a type and value. */
export function isEntitySavable(entity: Entity): boolean {
  const {
    defaultSplit, specialSplitType, specialSplitValue,
  } = entity;
  const hasName = entity.name.trim() !== "";
  const isIncompleteSpecialSplit = defaultSplit === "special" && (!specialSplitType || specialSplitValue === undefined);
  return hasName && !isIncompleteSpecialSplit;
}
