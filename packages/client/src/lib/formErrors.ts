/** Validation-message helpers for TanStack Form fields validated by a zod (Standard Schema) schema. */

/** The first validation message among a field's errors (strings, or Standard Schema issues). */
export function firstError(errors: readonly unknown[]): string | undefined {
  const [error] = errors;
  if (typeof error === "string") return error;
  const isIssue = typeof error === "object" && error !== null && "message" in error;
  return isIssue ? String(error.message) : undefined;
}

/**
 * A field's validation message, but only once the user has changed it: a field that's merely become
 * required (e.g. by picking a splitter) isn't flagged until it's edited and still invalid. Pass
 * `submitted` after a submit attempt to flag every field, so an untouched required one shows too.
 */
export function fieldError(meta: { isDirty: boolean;
  errors: readonly unknown[]; }, submitted = false): string | undefined {
  return meta.isDirty || submitted ? firstError(meta.errors) : undefined;
}
