import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, Filter, MessagesSquare, Pencil, Search, SearchX } from "lucide-react";
import { useMemo, useState } from "react";
import { z } from "zod";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { PageHeader } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/feedback/EmptyState";
import { HumanReviewPopover } from "@/components/feedback/HumanReview";
import { ExcludedRow, OpportunityCard } from "@/components/opportunities/OpportunityCard";
import { cn } from "@/lib/utils";
import { useWorkspace, withDecision } from "@/services/workspaceStore";
import type { Opportunity } from "@/types/opportunity";
import { RECENCY, SIGNALS, STATUS_LABEL, signalShort } from "@/utils/labels";

const searchSchema = z.object({
  tab: z.string().default("all").catch("all"),
  sort: z.string().default("best").catch("best"),
  q: z.string().optional().catch(undefined),
  signal: z.string().optional().catch(undefined),
  subreddit: z.string().optional().catch(undefined),
  min: z.number().default(0).catch(0),
  status: z.string().optional().catch(undefined),
  age: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/_app/opportunities/")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Relevant Reddit conversations — Prosp3ct" },
      { name: "description", content: "Ranked by customer fit, intent, business context, recency and engagement suitability." },
      { property: "og:title", content: "Relevant Reddit conversations — Prosp3ct" },
      { property: "og:description", content: "Ranked, explained conversation opportunities." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OpportunitiesPage,
});

const TABS = [
  { value: "all", label: "All" },
  { value: "act-now", label: "Act now" },
  { value: "contribute-value", label: "Contribute value" },
  { value: "research", label: "Research" },
  { value: "exclude", label: "Excluded" },
] as const;

const SORTS = [
  { value: "best", label: "Best match" },
  { value: "intent", label: "Strongest intent" },
  { value: "recent", label: "Most recent" },
  { value: "fit", label: "Highest customer fit" },
];

function sortFn(sort: string) {
  return (a: Opportunity, b: Opportunity) => {
    if (sort === "intent") return b.score.intentStrength - a.score.intentStrength || b.overallScore - a.overallScore;
    if (sort === "recent") return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    if (sort === "fit") return b.score.customerFit - a.score.customerFit || b.overallScore - a.overallScore;
    return b.overallScore - a.overallScore;
  };
}

