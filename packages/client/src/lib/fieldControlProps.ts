/** The props every draft-editor control gets (`components/DraftFields`): its id plus the error wiring. */
export function controlProps(id: string, error: string | undefined) {
  return {
    "id": id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  };
}
