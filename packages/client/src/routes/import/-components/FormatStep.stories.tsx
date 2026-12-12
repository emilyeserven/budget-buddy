import type { Meta, StoryObj } from "@storybook/react-vite";

import { fn } from "storybook/test";

import { FormatStep } from "./FormatStep";

import { MOCK_CSV_FORMATS, MOCK_CSV_PREVIEW, MOCK_FORMAT_PREVIEWS } from "@/lib/mockData";

const meta = {
  title: "Components/FormatStep",
  component: FormatStep,
  args: {
    preview: MOCK_FORMAT_PREVIEWS.a,
    activeFormat: MOCK_CSV_FORMATS[0],
    onCreated: fn(),
  },
} satisfies Meta<typeof FormatStep>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A matched format: column types captioned under the headers, institution and account below. */
export const Matched: Story = {};

/** No format matches: the column mapper, account/institution pickers, and Save format. */
export const Unmatched: Story = {
  args: {
    preview: MOCK_CSV_PREVIEW,
    activeFormat: null,
  },
};
