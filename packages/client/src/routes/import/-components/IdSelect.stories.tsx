import type { Meta, StoryObj } from "@storybook/react-vite";

import { fn } from "storybook/test";

import { IdSelect } from "./IdSelect";

import { MOCK_ACCOUNTS } from "@/lib/mockData";

const meta = {
  title: "Components/IdSelect",
  component: IdSelect,
  args: {
    id: "story-account",
    label: "Account",
    placeholder: "Choose an account",
    value: undefined,
    options: MOCK_ACCOUNTS,
    onChange: fn(),
  },
} satisfies Meta<typeof IdSelect>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Nothing picked yet: the placeholder shows. */
export const Default: Story = {};

/** With an account chosen. */
export const Selected: Story = {
  args: {
    value: MOCK_ACCOUNTS[0].id,
  },
};
