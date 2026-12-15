/** Helpers for Radix Select options shared by the draft-then-Save editors (`components/DraftFields`). */

/** Select value standing in for "no value" — Radix Select items can't use an empty string. */
export const NONE_VALUE = "__none__";

export interface SelectOption {
  value: string;
  label: string;
}

export const NONE_OPTION: SelectOption = {
  value: NONE_VALUE,
  label: "None",
};

/** Select options for a string union, labelled by a per-variant map. */
export const toOptions = <T extends string>(values: readonly T[], labels: Record<T, string>): SelectOption[] =>
  values.map(value => ({
    value,
    label: labels[value],
  }));

/** Map the select's "None" sentinel back to an unset field. */
export function fromSelect<T extends string>(value: string): T | undefined {
  return value === NONE_VALUE ? undefined : value as T;
}
