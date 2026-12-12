import type { CsvFormat } from "@app/types";

import { create } from "zustand";

import { MOCK_CSV_FORMATS } from "@/lib/mockData";
import { randomId } from "@/lib/utils";

/**
 * Known CSV formats — MOCKED (issue #15). Seeded from `MOCK_CSV_FORMATS` and deliberately NOT
 * persisted: a format created in the import flow lives until the page reloads. Once formats are
 * stored server-side this becomes a `useCsvFormats` query hook instead.
 */
interface CsvFormatState {
  formats: CsvFormat[];
  /** Append a new format (a fresh id is assigned) and return it. */
  addFormat: (format: Omit<CsvFormat, "id">) => CsvFormat;
}

export const useCsvFormatStore = create<CsvFormatState>()((set, get) => ({
  formats: MOCK_CSV_FORMATS,
  addFormat: (format) => {
    const created: CsvFormat = {
      ...format,
      id: randomId(),
    };
    set({
      formats: [...get().formats, created],
    });
    return created;
  },
}));
