import type { SplitMode } from "@/lib/splits";

import { useState } from "react";

import { NumberDraftInput } from "./NumberDraftInput";

import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SPLIT_MODES, SPLIT_MODE_LABELS, isValidSplitPercent } from "@/lib/splits";
import { cn } from "@/lib/utils";

interface SplitShareFieldProps {
  /** Prefixes the control ids: `<idPrefix>-split-mode-label`, `<idPrefix>-split-percent`. */
  idPrefix: string;
  mode: SplitMode;
  /** The custom percentage, kept while Half or Full is picked so Custom can show it. */
  percent: number | undefined;
  /** Validation message for the custom percentage; only shown while Custom is picked. */
  error?: string;
  /** Shades the field (and sets `data-changed`) while it holds an unsaved edit. */
  changed?: boolean;
  onModeChange: (mode: SplitMode) => void;
  onPercentChange: (percent: number | undefined) => void;
  onPercentBlur?: () => void;
}

/** The Custom button's label: `Custom`, or `Custom (35%)` once a valid percentage is stored. */
const customLabel = (percent: number | undefined) =>
  (isValidSplitPercent(percent) ? `${SPLIT_MODE_LABELS.custom} (${percent}%)` : SPLIT_MODE_LABELS.custom);

/**
 * The splitter's share as a Half / Full / Custom toggle. Clicking Custom turns that button into a
 * focused percentage input in its place. Clicking away with a valid percentage turns it back into a
 * `Custom (35%)` button, which keeps showing the stored percentage after switching to Half or Full;
 * clicking it reopens the input.
 */
export function SplitShareField({
  idPrefix, mode, percent, error, changed = false, onModeChange, onPercentChange, onPercentBlur,
}: SplitShareFieldProps) {
  const [isEditingCustom, setEditingCustom] = useState(false);
  const isCustom = mode === "custom";
  const showInput = isCustom && isEditingCustom;
  const shownError = isCustom ? error : undefined;
  const labelId = `${idPrefix}-split-mode-label`;
  const percentId = `${idPrefix}-split-percent`;

  return (
    <div
      data-changed={changed || undefined}
      className={cn(
        "space-y-2 rounded-md p-2",
        changed && `
          bg-amber-100
          dark:bg-amber-900/30
        `,
      )}
    >
      <Label id={labelId}>Split</Label>
      <div className="flex items-center gap-0.5">
        <ToggleGroup
          type="single"
          variant="outline"
          aria-labelledby={labelId}
          value={mode}
          // Radix reports "" when the active item is clicked again: reopen Custom, else keep the mode.
          onValueChange={(picked) => {
            const next = (picked || mode) as SplitMode;
            setEditingCustom(next === "custom");
            onModeChange(next);
          }}
        >
          {SPLIT_MODES.filter(option => !(showInput && option === "custom")).map(option => (
            <ToggleGroupItem
              key={option}
              value={option}
              className="px-4"
            >
              {option === "custom" ? customLabel(percent) : SPLIT_MODE_LABELS[option]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {showInput && (
          <NumberDraftInput
            // It only mounts when the user clicks Custom, so taking focus is expected.
            autoFocus
            id={percentId}
            aria-label="Split percentage"
            className="w-28"
            unit="%"
            value={percent}
            error={shownError}
            errorId={`${percentId}-error`}
            onChange={onPercentChange}
            onBlur={() => {
              onPercentBlur?.();
              if (isValidSplitPercent(percent)) setEditingCustom(false);
            }}
          />
        )}
      </div>
      {shownError && (
        <p
          id={`${percentId}-error`}
          className="text-sm text-destructive"
        >
          {shownError}
        </p>
      )}
    </div>
  );
}
