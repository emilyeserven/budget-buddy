import type { Account } from "@app/types";

import { MOCK_IDS } from "./ids";

/**
 * Mock accounts: one checking account and one credit card.
 * Static dummy data for the mocked CSV-import flow (issue #1), served by `lib/api/transactions.ts`
 * and `lib/api/accounts.ts`.
 * Nothing is read from an uploaded file or persisted; all names and amounts are invented.
 */
export const MOCK_ACCOUNTS: Account[] = [
  {
    id: MOCK_IDS.checking,
    name: "Everyday Checking",
    institution: MOCK_IDS.bank,
    type: "checking",
    csvFormat: MOCK_IDS.bankFormat,
    owner: MOCK_IDS.me,
  },
  {
    id: MOCK_IDS.credit,
    name: "Rewards Card",
    institution: MOCK_IDS.card,
    type: "credit",
    csvFormat: MOCK_IDS.cardFormat,
    owner: MOCK_IDS.alex,
  },
];
