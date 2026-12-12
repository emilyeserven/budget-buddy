import type { Meta, StoryObj } from "@storybook/react-vite";

import { fn } from "storybook/test";

import { FormatScenarioPicker } from "./FormatScenarioPicker";

const meta = {
  title: "Components/FormatScenarioPicker",
  component: FormatScenarioPicker,
  args: {
    value: null,
    onChange: fn(),
  },
} satisfies Meta<typeof FormatScenarioPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Nothing picked yet — shown right after a CSV is uploaded. */
export const Default: Story = {};

/** The upload "matched" Format A. */
export const FormatA: Story = {
  args: {
    value: "a",
  },
};
