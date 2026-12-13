import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/** Select value standing in for "no value" — Radix Select items can't use an empty string. */
export const NONE_VALUE = "__none__";

interface TextCellProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function TextCell({
  label, value, onChange,
}: TextCellProps) {
  return (
    <Input
      aria-label={label}
      className="h-8 min-w-40"
      value={value}
      onChange={event => onChange(event.target.value)}
    />
  );
}

interface NumberCellProps {
  label: string;
  value: number | undefined;
  disabled?: boolean;
  onChange: (value: number | undefined) => void;
}

/** A numeric input; clearing it yields `undefined`. */
export function NumberCell({
  label, value, disabled, onChange,
}: NumberCellProps) {
  return (
    <Input
      aria-label={label}
      type="number"
      step="any"
      className="h-8 w-24 tabular-nums"
      value={value ?? ""}
      disabled={disabled}
      onChange={(event) => {
        const raw = event.target.value;
        onChange(raw === "" ? undefined : Number(raw));
      }}
    />
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectCellProps {
  label: string;
  value: string;
  options: SelectOption[];
  disabled?: boolean;
  onChange: (value: string) => void;
}

export function SelectCell({
  label, value, options, disabled, onChange,
}: SelectCellProps) {
  return (
    <Select
      value={value}
      disabled={disabled}
      onValueChange={onChange}
    >
      <SelectTrigger
        aria-label={label}
        size="sm"
        className="min-w-32"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map(option => (
          <SelectItem
            key={option.value}
            value={option.value}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
