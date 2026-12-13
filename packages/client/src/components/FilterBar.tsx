import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

interface FilterBarProps {
  /** Whether any filter is active; shows the Clear button. */
  isFiltered: boolean;
  onClear: () => void;
  /** The filter controls, e.g. `MultiSelectCombobox`es. */
  children: ReactNode;
}

/** A row of table filters with a Clear button that resets them all. */
export function FilterBar({
  isFiltered, onClear, children,
}: FilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {children}
      {isFiltered && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onClear}
        >
          Clear
        </Button>
      )}
    </div>
  );
}
