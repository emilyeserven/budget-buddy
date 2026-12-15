import type { LucideIcon } from "lucide-react";

import { Link } from "@tanstack/react-router";
import { Building2, Home, Landmark, List, Receipt, Upload, Users } from "lucide-react";

import { ThemeToggle } from "@/components/ThemeToggle";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  subnavItems?: Omit<NavItem, "subnavItems">[];
}

/**
 * Sidebar navigation entries — add a page here when you add a top-level route, or under its parent's
 * `subnavItems` when it's nested.
 */
const NAV_ITEMS: NavItem[] = [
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
];

export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarHeader className="px-4 py-3 text-lg font-semibold">
        App
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {NAV_ITEMS.map(item => (
              <SidebarMenuItem key={item.to}>
                <SidebarMenuButton asChild>
                  <Link
                    to={item.to}
                    activeOptions={{
                      exact: item.to === "/",
                    }}
                    activeProps={{
                      "data-active": true,
                    }}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
                {item.subnavItems && (
                  <SidebarMenuSub>
                    {item.subnavItems.map(subnavItem => (
                      <SidebarMenuSubItem key={subnavItem.to}>
                        <SidebarMenuSubButton asChild>
                          <Link
                            to={subnavItem.to}
                            activeProps={{
                              "data-active": true,
                            }}
                          >
                            <subnavItem.icon />
                            <span>{subnavItem.label}</span>
                          </Link>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                )}
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <ThemeToggle />
      </SidebarFooter>
    </Sidebar>
  );
}
