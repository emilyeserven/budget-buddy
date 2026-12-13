/**
 * Entities — anyone a transaction can be charged by or split with (a merchant, a friend, a
 * household member), plus the banks and card issuers (type `institution`) that manage accounts.
 * Also used as an account's owner.
 */

export const ENTITY_TYPES = ["commercial", "friend", "household", "institution"] as const;
export type EntityType = typeof ENTITY_TYPES[number];

/** How an entity's transactions are split by default. `special` uses the `specialSplit*` fields. */
export const DEFAULT_SPLITS = ["none", "half", "all", "special"] as const;
export type DefaultSplit = typeof DEFAULT_SPLITS[number];

/** A split is either a fixed amount or a percentage of the total. */
export const SPLIT_TYPES = ["fixed", "percent"] as const;
export type SplitType = typeof SPLIT_TYPES[number];

export interface Entity {
  id: string;
  name: string;
  type: EntityType;
  /** Entity id this entity's transactions are split with by default. */
  defaultSplitter?: string;
  defaultSplit?: DefaultSplit;
  specialSplitType?: SplitType;
  specialSplitValue?: number;
  /** Transaction ids this entity has charged. */
  entries?: string[];
}

/** A partial edit of one entity, keyed by id. `entries` is derived and never edited directly. */
export type EntityUpdate = Pick<Entity, "id"> & Partial<Omit<Entity, "id" | "entries">>;
