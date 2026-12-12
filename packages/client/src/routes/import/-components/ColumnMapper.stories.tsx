import type { Meta, StoryObj } from "@storybook/react-vite";

import { fn } from "storybook/test";

import { ColumnMapper } from "./ColumnMapper";

import { MOCK_CSV_PREVIEW } from "@/lib/mockData";

const meta = {
  title: "Components/ColumnMapper",
  component: ColumnMapper,
  args: {
    preview: MOCK_CSV_PREVIEW,
    selections: MOCK_CSV_PREVIEW.columns.map(() => "arbitrary" as const),
    onSelectionChange: fn(),
  },
} satisfies Meta<typeof ColumnMapper>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An unmatched upload: every column starts as "arbitrary". */
export const Default: Story = {};

/** With the date and amount columns mapped. */
export const Mapped: Story = {
  args: {
    selections: ["date", "arbitrary", "total", "arbitrary", "name"],
  },
};
