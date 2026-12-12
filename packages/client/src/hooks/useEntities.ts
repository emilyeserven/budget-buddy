import { useQuery } from "@tanstack/react-query";

import { entitiesApi } from "@/lib/api/entities";

const ENTITIES_QUERY_KEY = ["entities"] as const;

export function useEntities() {
  return useQuery({
    queryKey: ENTITIES_QUERY_KEY,
    queryFn: entitiesApi.list,
  });
}
