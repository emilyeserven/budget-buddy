import type { CsvColumnType, CsvPreview } from "@app/types";

import { TRANSACTION_COLUMNS } from "@app/types";

import { CsvPreviewTable } from "./CsvPreviewTable";
import { ARBITRARY_COLUMN } from "../-utils/csvFormat";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/** "arbitrary" (the default) first, then the known transaction fields. */
const COLUMN_OPTIONS: CsvColumnType[] = [ARBITRARY_COLUMN, ...TRANSACTION_COLUMNS];

interface ColumnMapperProps {
  preview: CsvPreview;
  /** One column type per CSV column, in file order. */
  selections: CsvColumnType[];
  onSelectionChange: (columnIndex: number, colType: CsvColumnType) => void;
}

/**
 * An unrecognised CSV's preview with a dropdown above each column to say what it holds (issue
 * #15). Controlled: the selections, and saving them as a format, belong to the page.
 */
export function ColumnMapper({
  preview,
  selections,
  onSelectionChange,
}: ColumnMapperProps) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        No saved format matches this file. Choose what each column holds to create one; columns left as “arbitrary” are kept under their header name.
      </p>
      <CsvPreviewTable
        preview={preview}
        renderHeaderControl={index => (
          <Select
            value={selections[index]}
            onValueChange={value => onSelectionChange(index, value as CsvColumnType)}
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
    </div>
  );
}
