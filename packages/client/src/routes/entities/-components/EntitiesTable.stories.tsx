import type { Meta, StoryObj } from "@storybook/react-vite";

import { EntitiesTable } from "./EntitiesTable";

const meta = {
  title: "Components/EntitiesTable",
  component: EntitiesTable,
} satisfies Meta<typeof EntitiesTable>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The mocked entities list (served in-memory, no network involved); click Edit to edit inline. */
export const Default: Story = {};
