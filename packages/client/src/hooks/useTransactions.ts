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

/** Read the first rows of an uploaded CSV for the import preview. */
export function usePreviewCsv() {
  return useMutation({
    mutationFn: (file: File) => transactionsApi.previewCsv(file),
    onError: err => notifyError(describeError(err)),
  });
}

/** Ingest an uploaded CSV, then refresh the transactions list. */
export function useIngestCsv() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => transactionsApi.ingestCsv(file),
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
