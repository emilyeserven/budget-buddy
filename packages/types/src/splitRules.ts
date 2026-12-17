/**
 * Split rules — conditions on a transaction (account owner, payee, account, institution) that, once
 * rule matching lands, will split matching transactions with one entity automatically. For now
 * rules are only created and listed (issue #40); nothing applies them yet.
 */

import type { SplitType } from "./entities.js";

/** Each list holds entity (or account) ids; an empty list doesn't constrain that field. */
export interface SplitRuleConditions {
  /** Entity ids of the owners of the transaction's account. */
  owners: string[];
  /** Entity ids of the payee. */
  payees: string[];
  /** Account ids. */
  accounts: string[];
  /** Entity ids of the account's managing institution. */
  institutions: string[];
}

export interface SplitRule {
  id: string;
  /** Optional label shown above the rule's conditions. */
  name?: string;
  conditions: SplitRuleConditions;
  /** Entity id a matching transaction is split with. */
  splitter: string;
  splitType: SplitType;
  splitValue: number;
}

/** A new rule; its id is assigned on create. */
export type SplitRuleCreate = Omit<SplitRule, "id">;
