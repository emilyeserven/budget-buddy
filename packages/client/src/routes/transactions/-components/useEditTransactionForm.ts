import type { OwnedTransaction } from "../-utils/transactionForm";

import { useForm } from "@tanstack/react-form";

import { toFormValues, toTransactionUpdate, transactionFormSchema } from "../-utils/transactionForm";

import { useUpdateTransaction } from "@/hooks/useTransactions";

/**
 * TanStack Form state for editing one transaction in the details drawer (issue #5). Edits accumulate
 * (a field is shaded while it differs from its saved value) and Save sends only the changed fields —
 * a draft-then-Save editor like the edit-entity dialog, not per-field auto-save.
 */
export function useEditTransactionForm(transaction: OwnedTransaction, onSaved: () => void) {
  const updateTransaction = useUpdateTransaction();
  return useForm({
    defaultValues: toFormValues(transaction),
    validators: {
      onChange: transactionFormSchema(transaction.total),
    },
    onSubmit: async ({
      value,
    }) => {
      await updateTransaction.mutateAsync(toTransactionUpdate(transaction, value));
      onSaved();
    },
  });
}

export type TransactionForm = ReturnType<typeof useEditTransactionForm>;

/** The first validation message among a field's errors (strings, or Standard Schema issues). */
function firstError(errors: readonly unknown[]): string | undefined {
  const [error] = errors;
  if (typeof error === "string") return error;
  const isIssue = typeof error === "object" && error !== null && "message" in error;
  return isIssue ? String(error.message) : undefined;
}

/**
 * A field's validation message, but only once the user has changed it: a field that's merely become
 * required (e.g. by picking a splitter) isn't flagged until it's edited and still invalid.
 */
export function fieldError(meta: { isDirty: boolean;
  errors: readonly unknown[]; }): string | undefined {
  return meta.isDirty ? firstError(meta.errors) : undefined;
}
