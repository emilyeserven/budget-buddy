/**
 * Helpers for edit dialogs that accumulate unsaved field edits (so changed fields can be shaded)
 * and save them together. A field present in `changes` differs from the saved record.
 */

/** Record `field = value`, dropping it when it equals the saved value so a revert is no longer a change. */
export function withDraftChange<T extends object, K extends keyof T>(
  changes: Partial<T>,
  original: T,
  field: K,
  value: T[K],
): Partial<T> {
  const others = Object.entries(changes).filter(([key]) => key !== field);
  return Object.fromEntries(value === original[field] ? others : [...others, [field, value]]) as Partial<T>;
}

export function isDraftFieldChanged<T extends object>(changes: Partial<T>, field: keyof T): boolean {
  return Object.hasOwn(changes, field);
}
