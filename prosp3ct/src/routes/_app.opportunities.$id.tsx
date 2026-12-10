import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeft, Bookmark, BookmarkCheck, CheckCircle2, Copy, Loader2, MessageSquareText, RefreshCw, SearchX, ShieldCheck, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ClassificationBadge, ConfidenceLabel, ScoreRing } from "@/components/feedback/Badges";
import { EmptyState } from "@/components/feedback/EmptyState";
import { HumanReviewPopover } from "@/components/feedback/HumanReview";
import { SourceLink } from "@/components/opportunities/SourceLink";
import { cn } from "@/lib/utils";
import { generateEngagementRecommendation, saveOpportunityStatus } from "@/services/engagementRecommendationService";
import { useWorkspace, withDecision, workspace } from "@/services/workspaceStore";
import type { OpportunityScore, SuggestedApproach } from "@/types/opportunity";
import { ACTIONS, CLASSIFICATION, STATUS_LABEL, signalShort } from "@/utils/labels";
import { SCORE_KEYS, SCORE_WEIGHTS } from "@/utils/scoring";
import { relativeTime, shortDate } from "@/utils/formatting";

export const Route = createFileRoute("/_app/opportunities/$id")({
  head: () => ({
    meta: [
      { title: "Opportunity analysis — Prosp3ct" },
      { name: "description", content: "Evidence, score breakdown and recommended next step for a Reddit conversation." },
      { property: "og:title", content: "Opportunity analysis — Prosp3ct" },
      { property: "og:description", content: "Why this conversation matches your customer profile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DetailPage,
});

const ROW_EXPLAIN: Record<keyof OpportunityScore, { row: string; evidenceLabels: string[] }> = {
  customerFit: { row: "Customer fit", evidenceLabels: ["Customer fit"] },
  problemSolutionFit: { row: "Problem fit", evidenceLabels: ["Problem fit", "Current alternative", "Alternative", "Requirements", "Constraint"] },
  intentStrength: { row: "Intent", evidenceLabels: ["Intent", "Budget", "Frustration"] },
  businessContext: { row: "Business context", evidenceLabels: ["Business context", "Urgency"] },
  recency: { row: "Recency", evidenceLabels: [] },
  engagementSuitability: { row: "Engagement suitability", evidenceLabels: ["Exclusion"] },
};

function strength(v: number, max: number) {
  const r = v / max;
  return r >= 0.8 ? "Strong" : r >= 0.55 ? "Moderate" : "Weak";
}

function DetailPage() {
  const { id } = Route.useParams();
  const { hydrated, opportunities, decisions, understanding } = useWorkspace();

  if (!hydrated)
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );

  const base = opportunities?.find((o) => o.id === id);
  if (!base)
    return (
      <EmptyState icon={SearchX} title="Conversation not found" text="This opportunity is not in your current results. It may belong to an earlier search.">
        <Link to="/opportunities" className={buttonVariants()}>Back to opportunities</Link>
      </EmptyState>
    );

  const o = withDecision(base, decisions);
  return <Detail key={o.id} o={o} understanding={understanding} />;
}

function Detail({ o, understanding }: { o: ReturnType<typeof withDecision>; understanding: ReturnType<typeof useWorkspace>["understanding"] }) {
  const [approach, setApproach] = useState<SuggestedApproach | null>(null);
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [draft, setDraft] = useState(o.decision?.draft ?? "");
  const [notes, setNotes] = useState(o.decision?.notes ?? "");
  const tone = CLASSIFICATION[o.classification].tone;
  const saved = o.status === "saved";

  useEffect(() => {
    // Mark as reviewing the first time a new opportunity is opened.
    if (o.status === "new") void saveOpportunityStatus(o.id, "reviewing");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const generate = async () => {
    setLoadingDraft(true);
    try {
      const a = await generateEngagementRecommendation(o, understanding);
      setApproach(a);
      setDraft(a.draft ?? "");
      workspace.updateDecision(o.id, { draft: a.draft ?? "" });
    } catch {
      toast.error("We couldn’t generate a draft. Try again.");
    } finally {
      setLoadingDraft(false);
    }
  };

  const setStatus = async (status: "saved" | "acted" | "dismissed" | "reviewing", msg: string) => {
    await saveOpportunityStatus(o.id, status);
    toast.success(msg);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(draft);
      toast.success("Draft copied");
    } catch {
      toast.error("Copy failed. Select the text and copy it manually.");
    }
  };

  const signalEvidence = o.evidence.filter((e) => ["Intent", "Urgency", "Budget", "Frustration", "Exclusion"].includes(e.label));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-2">
        <Link to="/opportunities" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          <ArrowLeft aria-hidden /> Back to opportunities
        </Link>
        <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground">Status: {STATUS_LABEL[o.status]}</span>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" onClick={() => setStatus(saved ? "reviewing" : "saved", saved ? "Removed from saved" : "Opportunity saved")} aria-pressed={saved}>
            {saved ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />} {saved ? "Saved" : "Save"}
          </Button>
        </div>
      </div>

      <header className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-7">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-5">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Reddit</span> · {o.subreddit} · <time dateTime={o.publishedAt}>{shortDate(o.publishedAt)} ({relativeTime(o.publishedAt)})</time> · {o.authorLabel}
            </p>
            <h1 className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-[30px]">{o.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <ClassificationBadge classification={o.classification} />
              <ConfidenceLabel confidence={o.confidence} />
            </div>
          </div>
          <ScoreRing score={o.overallScore} classification={o.classification} size="lg" />
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <SourceLink opportunity={o} variant="default" />
          <HumanReviewPopover />
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          {/* 1 */}
          <Section title="Conversation summary">
            <p className="text-[15px] leading-relaxed text-foreground">{o.customerFitSummary}</p>
            <blockquote className="mt-3 border-l-2 border-border pl-4 text-sm italic leading-relaxed text-muted-foreground">“{o.excerpt}”</blockquote>
            <p className="mt-3 text-sm"><span className="text-muted-foreground">Detected business situation: </span>{o.detectedProblem}</p>
            <p className="mt-2 text-xs text-muted-foreground">Prosp3ct does not infer the author’s company, job title or buying authority beyond what the post states.</p>
          </Section>

          {/* 2 */}
          <Section title="Why this matches">
            <div className="overflow-hidden rounded-xl border border-border">
              <table className="w-full text-sm">
                <caption className="sr-only">Evidence by scoring dimension</caption>
                <thead className="bg-surface text-left text-xs text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-3 py-2 font-medium">Dimension</th>
                    <th scope="col" className="px-3 py-2 font-medium">Score</th>
                    <th scope="col" className="hidden px-3 py-2 font-medium sm:table-cell">Evidence or profile connection</th>
                  </tr>
                </thead>
                <tbody>
                  {SCORE_KEYS.map((k) => {
                    const ev = o.evidence.find((e) => ROW_EXPLAIN[k].evidenceLabels.includes(e.label));
                    const fallback =
                      k === "recency"
                        ? `Posted ${relativeTime(o.publishedAt)}, within your configured window.`
                        : k === "engagementSuitability"
                          ? o.communityConsiderations[0] ?? o.actionReason
                          : "Not enough evidence in the post.";
                    return (
                      <tr key={k} className="border-t border-border align-top">
                        <th scope="row" className="px-3 py-3 text-left font-medium text-foreground">{ROW_EXPLAIN[k].row}</th>
                        <td className="px-3 py-3 tabular text-foreground">{o.score[k]}/{SCORE_WEIGHTS[k].max}</td>
                        <td className="col-span-2 hidden px-3 py-3 sm:table-cell">
                          <p className="text-foreground">{ev?.value ?? fallback}</p>
                          {ev?.sourceExcerpt && <p className="mt-0.5 text-xs italic text-muted-foreground">“{ev.sourceExcerpt}”</p>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <ul className="mt-3 space-y-2 sm:hidden">
              {o.evidence.map((e) => (
                <li key={e.value} className="rounded-lg bg-surface p-3 text-sm">
                  <span className="text-xs text-muted-foreground">{e.label}</span>
                  <p>{e.value}</p>
                </li>
              ))}
            </ul>
          </Section>

          {/* 3 */}
          <Section title="Score breakdown">
            <ul className="space-y-3">
              {SCORE_KEYS.map((k) => {
                const v = o.score[k];
                const max = SCORE_WEIGHTS[k].max;
                return (
                  <li key={k}>
                    <div className="flex justify-between text-sm">
                      <span className="text-foreground">{SCORE_WEIGHTS[k].label}</span>
                      <span className="tabular font-medium">{v}/{max}</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn("animate-grow-x h-full rounded-full", { strong: "bg-success", value: "bg-warning", research: "bg-info", excluded: "bg-excluded" }[tone])}
                        style={{ width: `${(v / max) * 100}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 flex items-baseline justify-between border-t border-border pt-3">
              <span className="font-semibold">Total</span>
              <span className="text-xl font-semibold tabular">{o.overallScore}/100</span>
            </div>
            <p className="mt-2 text-[13px] text-muted-foreground">This score represents relevance to the configured search profile. It does not confirm that the author is a qualified buyer.</p>
          </Section>

          {/* 4 */}
          <Section title="Detected signals">
            <ul className="space-y-2">
              <li className="rounded-xl border border-border p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">{signalShort(o.detectedIntent)}</p>
                  <span className="text-xs text-muted-foreground">Strength: {strength(o.score.intentStrength, 20)}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{o.actionReason}</p>
              </li>
              {signalEvidence.map((e) => (
                <li key={e.value} className="rounded-xl border border-border p-3.5">
                  <p className="text-sm font-medium">{e.label}</p>
                  <p className="text-sm text-foreground">{e.value}</p>
                  {e.sourceExcerpt && <p className="mt-0.5 text-xs italic text-muted-foreground">Evidence: “{e.sourceExcerpt}”</p>}
                </li>
              ))}
            </ul>
          </Section>

          {/* 7 */}
          {o.recommendedAction !== "ignore" && (
            <Section title="How could you contribute?">
              {!approach && !draft && (
                <div className="rounded-xl bg-surface p-4">
                  <p className="text-sm text-muted-foreground">Prosp3ct can suggest an objective, tone and talking points, and draft a reply you edit and post yourself.</p>
                  <Button className="mt-3" onClick={generate} disabled={loadingDraft}>
                    {loadingDraft ? <Loader2 className="animate-spin" aria-hidden /> : <MessageSquareText aria-hidden />}
                    {loadingDraft ? "Drafting a response" : "Generate a draft response"}
                  </Button>
                </div>
              )}
              {loadingDraft && (
                <div className="mt-3 space-y-2" aria-live="polite" aria-busy="true">
                  <p className="text-sm text-info">Reading the conversation and your profile…</p>
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-24 w-full" />
                </div>
              )}
              {approach && !loadingDraft && (
                <dl className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-info-soft p-3.5"><dt className="text-xs font-medium text-info">Objective</dt><dd className="mt-1 text-sm">{approach.objective}</dd></div>
                  <div className="rounded-xl bg-info-soft p-3.5"><dt className="text-xs font-medium text-info">Recommended tone</dt><dd className="mt-1 text-sm">{approach.tone}</dd></div>
                  <div className="rounded-xl bg-info-soft p-3.5 sm:col-span-2">
                    <dt className="text-xs font-medium text-info">Talking points</dt>
                    <dd><ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">{approach.talkingPoints.map((t) => <li key={t}>{t}</li>)}</ul></dd>
                  </div>
                  <div className="rounded-xl bg-info-soft p-3.5 sm:col-span-2">
                    <dt className="text-xs font-medium text-info">Disclosure</dt>
                    <dd className="mt-1 text-sm">{approach.disclosureNeeded ? "Required — state that you work on the product." : "Not mentioning the product; disclose if you do."}</dd>
                  </div>
                </dl>
              )}
              {draft && !loadingDraft && (
                <div className="mt-4">
                  <p className="mb-2 flex items-start gap-2 rounded-lg bg-warning-soft px-3 py-2 text-[13px] text-foreground">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
                    Review before using. Confirm the community rules and disclose your relationship with the product.
                  </p>
                  <label htmlFor="draft" className="text-sm font-medium">Draft response</label>
                  <Textarea id="draft" value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={() => workspace.updateDecision(o.id, { draft })} className="mt-1.5 min-h-[220px]" />
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button variant="secondary" onClick={copy}><Copy aria-hidden /> Copy</Button>
                    <Button variant="outline" onClick={() => document.getElementById("draft")?.focus()}>Edit</Button>
                    <Button variant="outline" onClick={generate}><RefreshCw aria-hidden /> Regenerate</Button>
                    <Button variant="ghost" onClick={() => setStatus("acted", "Marked as used")}><CheckCircle2 aria-hidden /> Mark as used</Button>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">Prosp3ct never posts or sends messages. You decide whether and how to respond on Reddit.</p>
                </div>
              )}
            </Section>
          )}
        </div>

        <aside className="space-y-6">
          {/* 5 */}
          <Section title="Recommended next step">
            <p className="font-medium text-foreground">{ACTIONS[o.recommendedAction]}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{o.actionReason}</p>
          </Section>

          {/* 6 */}
          <Section title="Risks and boundaries">
            <ul className="space-y-2 text-sm">
              {[...o.risks, ...o.communityConsiderations, "No evidence of buying authority."].map((r) => (
                <li key={r} className="flex gap-2"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />{r}</li>
              ))}
            </ul>
          </Section>

          {/* 8 */}
          <Section title="Your decision">
            <div className="grid gap-2">
              <Button variant={saved ? "secondary" : "outline"} onClick={() => setStatus("saved", "Opportunity saved")}><Bookmark aria-hidden /> Save opportunity</Button>
              <Button variant={o.status === "acted" ? "secondary" : "outline"} onClick={() => setStatus("acted", "Marked as acted")}><CheckCircle2 aria-hidden /> Mark as acted</Button>
              <Button variant={o.status === "dismissed" ? "secondary" : "ghost"} onClick={() => setStatus("dismissed", "Dismissed")}><XCircle aria-hidden /> Dismiss</Button>
            </div>
            <label htmlFor="notes" className="mt-4 block text-sm font-medium">What did you learn or do?</label>
            <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1.5" placeholder="Replied with a reminder template; author asked about tools." />
            <Button size="sm" variant="outline" className="mt-2" onClick={() => { workspace.updateDecision(o.id, { notes }); toast.success("Notes saved"); }}>Save notes</Button>
          </Section>
        </aside>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section data-density-card className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6">
      <h2 className="mb-3 text-[17px] font-semibold text-foreground">{title}</h2>
      {children}
    </section>
  );
}
