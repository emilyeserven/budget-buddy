import type { CsvFormat, CsvPreview } from "@app/types";

import { ColumnMapper } from "./ColumnMapper";
import { CsvPreviewTable } from "./CsvPreviewTable";
import { FormatScenarioPicker } from "./FormatScenarioPicker";
import { MatchedFormatPanel } from "./MatchedFormatPanel";
import { useCsvImport } from "./useCsvImport";
import { formatSourceName } from "../-utils/csvFormat";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MOCK_ACCOUNTS, MOCK_ENTITIES } from "@/lib/mockData";

interface FormatStepProps {
  preview: CsvPreview;
  matchedFormat: CsvFormat | undefined;
  confirmedFormat: CsvFormat | null;
  onConfirm: (format: CsvFormat) => void;
}

/** A matched format offers to read the file with it; an unmatched file gets the column mapper. */
function FormatStep({
  preview, matchedFormat, confirmedFormat, onConfirm,
}: FormatStepProps) {
  if (!matchedFormat) {
    return confirmedFormat
      ? (
        <>
          <MatchedFormatPanel
            format={confirmedFormat}
            sourceName={formatSourceName(confirmedFormat, MOCK_ENTITIES, MOCK_ACCOUNTS)}
            confirmed
            onConfirm={() => undefined}
          />
          <CsvPreviewTable preview={preview} />
        </>
      )
      : (
        <ColumnMapper
          preview={preview}
          onSaved={onConfirm}
        />
      );
  }
  return (
    <>
      <MatchedFormatPanel
        format={matchedFormat}
        sourceName={formatSourceName(matchedFormat, MOCK_ENTITIES, MOCK_ACCOUNTS)}
        confirmed={confirmedFormat?.id === matchedFormat.id}
        onConfirm={() => onConfirm(matchedFormat)}
      />
      <CsvPreviewTable preview={preview} />
    </>
  );
}

/**
 * Upload a CSV export, match it to a CSV format (or map its columns into a new one), preview its
 * first rows, and import it. MOCKED for now (issues #1, #15): format detection is a three-way
 * picker, previews and imported transactions are static dummy data, and new formats live in memory.
 */
export function CsvImporter() {
  const csvImport = useCsvImport();
  const {
    file, preview,
  } = csvImport;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <h1 className="text-2xl font-semibold">Import transactions</h1>
      <div className="space-y-2">
        <Label htmlFor="csv-upload">CSV file</Label>
        <Input
          id="csv-upload"
          type="file"
          accept=".csv,text/csv"
          onChange={csvImport.handleFileChange}
        />
      </div>
      {file && preview
        ? (
          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
              <CardDescription>
                {`First ${preview.rows.length} rows of ${file.name}`}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormatScenarioPicker
                value={csvImport.scenario}
                onChange={csvImport.handleScenarioChange}
              />
              {csvImport.scenario
                ? (
                  <FormatStep
                    key={csvImport.scenario}
                    preview={preview}
                    matchedFormat={csvImport.matchedFormat}
                    confirmedFormat={csvImport.confirmedFormat}
                    onConfirm={csvImport.confirmFormat}
                  />
                )
                : <CsvPreviewTable preview={preview} />}
            </CardContent>
            <CardFooter className="justify-end">
              <Button
                onClick={csvImport.handleImport}
                disabled={!csvImport.canImport}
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
