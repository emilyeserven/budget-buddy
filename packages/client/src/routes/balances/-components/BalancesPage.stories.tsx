import type { Meta, StoryObj } from "@storybook/react-vite";

import { BalancesPage } from "./BalancesPage";

const meta = {
  title: "Components/BalancesPage",
  component: BalancesPage,
} satisfies Meta<typeof BalancesPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Balances worked out from the mocked transactions (served in-memory, no network involved). */
export const Default: Story = {};
