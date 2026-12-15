import type { Meta, StoryObj } from "@storybook/react-vite";

import { fn } from "storybook/test";

import { ComboboxField } from "./ComboboxField";

import { NONE_VALUE } from "@/lib/selectOptions";

const meta = {
  title: "Components/ComboboxField",
  component: ComboboxField,
  args: {
    id: "splitter",
    label: "Split with",
    changed: false,
    groups: [
      {
        heading: "Household",
        options: [
          {
            value: "alex",
            label: "Alex",
          },
        ],
      },
      {
        heading: "Friends",
        options: [
          {
            value: "jo",
            label: "Jo",
          },
        ],
      },
      {
        heading: "Others",
        options: [
          {
            value: "cafe",
            label: "Corner Cafe",
          },
        ],
      },
    ],
    onChange: fn(),
  },
} satisfies Meta<typeof ComboboxField>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Nothing picked: the trigger reads "None". */
export const Empty: Story = {
  args: {
    value: NONE_VALUE,
  },
};

/** A value picked as an unsaved edit: the trigger shows its label and the field is shaded. */
export const Changed: Story = {
  args: {
    value: "jo",
    changed: true,
  },
};
