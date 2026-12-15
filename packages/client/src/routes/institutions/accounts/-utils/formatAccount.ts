import type { AccountType } from "@app/types";

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  debit: "Debit",
  credit: "Credit",
  checking: "Checking",
  savings: "Savings",
};
