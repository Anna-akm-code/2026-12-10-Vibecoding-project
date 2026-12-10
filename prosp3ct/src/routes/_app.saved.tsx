import { createFileRoute, Link } from "@tanstack/react-router";
import { Bookmark, ExternalLink, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { buttonVariants, Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ClassificationBadge } from "@/components/feedback/Badges";
import { cn } from "@/lib/utils";
import { useWorkspace, withDecision, workspace } from "@/services/workspaceStore";
import type { OpportunityStatus, SelfReportedOutcome } from "@/types/opportunity";
import { OUTCOMES, STATUS_LABEL, signalShort } from "@/utils/labels";
import { shortDate } from "@/utils/formatting";

export const Route = createFileRoute("/_app/saved")({
  head: () => ({
    meta: [
      { title: "Saved conversations — Prosp3ct" },
      { name: "description", content: "Track conversations you saved, reviewed or acted on." },
      { property: "og:title", content: "Saved conversations — Prosp3ct" },
      { property: "og:description", content: "Your reviewed Reddit conversations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SavedPage,
});

const TABS: OpportunityStatus[] = ["saved", "reviewing", "acted", "dismissed"];

function SavedPage() {
  const { hydrated, opportunities, decisions } = useWorkspace();
  const [tab, setTab] = useState<OpportunityStatus>("saved");
  const items = useMemo(
    () => (opportunities ?? []).filter((o) => decisions[o.id]).map((o) => withDecision(o, decisions)),
    [opportunities, decisions],
  );
  if (!hydrated) return <Skeleton className="h-96 w-full" />;
  const shown = items.filter((o) => o.status === tab);

  return (
    <div>
      <PageHeader title="Saved conversations" description="Keep track of what you reviewed and what happened. Outcomes are self-reported." />
      <div role="tablist" aria-label="Status" className="mb-5 flex gap-1 overflow-x-auto">
        {TABS.map((t) => {
          const n = items.filter((o) => o.status === t).length;
          return (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
              className={cn("min-h-10 shrink-0 rounded-full border px-4 text-sm font-medium", tab === t ? "border-navy bg-navy text-navy-foreground" : "border-border bg-card hover:border-input")}>
              {STATUS_LABEL[t]} <span className="tabular opacity-70">{n}</span>
            </button>
          );
        })}
      </div>
      {shown.length === 0 ? (
        <EmptyState icon={Bookmark} title={`No ${STATUS_LABEL[tab].toLowerCase()} conversations`} text="Save or review conversations from your opportunities feed and they will appear here.">
          <Link to="/opportunities" className={buttonVariants()}>Go to opportunities</Link>
        </EmptyState>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-card md:block">
            <table className="w-full text-sm">
              <thead className="bg-surface text-left text-xs text-muted-foreground">
                <tr>{["Conversation", "Signal", "Score", "Subreddit", "Date found", "Status", "Actions"].map((h) => <th key={h} scope="col" className="px-4 py-2.5 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody>
                {shown.map((o) => (
                  <tr key={o.id} className="border-t border-border align-top">
                    <td className="max-w-xs px-4 py-3">
                      <Link to="/opportunities/$id" params={{ id: o.id }} className="font-medium hover:underline">{o.title}</Link>
                      <div className="mt-1"><ClassificationBadge classification={o.classification} short /></div>
                      <RowExtras id={o.id} status={o.status} notes={o.decision?.notes} outcome={o.decision?.outcome} />
                    </td>
                    <td className="px-4 py-3">{signalShort(o.detectedIntent)}</td>
                    <td className="px-4 py-3 font-semibold tabular">{o.overallScore}</td>
                    <td className="px-4 py-3">{o.subreddit}</td>
                    <td className="px-4 py-3">{shortDate(o.decision?.savedAt ?? o.decision?.updatedAt ?? o.publishedAt)}</td>
                    <td className="px-4 py-3"><StatusSelect id={o.id} status={o.status} /></td>
                    <td className="px-4 py-3"><RowActions id={o.id} url={o.url} title={o.title} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="space-y-3 md:hidden">
            {shown.map((o) => (
              <li key={o.id} className="rounded-2xl border border-border bg-card p-4 shadow-card">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                  <Link to="/opportunities/$id" params={{ id: o.id }} className="font-medium">{o.title}</Link>
                  <span className="text-lg font-semibold tabular">{o.overallScore}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{o.subreddit} · {signalShort(o.detectedIntent)} · {shortDate(o.decision?.updatedAt ?? o.publishedAt)}</p>
                <div className="mt-3"><StatusSelect id={o.id} status={o.status} /></div>
                <RowExtras id={o.id} status={o.status} notes={o.decision?.notes} outcome={o.decision?.outcome} />
                <div className="mt-3"><RowActions id={o.id} url={o.url} title={o.title} /></div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function StatusSelect({ id, status }: { id: string; status: OpportunityStatus }) {
  return (
    <Select value={status} onValueChange={(v) => { workspace.updateDecision(id, { status: v as OpportunityStatus }); toast.success("Status updated"); }}>
      <SelectTrigger className="h-10 w-36 bg-card" aria-label="Change status"><SelectValue /></SelectTrigger>
      <SelectContent>{TABS.map((t) => <SelectItem key={t} value={t}>{STATUS_LABEL[t]}</SelectItem>)}</SelectContent>
    </Select>
  );
}

function RowExtras({ id, status, notes, outcome }: { id: string; status: OpportunityStatus; notes: string | undefined; outcome: SelfReportedOutcome | undefined }) {
  const [text, setText] = useState(notes ?? "");
  return (
    <div className="mt-3 space-y-2">
      {status === "acted" && (
        <label className="block text-xs">
          <span className="font-medium text-muted-foreground">Self-reported outcome</span>
          <Select value={outcome ?? ""} onValueChange={(v) => workspace.updateDecision(id, { outcome: v as SelfReportedOutcome })}>
            <SelectTrigger className="mt-1 h-10 w-full bg-card" aria-label="Self-reported outcome"><SelectValue placeholder="Choose outcome" /></SelectTrigger>
            <SelectContent>{OUTCOMES.map((x) => <SelectItem key={x.value} value={x.value}>{x.label}</SelectItem>)}</SelectContent>
          </Select>
        </label>
      )}
      <Textarea value={text} onChange={(e) => setText(e.target.value)} onBlur={() => text !== (notes ?? "") && workspace.updateDecision(id, { notes: text })} placeholder="Notes" aria-label="Notes" className="min-h-[60px] text-sm" />
    </div>
  );
}

function RowActions({ id, url, title }: { id: string; url: string; title: string }) {
  return (
    <div className="flex gap-1">
      <a href={url} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline", size: "sm" })} aria-label={`Open original Reddit conversation: ${title}`}>
        <ExternalLink aria-hidden /> Original
      </a>
      <Button variant="ghost" size="sm" aria-label={`Remove ${title} from saved`} onClick={() => { workspace.removeDecision(id); toast.success("Removed"); }}>
        <Trash2 aria-hidden />
      </Button>
    </div>
  );
}
