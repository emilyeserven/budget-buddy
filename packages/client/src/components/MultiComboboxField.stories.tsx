import type { Meta, StoryObj } from "@storybook/react-vite";

import { fn } from "storybook/test";

import { MultiComboboxField } from "./MultiComboboxField";

const meta = {
  title: "Components/MultiComboboxField",
  component: MultiComboboxField,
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
} satisfies Meta<typeof MultiComboboxField>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Nothing picked: the trigger reads "None". */
export const Empty: Story = {
  args: {
    value: [],
  },
};

/** Two values picked as an unsaved edit: the trigger lists their labels and the field is shaded. */
export const Changed: Story = {
  args: {
    value: ["alex", "jo"],
    changed: true,
  },
};
