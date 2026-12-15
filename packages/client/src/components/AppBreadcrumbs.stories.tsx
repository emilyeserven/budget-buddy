import type { Meta, StoryObj } from "@storybook/react-vite";

import { AppBreadcrumbs } from "./AppBreadcrumbs";

import { buildBreadcrumbs } from "@/lib/breadcrumbs";

const meta = {
  title: "Components/AppBreadcrumbs",
  component: AppBreadcrumbs,
} satisfies Meta<typeof AppBreadcrumbs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** On the home page the trail is a single, non-linked crumb. */
export const Home: Story = {
  args: {
    crumbs: buildBreadcrumbs("/"),
  },
};

/** A nested page: Home and Institutions link back; Accounts is the current page. */
export const Nested: Story = {
  args: {
    crumbs: buildBreadcrumbs("/institutions/accounts"),
  },
};
