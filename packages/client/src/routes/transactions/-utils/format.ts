import type { TransactionRow } from "@app/types";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

/** Format a transaction amount as USD, e.g. `-$84.50`. */
export function formatCurrency(amount: number): string {
  return currency.format(amount);
}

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
