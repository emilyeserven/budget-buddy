import type { Account, AccountRow, CsvFormat } from "@app/types";

import { MOCK_ACCOUNTS } from "@/lib/mockData";
import { getEntityName } from "@/lib/mockData/entityStore";
import { useCsvFormatStore } from "@/stores/csvFormatStore";

/**
 * Accounts API — MOCKED. Resolves the static accounts in `lib/mockData/accounts.ts`, reading entity
 * names from the in-memory entity store and formats from `useCsvFormatStore`, so renames and formats
 * created in the import flow show up. The function signatures mirror the eventual server API so only
 * this module changes when real endpoints land.
 */

/** A format belongs to an account when the account points at it or it points at the account. */
const exportsFormat = (account: Account, format: CsvFormat): boolean =>
  format.id === account.csvFormat || format.account === account.id;

/** Resolve an account's foreign keys into display names (server-side work once there's a server). */
function toRow(account: Account, formats: CsvFormat[]): AccountRow {
  return {
    ...account,
    institutionName: getEntityName(account.institution) ?? "Unknown institution",
    ownerName: getEntityName(account.owner) ?? "Unknown owner",
    csvFormatNames: formats.filter(format => exportsFormat(account, format)).map(format => format.name),
  };
}

export const accountsApi = {
  list: async (): Promise<AccountRow[]> => {
    const {
      formats,
    } = useCsvFormatStore.getState();
    return MOCK_ACCOUNTS.map(account => toRow(account, formats));
  },
};
