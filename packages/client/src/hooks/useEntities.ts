import type { Entity, EntityUpdate } from "@app/types";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ACCOUNTS_QUERY_KEY, BALANCES_QUERY_KEY, ENTITIES_QUERY_KEY, INSTITUTIONS_QUERY_KEY, TRANSACTIONS_QUERY_KEY } from "@/constants/queryKeys";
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
 * Save one entity's edits. The saved entity replaces its entry in the cached list, and transactions,
 * balances, accounts and institutions are refetched because they embed entity names (institutions also filter
 * on the entity type).
 */
export function useUpdateEntity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (update: EntityUpdate) => entitiesApi.update(update),
    onSuccess: (saved) => {
      queryClient.setQueryData<Entity[]>(ENTITIES_QUERY_KEY, entities =>
        entities?.map(entity => (entity.id === saved.id ? saved : entity)));
      void queryClient.invalidateQueries({
        queryKey: TRANSACTIONS_QUERY_KEY,
      });
      void queryClient.invalidateQueries({
        queryKey: BALANCES_QUERY_KEY,
      });
      void queryClient.invalidateQueries({
        queryKey: ACCOUNTS_QUERY_KEY,
      });
      void queryClient.invalidateQueries({
        queryKey: INSTITUTIONS_QUERY_KEY,
      });
      notifySuccess(`Saved ${saved.name}`);
    },
    onError: err => notifyError(describeError(err)),
  });
}
