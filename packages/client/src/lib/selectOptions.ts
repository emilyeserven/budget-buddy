export interface SelectOption {
  value: string;
  label: string;
}

/** One option per value of a string union, labelled from its label map. */
export const toSelectOptions = <T extends string>(values: readonly T[], labels: Record<T, string>): SelectOption[] =>
  values.map(value => ({
    value,
    label: labels[value],
  }));
