import type { Meta, StoryObj } from "@storybook/react-vite";

import { OwnerBalancesTable } from "./OwnerBalancesTable";

import { makeBalanceTransaction, makeDebtorBalance, makeOwnerBalances } from "@/test-utils/factories";

const meta = {
  title: "Components/OwnerBalancesTable",
  component: OwnerBalancesTable,
  args: {
    balances: makeOwnerBalances({
      ownerName: "Sam",
      debtors: [
        makeDebtorBalance({
          entity: "alex",
          entityName: "Alex",
          totalOwed: 31.05,
          transactions: [
            makeBalanceTransaction({
              id: "t1",
              name: "Electric bill",
              date: "2026-11-10",
              owed: 33.8,
            }),
            makeBalanceTransaction({
              id: "t2",
              name: "Returned lamp",
              date: "2026-11-02",
              owed: -2.75,
            }),
          ],
        }),
        makeDebtorBalance({
          entity: "jordan",
          entityName: "Jordan",
          totalOwed: 12.5,
        }),
      ],
    }),
  },
} satisfies Meta<typeof OwnerBalancesTable>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two people owe Sam; click a row to see the split transactions behind it (a refund shows negative). */
export const Default: Story = {};
