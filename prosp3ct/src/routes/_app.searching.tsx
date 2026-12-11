import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AlertTriangle, Check, Loader2, Search, Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { SEARCH_STAGES } from "@/services/mockAgent";
import { findRedditConversations } from "@/services/redditDiscoveryService";
import { scoreConversation } from "@/services/opportunityScoringService";
import { getWorkspace, useWorkspace, workspace } from "@/services/workspaceStore";

export const Route = createFileRoute("/_app/searching")({
  head: () => ({
    meta: [
      { title: "Finding conversations — Prosp3ct" },
      { name: "description", content: "Prosp3ct is matching Reddit discussions against your customer profile." },
      { property: "og:title", content: "Finding conversations — Prosp3ct" },
      { property: "og:description", content: "Staged, transparent conversation discovery." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SearchingPage,
});

const INSIGHTS = [
  "Looking beyond exact product keywords",
  "Checking recommendation and alternative signals",
  "Separating business problems from student and hobby contexts",
  "Comparing each discussion with your ideal customer",
  "Preparing evidence for the strongest matches",
];

function SearchingPage() {
  const { hydrated, strategy } = useWorkspace();
  if (!hydrated) return <Skeleton className="h-96 w-full" />;
  if (!strategy)
    return (
      <EmptyState icon={Search} title="Search not configured" text="Confirm your customer understanding first so Prosp3ct knows what to look for.">
        <Link to="/onboarding" className={buttonVariants()}>Build my search profile</Link>
      </EmptyState>
    );
  return <SearchRun />;
}

function SearchRun() {
  const navigate = useNavigate();
  const [stage, setStage] = useState(0);
  const [insight, setInsight] = useState(0);
  const [status, setStatus] = useState<"running" | "done" | "error">("running");
  const started = useRef(false);

  const run = useCallback(async () => {
    const { strategy, understanding } = getWorkspace();
    if (!strategy) return;
    setStatus("running");
    setStage(0);
    try {
      const raw = await findRedditConversations(strategy, setStage);
      const scored = (await Promise.all(raw.map((o) => scoreConversation(o, understanding)))).sort((a, b) => b.overallScore - a.overallScore);
      workspace.saveOpportunities(scored);
      setStatus("done");
      setTimeout(() => void navigate({ to: "/opportunities" }), 700);
    } catch {
      setStatus("error");
    }
  }, [navigate]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void run();
  }, [run]);

  useEffect(() => {
    if (status !== "running") return;
    const t = setInterval(() => setInsight((i) => (i + 1) % INSIGHTS.length), 1300);
    return () => clearInterval(t);
  }, [status]);

  if (status === "error")
    return (
      <EmptyState icon={AlertTriangle} title="We couldn’t complete the search" text="We couldn’t complete the search. Your profile is saved, so you can try again.">
        <Button onClick={() => void run()}>Try again</Button>
        <Link to="/search-profile" className={buttonVariants({ variant: "outline" })}>Review profile</Link>
      </EmptyState>
    );

  const pct = Math.round((Math.min(stage, SEARCH_STAGES.length) / SEARCH_STAGES.length) * 100);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-[28px] font-semibold tracking-tight text-foreground sm:text-[32px]">Finding conversations worth your attention</h1>
      <p className="measure mt-2 text-[15px] leading-relaxed text-muted-foreground">
        Prosp3ct is matching Reddit discussions against your customer profile, commercial signals and exclusions.
      </p>

      <div className="mt-8 rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6">
        <div className="mb-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Progress</span>
            <span className="tabular">{pct}%</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Search progress">
            <div className="h-full rounded-full bg-coral transition-[width] duration-500" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <ol className="space-y-1" aria-live="polite">
          {SEARCH_STAGES.map((label, i) => {
            const st = i < stage ? "complete" : i === stage ? "active" : "pending";
            return (
              <li key={label} className={cn("flex min-h-11 items-center gap-3 rounded-lg px-2 text-sm transition-colors", st === "active" && "bg-surface")}>
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-full border text-xs",
                    st === "complete" && "border-navy bg-navy text-navy-foreground",
                    st === "active" && "border-coral text-coral",
                    st === "pending" && "border-border text-muted-foreground",
                  )}
                  aria-hidden
                >
                  {st === "complete" ? <Check className="size-3.5" /> : st === "active" ? <Loader2 className="size-3.5 animate-spin" /> : i + 1}
                </span>
                <span className={cn("flex-1", st === "pending" ? "text-muted-foreground" : "font-medium text-foreground")}>{label}</span>
                <span className="text-xs text-muted-foreground">{st === "complete" ? "Complete" : st === "active" ? "In progress" : "Pending"}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="mt-4 flex items-start gap-3 rounded-2xl border border-info/20 bg-info-soft p-5">
        <Sparkles className="mt-0.5 size-4 shrink-0 text-info" aria-hidden />
        <div>
          <p className="text-xs font-medium text-info">Live analysis</p>
          <p key={insight} className="animate-rise mt-0.5 text-sm text-foreground" aria-live="polite">
            {status === "done" ? "Ranking complete. Opening your opportunities." : INSIGHTS[insight]}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-muted-foreground">Scores are decision support, not proof that someone will become a customer.</p>
        {status === "done" && (
          <Link to="/opportunities" className={buttonVariants()}>View opportunities</Link>
        )}
      </div>
    </div>
  );
}
