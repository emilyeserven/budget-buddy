import type { Meta, StoryObj } from "@storybook/react-vite";

import { InstitutionsTable } from "./InstitutionsTable";

const meta = {
  title: "Components/InstitutionsTable",
  component: InstitutionsTable,
} satisfies Meta<typeof InstitutionsTable>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The mocked institutions (served in-memory, no network involved) with their accounts and formats. */
export const Default: Story = {};
