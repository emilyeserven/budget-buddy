import type { CreateEntityInput, UpdateEntityInput } from "@app/types";

import { useMutation, useQuery } from "@tanstack/react-query";

import { ACCOUNTS_QUERY_KEY, ENTITIES_QUERY_KEY, TRANSACTIONS_QUERY_KEY, useInvalidate } from "@/hooks/queryKeys";
import { entitiesApi } from "@/lib/api/entities";
import { describeError } from "@/lib/apiError";
import { notifyError, notifySuccess } from "@/lib/notifications";

/** Entities plus the queries that embed entity names (accounts, transactions). */
const DEPENDENT_KEYS = [ENTITIES_QUERY_KEY, ACCOUNTS_QUERY_KEY, TRANSACTIONS_QUERY_KEY];

export function useEntities() {
  return useQuery({
    queryKey: ENTITIES_QUERY_KEY,
    queryFn: entitiesApi.list,
  });
}

export function useCreateEntity() {
  const invalidate = useInvalidate(DEPENDENT_KEYS);
  return useMutation({
    mutationFn: (input: CreateEntityInput) => entitiesApi.create(input),
    onSuccess: (entity) => {
      void invalidate();
      notifySuccess(`Created "${entity.name}"`);
    },
    onError: err => notifyError(describeError(err)),
  });
}

/** Silent — edit surfaces toast per field via `lib/autoSave`. */
export function useUpdateEntity() {
  const invalidate = useInvalidate(DEPENDENT_KEYS);
  return useMutation({
    mutationFn: ({
      id, input,
    }: { id: string;
      input: UpdateEntityInput; }) => entitiesApi.update(id, input),
    onSuccess: () => void invalidate(),
  });
}

export function useDeleteEntity() {
  const invalidate = useInvalidate(DEPENDENT_KEYS);
  return useMutation({
    mutationFn: (id: string) => entitiesApi.remove(id),
    onSuccess: () => {
      void invalidate();
      notifySuccess("Deleted entity");
    },
    onError: err => notifyError(describeError(err)),
  });
}
