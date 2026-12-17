import type { SplitType, TransactionSplit } from "@app/types";

/**
 * Pure math behind a split between several people (issue #35): each person's share is a percentage
 * of the transaction total or a fixed amount, and together the shares must add up to the total.
 * Amounts are always positive: a split shares the total without its sign.
 */

/** One person's share while it's being edited: the value may still be blank. */
export interface ShareDraft {
  entity: string;
  type: SplitType;
  value?: number;
}

const toCents = (amount: number) => Math.round(amount * 100);

export const round2 = (value: number) => toCents(value) / 100;

/** The amount a share works out to (a blank value counts as nothing). */
export function shareAmount(
  share: Pick<ShareDraft, "type" | "value">,
  total: number,
): number {
  if (share.value === undefined) return 0;
  return share.type === "percent"
    ? (Math.abs(total) * share.value) / 100
    : share.value;
}

/** The sum of every share's amount. */
export function sharesTotal(
  shares: readonly ShareDraft[],
  total: number,
): number {
  return shares.reduce((sum, share) => sum + shareAmount(share, total), 0);
}

/** Whether the shares add up to the transaction total, to the cent. */
export function sharesAddUp(
  shares: readonly ShareDraft[],
  total: number,
): boolean {
  return toCents(sharesTotal(shares, total)) === toCents(Math.abs(total));
}

/**
 * The total split evenly between `entities` as fixed amounts. Leftover cents go to the first
 * people, so the amounts always add up exactly ($10 three ways is $3.34, $3.33, $3.33).
 */
export function evenShares(
  total: number,
  entities: readonly string[],
): TransactionSplit[] {
  const cents = toCents(Math.abs(total));
  const base = Math.floor(cents / entities.length);
  const leftover = cents - base * entities.length;
  return entities.map((entity, index) => ({
    entity,
    type: "fixed",
    value: (base + (index < leftover ? 1 : 0)) / 100,
  }));
}

const sortedCents = (shares: readonly TransactionSplit[]) =>
  shares.map(share => toCents(share.value)).sort((a, b) => a - b);

/** Whether a saved split is exactly the even split between its people (fixed amounts, in any order). */
export function isEvenSplit(
  splits: readonly TransactionSplit[],
  total: number,
): boolean {
  if (splits.some(split => split.type !== "fixed")) return false;
  const even = evenShares(
    total,
    splits.map(split => split.entity),
  );
  return sortedCents(splits).join() === sortedCents(even).join();
}

/** Switch a share between a percentage and a fixed amount, keeping what it works out to. */
export function convertShare(
  share: ShareDraft,
  type: SplitType,
  total: number,
): ShareDraft {
  const {
    value,
  } = share;
  const keepsValue = share.type === type || value === undefined;
  if (keepsValue)
    return {
      ...share,
      type,
    };
  if (type === "fixed")
    return {
      ...share,
      type,
      value: round2(shareAmount(share, total)),
    };
  return {
    ...share,
    type,
    value: total === 0 ? undefined : round2((value / Math.abs(total)) * 100),
  };
}

/**
 * One share per person, in `entities` order: a person who already has a share keeps it, a new one
 * starts with a blank fixed amount, and anyone no longer listed is dropped.
 */
export function syncShares(
  shares: readonly ShareDraft[],
  entities: readonly string[],
): ShareDraft[] {
  return entities.map(
    entity =>
      shares.find(share => share.entity === entity) ?? {
        entity,
        type: "fixed",
      },
  );
}
