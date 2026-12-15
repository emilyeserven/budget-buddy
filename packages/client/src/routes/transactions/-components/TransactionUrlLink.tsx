import { urlDomain } from "../-utils/format";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/**
 * A transaction's URL (issue #3) shown as its domain, linking to the full URL in a new tab; hovering
 * or focusing it shows the full URL in a tooltip.
 */
export function TransactionUrlLink({
  url,
}: { url: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline underline-offset-4"
        >
          {urlDomain(url)}
        </a>
      </TooltipTrigger>
      <TooltipContent className="max-w-sm break-all">{url}</TooltipContent>
    </Tooltip>
  );
}
