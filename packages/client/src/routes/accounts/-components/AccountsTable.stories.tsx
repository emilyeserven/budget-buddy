import type { Meta, StoryObj } from "@storybook/react-vite";

import { AccountsTable } from "./AccountsTable";

const meta = {
  title: "Components/AccountsTable",
  component: AccountsTable,
} satisfies Meta<typeof AccountsTable>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The mocked accounts list (served in-memory, no network involved); click a row to edit it in a dialog. */
export const Default: Story = {};
