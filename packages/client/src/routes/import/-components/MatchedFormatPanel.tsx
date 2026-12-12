import { CheckCircle2 } from "lucide-react";

interface MatchedFormatPanelProps {
  /** Display name of the institution the assigned CSV format belongs to. */
  institution?: string;
  /** Display name of the account the assigned CSV format belongs to. */
  account?: string;
}

/**
 * Where an upload's transactions will land, as determined by its CSV format (applied automatically,
 * no confirmation): the format's institution and account. The format itself isn't shown.
 */
export function MatchedFormatPanel({
  institution,
  account,
}: MatchedFormatPanelProps) {
  return (
    <div className="flex items-start gap-2 rounded-md border p-4 text-sm">
      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        <dt className="text-muted-foreground">Institution</dt>
        <dd>{institution ?? "Not set"}</dd>
        <dt className="text-muted-foreground">Account</dt>
        <dd>{account ?? "Not set"}</dd>
      </dl>
    </div>
  );
}
