import type { InstitutionRow } from "@app/types";

import { MOCK_ACCOUNTS } from "@/lib/mockData";
import { getEntities } from "@/lib/mockData/entityStore";
import { useCsvFormatStore } from "@/stores/csvFormatStore";

/**
 * Institutions API — MOCKED. Lists the `institution`-type entities from the in-memory entity store
 * with the accounts (`lib/mockData/accounts.ts`) and CSV formats (`useCsvFormatStore`) each one
 * manages. The function signatures mirror the eventual server API so only this module changes when
 * real endpoints land.
 */
export const institutionsApi = {
  list: async (): Promise<InstitutionRow[]> => {
    const {
      formats,
    } = useCsvFormatStore.getState();
    return getEntities()
      .filter(entity => entity.type === "institution")
      .map(entity => ({
        id: entity.id,
        name: entity.name,
        accountNames: MOCK_ACCOUNTS.filter(account => account.institution === entity.id).map(account => account.name),
        csvFormatNames: formats.filter(format => format.institution === entity.id).map(format => format.name),
      }));
  },
};
