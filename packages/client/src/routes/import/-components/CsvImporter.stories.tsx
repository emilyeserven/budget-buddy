import type { Meta, StoryObj } from "@storybook/react-vite";

import { CsvImporter } from "./CsvImporter";

const meta = {
  title: "Components/CsvImporter",
  component: CsvImporter,
} satisfies Meta<typeof CsvImporter>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The empty upload field; choosing any `.csv` shows the mocked preview (no network involved). */
export const Default: Story = {};
