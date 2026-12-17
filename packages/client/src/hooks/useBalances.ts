import { useQuery } from "@tanstack/react-query";

import { BALANCES_QUERY_KEY } from "@/constants/queryKeys";
import { balancesApi } from "@/lib/api/balances";

/** Who owes each account owner, derived from split transactions. */
export function useBalances() {
  return useQuery({
    queryKey: BALANCES_QUERY_KEY,
    queryFn: balancesApi.list,
  });
}
