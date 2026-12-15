import { ExternalLink, Link2 } from "lucide-react";

import { urlDomain } from "../-utils/format";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/**
 * A link icon for a transaction's URL (issue #3): the icon opens the URL in a new tab, and hovering
 * or focusing it shows a tooltip naming the domain, itself a new-tab link.
 */
export function TransactionUrlLink({
  url,
}: { url: string }) {
  const domain = urlDomain(url);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${domain} in a new tab`}
          className="
            inline-flex shrink-0 items-center text-muted-foreground
            hover:text-foreground
          "
        >
          <Link2
            className="size-4"
            aria-hidden
          />
        </a>
      </TooltipTrigger>
      <TooltipContent>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="
            inline-flex items-center gap-1 underline underline-offset-2
          "
        >
          {domain}
          <ExternalLink
            className="size-3"
            aria-hidden
          />
        </a>
      </TooltipContent>
    </Tooltip>
  );
}
