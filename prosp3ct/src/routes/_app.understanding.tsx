import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeft, ArrowRight, Info, Loader2, Save, Target } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { PageHeader } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/feedback/EmptyState";
import { EditableList, EditableText, SectionCard } from "@/components/profile/Editable";
import { cn } from "@/lib/utils";
import { generateCustomerUnderstanding } from "@/services/businessAnalysisService";
import { generateSearchStrategy } from "@/services/searchStrategyService";
import { useWorkspace, workspace } from "@/services/workspaceStore";
import type { CustomerUnderstanding } from "@/types/business";
import { confidenceLabel } from "@/utils/scoring";

export const Route = createFileRoute("/_app/understanding")({
  head: () => ({
    meta: [
      { title: "Confirm what Prosp3ct understands — Prosp3ct" },
      { name: "description", content: "Review the customer profile, buyer language and search assumptions before searching." },
      { property: "og:title", content: "Confirm what Prosp3ct understands" },
      { property: "og:description", content: "Review and correct the generated customer understanding." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: UnderstandingPage,
});

function UnderstandingSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-live="polite">
      <p className="sr-only">Building customer understanding</p>
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-28 w-full" />
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
      </div>
    </div>
  );
}

function UnderstandingPage() {
  const { hydrated, profile, understanding } = useWorkspace();
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!hydrated || !profile || understanding) return;
    let cancelled = false;
    generateCustomerUnderstanding(profile)
      .then((u) => !cancelled && workspace.saveUnderstanding(u))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [hydrated, profile, understanding]);

  if (!hydrated) return <UnderstandingSkeleton />;
  if (!profile)
    return (
      <EmptyState icon={Target} title="No business profile yet" text="Describe your offer and customer first. Prosp3ct builds its understanding from your answers.">
        <Link to="/onboarding" className={buttonVariants()}>Build my search profile</Link>
      </EmptyState>
    );
  if (error)
    return (
      <EmptyState icon={AlertTriangle} title="We couldn’t build the customer understanding" text="Your profile is saved, so you can try again.">
        <Button onClick={() => { setError(false); workspace.saveProfile(profile); }}>Try again</Button>
      </EmptyState>
    );
  if (!understanding) return <UnderstandingSkeleton />;
  return <UnderstandingEditor initial={understanding} />;
}

type ListKey = "primaryProblems" | "desiredOutcomes" | "buyerLanguage" | "highIntentPhrases" | "alternatives" | "differentiationPoints" | "exclusionRules";

