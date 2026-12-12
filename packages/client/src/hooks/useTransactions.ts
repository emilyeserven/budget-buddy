import type { CreateTransactionInput, UpdateTransactionInput } from "@app/types";

import { useMutation, useQuery } from "@tanstack/react-query";

import { ACCOUNTS_QUERY_KEY, TRANSACTIONS_QUERY_KEY, useInvalidate } from "@/hooks/queryKeys";
import { transactionsApi } from "@/lib/api/transactions";
import { describeError } from "@/lib/apiError";
import { notifyError, notifySuccess } from "@/lib/notifications";

/** Transactions plus accounts, whose balance and count are computed from transactions. */
const DEPENDENT_KEYS = [TRANSACTIONS_QUERY_KEY, ACCOUNTS_QUERY_KEY];

export function useTransactions() {
  return useQuery({
    queryKey: TRANSACTIONS_QUERY_KEY,
    queryFn: transactionsApi.list,
  });
}

export function useCreateTransaction() {
  const invalidate = useInvalidate(DEPENDENT_KEYS);
  return useMutation({
    mutationFn: (input: CreateTransactionInput) => transactionsApi.create(input),
    onSuccess: (transaction) => {
      void invalidate();
      notifySuccess(`Added "${transaction.name}"`);
    },
    onError: err => notifyError(describeError(err)),
  });
}

/** Silent — edit surfaces toast per field via `lib/autoSave`. */
export function useUpdateTransaction() {
  const invalidate = useInvalidate(DEPENDENT_KEYS);
  return useMutation({
    mutationFn: ({
      id, input,
    }: { id: string;
      input: UpdateTransactionInput; }) => transactionsApi.update(id, input),
    onSuccess: () => void invalidate(),
  });
}

export function useDeleteTransaction() {
  const invalidate = useInvalidate(DEPENDENT_KEYS);
  return useMutation({
    mutationFn: (id: string) => transactionsApi.remove(id),
    onSuccess: () => {
      void invalidate();
      notifySuccess("Deleted transaction");
    },
    onError: err => notifyError(describeError(err)),
  });
}
