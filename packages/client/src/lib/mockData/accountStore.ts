import type { Account, AccountUpdate } from "@app/types";

import { MOCK_ACCOUNTS } from "./accounts";

/**
 * In-memory, mutable copy of {@link MOCK_ACCOUNTS} — the mock "database" behind
 * `lib/api/accounts.ts`. `lib/api/transactions.ts` reads it too, so a saved rename shows up on the
 * transactions list. Resets on page reload; tests reset it via `resetAccountStore`.
 */
let accounts: Account[] = structuredClone(MOCK_ACCOUNTS);

export function getAccounts(): Account[] {
  return accounts;
}

/** Apply a partial update to one account (an unknown id changes nothing) and return it. */
export function updateAccount(update: AccountUpdate): Account | undefined {
  accounts = accounts.map(account => (account.id === update.id
    ? {
      ...account,
      ...update,
    }
    : account));
  return accounts.find(account => account.id === update.id);
}

/** Restore the seed data (test fresh-world reset). */
export function resetAccountStore(): void {
  accounts = structuredClone(MOCK_ACCOUNTS);
}
