import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import type { Opportunity } from "@/types/opportunity";

export function SourceLink({ opportunity, variant = "secondary", size = "default", className, label = "Open original conversation" }: {
  opportunity: Pick<Opportunity, "url" | "title" | "isDemoLink">;
  variant?: "secondary" | "outline" | "default";
  size?: "default" | "sm";
  className?: string;
  label?: string;
}) {
  return (
    <span className={cn("inline-flex flex-col items-start gap-1", className)}>
      <a
        href={opportunity.url}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(buttonVariants({ variant, size }), "w-full sm:w-auto")}
        aria-label={`${label}: ${opportunity.title} (opens Reddit in a new tab)`}
      >
        <ExternalLink aria-hidden />
        {label}
      </a>
      {opportunity.isDemoLink && <span className="text-[11px] text-muted-foreground">Demo source link</span>}
    </span>
  );
}
