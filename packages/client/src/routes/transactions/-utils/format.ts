import type { TransactionRow } from "@app/types";

import { formatCurrency } from "@/lib/format";

/** Describe a transaction's split, e.g. `40% w/ Alex` or `$5.00 w/ Alex`; empty when unsplit. */
export function formatSplit(
  row: Pick<TransactionRow, "splitType" | "splitValue" | "splitterName">,
): string {
  // Destructured so the named check below still narrows them (TS can't narrow `row.x` through an alias).
  const {
    splitterName, splitType, splitValue,
  } = row;
  const isUnsplit = !splitterName || !splitType || splitValue === undefined;
  if (isUnsplit) return "";
  const amount
    = splitType === "percent" ? `${splitValue}%` : formatCurrency(splitValue);
  return `${amount} w/ ${splitterName}`;
}

/** A URL's host for display, without a leading `www.` (e.g. `example.com`); the raw text if unparseable. */
export function urlDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  }
  catch {
    return url;
  }
}
