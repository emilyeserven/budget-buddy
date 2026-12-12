import type { Meta, StoryObj } from "@storybook/react-vite";

import { TransactionsTable } from "./TransactionsTable";

const meta = {
  title: "Pages/TransactionsTable",
  component: TransactionsTable,
} satisfies Meta<typeof TransactionsTable>;

export default meta;

type Story = StoryObj<typeof meta>;

/** About three months of synthetic history across four accounts, read-only, from the in-memory dummy data (no MSW needed). */
export const Default: Story = {};
