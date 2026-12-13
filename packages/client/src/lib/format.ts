const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

/** Format an amount as USD, e.g. `-$84.50`. */
export function formatCurrency(amount: number): string {
  return currency.format(amount);
}
