import type { FilterOption } from "@/lib/filterOptions";

import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";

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
import { cn } from "@/lib/utils";

interface MultiSelectComboboxProps {
  /** Names the filter; the trigger reads "Label" or "Label (n)" once values are picked. */
  label: string;
  options: FilterOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
}

/**
 * A searchable multi-select: a trigger button opening a checklist of options. Picking an option
 * toggles it and keeps the list open so several can be picked in a row.
 */
export function MultiSelectCombobox({
  label, options, selected, onChange,
}: MultiSelectComboboxProps) {
  const toggle = (value: string) =>
    onChange(selected.includes(value) ? selected.filter(entry => entry !== value) : [...selected, value]);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          role="combobox"
          // A combobox isn't named by its content, so name it explicitly (count included).
          aria-label={selected.length > 0 ? `${label} filter, ${selected.length} selected` : `${label} filter`}
        >
          {selected.length > 0 ? `${label} (${selected.length})` : label}
          <ChevronsUpDownIcon className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-60 p-0"
        align="start"
      >
        <Command>
          <CommandInput placeholder={`Search ${label.toLowerCase()}…`} />
          <CommandList>
            <CommandEmpty>No matches.</CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const isSelected = selected.includes(option.value);
                return (
                  <CommandItem
                    key={option.value}
                    // cmdk searches `value` + `keywords`; ids keep same-named options distinct.
                    value={option.value}
                    keywords={[option.label]}
                    data-checked={isSelected || undefined}
                    onSelect={() => toggle(option.value)}
                  >
                    <CheckIcon className={cn(!isSelected && "invisible")} />
                    {option.label}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
