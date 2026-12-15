import type { Meta, StoryObj } from "@storybook/react-vite";

import { fn, userEvent, within } from "storybook/test";

import { TransactionDetailsSheet } from "./TransactionDetailsSheet";

import { MOCK_IDS } from "@/lib/mockData/ids";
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

/** A transaction split 40% with another entity, with a description and an order-page URL. */
export const Split: Story = {
  args: {
    transaction: makeTransactionRow({
      name: "Electric bill",
      total: -84.5,
      description: "November statement",
      url: "https://example.com/orders/1234",
      owner: MOCK_IDS.me,
      ownerName: "Me",
      splitter: MOCK_IDS.alex,
      splitterName: "Alex",
      splitType: "percent",
      splitValue: 40,
    }),
  },
};

/** An unsplit transaction with no description or URL; those rows show placeholders. */
export const Unsplit: Story = {
  args: {
    transaction: makeTransactionRow({
      name: "Paycheck",
      total: 2100,
      description: undefined,
    }),
  },
};

/**
 * Edit mode (opened by the play function clicking Edit): changed fields are shaded until Save. The 40%
 * split shows as a Custom percentage with an "Alex owes Me" summary.
 */
export const Editing: Story = {
  args: Split.args,
  play: async ({
    canvasElement,
  }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole("button", {
      name: "Edit",
    }));
  },
};
