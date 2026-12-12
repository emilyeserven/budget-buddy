import { AccountType, EntityType } from "@app/types";

/** Display labels for the finance enums, shared by every page that renders or picks them. */
export const ENTITY_TYPE_LABELS: Record<EntityType, string> = {
  [EntityType.Commercial]: "Commercial",
  [EntityType.Institution]: "Institution",
  [EntityType.Employer]: "Employer",
  [EntityType.Friend]: "Friend",
  [EntityType.Household]: "Household",
};

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  [AccountType.Checking]: "Checking",
  [AccountType.Savings]: "Savings",
  [AccountType.Credit]: "Credit",
  [AccountType.Debit]: "Debit",
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

/** Format a stored total for display. */
export function formatMoney(amount: number): string {
  return currency.format(amount);
}
