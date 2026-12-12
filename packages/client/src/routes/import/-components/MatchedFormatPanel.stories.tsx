import type { Meta, StoryObj } from "@storybook/react-vite";

import { fn } from "storybook/test";

import { MatchedFormatPanel } from "./MatchedFormatPanel";

import { makeCsvFormat } from "@/test-utils/factories";

const meta = {
  title: "Components/MatchedFormatPanel",
  component: MatchedFormatPanel,
  args: {
    format: makeCsvFormat({
      name: "Maple Bank checking export",
    }),
    sourceName: "Everyday Checking",
    confirmed: false,
    onConfirm: fn(),
  },
} satisfies Meta<typeof MatchedFormatPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A matched format, offering to read the upload as its account's CSV. */
export const Default: Story = {};

/** After the user accepted the match. */
export const Confirmed: Story = {
  args: {
    confirmed: true,
  },
};

/** A format with no account or institution falls back to its own name. */
export const NoSource: Story = {
  args: {
    sourceName: undefined,
  },
};
