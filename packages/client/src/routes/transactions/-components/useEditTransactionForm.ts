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
