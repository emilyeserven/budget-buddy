import type { Entity } from "@app/types";

import { db, latency } from "@/lib/dummy/db";

/** Entities API — backed by the in-memory dummy store until the real `/api/entities` exists. */
export const entitiesApi = {
  async list(): Promise<Entity[]> {
    await latency();
    return db.entities.map(entity => ({
      ...entity,
    })).sort((a, b) => a.name.localeCompare(b.name));
  },
};
