import { Link } from "@tanstack/react-router";
import { AlertTriangle, Bookmark, BookmarkCheck, ExternalLink, ThumbsDown } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ClassificationBadge, ConfidenceLabel, ScoreRing } from "@/components/feedback/Badges";
import { SourceLink } from "./SourceLink";
import { NotRelevantDialog } from "./NotRelevantDialog";
import { saveOpportunityStatus } from "@/services/engagementRecommendationService";
import type { Opportunity } from "@/types/opportunity";
import { ACTIONS, CLASSIFICATION, STATUS_LABEL, signalShort } from "@/utils/labels";
import { relativeTime } from "@/utils/formatting";

const ACCENT = {
  strong: "before:bg-success",
  value: "before:bg-warning",
  research: "before:bg-info",
  excluded: "before:bg-excluded",
} as const;

export function OpportunityCard({ o }: { o: Opportunity }) {
  const [dialog, setDialog] = useState(false);
  const tone = CLASSIFICATION[o.classification].tone;
  const saved = o.status === "saved";

  const toggleSave = async () => {
    await saveOpportunityStatus(o.id, saved ? "new" : "saved");
    toast.success(saved ? "Removed from saved" : "Opportunity saved");
  };

  return (
    <article
      data-density-card
      aria-labelledby={`opp-${o.id}`}
      className={cn(
        "animate-rise relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-card before:absolute before:inset-y-0 before:left-0 before:w-1 sm:p-6",
        ACCENT[tone],
        o.status === "dismissed" && "opacity-70",
      )}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Reddit</span>
            <span aria-hidden>·</span>
            <span>{o.subreddit}</span>
            <span aria-hidden>·</span>
            <time dateTime={o.publishedAt}>{relativeTime(o.publishedAt)}</time>
            <a href={o.url} target="_blank" rel="noopener noreferrer" className="grid size-8 place-items-center rounded-md hover:bg-accent hover:text-foreground" aria-label={`Open original Reddit conversation: ${o.title}`}>
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
            {o.status !== "new" && <span className="rounded-md bg-muted px-1.5 py-0.5 font-medium text-foreground">{STATUS_LABEL[o.status]}</span>}
          </div>
          <h3 id={`opp-${o.id}`} className="mt-1.5 line-clamp-2 text-[17px] font-semibold leading-snug text-foreground">
            <Link to="/opportunities/$id" params={{ id: o.id }} className="hover:underline underline-offset-4">{o.title}</Link>
          </h3>
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{o.excerpt}</p>
        </div>
        <div className="flex flex-col items-end gap-1.5 text-right">
          <ScoreRing score={o.overallScore} classification={o.classification} />
          <ConfidenceLabel confidence={o.confidence} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <ClassificationBadge classification={o.classification} />
        <span className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-xs font-medium text-foreground">
          Signal: {signalShort(o.detectedIntent)}
        </span>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div>
          <p className="text-xs font-medium text-muted-foreground">Why it matches</p>
          <ul className="mt-1.5 space-y-1">
            {o.evidence.slice(0, 4).map((e) => (
              <li key={e.value} className="flex gap-2 text-sm text-foreground">
                <span className="mt-2 size-1 shrink-0 rounded-full bg-coral" aria-hidden />
                {e.value}
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-3">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Detected business problem</p>
            <p className="mt-1 text-sm text-foreground">{o.detectedProblem}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Recommended next step</p>
            <p className="mt-1 text-sm font-medium text-foreground">{ACTIONS[o.recommendedAction]}</p>
          </div>
          {o.risks.length > 0 && (
            <p className="flex items-start gap-1.5 text-[13px] text-warning">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <span>{o.risks.join(" ")}</span>
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:flex-wrap sm:items-start">
        <SourceLink opportunity={o} variant="secondary" />
        <Link to="/opportunities/$id" params={{ id: o.id }} className={cn(buttonVariants({ variant: "outline" }), "w-full sm:w-auto")}>
          Review analysis
        </Link>
        <div className="flex gap-2 sm:ml-auto">
          <Button variant="ghost" onClick={toggleSave} aria-pressed={saved} className="flex-1 sm:flex-none">
            {saved ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />}
            {saved ? "Saved" : "Save"}
          </Button>
          {o.status !== "dismissed" && (
            <Button variant="ghost" onClick={() => setDialog(true)} className="flex-1 sm:flex-none">
              <ThumbsDown aria-hidden /> Not relevant
            </Button>
          )}
        </div>
      </div>
      <NotRelevantDialog opportunityId={o.id} title={o.title} open={dialog} onOpenChange={setDialog} />
    </article>
  );
}

export function ExcludedRow({ o }: { o: Opportunity }) {
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center">
      <ScoreRing score={o.overallScore} classification={o.classification} size="sm" />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">{o.title}</p>
        <p className="text-xs text-muted-foreground">{o.subreddit} · {relativeTime(o.publishedAt)}</p>
        <p className="mt-1 text-[13px] text-foreground"><span className="text-muted-foreground">Excluded because: </span>{o.customerFitSummary}</p>
      </div>
      <div className="col-span-2 flex gap-2 sm:col-span-1">
        <Link to="/opportunities/$id" params={{ id: o.id }} className={buttonVariants({ variant: "ghost", size: "sm" })}>Details</Link>
        <a href={o.url} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline", size: "sm" })} aria-label={`Open original Reddit conversation: ${o.title}`}>
          <ExternalLink aria-hidden /> Original
        </a>
      </div>
    </li>
  );
}
