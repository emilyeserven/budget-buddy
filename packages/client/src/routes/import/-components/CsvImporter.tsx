import type { ChangeEvent } from "react";

import { useState } from "react";

import { useNavigate } from "@tanstack/react-router";

import { CsvPreviewTable } from "./CsvPreviewTable";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useIngestCsv, usePreviewCsv } from "@/hooks/useTransactions";
import { notifyError } from "@/lib/notifications";

/** True for a `.csv` file name (case-insensitive) — the browser's `accept` filter is only a hint. */
function isCsvFile(file: File): boolean {
  return file.name.toLowerCase().endsWith(".csv");
}

/**
 * Upload a CSV export, preview its first rows, and import it. MOCKED for now (issue #1): the preview
 * and the imported transactions are static dummy data regardless of the file's contents.
 */
export function CsvImporter() {
  const [file, setFile] = useState<File | null>(null);
  const preview = usePreviewCsv();
  const ingest = useIngestCsv();
  const navigate = useNavigate();

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null;
    preview.reset();
    setFile(null);
    if (!selected) return;
    if (!isCsvFile(selected)) {
      notifyError(`"${selected.name}" is not a CSV file`);
      event.target.value = "";
      return;
    }
    setFile(selected);
    preview.mutate(selected);
  };

  const handleImport = () => {
    if (!file) return;
    ingest.mutate(file, {
      onSuccess: () => void navigate({
        to: "/transactions",
      }),
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-2xl font-semibold">Import transactions</h1>
      <div className="space-y-2">
        <Label htmlFor="csv-upload">CSV file</Label>
        <Input
          id="csv-upload"
          type="file"
          accept=".csv,text/csv"
          onChange={handleFileChange}
        />
      </div>
      {file && preview.data
        ? (
          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
              <CardDescription>
                {`First ${preview.data.rows.length} rows of ${file.name}`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CsvPreviewTable preview={preview.data} />
            </CardContent>
            <CardFooter className="justify-end">
              <Button
                onClick={handleImport}
                disabled={ingest.isPending}
              >
                Import
              </Button>
            </CardFooter>
          </Card>
        )
        : null}
    </div>
  );
}
