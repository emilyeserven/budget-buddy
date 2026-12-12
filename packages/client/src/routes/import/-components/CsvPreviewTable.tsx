import type { CsvPreview } from "@app/types";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

/** Every column and the leading rows of an uploaded CSV, rendered as-is. */
export function CsvPreviewTable({
  preview,
}: { preview: CsvPreview }) {
  return (
    <div className="overflow-x-auto rounded-md border">
      <Table>
        <TableHeader>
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
