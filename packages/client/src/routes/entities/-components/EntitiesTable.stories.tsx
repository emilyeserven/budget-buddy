import type { Meta, StoryObj } from "@storybook/react-vite";

import { EntitiesTable } from "./EntitiesTable";

const meta = {
  title: "Pages/EntitiesTable",
  component: EntitiesTable,
} satisfies Meta<typeof EntitiesTable>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Merchants, institutions, employers, friends and household members, read-only, from the in-memory dummy data (no MSW needed). */
export const Default: Story = {};
