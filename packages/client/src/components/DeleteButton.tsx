import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

interface DeleteButtonProps {
  /** What is being deleted, for the accessible label ("Delete <name>"). */
  name: string;
  onDelete: () => void;
  disabled?: boolean;
}

/** The trash-can button at the end of a table row. */
export function DeleteButton({
  name, onDelete, disabled,
}: DeleteButtonProps) {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={`Delete ${name}`}
      disabled={disabled}
      onClick={onDelete}
    >
      <Trash2 />
    </Button>
  );
}
