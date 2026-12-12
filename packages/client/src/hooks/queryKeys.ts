import { useQueryClient } from "@tanstack/react-query";

/**
 * Module-level query keys for the finance data, kept together because their invalidation graph
 * crosses entities: accounts embed entity names and transaction totals, and transactions embed
 * account and entity names.
 */
export const ENTITIES_QUERY_KEY = ["entities"] as const;
export const ACCOUNTS_QUERY_KEY = ["accounts"] as const;
export const TRANSACTIONS_QUERY_KEY = ["transactions"] as const;

type QueryKey = readonly string[];

/** Returns a function that invalidates every given key — a mutation's own key plus its dependents. */
export function useInvalidate(keys: QueryKey[]) {
  const queryClient = useQueryClient();
  return () => Promise.all(keys.map(queryKey => queryClient.invalidateQueries({
    queryKey,
  })));
}
