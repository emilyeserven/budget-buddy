import { useQuery } from "@tanstack/react-query";

import { INSTITUTIONS_QUERY_KEY } from "@/constants/queryKeys";
import { institutionsApi } from "@/lib/api/institutions";

export function useInstitutions() {
  return useQuery({
    queryKey: INSTITUTIONS_QUERY_KEY,
    queryFn: institutionsApi.list,
  });
}
