import type { Account, AccountRow } from "@app/types";

import { MOCK_ACCOUNTS, MOCK_CSV_FORMATS } from "@/lib/mockData";
import { getEntities } from "@/lib/mockData/entityStore";

/**
 * Accounts API — MOCKED. Resolves the static accounts in `lib/mockData/accounts.ts`, reading entity
 * names from the in-memory entity store so renames show up. The function signatures mirror the
 * eventual server API so only this module changes when real endpoints land.
 */

const entityName = (id: string): string | undefined =>
  getEntities().find(entity => entity.id === id)?.name;

/** Resolve an account's foreign keys into display names (server-side work once there's a server). */
function toRow(account: Account): AccountRow {
  return {
    ...account,
    institutionName: entityName(account.institution) ?? "Unknown institution",
    ownerName: entityName(account.owner) ?? "Unknown owner",
    csvFormatName: MOCK_CSV_FORMATS.find(format => format.id === account.csvFormat)?.name,
  };
}

export const accountsApi = {
  list: async (): Promise<AccountRow[]> => MOCK_ACCOUNTS.map(toRow),
};
