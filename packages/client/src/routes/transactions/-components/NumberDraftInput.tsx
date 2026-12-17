import { useState } from "react";

import { Input } from "@/components/ui/input";
import { InputAddon, InputGroup } from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

/** Digits with at most one decimal point; anything else typed is ignored. */
const NUMBER_DRAFT = /^\d*\.?\d*$/;

/** A draft like `""` or `"."` holds no number yet. */
const parseDraft = (draft: string) =>
  /\d/.test(draft) ? Number(draft) : undefined;

interface NumberDraftInputProps {
  "id": string;
  "aria-label": string;
  "value": number | undefined;
  /** The unit shown inside the input: `%` after the number, `$` before it. */
  "unit": "%" | "$";
  "error"?: string;
  /** Id of the element showing `error`, for `aria-describedby`. */
  "errorId"?: string;
  "autoFocus"?: boolean;
  "className"?: string;
  "onChange": (value: number | undefined) => void;
  "onBlur"?: () => void;
}

/**
 * A non-negative number as a text input with a `%` or `$` unit. It keeps its own draft text so a
 * half-typed value such as `12.` isn't reformatted while typing; remount it (via `key`) to show a
 * value changed from outside.
 */
export function NumberDraftInput({
  value,
  unit,
  error,
  errorId,
  className,
  onChange,
  ...input
}: NumberDraftInputProps) {
  const [draft, setDraft] = useState(value === undefined ? "" : String(value));
  const isPrefix = unit === "$";
  return (
    <InputGroup className={className}>
      <Input
        {...input}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        inputMode="decimal"
        className={cn("tabular-nums", isPrefix ? "ps-6" : "pe-6")}
        value={draft}
        onChange={(event) => {
          const next = event.target.value.trim();
          if (!NUMBER_DRAFT.test(next)) return;
          setDraft(next);
          onChange(parseDraft(next));
        }}
      />
      <InputAddon
        align={isPrefix ? "inline-start" : "inline-end"}
        className={cn(
          "text-sm text-muted-foreground",
          isPrefix ? "ps-2" : "pe-2",
        )}
      >
        {unit}
      </InputAddon>
    </InputGroup>
  );
}
