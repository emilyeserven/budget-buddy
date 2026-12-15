import { useEffect, useMemo } from "react";

import { Outlet, useRouterState } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { Toaster } from "sonner";

import { AppBreadcrumbs } from "@/components/AppBreadcrumbs";
import { AppSidebar } from "@/components/AppSidebar";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { breadcrumbLabel, buildBreadcrumbs } from "@/lib/breadcrumbs";
import { setCurrentNotificationPage } from "@/lib/notificationPage";
import { useUiStore } from "@/stores/uiStore";

export function RootLayout() {
  const theme = useUiStore(state => state.theme);
  const pathname = useRouterState({
    select: state => state.location.pathname,
  });
  const crumbs = useMemo(() => buildBreadcrumbs(pathname), [pathname]);

  // Stamp the current page onto toasts recorded in the notification log.
  useEffect(() => {
    setCurrentNotificationPage({
      pathname,
      label: breadcrumbLabel(crumbs),
    });
  }, [pathname, crumbs]);

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-12 items-center gap-2 border-b px-4">
          <SidebarTrigger />
          <Separator
            orientation="vertical"
            className="data-[orientation=vertical]:h-4"
          />
          <AppBreadcrumbs crumbs={crumbs} />
        </header>
        <main className="w-full px-4 py-8">
          <Outlet />
        </main>
      </SidebarInset>
      <Toaster
        richColors
        expand
        theme={theme}
      />
      {import.meta.env.DEV ? <TanStackRouterDevtools /> : null}
    </SidebarProvider>
  );
}
