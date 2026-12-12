import type { CreateEntityInput, Entity, UpdateEntityInput } from "@app/types";

import { assertUniqueName, conflict, db, findOrThrow, latency, newId, now } from "@/lib/dummy/db";

const LABEL = "Entity";

const byName = (a: Entity, b: Entity) => a.name.localeCompare(b.name);

/** Entities API — backed by the in-memory dummy store until the real `/api/entities` exists. */
export const entitiesApi = {
  async list(): Promise<Entity[]> {
    await latency();
    return db.entities.map(entity => ({
      ...entity,
    })).sort(byName);
  },

  async create(input: CreateEntityInput): Promise<Entity> {
    await latency();
    assertUniqueName(db.entities, input.name, LABEL);
    const timestamp = now();
    const entity: Entity = {
      id: newId("ent"),
      name: input.name,
      type: input.type,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    db.entities.push(entity);
    return {
      ...entity,
    };
  },

  async update(id: string, input: UpdateEntityInput): Promise<Entity> {
    await latency();
    const entity = findOrThrow(db.entities, id, LABEL);
    if (input.name !== undefined) assertUniqueName(db.entities, input.name, LABEL, id);
    Object.assign(entity, input, {
      updatedAt: now(),
    });
    return {
      ...entity,
    };
  },

  async remove(id: string): Promise<void> {
    await latency();
    const entity = findOrThrow(db.entities, id, LABEL);
    const usedByAccount = db.accounts.some(a => a.institutionId === id || a.ownerId === id);
    const usedByTransaction = db.transactions.some(t => t.payeeId === id || t.splitterId === id);
    if (usedByAccount || usedByTransaction) {
      conflict(`"${entity.name}" is still used by ${usedByAccount ? "an account" : "transactions"}`);
    }
    db.entities = db.entities.filter(e => e.id !== id);
  },
};
