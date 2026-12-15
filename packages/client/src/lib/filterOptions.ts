/** One choice in a filter combobox: the value matched against rows, and its display label. */
export interface FilterOption<T extends string = string> {
  value: T;
  label: string;
}

/** The distinct `value`s among `rows` as filter options, sorted by label. */
export function optionsFrom<T>(
  rows: readonly T[],
  getValue: (row: T) => string,
  getLabel: (row: T) => string,
): FilterOption[] {
  const labels = new Map<string, string>();
  for (const row of rows) labels.set(getValue(row), getLabel(row));
  return [...labels]
    .map(([value, label]) => ({
      value,
      label,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

/** Whether `value` passes a multi-select filter. An empty selection is "no filter" and matches all. */
export function matchesSelection(selected: readonly string[], value: string): boolean {
  return selected.length === 0 || selected.includes(value);
}
