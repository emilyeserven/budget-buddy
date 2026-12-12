/**
 * Entities — anyone a transaction or account involves: merchants, banks and card issuers,
 * employers, friends and household members.
 */

export const EntityType = {
  Commercial: "commercial",
  Institution: "institution",
  Employer: "employer",
  Friend: "friend",
  Household: "household",
} as const;
export type EntityType = typeof EntityType[keyof typeof EntityType];

/** An entity as returned by the API. */
export interface Entity {
  id: string;
  name: string;
  type: EntityType;
  createdAt: string;
  updatedAt: string;
}

/** `POST /api/entities` body. */
export interface CreateEntityInput {
  name: string;
  type: EntityType;
}

/** `PATCH /api/entities/:id` body. */
export type UpdateEntityInput = Partial<CreateEntityInput>;
