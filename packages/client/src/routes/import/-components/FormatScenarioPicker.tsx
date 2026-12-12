import type { MockFormatScenario } from "@/lib/mockData";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { MOCK_FORMAT_SCENARIOS } from "@/lib/mockData";

const SCENARIO_LABELS: Record<MockFormatScenario, string> = {
  a: "Format A",
  b: "Format B",
  none: "No corresponding format",
};

interface FormatScenarioPickerProps {
  value: MockFormatScenario | null;
  onChange: (scenario: MockFormatScenario) => void;
}

const isScenario = (value: string): value is MockFormatScenario =>
  (MOCK_FORMAT_SCENARIOS as readonly string[]).includes(value);

/**
 * Stand-in for CSV format detection (issue #15): pick which known format the upload "matches", or
 * none. Goes away once the file's columns are actually read and compared.
 */
export function FormatScenarioPicker({
  value,
  onChange,
}: FormatScenarioPickerProps) {
  return (
    <div className="space-y-2">
      <p
        id="format-scenario-label"
        className="text-sm font-medium"
      >
        Detected format
      </p>
      <p className="text-sm text-muted-foreground">
        Mocked: choose what detection would have found.
      </p>
      <ToggleGroup
        type="single"
        variant="outline"
        className="flex-wrap"
        aria-labelledby="format-scenario-label"
        value={value ?? ""}
        onValueChange={next => isScenario(next) && onChange(next)}
      >
        {MOCK_FORMAT_SCENARIOS.map(scenario => (
          <ToggleGroupItem
            key={scenario}
            value={scenario}
            className="px-3"
          >
            {SCENARIO_LABELS[scenario]}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
