import { Input } from "@/components/ui/input";

interface AutoSaveInputProps {
  "value": string;
  /** Called on blur with the trimmed text, only when it is non-empty and changed. */
  "onSave": (value: string) => void;
  "aria-label": string;
}

/** A text cell that saves on blur (no Save button), per the per-field auto-save convention. */
export function AutoSaveInput({
  value, onSave, "aria-label": ariaLabel,
}: AutoSaveInputProps) {
  return (
    <Input
      // Re-mount when the saved value changes so the field shows the server's value.
      key={value}
      aria-label={ariaLabel}
      defaultValue={value}
      onBlur={(e) => {
        const next = e.target.value.trim();
        if (next && next !== value) onSave(next);
      }}
    />
  );
}