function UnderstandingEditor({ initial }: { initial: CustomerUnderstanding }) {
  const navigate = useNavigate();
  const { profile } = useWorkspace();
  const [u, setU] = useState<CustomerUnderstanding>(initial);
  const [editing, setEditing] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const toggle = (k: string) => setEditing((e) => (e === k ? null : k));
  const setList = (k: ListKey) => (items: string[]) => setU((p) => ({ ...p, [k]: items }));

  const enabledCommunities = u.recommendedSubreddits.filter((s) => s.enabled).length;
  const label = confidenceLabel(u.confidence);

  const save = () => {
    workspace.saveUnderstanding(u);
    toast.success("Profile saved");
  };

  const confirm = async () => {
    if (!profile) return;
    setConfirming(true);
    workspace.saveUnderstanding(u);
    try {
      const strategy = await generateSearchStrategy(u, profile);
      workspace.saveStrategy(strategy);
      void navigate({ to: "/searching" });
    } catch {
      toast.error("We couldn’t prepare the search. Your profile is saved, so you can try again.");
      setConfirming(false);
    }
  };

  const stats = [
    { label: "Problems identified", value: u.primaryProblems.length },
    { label: "Intent signals", value: u.highIntentPhrases.length },
    { label: "Recommended communities", value: enabledCommunities },
    { label: "Missing details", value: u.missingInformation.length },
  ];

  return (
    <div className="pb-28">
      <PageHeader
        title="Confirm what Prosp3ct understands"
        description="Review the customer profile, buyer language and search assumptions. Correct anything that would lead to irrelevant results."
      />

      {/* Summary */}
      <div className="mb-6 grid gap-3 rounded-2xl border border-border bg-card p-5 shadow-card md:grid-cols-[minmax(0,1.3fr)_repeat(4,minmax(0,1fr))]">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-semibold text-foreground">
              Profile confidence: <span className={label === "Strong" ? "text-success" : "text-warning"}>{label}</span>
            </p>
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-accent" aria-label="About profile confidence">
                  <Info className="size-4" aria-hidden />
                </button>
              </TooltipTrigger>
              <TooltipContent className="max-w-64">This measures how complete the search profile is. It does not predict sales outcomes.</TooltipContent>
            </Tooltip>
          </div>
          <p className="text-xs text-muted-foreground tabular">{u.confidence}/100 based on completeness and consistency.</p>
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-medium text-warning">Awaiting your confirmation</p>
        </div>
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl bg-surface px-3 py-2.5">
            <p className="text-2xl font-semibold tabular text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {u.missingInformation.length > 0 && (
        <div className="mb-6 rounded-2xl border border-warning/30 bg-warning-soft p-5" role="region" aria-labelledby="missing-title">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden />
            <div className="min-w-0 flex-1">
              <h2 id="missing-title" className="font-semibold text-foreground">Prosp3ct can search now, but these details may improve relevance.</h2>
              <ul className="mt-3 space-y-2">
                {u.missingInformation.map((m) => (
                  <li key={m.id} className="flex flex-col gap-2 rounded-xl bg-card p-3 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground">
                        {m.label}
                        <span className="ml-2 text-xs font-normal text-muted-foreground">{m.severity === "important" ? "Important" : "Useful"}</span>
                      </p>
                      <p className="text-[13px] text-muted-foreground">{m.reason}</p>
                    </div>
                    <div className="flex gap-2">
                      <Link to="/onboarding" className={buttonVariants({ variant: "outline", size: "sm" })}>Add information</Link>
                      <Button variant="ghost" size="sm" onClick={() => setU((p) => ({ ...p, missingInformation: p.missingInformation.filter((x) => x.id !== m.id) }))}>
                        Skip<span className="sr-only"> {m.label}</span>
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard id="business" title="Business summary" influence="Anchors what counts as a problem your offer can solve." editing={editing === "business"} onToggleEdit={() => toggle("business")} tone="info">
          <EditableText label="Business summary" value={u.businessSummary} editing={editing === "business"} onChange={(v) => setU((p) => ({ ...p, businessSummary: v }))} />
        </SectionCard>
        <SectionCard id="customer" title="Ideal customer" influence="Conversations from people outside this description score lower on customer fit." editing={editing === "customer"} onToggleEdit={() => toggle("customer")} tone="info">
          <EditableText label="Ideal customer" value={u.targetCustomerSummary} editing={editing === "customer"} onChange={(v) => setU((p) => ({ ...p, targetCustomerSummary: v }))} />
        </SectionCard>

        <SectionCard id="problems" title="Problems to detect" influence="Each problem becomes a set of natural-language queries." editing={editing === "problems"} onToggleEdit={() => toggle("problems")} className="lg:col-span-2">
          {editing === "problems" ? (
            <EditableList label="problem" items={u.primaryProblems} onChange={setList("primaryProblems")} editing />
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {u.primaryProblems.map((p, i) => (
                <li key={p} className="rounded-xl border border-border bg-surface p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-medium leading-relaxed text-foreground">{p}</p>
                    <span className={cn("shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium", i < 2 ? "bg-coral-soft text-primary" : "bg-muted text-muted-foreground")}>
                      {i < 2 ? "High relevance" : "Medium relevance"}
                    </span>
                  </div>
                  {u.buyerLanguage[i] && <p className="mt-2 text-[13px] text-muted-foreground">Likely phrasing: “{u.buyerLanguage[i]}”</p>}
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard id="outcomes" title="Outcomes customers want" influence="Helps recognise posts that describe the goal rather than the problem." editing={editing === "outcomes"} onToggleEdit={() => toggle("outcomes")}>
          <EditableList label="outcome" items={u.desiredOutcomes} onChange={setList("desiredOutcomes")} editing={editing === "outcomes"} />
        </SectionCard>
        <SectionCard id="language" title="Customer language" influence="How customers actually phrase the problem. Prosp3ct searches with these, not your marketing copy." editing={editing === "language"} onToggleEdit={() => toggle("language")}>
          <EditableList label="phrase" quote items={u.buyerLanguage} onChange={setList("buyerLanguage")} editing={editing === "language"} />
        </SectionCard>
        <SectionCard id="signals" title="High-intent signals" influence="Conversations with these signals receive higher commercial-intent scores." editing={editing === "signals"} onToggleEdit={() => toggle("signals")}>
          <EditableList label="signal" variant="chips" items={u.highIntentPhrases} onChange={setList("highIntentPhrases")} editing={editing === "signals"} />
          {editing !== "signals" && u.lowerIntentPhrases.length > 0 && (
            <p className="mt-3 text-[13px] text-muted-foreground">Treated as lower intent: {u.lowerIntentPhrases.join("; ").toLowerCase()}.</p>
          )}
        </SectionCard>
        <SectionCard id="alternatives" title="Alternatives and competitors" influence="Mentions of these suggest switching or comparison conversations." editing={editing === "alternatives"} onToggleEdit={() => toggle("alternatives")}>
          <EditableList label="alternative" variant="chips" items={u.alternatives} onChange={setList("alternatives")} editing={editing === "alternatives"} />
        </SectionCard>
        <SectionCard id="fit" title="Why this offer may fit" influence="Used to judge whether your offer genuinely answers the conversation." editing={editing === "fit"} onToggleEdit={() => toggle("fit")}>
          <EditableList label="reason" items={u.differentiationPoints} onChange={setList("differentiationPoints")} editing={editing === "fit"} />
        </SectionCard>
        <SectionCard id="exclusions" title="Exclusions" influence="Matching conversations are excluded and shown separately so you can verify them." editing={editing === "exclusions"} onToggleEdit={() => toggle("exclusions")}>
          <EditableList label="exclusion" items={u.exclusionRules} onChange={setList("exclusionRules")} editing={editing === "exclusions"} />
        </SectionCard>

        <SectionCard id="communities" title="Recommended communities" influence="Only enabled communities are searched. You can change this at any time." className="lg:col-span-2">
          <ul className="grid gap-3 md:grid-cols-2">
            {u.recommendedSubreddits.map((s, i) => (
              <li key={s.name} className={cn("rounded-xl border p-4 transition-colors", s.enabled ? "border-border bg-card" : "border-border bg-muted/60")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-foreground">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.audienceType} · {s.confidence} confidence</p>
                  </div>
                  <Switch
                    checked={s.enabled}
                    onCheckedChange={(v) => setU((p) => ({ ...p, recommendedSubreddits: p.recommendedSubreddits.map((x, j) => (j === i ? { ...x, enabled: v } : x)) }))}
                    aria-label={`Search ${s.name}`}
                  />
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{s.relevanceReason}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-start gap-2 rounded-lg bg-warning-soft px-3 py-2 text-[13px] text-foreground">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
            Community relevance does not automatically mean product promotion is allowed. Review current subreddit rules before participating.
          </p>
        </SectionCard>

        <SectionCard id="assumptions" title="Search assumptions" influence="Rules the agent applies when the evidence is ambiguous." editing={editing === "assumptions"} onToggleEdit={() => toggle("assumptions")} className="lg:col-span-2">
          <ul className="space-y-2">
            {u.searchAssumptions.map((a, i) => (
              <li key={a.id} className="rounded-xl bg-surface p-3.5">
                {editing === "assumptions" && a.editable ? (
                  <EditableText
                    label={`Assumption ${i + 1}`}
                    editing
                    value={a.statement}
                    onChange={(v) => setU((p) => ({ ...p, searchAssumptions: p.searchAssumptions.map((x, j) => (j === i ? { ...x, statement: v } : x)) }))}
                  />
                ) : (
                  <p className="text-sm font-medium text-foreground">{a.statement}</p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">{a.basis}</p>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      {/* Bottom action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/onboarding" className={buttonVariants({ variant: "ghost" })}>
            <ArrowLeft aria-hidden /> Back to form
          </Link>
          <Button variant="outline" onClick={save} disabled={confirming}>
            <Save aria-hidden /> Save profile
          </Button>
          <Button onClick={confirm} disabled={confirming || enabledCommunities === 0 && u.recommendedSubreddits.length > 0} className="ml-auto w-full sm:w-auto">
            {confirming ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {confirming ? "Preparing search" : "Confirm and find conversations"}
            {!confirming && <ArrowRight aria-hidden />}
          </Button>
        </div>
      </div>
    </div>
  );
}