function OpportunitiesPage() {
  const { hydrated, profile, opportunities, decisions, profileChangedSinceSearch } = useWorkspace();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [excludedOpen, setExcludedOpen] = useState(false);

  const all = useMemo(() => (opportunities ?? []).map((o) => withDecision(o, decisions)), [opportunities, decisions]);

  const counts = useMemo(() => {
    const c = { "act-now": 0, "contribute-value": 0, research: 0, exclude: 0 };
    all.forEach((o) => (c[o.classification] += 1));
    return c;
  }, [all]);

  const subreddits = useMemo(() => Array.from(new Set(all.map((o) => o.subreddit))).sort(), [all]);

  const filtered = useMemo(() => {
    const q = search.q?.toLowerCase().trim();
    const maxAgeDays = RECENCY.find((r) => r.value === search.age)?.days;
    return all
      .filter((o) => (search.tab === "all" ? true : o.classification === search.tab))
      .filter((o) => (q ? `${o.title} ${o.excerpt} ${o.subreddit}`.toLowerCase().includes(q) : true))
      .filter((o) => (search.signal ? o.detectedIntent === search.signal : true))
      .filter((o) => (search.subreddit ? o.subreddit === search.subreddit : true))
      .filter((o) => o.overallScore >= Math.max(0, Math.min(100, search.min)))
      .filter((o) => (search.status ? o.status === search.status : true))
      .filter((o) => (maxAgeDays ? Date.now() - new Date(o.publishedAt).getTime() <= maxAgeDays * 86400_000 : true))
      .sort(sortFn(search.sort));
  }, [all, search]);

  if (!hydrated)
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-10 w-1/2" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}</div>
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-64" />)}
      </div>
    );

  if (!profile)
    return (
      <EmptyState icon={MessagesSquare} title="Set up your search profile first" text="Prosp3ct needs to understand what you sell and who needs it before it can find relevant conversations.">
        <Link to="/onboarding" className={buttonVariants()}>Build my search profile</Link>
      </EmptyState>
    );

  if (!opportunities)
    return (
      <EmptyState icon={Search} title="No search has run yet" text="Your profile is ready. Confirm the customer understanding and Prosp3ct will look for relevant conversations.">
        <Link to="/understanding" className={buttonVariants()}>Start the search</Link>
      </EmptyState>
    );

  const set = (patch: Partial<z.infer<typeof searchSchema>>) => navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true });
  const clearFilters = () => navigate({ to: ".", search: { tab: search.tab, sort: search.sort, min: 0 }, replace: true });
  const hasFilters = !!(search.q || search.signal || search.subreddit || search.min || search.status || search.age);

  const showExcludedSeparately = search.tab === "all";
  const main = showExcludedSeparately ? filtered.filter((o) => o.classification !== "exclude") : filtered;
  const excluded = showExcludedSeparately ? filtered.filter((o) => o.classification === "exclude") : [];
  const strongCount = counts["act-now"];

  const filterControls = (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <FilterSelect label="Detected signal" value={search.signal} onChange={(v) => set({ signal: v })} options={[...SIGNALS.map((s) => ({ value: s.value, label: s.short })), { value: "research", label: signalShort("research") }]} />
      <FilterSelect label="Subreddit" value={search.subreddit} onChange={(v) => set({ subreddit: v })} options={subreddits.map((s) => ({ value: s, label: s }))} />
      <FilterSelect label="Minimum score" value={search.min ? String(search.min) : undefined} onChange={(v) => set({ min: v ? Number(v) : 0 })} options={[40, 60, 70, 80, 90].map((n) => ({ value: String(n), label: `${n}+` }))} />
      <FilterSelect label="Recency" value={search.age} onChange={(v) => set({ age: v })} options={RECENCY.map((r) => ({ value: r.value, label: r.label }))} />
      <FilterSelect label="Status" value={search.status} onChange={(v) => set({ status: v })} options={Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label }))} />
    </div>
  );

  return (
    <div>
      <PageHeader
        title="Relevant Reddit conversations"
        description="Ranked by customer fit, intent, business context, recency and engagement suitability."
        actions={<HumanReviewPopover />}
      />

      {profileChangedSinceSearch && (
        <div className="mb-4 flex flex-col gap-2 rounded-xl border border-warning/30 bg-warning-soft p-4 text-sm sm:flex-row sm:items-center">
          <p className="flex-1 text-foreground">Your profile changed since this search. Rankings may change when you search again; current results are kept.</p>
          <Link to="/understanding" className={buttonVariants({ variant: "outline", size: "sm" })}>Search again</Link>
        </div>
      )}

      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { k: "act-now", label: "Strong opportunities", c: counts["act-now"], tone: "text-success" },
          { k: "contribute-value", label: "Value-first conversations", c: counts["contribute-value"], tone: "text-warning" },
          { k: "research", label: "Research insights", c: counts.research, tone: "text-info" },
          { k: "exclude", label: "Excluded as noise", c: counts.exclude, tone: "text-excluded" },
        ].map((s) => (
          <button
            key={s.k}
            type="button"
            onClick={() => set({ tab: s.k })}
            className={cn("rounded-xl border bg-card p-4 text-left shadow-card transition-colors hover:border-input", search.tab === s.k ? "border-navy" : "border-border")}
            aria-pressed={search.tab === s.k}
          >
            <p className={cn("text-2xl font-semibold tabular", s.tone)}>{s.c}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </button>
        ))}
      </div>

      <div className="mb-5 flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 text-sm md:flex-row md:items-center">
        <dl className="grid min-w-0 flex-1 gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-4">
          <div className="min-w-0"><dt className="text-xs text-muted-foreground">Offer</dt><dd className="truncate font-medium">{profile.offerName}</dd></div>
          <div className="min-w-0"><dt className="text-xs text-muted-foreground">Ideal customer</dt><dd className="truncate font-medium">{profile.customerTypes.join(", ")}</dd></div>
          <div className="min-w-0"><dt className="text-xs text-muted-foreground">Region · recency</dt><dd className="truncate font-medium">{profile.regions.join(", ")} · {RECENCY.find((r) => r.value === profile.recency)?.label}</dd></div>
          <div className="min-w-0"><dt className="text-xs text-muted-foreground">Signals</dt><dd className="truncate font-medium">{profile.valuableSignals.length} selected</dd></div>
        </dl>
        <Link to="/search-profile" className={buttonVariants({ variant: "outline", size: "sm" })}>
          <Pencil aria-hidden /> Edit search profile
        </Link>
      </div>

      {/* Tabs + search + sort */}
      <div className="mb-4 space-y-3">
        <div role="tablist" aria-label="Classification" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
          {TABS.map((t) => (
            <button
              key={t.value}
              role="tab"
              aria-selected={search.tab === t.value}
              onClick={() => set({ tab: t.value })}
              className={cn(
                "min-h-10 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors",
                search.tab === t.value ? "border-navy bg-navy text-navy-foreground" : "border-border bg-card text-foreground hover:border-input",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input value={search.q ?? ""} onChange={(e) => set({ q: e.target.value || undefined })} placeholder="Search within results" aria-label="Search within results" className="pl-9" />
          </div>
          <div className="flex gap-2">
            <Select value={search.sort} onValueChange={(v) => set({ sort: v })}>
              <SelectTrigger className="h-11 w-full rounded-lg bg-card sm:w-48" aria-label="Sort by">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORTS.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="lg:hidden">
                  <Filter aria-hidden /> Filters{hasFilters ? " •" : ""}
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
                <SheetHeader className="p-0 pb-4 text-left"><SheetTitle>Filters</SheetTitle></SheetHeader>
                {filterControls}
                {hasFilters && <Button variant="ghost" className="mt-4" onClick={clearFilters}>Clear filters</Button>}
              </SheetContent>
            </Sheet>
          </div>
        </div>
        <div className="hidden lg:block">{filterControls}</div>
        {hasFilters && (
          <Button variant="link" className="hidden h-auto p-0 lg:inline-flex" onClick={clearFilters}>Clear filters</Button>
        )}
      </div>

      <p className="sr-only" aria-live="polite">{filtered.length} conversations shown</p>

      {strongCount === 0 && search.tab === "all" && !hasFilters && (
        <div className="mb-4">
          <EmptyState icon={SearchX} title="No strong opportunities found yet" text="Prosp3ct excluded weak matches rather than presenting unrelated conversations as leads.">
            <Link to="/onboarding" className={buttonVariants({ variant: "outline", size: "sm" })}>Expand the date range</Link>
            <Link to="/understanding" className={buttonVariants({ variant: "outline", size: "sm" })}>Review customer language</Link>
            <Link to="/understanding" className={buttonVariants({ variant: "outline", size: "sm" })}>Add communities</Link>
            <Link to="/onboarding" className={buttonVariants({ variant: "outline", size: "sm" })}>Adjust opportunity signals</Link>
          </EmptyState>
        </div>
      )}

      {main.length === 0 && excluded.length === 0 ? (
        <EmptyState icon={SearchX} title="No strong matches were found" text="No strong matches were found. Prosp3ct excluded weak results rather than presenting irrelevant conversations.">
          {hasFilters && <Button variant="outline" onClick={clearFilters}>Clear filters</Button>}
        </EmptyState>
      ) : (
        <div className="space-y-4">
          {search.tab === "exclude" && (
            <p className="rounded-xl bg-muted px-4 py-3 text-sm text-foreground">Reviewing exclusions helps verify that the agent is not simply matching keywords.</p>
          )}
          {main.map((o) => <OpportunityCard key={o.id} o={o} />)}
        </div>
      )}

      {showExcludedSeparately && excluded.length > 0 && (
        <Collapsible open={excludedOpen} onOpenChange={setExcludedOpen} className="mt-8 rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <CollapsibleTrigger className="flex min-h-11 w-full items-center justify-between gap-3 text-left">
            <span>
              <span className="block font-semibold text-foreground">{excluded.length} conversations excluded</span>
              <span className="block text-[13px] text-muted-foreground">Reviewing exclusions helps verify that the agent is not simply matching keywords.</span>
            </span>
            <ChevronDown className={cn("size-5 shrink-0 text-muted-foreground transition-transform", excludedOpen && "rotate-180")} aria-hidden />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="mt-4 space-y-2">{excluded.map((o) => <ExcludedRow key={o.id} o={o} />)}</ul>
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  );
}

function FilterSelect({ label, value, onChange, options }: { label: string; value: string | undefined; onChange: (v: string | undefined) => void; options: { value: string; label: string }[] }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <Select value={value ?? "__any"} onValueChange={(v) => onChange(v === "__any" ? undefined : v)}>
        <SelectTrigger className="h-11 w-full rounded-lg bg-card" aria-label={label}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__any">Any</SelectItem>
          {options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </label>
  );
}
