import type { Entity, EntityUpdate } from "@app/types";

import { MOCK_ENTITIES } from "./entities";

/**
 * In-memory, mutable copy of {@link MOCK_ENTITIES} — the mock "database" behind
 * `lib/api/entities.ts` (issue #18). `lib/api/transactions.ts`, `lib/api/accounts.ts` and
 * `lib/api/institutions.ts` read it too, so a saved rename (or, for institutions, a type change)
 * shows up on those lists. Resets on page reload; tests reset it via `resetEntityStore`.
 */
let entities: Entity[] = structuredClone(MOCK_ENTITIES);

export function getEntities(): Entity[] {
  return entities;
}

/** The name of the entity with this id, or undefined when the id is missing or unknown. */
export function getEntityName(id: string | undefined): string | undefined {
  return entities.find(entity => entity.id === id)?.name;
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

/** Apply a partial update to one entity (an unknown id changes nothing) and return it. */
export function updateEntity(update: EntityUpdate): Entity | undefined {
  entities = entities.map(entity => (entity.id === update.id ? applyUpdate(entity, update) : entity));
  return entities.find(entity => entity.id === update.id);
}

/** Restore the seed data (test fresh-world reset). */
export function resetEntityStore(): void {
  entities = structuredClone(MOCK_ENTITIES);
}
