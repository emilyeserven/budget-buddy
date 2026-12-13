import type { EntityUpdate } from "@app/types";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ENTITIES_QUERY_KEY, TRANSACTIONS_QUERY_KEY } from "@/constants/queryKeys";
import { entitiesApi } from "@/lib/api/entities";
import { describeError } from "@/lib/apiError";
import { notifyError, notifySuccess } from "@/lib/notifications";

export function useEntities() {
  return useQuery({
    queryKey: ENTITIES_QUERY_KEY,
    queryFn: entitiesApi.list,
  });
}

/**
 * Save a batch of entity edits. The returned list replaces the cached entities, and transactions
 * are refetched because they embed payee/splitter names.
 */
export function useUpdateEntities() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (updates: EntityUpdate[]) => entitiesApi.updateMany(updates),
    onSuccess: (entities, updates) => {
      queryClient.setQueryData(ENTITIES_QUERY_KEY, entities);
      void queryClient.invalidateQueries({
        queryKey: TRANSACTIONS_QUERY_KEY,
      });
      notifySuccess(`Saved ${updates.length} ${updates.length === 1 ? "entity" : "entities"}`);
    },
    onError: err => notifyError(describeError(err)),
  });
}
