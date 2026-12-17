import type { TransactionRow } from "@app/types";

import { shareAmount } from "@app/types";

import { isEvenSplit } from "./splitShares";

import { formatCurrency } from "@/lib/format";

type SplitRow = Pick<TransactionRow, "splits" | "owner" | "ownerName" | "total">;

/** The split's shares other than the owner's. */
const othersOf = (row: SplitRow) => (row.splits ?? []).filter(split => split.entity !== row.owner);

/**
 * Describe a transaction's split: one splitter's share (`40% w/ Alex`, `$5.00 w/ Alex`), or how
 * several people share it (`Even w/ Alex, Jordan`, `Custom w/ Alex, Jordan`); empty when unsplit.
 */
export function formatSplit(row: SplitRow): string {
  const others = othersOf(row);
  if (others.length === 0) return "";
  const names = others.map(split => split.entityName).join(", ");
  if (others.length > 1) {
    const isEven = others.length < (row.splits?.length ?? 0) && isEvenSplit(row.splits ?? [], row.total);
    return `${isEven ? "Even" : "Custom"} w/ ${names}`;
  }
  const [{
    type, value,
  }] = others;
  return `${type === "percent" ? `${value}%` : formatCurrency(value)} w/ ${names}`;
}

/**
 * Each person's share as an amount when several people split the transaction (the owner keeps what
 * isn't listed); empty for a one-person split or none.
 */
export function splitBreakdown(row: SplitRow): { name: string;
  amount: number; }[] {
  const others = othersOf(row);
  if (others.length < 2) return [];
  const shares = (row.splits ?? []).map(split => ({
    name: split.entityName,
    amount: shareAmount(split, row.total),
  }));
  const ownerListed = shares.length > others.length;
  if (ownerListed) return shares;
  const othersAmount = shares.reduce((sum, share) => sum + share.amount, 0);
  return [{
    name: row.ownerName,
    amount: Math.abs(row.total) - othersAmount,
  }, ...shares];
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
