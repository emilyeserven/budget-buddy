import type { CsvColumnType, CsvFormat } from "@app/types";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { ARBITRARY_COLUMN, buildColumnMap, columnMapProblem, defaultFormatName } from "../-utils/csvFormat";

import { ACCOUNTS_QUERY_KEY, INSTITUTIONS_QUERY_KEY } from "@/constants/queryKeys";
import { MOCK_ACCOUNTS, MOCK_ENTITIES } from "@/lib/mockData";
import { notifySuccess } from "@/lib/notifications";
import { useCsvFormatStore } from "@/stores/csvFormatStore";

/** Why the institution/account choice blocks saving, or undefined once both are chosen. */
function sourceProblem(institution: string | undefined, account: string | undefined): string | undefined {
  if (!account) return "An account is required";
  if (!institution) return "An institution is required";
  return undefined;
}

/**
 * State for creating a CSV format from an unmatched upload: one column type per CSV column, the
 * required account and institution, and saving. The format is named after its account — users
 * never name formats.
 */
export function useNewCsvFormat(headers: string[], onSaved: (format: CsvFormat) => void) {
  const [selections, setSelections] = useState<CsvColumnType[]>(() => headers.map(() => ARBITRARY_COLUMN));
  const [institution, setInstitution] = useState<string | undefined>();
  const [account, setAccount] = useState<string | undefined>();
  const addFormat = useCsvFormatStore(state => state.addFormat);
  const queryClient = useQueryClient();

  const problem = columnMapProblem(selections) ?? sourceProblem(institution, account);

  const setSelection = (columnIndex: number, selection: CsvColumnType) =>
    setSelections(current => current.map((value, index) => (index === columnIndex ? selection : value)));

  /** Choosing an account also fills in the institution that manages it (still changeable). */
  const chooseAccount = (accountId: string) => {
    setAccount(accountId);
    const managedBy = MOCK_ACCOUNTS.find(entry => entry.id === accountId)?.institution;
    if (managedBy) setInstitution(managedBy);
  };

  const save = () => {
    if (!institution || !account) return;
    const source = {
      institution,
      account,
    };
    const name = defaultFormatName(source, MOCK_ENTITIES, MOCK_ACCOUNTS);
    const created = addFormat({
      name,
      ...source,
      columnMap: buildColumnMap(selections, headers),
    });
    // The Accounts and Institutions lists embed format names.
    void queryClient.invalidateQueries({
      queryKey: ACCOUNTS_QUERY_KEY,
    });
    void queryClient.invalidateQueries({
      queryKey: INSTITUTIONS_QUERY_KEY,
    });
    notifySuccess(`Saved CSV format for ${name}`);
    onSaved(created);
  };

  return {
    selections,
    setSelection,
    institution,
    setInstitution,
    account,
    chooseAccount,
    problem,
    canSave: !problem,
    save,
  };
}
