import type { Meta, StoryObj } from "@storybook/react-vite";

import { CsvPreviewTable } from "./CsvPreviewTable";

import { MOCK_CSV_PREVIEW } from "@/lib/mockData";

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

/** With a control row above the column names, as the column mapper uses it. */
export const WithHeaderControls: Story = {
  args: {
    preview: MOCK_CSV_PREVIEW,
    renderHeaderControl: index => (
      <span
        className="text-xs text-muted-foreground"
      >{`Column ${index + 1}`}
      </span>
    ),
  },
};
