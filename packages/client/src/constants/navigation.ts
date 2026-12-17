import type { LucideIcon } from "lucide-react";

import { Building2, Home, Landmark, List, Receipt, Scale, Settings, Split, Upload, Users } from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  subnavItems?: Omit<NavItem, "subnavItems">[];
}

/**
 * App navigation entries — add a page here when you add a top-level route, or under its parent's
 * `subnavItems` when it's nested. The sidebar renders these, and the header breadcrumbs take each
 * path segment's label from them.
 */
export const NAV_ITEMS: NavItem[] = [
  {
    to: "/",
    label: "Home",
    icon: Home,
  },
  {
    to: "/transactions",
    label: "Transactions",
    icon: Receipt,
  },
  {
    to: "/balances",
    label: "Balances",
    icon: Scale,
  },
  {
    to: "/entities",
    label: "Entities",
    icon: Users,
  },
  {
    to: "/institutions",
    label: "Institutions",
    icon: Building2,
    subnavItems: [
      {
        to: "/institutions/accounts",
        label: "Accounts",
        icon: Landmark,
      },
    ],
  },
  {
    to: "/import",
    label: "Import",
    icon: Upload,
  },
  {
    to: "/items",
    label: "Items",
    icon: List,
  },
  {
    to: "/settings",
    label: "Settings",
    icon: Settings,
    subnavItems: [
      {
        to: "/settings/split-rules",
        label: "Split rules",
        icon: Split,
      },
    ],
  },
];
