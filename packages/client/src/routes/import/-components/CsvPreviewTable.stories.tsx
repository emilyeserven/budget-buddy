import type { Meta, StoryObj } from "@storybook/react-vite";

import { CsvPreviewTable } from "./CsvPreviewTable";

import { MOCK_CSV_PREVIEW } from "@/lib/mockData/csvPreview";

const meta = {
  title: "Components/CsvPreviewTable",
  component: CsvPreviewTable,
} satisfies Meta<typeof CsvPreviewTable>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The mocked five-row preview shown for every uploaded CSV. */
export const Default: Story = {
  args: {
    preview: MOCK_CSV_PREVIEW,
  },
};
