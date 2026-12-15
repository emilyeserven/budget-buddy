import type { Meta, StoryObj } from "@storybook/react-vite";

import { fn } from "storybook/test";

import { MultiSelectCombobox } from "./MultiSelectCombobox";

const meta = {
  title: "Components/MultiSelectCombobox",
  component: MultiSelectCombobox,
  args: {
    label: "Payee",
    options: [
      {
        value: "cafe",
        label: "Corner Cafe",
      },
      {
        value: "grocer",
        label: "Fresh Grocer",
      },
      {
        value: "power",
        label: "Riverside Power",
      },
    ],
    onChange: fn(),
  },
} satisfies Meta<typeof MultiSelectCombobox>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Nothing picked: the trigger shows just the label. */
export const Empty: Story = {
  args: {
    selected: [],
  },
};

/** Two values picked: the trigger shows the count and the checklist marks them. */
export const TwoSelected: Story = {
  args: {
    selected: ["cafe", "power"],
  },
};
