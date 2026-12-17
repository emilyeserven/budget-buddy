import type { Meta, StoryObj } from "@storybook/react-vite";

import { SplitRulesManager } from "./SplitRulesManager";

import { MOCK_IDS } from "@/lib/mockData/ids";
import { useSplitRuleStore } from "@/stores/splitRuleStore";
import { makeSplitRule } from "@/test-utils/factories";

const meta = {
  title: "Components/SplitRulesManager",
  component: SplitRulesManager,
  // Each story starts from its own rules; the store is client-only state.
  beforeEach: () => {
    useSplitRuleStore.setState(useSplitRuleStore.getInitialState(), true);
  },
} satisfies Meta<typeof SplitRulesManager>;

export default meta;

type Story = StoryObj<typeof meta>;

/** No rules yet: the empty table and the "Add rule" button. */
export const Empty: Story = {};

/** Two rules over the mocked entities and accounts: a named half split and an unnamed custom percentage. */
export const WithRules: Story = {
  beforeEach: () => {
    useSplitRuleStore.setState({
      rules: [
        makeSplitRule({
          id: "groceries",
          name: "Groceries",
          conditions: {
            owners: [MOCK_IDS.me],
            payees: [MOCK_IDS.grocer],
            accounts: [],
            institutions: [],
          },
          splitter: MOCK_IDS.alex,
          splitValue: 50,
        }),
        makeSplitRule({
          id: "card",
          name: undefined,
          conditions: {
            owners: [],
            payees: [MOCK_IDS.power, MOCK_IDS.stream],
            accounts: [MOCK_IDS.credit],
            institutions: [MOCK_IDS.card],
          },
          splitter: MOCK_IDS.alex,
          splitValue: 35,
        }),
      ],
    });
  },
};
