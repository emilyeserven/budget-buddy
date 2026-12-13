import type { Entity, EntityUpdate } from "@app/types";

import { getEntities, updateEntity } from "@/lib/mockData/entityStore";

/**
 * Entities API — MOCKED (issue #18). Reads and writes the in-memory store in
 * `lib/mockData/entityStore.ts`; nothing survives a reload. The function signatures mirror the
 * eventual server API so only this module changes when real endpoints land.
 */
export const entitiesApi = {
  list: async (): Promise<Entity[]> => getEntities(),
  update: async (update: EntityUpdate): Promise<Entity> => {
    const entity = updateEntity(update);
    if (!entity) throw new Error("Entity not found");
    return entity;
  },
};
