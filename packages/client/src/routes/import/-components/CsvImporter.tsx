import { CsvPreviewTable } from "./CsvPreviewTable";
import { FormatScenarioPicker } from "./FormatScenarioPicker";
import { FormatStep } from "./FormatStep";
import { useCsvImport } from "./useCsvImport";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * Upload a CSV export, match it to a CSV format (or map its columns into a new one), preview its
 * first rows, and import it. MOCKED for now (issues #1, #15): format detection is a three-way
 * picker, previews and imported transactions are static dummy data, and new formats live in memory.
 * State lives in {@link useCsvImport}.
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
                    activeFormat={csvImport.activeFormat}
                    onCreated={csvImport.setCreatedFormat}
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
