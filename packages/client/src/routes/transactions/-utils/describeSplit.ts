import type { Transaction } from "@app/types";

import { SplitType } from "@app/types";

import { formatMoney } from "@/lib/labels";

/** "50% with Sam" / "$12.00 with Jordan", or empty when the transaction isn't split. */
export function describeSplit(transaction: Pick<Transaction, "splitterName" | "splitType" | "splitValue">): string {
  const {
    splitterName, splitType, splitValue,
  } = transaction;
  if (!splitterName || splitType === null || splitValue === null) return "";
  const share = splitType === SplitType.Percent ? `${splitValue}%` : formatMoney(splitValue);
  return `${share} with ${splitterName}`;
}
