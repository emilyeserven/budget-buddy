import type { CsvPreview } from "@app/types";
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
}

/** Every column and the leading rows of an uploaded CSV, rendered as-is. */
export function CsvPreviewTable({
  preview,
  renderHeaderControl,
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
            {preview.columns.map((column, index) => (
              // Header names can repeat in real exports, so the index keeps keys unique.

              <TableHead key={`${index}-${column}`}>{column}</TableHead>
            ))}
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
