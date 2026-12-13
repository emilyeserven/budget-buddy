import type { Meta, StoryObj } from "@storybook/react-vite";

import { fn } from "storybook/test";

import { EditEntityDialog } from "./EditEntityDialog";

import { MOCK_ENTITIES } from "@/lib/mockData";
import { MOCK_IDS } from "@/lib/mockData/ids";

const meta = {
  title: "Components/EditEntityDialog",
  component: EditEntityDialog,
  args: {
    entities: MOCK_ENTITIES,
    onClose: fn(),
  },
} satisfies Meta<typeof EditEntityDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Editing an entity with a special percent split (the split type/value fields are enabled). */
export const SpecialSplit: Story = {
  args: {
    entity: MOCK_ENTITIES.find(entity => entity.id === MOCK_IDS.power),
  },
};

/** Editing an entity with no split; the split type/value fields are disabled. */
export const NoSplit: Story = {
  args: {
    entity: MOCK_ENTITIES.find(entity => entity.id === MOCK_IDS.cafe),
  },
};
