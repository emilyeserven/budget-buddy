import type { Meta, StoryObj } from "@storybook/react-vite";

import { fn } from "storybook/test";

import { EditAccountDialog } from "./EditAccountDialog";

import { MOCK_ACCOUNTS, MOCK_ENTITIES } from "@/lib/mockData";

const meta = {
  title: "Components/EditAccountDialog",
  component: EditAccountDialog,
  args: {
    entities: MOCK_ENTITIES,
    onClose: fn(),
  },
} satisfies Meta<typeof EditAccountDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Editing the mocked checking account; institution and owner pick from every entity. */
export const Default: Story = {
  args: {
    account: MOCK_ACCOUNTS[0],
  },
};
