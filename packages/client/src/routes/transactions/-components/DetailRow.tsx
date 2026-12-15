import type { ReactNode } from "react";

/** One labelled value in a transaction drawer's `<dl>`. */
export function DetailRow({
  label, children,
}: { label: string;
  children: ReactNode; }) {
  return (
    <div className="space-y-1">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
