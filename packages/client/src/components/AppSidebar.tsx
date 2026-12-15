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
  /** Pages nested under this one, listed beneath it. */
  children?: Omit<NavItem, "children">[];
}

/**
 * Sidebar navigation entries — add a page here when you add a top-level route, or under its parent's
 * `children` when it's nested.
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
    children: [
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
                {item.children && (
                  <SidebarMenuSub>
                    {item.children.map(child => (
                      <SidebarMenuSubItem key={child.to}>
                        <SidebarMenuSubButton asChild>
                          <Link
                            to={child.to}
                            activeProps={{
                              "data-active": true,
                            }}
                          >
                            <child.icon />
                            <span>{child.label}</span>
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
