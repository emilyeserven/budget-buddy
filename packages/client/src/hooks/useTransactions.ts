import type { TransactionRow, TransactionUpdate } from "@app/types";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { TRANSACTIONS_QUERY_KEY } from "@/constants/queryKeys";
import { transactionsApi } from "@/lib/api/transactions";
import { describeError } from "@/lib/apiError";
import { notifyError, notifySuccess } from "@/lib/notifications";

export function useTransactions() {
  return useQuery({
    queryKey: TRANSACTIONS_QUERY_KEY,
    queryFn: transactionsApi.list,
  });
}

/** Save one transaction's edits; the saved row replaces its entry in the cached list. */
export function useUpdateTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (update: TransactionUpdate) => transactionsApi.update(update),
    onSuccess: (saved) => {
      queryClient.setQueryData<TransactionRow[]>(TRANSACTIONS_QUERY_KEY, transactions =>
        transactions?.map(transaction => (transaction.id === saved.id ? saved : transaction)));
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

/** Ingest an uploaded CSV with the given CSV format, then refresh the transactions list. */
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
      notifySuccess(`Imported ${imported} transactions`);
    },
    onError: err => notifyError(describeError(err)),
  });
}
