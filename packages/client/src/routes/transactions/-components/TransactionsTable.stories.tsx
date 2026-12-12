import type { Meta, StoryObj } from "@storybook/react-vite";

import { TransactionsTable } from "./TransactionsTable";

const meta = {
  title: "Components/TransactionsTable",
  component: TransactionsTable,
} satisfies Meta<typeof TransactionsTable>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The mocked transactions list (served in-memory, no network involved). */
export const Default: Story = {};
