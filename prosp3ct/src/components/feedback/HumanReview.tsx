import { Info } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function HumanReviewPopover() {
  return (
    <Popover>
      <PopoverTrigger className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
        <Info className="size-4" aria-hidden />
        Why human review matters
      </PopoverTrigger>
      <PopoverContent className="w-80 text-sm leading-relaxed">
        Relevance, intent and social context cannot always be verified automatically. Review the discussion and current community rules before responding.
      </PopoverContent>
    </Popover>
  );
}
