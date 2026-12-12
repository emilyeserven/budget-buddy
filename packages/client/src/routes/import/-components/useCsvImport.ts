import type { MockFormatScenario } from "@/lib/mockData";
import type { CsvFormat, CsvPreview } from "@app/types";
import type { ChangeEvent } from "react";

import { useState } from "react";

import { useNavigate } from "@tanstack/react-router";

import { useIngestCsv, usePreviewCsv } from "@/hooks/useTransactions";
import { MOCK_FORMAT_PREVIEWS, MOCK_SCENARIO_FORMAT_IDS } from "@/lib/mockData";
import { notifyError } from "@/lib/notifications";
import { useCsvFormatStore } from "@/stores/csvFormatStore";

/** True for a `.csv` file name (case-insensitive) — the browser's `accept` filter is only a hint. */
function isCsvFile(file: File): boolean {
  return file.name.toLowerCase().endsWith(".csv");
}

/** The preview for a mocked detection outcome: a matched format's sample, else the uploaded preview. */
function scenarioPreview(scenario: MockFormatScenario | null, uploaded: CsvPreview | undefined) {
  return scenario && scenario !== "none" ? MOCK_FORMAT_PREVIEWS[scenario] : uploaded;
}

/**
 * Controller for {@link CsvImporter}: the uploaded file, the mocked format-detection outcome
 * (issue #15), the format the user confirmed or created, and the import itself.
 */
export function useCsvImport() {
  const [file, setFile] = useState<File | null>(null);
  const [scenario, setScenario] = useState<MockFormatScenario | null>(null);
  const [confirmedFormat, setConfirmedFormat] = useState<CsvFormat | null>(null);
  const formats = useCsvFormatStore(state => state.formats);
  const preview = usePreviewCsv();
  const ingest = useIngestCsv();
  const navigate = useNavigate();

  const matchedFormat = scenario && scenario !== "none"
    ? formats.find(format => format.id === MOCK_SCENARIO_FORMAT_IDS[scenario])
    : undefined;

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null;
    preview.reset();
    setFile(null);
    setScenario(null);
    setConfirmedFormat(null);
    if (!selected) return;
    if (!isCsvFile(selected)) {
      notifyError(`"${selected.name}" is not a CSV file`);
      event.target.value = "";
      return;
    }
    setFile(selected);
    preview.mutate(selected);
  };

  const handleScenarioChange = (next: MockFormatScenario) => {
    setScenario(next);
    setConfirmedFormat(null);
  };

  const handleImport = () => {
    if (!file || !confirmedFormat) return;
    ingest.mutate({
      file,
      csvFormatId: confirmedFormat.id,
    }, {
      onSuccess: () => void navigate({
        to: "/transactions",
      }),
    });
  };

  return {
    file,
    scenario,
    preview: file ? scenarioPreview(scenario, preview.data) : undefined,
    matchedFormat,
    confirmedFormat,
    confirmFormat: setConfirmedFormat,
    handleFileChange,
    handleScenarioChange,
    handleImport,
    canImport: Boolean(confirmedFormat) && !ingest.isPending,
  };
}
