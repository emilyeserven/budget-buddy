import type { ComboboxGroup } from "@/components/MultiComboboxField";
import type { Entity, EntityType } from "@app/types";
import type { z } from "zod";

/**
 * Split pieces shared by every editor that picks a splitter and their share — the transaction
 * drawer and the split-rules settings page.
 */

/** How the splitter's share is picked: a half or full preset, or a custom percentage. */
export const SPLIT_MODES = ["half", "full", "custom"] as const;
export type SplitMode = typeof SPLIT_MODES[number];

export const SPLIT_MODE_LABELS: Record<SplitMode, string> = {
  half: "Half",
  full: "Full",
  custom: "Custom",
};

export const PRESET_PERCENTS: Record<Exclude<SplitMode, "custom">, number> = {
  half: 50,
  full: 100,
};

/** Whether a custom split percentage is usable: above 0 and at most 100. */
export function isValidSplitPercent(percent: number | undefined): percent is number {
  return percent !== undefined && percent > 0 && percent <= 100;
}

/** Flag a custom split percentage on the form's `splitPercent` field when it's blank or outside (0, 100]. */
export function checkSplitPercent(percent: number | undefined, ctx: z.RefinementCtx): void {
  if (isValidSplitPercent(percent)) return;
  ctx.addIssue({
    code: "custom",
    path: ["splitPercent"],
    message: percent === undefined
      ? "Enter a split percentage"
      : "Enter a percentage above 0 and up to 100",
  });
}

/** The mode a saved percentage reads as: Half or Full when it's a preset's, otherwise Custom. */
export function modeForPercent(percent: number): SplitMode {
  const presets = Object.keys(PRESET_PERCENTS) as (keyof typeof PRESET_PERCENTS)[];
  return presets.find(mode => PRESET_PERCENTS[mode] === percent) ?? "custom";
}

/** The share as a percentage: the preset's, or the custom percentage (possibly not entered yet). */
export function percentForMode(mode: SplitMode, customPercent: number | undefined): number | undefined {
  return mode === "custom" ? customPercent : PRESET_PERCENTS[mode];
}

const SPLITTER_GROUPS: Record<EntityType, string> = {
  household: "Household",
  friend: "Friends",
  commercial: "Others",
  institution: "Others",
};

const GROUP_ORDER = ["Household", "Friends", "Others"];

/**
 * Splitter options grouped Household → Friends → Others, sorted by name. The owner (when given) is
 * left out — you don't split with yourself — unless they're already a saved splitter, so that split
 * still shows.
 */
export function groupSplitterOptions(
  entities: readonly Entity[],
  ownerId?: string,
  savedSplitters: readonly string[] = [],
): ComboboxGroup[] {
  const candidates = [...entities]
    .filter(entity => entity.id !== ownerId || savedSplitters.includes(entity.id))
    .sort((a, b) => a.name.localeCompare(b.name));
  return GROUP_ORDER
    .map(heading => ({
      heading,
      options: candidates
        .filter(entity => SPLITTER_GROUPS[entity.type] === heading)
        .map(entity => ({
          value: entity.id,
          label: entity.name,
        })),
    }))
    .filter(group => group.options.length > 0);
}
