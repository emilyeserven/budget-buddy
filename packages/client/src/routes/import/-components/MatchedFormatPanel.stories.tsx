import type { Meta, StoryObj } from "@storybook/react-vite";

import { MatchedFormatPanel } from "./MatchedFormatPanel";

const meta = {
  title: "Components/MatchedFormatPanel",
  component: MatchedFormatPanel,
  args: {
    institution: "Maple Bank",
    account: "Everyday Checking",
  },
} satisfies Meta<typeof MatchedFormatPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The institution and account an assigned CSV format belongs to. */
export const Default: Story = {};

/** A format saved without an institution or account. */
export const NotSet: Story = {
  args: {
    institution: undefined,
    account: undefined,
  },
};
