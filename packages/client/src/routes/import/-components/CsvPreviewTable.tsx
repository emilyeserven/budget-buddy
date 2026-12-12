import type { CsvColumnMapping, CsvPreview } from "@app/types";
import type { ReactNode } from "react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface CsvPreviewTableProps {
  preview: CsvPreview;
  /** Optional control rendered above each column's name (e.g. a column-mapping dropdown). */
  renderHeaderControl?: (columnIndex: number) => ReactNode;
  /** The assigned format's column layout; each non-arbitrary column's type shows under its label. */
  columnMap?: CsvColumnMapping[];
}

/** The type to caption a column with, or undefined for an arbitrary/unmapped column. */
function columnTypeCaption(columnMap: CsvColumnMapping[] | undefined, columnIndex: number) {
  const colType = columnMap?.find(mapping => mapping.columnIndex === columnIndex)?.colType;
  return colType === "arbitrary" ? undefined : colType;
}

/** Every column and the leading rows of an uploaded CSV, rendered as-is. */
export function CsvPreviewTable({
  preview,
  renderHeaderControl,
  columnMap,
}: CsvPreviewTableProps) {
  return (
    <div className="overflow-x-auto rounded-md border">
      <Table>
        <TableHeader>
          {renderHeaderControl
            ? (
              <TableRow>
                {preview.columns.map((column, index) => (
                  <TableHead
                    key={`${index}-${column}`}
                    className="py-2"
                  >
                    {renderHeaderControl(index)}
                  </TableHead>
                ))}
              </TableRow>
            )
            : null}
          <TableRow>
            {preview.columns.map((column, index) => {
              const caption = columnTypeCaption(columnMap, index);
              return (
                // Header names can repeat in real exports, so the index keeps keys unique.
                <TableHead
                  key={`${index}-${column}`}
                  className={caption ? "h-auto py-2" : undefined}
                >
                  {column}
                  {caption ? " " : null}
                  {caption
                    ? (
                      <span
                        className="
                          block text-xs font-normal text-muted-foreground/70
                        "
                      >{caption}
                      </span>
                    )
                    : null}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {preview.rows.map((row, rowIndex) => (

            <TableRow key={rowIndex}>
              {row.map((cell, cellIndex) => (

                <TableCell key={cellIndex}>{cell}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
