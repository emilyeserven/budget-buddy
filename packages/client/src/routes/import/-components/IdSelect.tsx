import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface IdSelectProps {
  id: string;
  label: string;
  value: string | undefined;
  placeholder: string;
  options: { id: string;
    name: string; }[];
  onChange: (value: string) => void;
}

/** A labelled, required pick of one record (an account, an institution…) by id. */
export function IdSelect({
  id, label, value, placeholder, options, onChange,
}: IdSelectProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Select
        value={value}
        onValueChange={onChange}
      >
        <SelectTrigger
          id={id}
          className="w-full"
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map(option => (
            <SelectItem
              key={option.id}
              value={option.id}
            >
              {option.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
