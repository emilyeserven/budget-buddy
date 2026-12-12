import type { Meta, StoryObj } from "@storybook/react-vite";

import { EntitiesManager } from "./EntitiesManager";

const meta = {
  title: "Pages/EntitiesManager",
  component: EntitiesManager,
} satisfies Meta<typeof EntitiesManager>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Merchants, institutions, employers, friends and household members, from the in-memory dummy data (no MSW needed). */
export const Default: Story = {};
