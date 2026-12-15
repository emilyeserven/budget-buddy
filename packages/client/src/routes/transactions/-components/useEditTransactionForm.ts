import type { Transaction } from "@app/types";

import { useForm } from "@tanstack/react-form";

import { toFormValues, toTransactionUpdate, transactionFormSchema } from "../-utils/transactionForm";

import { useUpdateTransaction } from "@/hooks/useTransactions";

/**
 * TanStack Form state for editing one transaction in the details drawer (issue #5). Edits accumulate
 * (a field is shaded while it differs from its saved value) and Save sends only the changed fields —
 * a draft-then-Save editor like the edit-entity dialog, not per-field auto-save.
 */
export function useEditTransactionForm(transaction: Transaction, onSaved: () => void) {
  const updateTransaction = useUpdateTransaction();
  return useForm({
    defaultValues: toFormValues(transaction),
    validators: {
      onChange: transactionFormSchema,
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
export function firstError(errors: readonly unknown[]): string | undefined {
  const [error] = errors;
  if (typeof error === "string") return error;
  const isIssue = typeof error === "object" && error !== null && "message" in error;
  return isIssue ? String(error.message) : undefined;
}
