import type { AccountUpdate } from "@app/types";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ACCOUNTS_QUERY_KEY, TRANSACTIONS_QUERY_KEY } from "@/constants/queryKeys";
import { accountsApi } from "@/lib/api/accounts";
import { describeError } from "@/lib/apiError";
import { notifyError, notifySuccess } from "@/lib/notifications";

export function useAccounts() {
  return useQuery({
    queryKey: ACCOUNTS_QUERY_KEY,
    queryFn: accountsApi.list,
  });
}

/**
 * Save one account's edits. Accounts are refetched (their rows embed resolved entity names), and so
 * are transactions, which embed the account name.
 */
export function useUpdateAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (update: AccountUpdate) => accountsApi.update(update),
    onSuccess: async (saved) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ACCOUNTS_QUERY_KEY,
        }),
        queryClient.invalidateQueries({
          queryKey: TRANSACTIONS_QUERY_KEY,
        }),
      ]);
      notifySuccess(`Saved ${saved.name}`);
    },
    onError: err => notifyError(describeError(err)),
  });
}
