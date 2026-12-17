/**
 * Every TanStack Query key in the client, in one place. Each entity gets one exported `as const`
 * array named after its kebab-case endpoint; nested keys spread the base
 * (`[...WIDGETS_QUERY_KEY, "tree"]`) so invalidating the base also invalidates them. Reuse these for
 * every read and invalidation — never retype a key literal inline.
 */

export const ITEMS_QUERY_KEY = ["items"] as const;

export const TRANSACTIONS_QUERY_KEY = ["transactions"] as const;

export const ENTITIES_QUERY_KEY = ["entities"] as const;

export const ACCOUNTS_QUERY_KEY = ["accounts"] as const;

export const INSTITUTIONS_QUERY_KEY = ["institutions"] as const;

export const BALANCES_QUERY_KEY = ["balances"] as const;
