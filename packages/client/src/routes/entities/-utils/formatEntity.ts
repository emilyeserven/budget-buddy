import type { DefaultSplit, Entity, EntityType } from "@app/types";

import { formatCurrency } from "@/lib/format";

export const ENTITY_TYPE_LABELS: Record<EntityType, string> = {
  commercial: "Commercial",
  friend: "Friend",
  household: "Household",
  institution: "Institution",
};

export const DEFAULT_SPLIT_LABELS: Record<DefaultSplit, string> = {
  none: "None",
  half: "Half",
  all: "All",
  special: "Special",
};

/** Describe a special split's value, e.g. `40%` or `$5.00`; empty when unset. */
export function formatSplitValue(
  entity: Pick<Entity, "specialSplitType" | "specialSplitValue">,
): string {
  const {
    specialSplitType, specialSplitValue,
  } = entity;
  if (!specialSplitType || specialSplitValue === undefined) return "";
  return specialSplitType === "percent" ? `${specialSplitValue}%` : formatCurrency(specialSplitValue);
}
