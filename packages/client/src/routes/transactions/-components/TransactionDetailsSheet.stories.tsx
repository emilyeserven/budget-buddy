import type { Meta, StoryObj } from "@storybook/react-vite";

import { fn } from "storybook/test";

import { TransactionDetailsSheet } from "./TransactionDetailsSheet";

import { makeTransactionRow } from "@/test-utils/factories";

const meta = {
  title: "Components/TransactionDetailsSheet",
  component: TransactionDetailsSheet,
  args: {
    onClose: fn(),
  },
} satisfies Meta<typeof TransactionDetailsSheet>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A transaction split 40% with another entity, with a description. */
export const Split: Story = {
  args: {
    transaction: makeTransactionRow({
      name: "Electric bill",
      total: -84.5,
      description: "November statement",
      splitterName: "Alex",
      splitType: "percent",
      splitValue: 40,
    }),
  },
};

/** An unsplit transaction with no description; those rows show placeholders. */
export const Unsplit: Story = {
  args: {
    transaction: makeTransactionRow({
      name: "Paycheck",
      total: 2100,
      description: undefined,
    }),
  },
};
