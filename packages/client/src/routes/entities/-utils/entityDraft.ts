import type { Entity, EntityUpdate } from "@app/types";

/** Entity fields the Entities table can edit. */
export type EditableEntityField = Exclude<keyof Entity, "id" | "entries">;

type EntityChanges = Partial<Pick<Entity, EditableEntityField>>;

/** Unsaved edits, keyed by entity id. A field present here differs from the saved entity. */
export type EntityDraft = Record<string, EntityChanges>;

/**
 * Record `field = value` for `original` in the draft. Setting a field back to its saved value drops
 * it (and an entity with no remaining changes), so a reverted cell is no longer dirty.
 */
export function setDraftField<K extends EditableEntityField>(
  draft: EntityDraft,
  original: Entity,
  field: K,
  value: Entity[K],
): EntityDraft {
  const otherChanges = Object.entries(draft[original.id] ?? {}).filter(([key]) => key !== field);
  const changes: EntityChanges = Object.fromEntries(value === original[field]
    ? otherChanges
    : [...otherChanges, [field, value]]);
  const otherEntities = Object.entries(draft).filter(([id]) => id !== original.id);
  return Object.fromEntries(Object.keys(changes).length === 0
    ? otherEntities
    : [...otherEntities, [original.id, changes]]);
}

/**
 * {@link setDraftField} plus the edit's knock-on effects: moving the default split off `special`
 * also clears the special-split fields (as saving would), so the dropped values show as changed.
 */
export function setEntityField<K extends EditableEntityField>(
  draft: EntityDraft,
  original: Entity,
  field: K,
  value: Entity[K],
): EntityDraft {
  const next = setDraftField(draft, original, field, value);
  const leavesSpecialSplit = field === "defaultSplit" && value !== "special";
  if (!leavesSpecialSplit) return next;
  return setDraftField(
    setDraftField(next, original, "specialSplitType", undefined),
    original,
    "specialSplitValue",
    undefined,
  );
}

export function isFieldDirty(draft: EntityDraft, id: string, field: string): boolean {
  const changes = draft[id];
  return changes !== undefined && Object.hasOwn(changes, field);
}

/** The entities as they would look with the draft saved. */
export function applyDraft(entities: Entity[], draft: EntityDraft): Entity[] {
  return entities.map((entity) => {
    const changes = draft[entity.id];
    return changes
      ? {
        ...entity,
        ...changes,
      }
      : entity;
  });
}

/** The draft as id-keyed updates, with edited names trimmed. */
export function draftToUpdates(draft: EntityDraft): EntityUpdate[] {
  return Object.entries(draft).map(([id, changes]) => ({
    id,
    ...changes,
    ...(changes.name === undefined
      ? {}
      : {
        name: changes.name.trim(),
      }),
  }));
}
