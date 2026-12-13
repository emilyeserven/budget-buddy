import type { ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** Select value standing in for "no value" — Radix Select items can't use an empty string. */
export const NONE_VALUE = "__none__";

export interface SelectOption {
  value: string;
  label: string;
}

interface FieldShellProps {
  id: string;
  label: string;
  /** Shades the field (and sets `data-changed`) while it holds an unsaved edit. */
  changed: boolean;
  children: ReactNode;
}

function FieldShell({
  id, label, changed, children,
}: FieldShellProps) {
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
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  changed: boolean;
  onChange: (value: string) => void;
}

export function TextField({
  id, label, value, changed, onChange,
}: TextFieldProps) {
  return (
    <FieldShell
      id={id}
      label={label}
      changed={changed}
    >
      <Input
        id={id}
        value={value}
        onChange={event => onChange(event.target.value)}
      />
    </FieldShell>
  );
}

interface NumberFieldProps {
  id: string;
  label: string;
  value: number | undefined;
  changed: boolean;
  disabled?: boolean;
  onChange: (value: number | undefined) => void;
}

/** A numeric input; clearing it yields `undefined`. */
export function NumberField({
  id, label, value, changed, disabled, onChange,
}: NumberFieldProps) {
  return (
    <FieldShell
      id={id}
      label={label}
      changed={changed}
    >
      <Input
        id={id}
        type="number"
        step="any"
        className="tabular-nums"
        value={value ?? ""}
        disabled={disabled}
        onChange={(event) => {
          const raw = event.target.value;
          onChange(raw === "" ? undefined : Number(raw));
        }}
      />
    </FieldShell>
  );
}

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  options: SelectOption[];
  changed: boolean;
  disabled?: boolean;
  onChange: (value: string) => void;
}

export function SelectField({
  id, label, value, options, changed, disabled, onChange,
}: SelectFieldProps) {
  return (
    <FieldShell
      id={id}
      label={label}
      changed={changed}
    >
      <Select
        value={value}
        disabled={disabled}
        onValueChange={onChange}
      >
        <SelectTrigger
          id={id}
          className="w-full"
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
    </FieldShell>
  );
}
