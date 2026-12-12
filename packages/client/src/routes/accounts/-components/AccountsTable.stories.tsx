import type { Meta, StoryObj } from "@storybook/react-vite";

import { AccountsTable } from "./AccountsTable";

const meta = {
  title: "Pages/AccountsTable",
  component: AccountsTable,
} satisfies Meta<typeof AccountsTable>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Cards and bank accounts with computed balances, read-only, from the in-memory dummy data (no MSW needed). */
export const Default: Story = {};
