import type { CsvFormat } from "@app/types";

import { CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";

interface MatchedFormatPanelProps {
  format: CsvFormat;
  /** The account or institution that exports this format, when known. */
  sourceName?: string;
  confirmed: boolean;
  onConfirm: () => void;
}

/** Offers to read an upload with a known CSV format, or confirms the one it is being read with. */
export function MatchedFormatPanel({
  format,
  sourceName,
  confirmed,
  onConfirm,
}: MatchedFormatPanelProps) {
  return (
    <div
      className="
        flex flex-wrap items-center justify-between gap-3 rounded-md border p-4
      "
    >
      <p className="text-sm">
        {confirmed ? "Using the saved format" : "Matches the saved format"}
        {" "}
        <strong>{format.name}</strong>
        {sourceName ? ` (${sourceName})` : null}
        .
      </p>
      {confirmed
        ? (
          <span
            className="flex items-center gap-1 text-sm text-muted-foreground"
          >
            <CheckCircle2 className="size-4" />
            {`Reading as ${sourceName ?? format.name} CSV`}
          </span>
        )
        : (
          <Button
            variant="secondary"
            onClick={onConfirm}
          >
            {`Read as ${sourceName ?? format.name} CSV`}
          </Button>
        )}
    </div>
  );
}
