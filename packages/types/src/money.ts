/** Cent-exact money math, shared by the client and (once balances move server-side) the middleware. */

/** An amount in whole cents, so sums and comparisons don't drift (`0.1 + 0.2` is `30` cents). */
export const toCents = (amount: number) => Math.round(amount * 100);

/** An amount rounded to the cent. */
export const round2 = (value: number) => toCents(value) / 100;
