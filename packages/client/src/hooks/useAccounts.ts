import { useQuery } from "@tanstack/react-query";

import { ACCOUNTS_QUERY_KEY } from "@/constants/queryKeys";
import { accountsApi } from "@/lib/api/accounts";

export function useAccounts() {
  return useQuery({
    queryKey: ACCOUNTS_QUERY_KEY,
    queryFn: accountsApi.list,
  });
}
