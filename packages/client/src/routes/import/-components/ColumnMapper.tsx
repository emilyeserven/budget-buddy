import type { CsvColumnType, CsvFormat, CsvPreview } from "@app/types";

import { TRANSACTION_COLUMNS } from "@app/types";

import { CsvPreviewTable } from "./CsvPreviewTable";
import { useColumnMapper } from "./useColumnMapper";
import { ARBITRARY_COLUMN } from "../-utils/csvFormat";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MOCK_ACCOUNTS, MOCK_CSV_FORMATS, MOCK_ENTITIES } from "@/lib/mockData";

/** "arbitrary" (the default) first, then the known transaction fields. */
const COLUMN_OPTIONS: CsvColumnType[] = [ARBITRARY_COLUMN, ...TRANSACTION_COLUMNS];

/** Entities that manage an account or own a CSV format — not every commercial merchant. */
const INSTITUTIONS = MOCK_ENTITIES.filter(entity =>
  MOCK_ACCOUNTS.some(account => account.institution === entity.id)
  || MOCK_CSV_FORMATS.some(format => format.institution === entity.id));

interface IdSelectProps {
  id: string;
  label: string;
  value: string | undefined;
  placeholder: string;
  options: { id: string;
    name: string; }[];
  onChange: (value: string) => void;
}

/** A required pick of one institution or account by id. */
function IdSelect({
  id, label, value, placeholder, options, onChange,
}: IdSelectProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Select
        value={value}
        onValueChange={onChange}
      >
        <SelectTrigger
          id={id}
          className="w-full"
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map(option => (
            <SelectItem
              key={option.id}
              value={option.id}
            >
              {option.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

interface ColumnMapperProps {
  preview: CsvPreview;
  onSaved: (format: CsvFormat) => void;
}

/**
 * Map an unrecognised CSV's columns onto transaction fields and save the result as a new CSV
 * format (issue #15). The account and institution are required; the format is named after the
 * account.
 */
export function ColumnMapper({
  preview,
  onSaved,
}: ColumnMapperProps) {
  const mapper = useColumnMapper(preview.columns, onSaved);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        No saved format matches this file. Choose what each column holds to create one; columns left as “arbitrary” are kept under their header name.
      </p>
      <CsvPreviewTable
        preview={preview}
        renderHeaderControl={index => (
          <Select
            value={mapper.selections[index]}
            onValueChange={value => mapper.setSelection(index, value as CsvColumnType)}
          >
            <SelectTrigger
              size="sm"
              aria-label={`Map column ${preview.columns[index]}`}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {COLUMN_OPTIONS.map(option => (
                <SelectItem
                  key={option}
                  value={option}
                >
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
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
          value={mapper.account}
          options={MOCK_ACCOUNTS}
          onChange={mapper.chooseAccount}
        />
        <IdSelect
          id="csv-format-institution"
          label="Institution"
          placeholder="Choose an institution"
          value={mapper.institution}
          options={INSTITUTIONS}
          onChange={mapper.setInstitution}
        />
      </div>
      <div className="flex items-center justify-end gap-3">
        {mapper.problem
          ? <p className="text-sm text-muted-foreground">{mapper.problem}</p>
          : null}
        <Button
          variant="secondary"
          onClick={mapper.save}
          disabled={!mapper.canSave}
        >
          Save format
        </Button>
      </div>
    </div>
  );
}
