import type { Meta, StoryObj } from "@storybook/react-vite";

import { fn } from "storybook/test";

import { AddSplitRuleDialog } from "./AddSplitRuleDialog";

import { MOCK_IDS } from "@/lib/mockData/ids";
import { makeAccountRow, makeEntity } from "@/test-utils/factories";

const meta = {
  title: "Components/AddSplitRuleDialog",
  component: AddSplitRuleDialog,
  args: {
    open: true,
    onOpenChange: fn(),
    entities: [
      makeEntity({
        id: MOCK_IDS.me,
        name: "Me",
        type: "household",
      }),
      makeEntity({
        id: MOCK_IDS.alex,
        name: "Alex",
        type: "household",
      }),
      makeEntity({
        id: MOCK_IDS.bank,
        name: "Maple Bank",
        type: "institution",
      }),
      makeEntity({
        id: MOCK_IDS.grocer,
        name: "Green Basket Grocers",
        type: "commercial",
      }),
    ],
    accounts: [makeAccountRow({
      id: MOCK_IDS.checking,
      name: "Everyday Checking",
      institution: MOCK_IDS.bank,
      institutionName: "Maple Bank",
      owner: MOCK_IDS.me,
      ownerName: "Me",
    })],
  },
} satisfies Meta<typeof AddSplitRuleDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The empty add-rule form; click Create to see every required field flagged. */
export const Default: Story = {};
