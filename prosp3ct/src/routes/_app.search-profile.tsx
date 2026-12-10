import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronDown, Loader2, Pencil, RefreshCw, Target } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/feedback/EmptyState";
import { Chip } from "@/components/feedback/Badges";
import { generateSearchStrategy } from "@/services/searchStrategyService";
import { useWorkspace, workspace } from "@/services/workspaceStore";
import { CONVERSIONS, OFFER_TYPES, SIGNALS } from "@/utils/labels";

export const Route = createFileRoute("/_app/search-profile")({
  head: () => ({
    meta: [
      { title: "Customer and search profile — Prosp3ct" },
      { name: "description", content: "Your confirmed customer understanding and search strategy." },
      { property: "og:title", content: "Customer and search profile — Prosp3ct" },
      { property: "og:description", content: "Reusable customer and search profile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

function Block({ title, children, edit }: { title: string; children: React.ReactNode; edit: "/onboarding" | "/understanding" }) {
  return (
    <section data-density-card className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-semibold">{title}</h2>
        <Link to={edit} className={buttonVariants({ variant: "ghost", size: "sm" })}><Pencil aria-hidden /> Edit<span className="sr-only"> {title}</span></Link>
      </div>
      <div className="text-sm leading-relaxed">{children}</div>
    </section>
  );
}

const Chips = ({ items }: { items: string[] }) => <div className="flex flex-wrap gap-1.5">{items.length ? items.map((i) => <Chip key={i}>{i}</Chip>) : <span className="text-muted-foreground">None</span>}</div>;
const List = ({ items }: { items: string[] }) => <ul className="list-disc space-y-1 pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul>;

function ProfilePage() {
  const { hydrated, profile, understanding, strategy, opportunities } = useWorkspace();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  if (!hydrated) return <Skeleton className="h-96 w-full" />;
  if (!profile || !understanding)
    return (
      <EmptyState icon={Target} title="No confirmed profile yet" text="Complete onboarding and confirm the customer understanding to see your reusable profile here.">
        <Link to="/onboarding" className={buttonVariants()}>Build my search profile</Link>
      </EmptyState>
    );

  const update = async () => {
    setBusy(true);
    const s = await generateSearchStrategy(understanding, profile);
    workspace.saveStrategy(s);
    setBusy(false);
    toast.success("Search profile updated");
  };

  return (
    <div>
      <PageHeader
        title="Customer and search profile"
        description="The confirmed understanding Prosp3ct uses for every search."
        actions={<Button onClick={() => navigate({ to: "/searching" })} disabled={!strategy}>Run search again</Button>}
      />
      {opportunities && (
        <p className="mb-4 rounded-xl bg-warning-soft px-4 py-3 text-sm">Editing the profile may change opportunity rankings. Existing results are kept until you search again.</p>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <Block title="Offer" edit="/onboarding">
          <p className="font-medium">{profile.offerName}{profile.companyName ? ` · ${profile.companyName}` : ""}</p>
          <p className="text-muted-foreground">{OFFER_TYPES.find((o) => o.value === profile.offerType)?.label} · Next step: {CONVERSIONS.find((c) => c.value === profile.desiredConversion)?.label} · {profile.priceRange}</p>
          <p className="mt-2">{profile.offerDescription}</p>
        </Block>
        <Block title="Ideal customer" edit="/understanding"><p>{understanding.targetCustomerSummary}</p><div className="mt-2"><Chips items={profile.customerTypes} /></div></Block>
        <Block title="Problems" edit="/understanding"><List items={understanding.primaryProblems} /></Block>
        <Block title="Desired outcomes" edit="/understanding"><List items={understanding.desiredOutcomes} /></Block>
        <Block title="Customer language" edit="/understanding"><List items={understanding.buyerLanguage.map((b) => `“${b}”`)} /></Block>
        <Block title="Intent signals" edit="/onboarding"><Chips items={profile.valuableSignals.map((s) => SIGNALS.find((x) => x.value === s)?.short ?? s)} /></Block>
        <Block title="Alternatives" edit="/understanding"><Chips items={understanding.alternatives} /></Block>
        <Block title="Differentiators" edit="/understanding"><List items={understanding.differentiationPoints} /></Block>
        <Block title="Regions and languages" edit="/onboarding"><Chips items={[...profile.regions, ...profile.languages]} /></Block>
        <Block title="Communities" edit="/understanding"><Chips items={understanding.recommendedSubreddits.filter((s) => s.enabled).map((s) => s.name)} /></Block>
        <Block title="Exclusions" edit="/understanding"><List items={understanding.exclusionRules} /></Block>
      </div>

      <Collapsible className="mt-6 rounded-2xl border border-border bg-surface p-5">
        <CollapsibleTrigger className="flex min-h-11 w-full items-center justify-between text-left font-semibold [&[data-state=open]>svg]:rotate-180">
          Search strategy (advanced)
          <ChevronDown className="size-5 transition-transform" aria-hidden />
        </CollapsibleTrigger>
        <CollapsibleContent>
          {strategy ? (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {([
                ["Problem queries", strategy.problemQueries],
                ["Recommendation queries", strategy.recommendationQueries],
                ["Alternative queries", strategy.alternativeQueries],
                ["Trigger queries", strategy.triggerQueries],
                ["Avoid (negative queries)", strategy.negativeQueries],
                ["Enabled subreddits", strategy.subreddits],
              ] as const).map(([t, items]) => (
                <div key={t} className="rounded-xl bg-card p-4"><p className="mb-2 text-xs font-medium text-muted-foreground">{t}</p><List items={[...items]} /></div>
              ))}
            </div>
          ) : <p className="mt-3 text-sm text-muted-foreground">No strategy generated yet.</p>}
          <Button variant="outline" className="mt-4" onClick={update} disabled={busy}>
            {busy ? <Loader2 className="animate-spin" aria-hidden /> : <RefreshCw aria-hidden />} Update search strategy
          </Button>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
