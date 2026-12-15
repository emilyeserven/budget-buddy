import type { SelectOption } from "@/lib/selectOptions";

import { useState } from "react";

import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";

import { FieldShell } from "@/components/DraftFields";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { controlProps } from "@/lib/fieldControlProps";
import { matchLabel } from "@/lib/matchLabel";
import { NONE_OPTION } from "@/lib/selectOptions";
import { cn } from "@/lib/utils";

export interface ComboboxGroup {
  heading: string;
  options: SelectOption[];
}

interface ComboboxFieldProps {
  id: string;
  label: string;
  /** The picked option's value, or `NONE_VALUE`. */
  value: string;
  /** Option groups, listed in order under their headings, after a leading "None" item. */
  groups: ComboboxGroup[];
  /** Shades the field while it holds an unsaved edit. */
  changed: boolean;
  error?: string;
  onChange: (value: string) => void;
}

/**
 * A labelled, searchable single-select for the draft-then-Save editors: a trigger showing the picked
 * label that opens grouped options. Picking an option (or "None") closes the list.
 */
export function ComboboxField({
  value, groups, onChange, ...shell
}: ComboboxFieldProps) {
  const [open, setOpen] = useState(false);
  const options = [NONE_OPTION, ...groups.flatMap(group => group.options)];
  const selectedLabel = options.find(option => option.value === value)?.label ?? NONE_OPTION.label;
  const pick = (next: string) => {
    onChange(next);
    setOpen(false);
  };

  return (
    <FieldShell {...shell}>
      <Popover
        open={open}
        onOpenChange={setOpen}
      >
        <PopoverTrigger asChild>
          <Button
            {...controlProps(shell.id, shell.error)}
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between font-normal"
          >
            {selectedLabel}
            <ChevronsUpDownIcon className="opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-(--radix-popover-trigger-width) p-0"
          align="start"
        >
          <Command filter={matchLabel}>
            <CommandInput placeholder={`Search ${shell.label.toLowerCase()}…`} />
            <CommandList>
              <CommandEmpty>No matches.</CommandEmpty>
              <CommandGroup>
                <ComboboxItem
                  option={NONE_OPTION}
                  selected={value === NONE_OPTION.value}
                  onSelect={pick}
                />
              </CommandGroup>
              {groups.map(group => (
                <CommandGroup
                  key={group.heading}
                  heading={group.heading}
                >
                  {group.options.map(option => (
                    <ComboboxItem
                      key={option.value}
                      option={option}
                      selected={value === option.value}
                      onSelect={pick}
                    />
                  ))}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </FieldShell>
  );
}

function ComboboxItem({
  option, selected, onSelect,
}: { option: SelectOption;
  selected: boolean;
  onSelect: (value: string) => void; }) {
  return (
    <CommandItem
      // Ids keep same-named options distinct; `matchLabel` searches only the label.
      value={option.value}
      keywords={[option.label]}
      aria-checked={selected}
      onSelect={() => onSelect(option.value)}
    >
      <CheckIcon className={cn(!selected && "invisible")} />
      {option.label}
    </CommandItem>
  );
}
