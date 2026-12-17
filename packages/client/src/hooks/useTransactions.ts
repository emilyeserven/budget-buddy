import type { TransactionRow, TransactionUpdate } from "@app/types";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { BALANCES_QUERY_KEY, TRANSACTIONS_QUERY_KEY } from "@/constants/queryKeys";
import { transactionsApi } from "@/lib/api/transactions";
import { describeError } from "@/lib/apiError";
import { notifyError, notifySuccess } from "@/lib/notifications";

export function useTransactions() {
  return useQuery({
    queryKey: TRANSACTIONS_QUERY_KEY,
    queryFn: transactionsApi.list,
  });
}

/**
 * Save one transaction's edits; the saved row replaces its entry in the cached list, and balances
 * are refetched because they're derived from the splits.
 */
export function useUpdateTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (update: TransactionUpdate) => transactionsApi.update(update),
    onSuccess: (saved) => {
      queryClient.setQueryData<TransactionRow[]>(TRANSACTIONS_QUERY_KEY, transactions =>
        transactions?.map(transaction => (transaction.id === saved.id ? saved : transaction)));
      void queryClient.invalidateQueries({
        queryKey: BALANCES_QUERY_KEY,
      });
      notifySuccess(`Saved ${saved.name}`);
    },
    onError: err => notifyError(describeError(err)),
  });
}

/** Read the first rows of an uploaded CSV for the import preview. */
export function usePreviewCsv() {
  return useMutation({
    mutationFn: (file: File) => transactionsApi.previewCsv(file),
    onError: err => notifyError(describeError(err)),
  });
}

/** Ingest an uploaded CSV with the given CSV format, then refresh the transactions list and balances. */
export function useIngestCsv() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      file, csvFormatId,
    }: { file: File;
      csvFormatId: string; }) => transactionsApi.ingestCsv(file, csvFormatId),
    onSuccess: ({
      imported,
    }) => {
      void queryClient.invalidateQueries({
        queryKey: TRANSACTIONS_QUERY_KEY,
      });
      void queryClient.invalidateQueries({
        queryKey: BALANCES_QUERY_KEY,
      });
      notifySuccess(`Imported ${imported} transactions`);
    },
    onError: err => notifyError(describeError(err)),
  });
}
