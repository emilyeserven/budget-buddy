import type { Meta, StoryObj } from "@storybook/react-vite";

import { TransactionsManager } from "./TransactionsManager";

const meta = {
  title: "Pages/TransactionsManager",
  component: TransactionsManager,
} satisfies Meta<typeof TransactionsManager>;

export default meta;

type Story = StoryObj<typeof meta>;

/** About three months of synthetic history across four accounts, from the in-memory dummy data (no MSW needed). */
export const Default: Story = {};
