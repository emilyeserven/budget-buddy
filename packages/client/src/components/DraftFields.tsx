import type { SelectOption } from "@/lib/selectOptions";
import type { HTMLInputTypeAttribute, ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

/**
 * Labelled form fields for draft-then-Save editors (the edit-entity dialog, the transaction drawer):
 * a field holding an unsaved edit is shaded until it's saved or reverted.
 */

interface BaseFieldProps {
  id: string;
  label: string;
  /** Shades the field (and sets `data-changed`) while it holds an unsaved edit. */
  changed: boolean;
  /** Validation message shown under the field; marks the control `aria-invalid`. */
  error?: string;
}

/** The props every control gets: its id plus the error wiring. */
function controlProps(id: string, error: string | undefined) {
  return {
    "id": id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  };
}

function FieldShell({
  id, label, changed, error, children,
}: BaseFieldProps & { children: ReactNode }) {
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
      {error && (
        <p
          id={`${id}-error`}
          className="text-sm text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}

interface TextFieldProps extends BaseFieldProps {
  value: string;
  /** The input's `type`, e.g. `"url"`. */
  type?: HTMLInputTypeAttribute;
  onChange: (value: string) => void;
  onBlur?: () => void;
}

export function TextField({
  value, type, onChange, onBlur, ...shell
}: TextFieldProps) {
  return (
    <FieldShell {...shell}>
      <Input
        {...controlProps(shell.id, shell.error)}
        type={type}
        value={value}
        onChange={event => onChange(event.target.value)}
        onBlur={onBlur}
      />
    </FieldShell>
  );
}

export function TextareaField({
  value, onChange, onBlur, ...shell
}: Omit<TextFieldProps, "type">) {
  return (
    <FieldShell {...shell}>
      <Textarea
        {...controlProps(shell.id, shell.error)}
        value={value}
        onChange={event => onChange(event.target.value)}
        onBlur={onBlur}
      />
    </FieldShell>
  );
}

interface NumberFieldProps extends BaseFieldProps {
  value: number | undefined;
  disabled?: boolean;
  onChange: (value: number | undefined) => void;
  onBlur?: () => void;
}

/** A numeric input; clearing it yields `undefined`. */
export function NumberField({
  value, disabled, onChange, onBlur, ...shell
}: NumberFieldProps) {
  return (
    <FieldShell {...shell}>
      <Input
        {...controlProps(shell.id, shell.error)}
        type="number"
        step="any"
        className="tabular-nums"
        value={value ?? ""}
        disabled={disabled}
        onChange={(event) => {
          const raw = event.target.value;
          onChange(raw === "" ? undefined : Number(raw));
        }}
        onBlur={onBlur}
      />
    </FieldShell>
  );
}

interface SelectFieldProps extends BaseFieldProps {
  value: string;
  options: SelectOption[];
  disabled?: boolean;
  onChange: (value: string) => void;
}

export function SelectField({
  value, options, disabled, onChange, ...shell
}: SelectFieldProps) {
  return (
    <FieldShell {...shell}>
      <Select
        value={value}
        disabled={disabled}
        onValueChange={onChange}
      >
        <SelectTrigger
          {...controlProps(shell.id, shell.error)}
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
