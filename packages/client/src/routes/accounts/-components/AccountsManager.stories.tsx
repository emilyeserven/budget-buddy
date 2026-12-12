import type { Meta, StoryObj } from "@storybook/react-vite";

import { AccountsManager } from "./AccountsManager";

const meta = {
  title: "Pages/AccountsManager",
  component: AccountsManager,
} satisfies Meta<typeof AccountsManager>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Cards and bank accounts with computed balances, from the in-memory dummy data (no MSW needed). */
export const Default: Story = {};
