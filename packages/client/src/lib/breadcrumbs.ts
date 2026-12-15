import { NAV_ITEMS } from "@/constants/navigation";
import { titleCaseSegment } from "@/lib/notificationPage";

export interface Breadcrumb {
  to: string;
  label: string;
}

/** Every nav entry's path → label, nested `subnavItems` included. */
const NAV_LABELS = new Map<string, string>(
  NAV_ITEMS.flatMap(item => [item, ...(item.subnavItems ?? [])])
    .map(item => [item.to, item.label]),
);

/**
 * The header breadcrumb trail for a pathname: `Home`, then one crumb per cumulative path prefix
 * (`/institutions/accounts` → Home › Institutions › Accounts). Labels come from `NAV_ITEMS`; a
 * segment with no nav entry is title-cased.
 */
export function buildBreadcrumbs(pathname: string): Breadcrumb[] {
  const crumbs: Breadcrumb[] = [{
    to: "/",
    label: NAV_LABELS.get("/") ?? "Home",
  }];
  let to = "";
  for (const segment of pathname.split("/").filter(Boolean)) {
    to = `${to}/${segment}`;
    crumbs.push({
      to,
      label: NAV_LABELS.get(to) ?? titleCaseSegment(segment),
    });
  }
  return crumbs;
}

/**
 * A one-line page label for a trail (used by the notification log), e.g. `Institutions › Accounts`.
 * `Home` is dropped unless it's the only crumb.
 */
export function breadcrumbLabel(crumbs: Breadcrumb[]): string {
  const trail = crumbs.length > 1 ? crumbs.slice(1) : crumbs;
  return trail.map(crumb => crumb.label).join(" › ");
}
