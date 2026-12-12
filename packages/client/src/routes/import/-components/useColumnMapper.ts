import type { ColumnSelection } from "../-utils/csvFormat";
import type { CsvFormat } from "@app/types";

import { useState } from "react";

import { buildColumnMap, columnMapProblem, defaultFormatName, SKIP_COLUMN } from "../-utils/csvFormat";

import { MOCK_ACCOUNTS, MOCK_ENTITIES } from "@/lib/mockData";
import { notifySuccess } from "@/lib/notifications";
import { useCsvFormatStore } from "@/stores/csvFormatStore";

/** Controller for {@link ColumnMapper}: per-column selections, the optional details, and saving. */
export function useColumnMapper(columnCount: number, onSaved: (format: CsvFormat) => void) {
  const [selections, setSelections] = useState<ColumnSelection[]>(() =>
    Array.from({
      length: columnCount,
    }, () => SKIP_COLUMN));
  const [name, setName] = useState("");
  const [institution, setInstitution] = useState<string | undefined>();
  const [account, setAccount] = useState<string | undefined>();
  const addFormat = useCsvFormatStore(state => state.addFormat);

  const source = {
    institution,
    account,
  };
  const placeholderName = defaultFormatName("", source, MOCK_ENTITIES, MOCK_ACCOUNTS);
  const columnMap = buildColumnMap(selections);
  const problem = columnMapProblem(selections);

  const setSelection = (columnIndex: number, selection: ColumnSelection) =>
    setSelections(current => current.map((value, index) => (index === columnIndex ? selection : value)));

  const save = () => {
    const created = addFormat({
      name: defaultFormatName(name, source, MOCK_ENTITIES, MOCK_ACCOUNTS),
      ...source,
      columnMap,
    });
    notifySuccess(`Saved CSV format "${created.name}"`);
    onSaved(created);
  };

  return {
    selections,
    setSelection,
    name,
    setName,
    institution,
    setInstitution,
    account,
    setAccount,
    placeholderName,
    problem,
    canSave: !problem,
    save,
  };
}
