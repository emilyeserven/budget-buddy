import type { ColumnSelection } from "../-utils/csvFormat";
import type { CsvFormat, CsvPreview } from "@app/types";

import { TRANSACTION_COLUMNS } from "@app/types";

import { CsvPreviewTable } from "./CsvPreviewTable";
import { useColumnMapper } from "./useColumnMapper";
import { SKIP_COLUMN } from "../-utils/csvFormat";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MOCK_ACCOUNTS, MOCK_ENTITIES } from "@/lib/mockData";

/** Sentinel for "no institution/account" — Radix Select items can't use an empty value. */
const NONE = "none";

const COLUMN_OPTIONS: ColumnSelection[] = [SKIP_COLUMN, ...TRANSACTION_COLUMNS];

/** Entities that manage an account or export a CSV format — not every commercial merchant. */
const INSTITUTIONS = MOCK_ENTITIES.filter(entity =>
  MOCK_ACCOUNTS.some(account => account.institution === entity.id) || Boolean(entity.csvFormat?.length));

interface OptionalIdSelectProps {
  id: string;
  label: string;
  value: string | undefined;
  options: { id: string;
    name: string; }[];
  onChange: (value: string | undefined) => void;
}

function OptionalIdSelect({
  id, label, value, options, onChange,
}: OptionalIdSelectProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Select
        value={value ?? NONE}
        onValueChange={next => onChange(next === NONE ? undefined : next)}
      >
        <SelectTrigger
          id={id}
          className="w-full"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE}>None</SelectItem>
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
 * format (issue #15). Name, institution, and account are optional; the name defaults to the
 * account's or institution's name.
 */
export function ColumnMapper({
  preview,
  onSaved,
}: ColumnMapperProps) {
  const mapper = useColumnMapper(preview.columns.length, onSaved);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        No saved format matches this file. Choose what each column holds to create one.
      </p>
      <CsvPreviewTable
        preview={preview}
        renderHeaderControl={index => (
          <Select
            value={mapper.selections[index]}
            onValueChange={value => mapper.setSelection(index, value as ColumnSelection)}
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
                  {option === SKIP_COLUMN ? "Skip" : option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
      <div
        className="
          grid gap-4
          sm:grid-cols-3
        "
      >
        <div className="space-y-2">
          <Label htmlFor="csv-format-name">Format name (optional)</Label>
          <Input
            id="csv-format-name"
            value={mapper.name}
            placeholder={mapper.placeholderName}
            onChange={event => mapper.setName(event.target.value)}
          />
        </div>
        <OptionalIdSelect
          id="csv-format-institution"
          label="Institution (optional)"
          value={mapper.institution}
          options={INSTITUTIONS}
          onChange={mapper.setInstitution}
        />
        <OptionalIdSelect
          id="csv-format-account"
          label="Account (optional)"
          value={mapper.account}
          options={MOCK_ACCOUNTS}
          onChange={mapper.setAccount}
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
