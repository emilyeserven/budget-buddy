import type { Entity, EntityUpdate } from "@app/types";

import { MOCK_ENTITIES } from "./entities";

/**
 * In-memory, mutable copy of {@link MOCK_ENTITIES} — the mock "database" behind
 * `lib/api/entities.ts` (issue #18). `lib/api/transactions.ts` reads it too, so a saved rename shows
 * up on the transactions list. Resets on page reload; tests reset it via `resetEntityStore`.
 */
let entities: Entity[] = structuredClone(MOCK_ENTITIES);

export function getEntities(): Entity[] {
  return entities;
}

/** Merge one update into its entity, dropping the special-split fields once the split isn't special. */
function applyUpdate(entity: Entity, update: EntityUpdate): Entity {
  const merged: Entity = {
    ...entity,
    ...update,
  };
  if (merged.defaultSplit !== "special") {
    delete merged.specialSplitType;
    delete merged.specialSplitValue;
  }
  return merged;
}

/** Apply partial updates by id (unknown ids are ignored) and return the new entity list. */
export function updateEntities(updates: EntityUpdate[]): Entity[] {
  const byId = new Map(updates.map(update => [update.id, update]));
  entities = entities.map((entity) => {
    const update = byId.get(entity.id);
    return update ? applyUpdate(entity, update) : entity;
  });
  return entities;
}

/** Restore the seed data (test fresh-world reset). */
export function resetEntityStore(): void {
  entities = structuredClone(MOCK_ENTITIES);
}
