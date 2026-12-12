import type { CsvFormat, CsvPreview } from "@app/types";

import { ColumnMapper } from "./ColumnMapper";
import { CsvPreviewTable } from "./CsvPreviewTable";
import { IdSelect } from "./IdSelect";
import { MatchedFormatPanel } from "./MatchedFormatPanel";
import { useNewCsvFormat } from "./useNewCsvFormat";
import { formatSourceNames } from "../-utils/csvFormat";

import { Button } from "@/components/ui/button";
import { MOCK_ACCOUNTS, MOCK_CSV_FORMATS, MOCK_ENTITIES } from "@/lib/mockData";

/** Entities that manage an account or own a CSV format — not every commercial merchant. */
const INSTITUTIONS = MOCK_ENTITIES.filter(entity =>
  MOCK_ACCOUNTS.some(account => account.institution === entity.id)
  || MOCK_CSV_FORMATS.some(format => format.institution === entity.id));

interface UnmatchedFormatStepProps {
  preview: CsvPreview;
  onCreated: (format: CsvFormat) => void;
}

/**
 * An unmatched file: map its columns ({@link ColumnMapper}), choose the account and institution it
 * belongs to, and save a new CSV format. State lives in {@link useNewCsvFormat}.
 */
function UnmatchedFormatStep({
  preview, onCreated,
}: UnmatchedFormatStepProps) {
  const newFormat = useNewCsvFormat(preview.columns, onCreated);
  return (
    <>
      <ColumnMapper
        preview={preview}
        selections={newFormat.selections}
        onSelectionChange={newFormat.setSelection}
      />
      <div
        className="
          grid gap-4
          sm:grid-cols-2
        "
      >
        <IdSelect
          id="csv-format-account"
          label="Account"
          placeholder="Choose an account"
          value={newFormat.account}
          options={MOCK_ACCOUNTS}
          onChange={newFormat.chooseAccount}
        />
        <IdSelect
          id="csv-format-institution"
          label="Institution"
          placeholder="Choose an institution"
          value={newFormat.institution}
          options={INSTITUTIONS}
          onChange={newFormat.setInstitution}
        />
      </div>
      <div className="flex items-center justify-end gap-3">
        {newFormat.problem
          ? <p className="text-sm text-muted-foreground">{newFormat.problem}</p>
          : null}
        <Button
          variant="secondary"
          onClick={newFormat.save}
          disabled={!newFormat.canSave}
        >
          Save format
        </Button>
      </div>
    </>
  );
}

interface FormatStepProps {
  preview: CsvPreview;
  /** The format the file is read with, once one is matched or created. */
  activeFormat: CsvFormat | null;
  onCreated: (format: CsvFormat) => void;
}

/**
 * With a format assigned, the preview captions each column with its type and shows the format's
 * institution and account below; with none (an unmatched file), {@link UnmatchedFormatStep} creates
 * one.
 */
export function FormatStep({
  preview, activeFormat, onCreated,
}: FormatStepProps) {
  if (!activeFormat) {
    return (
      <UnmatchedFormatStep
        preview={preview}
        onCreated={onCreated}
      />
    );
  }
  return (
    <>
      <CsvPreviewTable
        preview={preview}
        columnMap={activeFormat.columnMap}
      />
      <MatchedFormatPanel {...formatSourceNames(activeFormat, MOCK_ENTITIES, MOCK_ACCOUNTS)} />
    </>
  );
}
