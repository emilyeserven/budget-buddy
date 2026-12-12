import type { Meta, StoryObj } from "@storybook/react-vite";

import { fn } from "storybook/test";

import { ColumnMapper } from "./ColumnMapper";

import { MOCK_CSV_PREVIEW } from "@/lib/mockData";

const meta = {
  title: "Components/ColumnMapper",
  component: ColumnMapper,
  args: {
    preview: MOCK_CSV_PREVIEW,
    onSaved: fn(),
  },
} satisfies Meta<typeof ColumnMapper>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An unmatched upload: every column starts as "Skip" and Save stays disabled until one is mapped. */
export const Default: Story = {};
