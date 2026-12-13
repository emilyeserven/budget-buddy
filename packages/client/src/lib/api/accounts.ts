import type { Account, AccountRow, AccountUpdate, CsvFormat } from "@app/types";

import { getAccounts, updateAccount } from "@/lib/mockData/accountStore";
import { getEntityName } from "@/lib/mockData/entityStore";
import { useCsvFormatStore } from "@/stores/csvFormatStore";

/**
 * Accounts API — MOCKED. Reads and writes the in-memory store in `lib/mockData/accountStore.ts`, reading entity
 * names from the in-memory entity store and formats from `useCsvFormatStore`, so renames and formats
 * created in the import flow show up. The function signatures mirror the eventual server API so only
 * this module changes when real endpoints land.
 */

/** Resolve an account's foreign keys into display names (server-side work once there's a server). */
function toRow(account: Account, formats: CsvFormat[]): AccountRow {
  return {
    ...account,
    institutionName: getEntityName(account.institution) ?? "Unknown institution",
    ownerName: getEntityName(account.owner) ?? "Unknown owner",
    csvFormatNames: formats.filter(format => format.account === account.id).map(format => format.name),
  };
}

export const accountsApi = {
  list: async (): Promise<AccountRow[]> => {
    const {
      formats,
    } = useCsvFormatStore.getState();
    return getAccounts().map(account => toRow(account, formats));
  },
  update: async (update: AccountUpdate): Promise<Account> => {
    const account = updateAccount(update);
    if (!account) throw new Error("Account not found");
    return account;
  },
};
