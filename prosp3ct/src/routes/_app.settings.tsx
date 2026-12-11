import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Download, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { PageHeader } from "@/components/layout/AppShell";
import { cn } from "@/lib/utils";
import { useWorkspace, withDecision, workspace, type Preferences } from "@/services/workspaceStore";
import { csvEscape } from "@/utils/formatting";
import { STATUS_LABEL } from "@/utils/labels";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Prosp3ct" },
      { name: "description", content: "Prototype workspace preferences and data management." },
      { property: "og:title", content: "Settings — Prosp3ct" },
      { property: "og:description", content: "Workspace preferences." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="rounded-2xl border border-border bg-card p-5 shadow-card sm:p-6"><h2 className="mb-4 text-[17px] font-semibold">{title}</h2>{children}</section>;
}

function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-lg border border-border bg-surface p-1">
      {options.map((o) => (
        <button key={o.value} role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={cn("min-h-9 rounded-md px-3 text-sm font-medium", value === o.value ? "bg-card text-foreground shadow-card" : "text-muted-foreground")}>{o.label}</button>
      ))}
    </div>
  );
}

function ConfirmButton({ label, title, text, onConfirm, icon: Icon }: { label: string; title: string; text: string; onConfirm: () => void; icon: typeof Trash2 }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild><Button variant="outline"><Icon aria-hidden /> {label}</Button></AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader><AlertDialogTitle>{title}</AlertDialogTitle><AlertDialogDescription>{text}</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={onConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{label}</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function SettingsPage() {
  const { preferences: p, profile, understanding, opportunities, decisions } = useWorkspace();
  const navigate = useNavigate();
  const setP = (patch: Partial<Preferences>) => workspace.setPreferences(patch);

  const exportProfile = () => {
    if (!profile) { toast.error("There is no profile to export yet."); return; }
    download("prosp3ct-profile.json", JSON.stringify({ profile, understanding }, null, 2), "application/json");
  };
  const exportSaved = () => {
    const rows = (opportunities ?? []).filter((o) => decisions[o.id]).map((o) => withDecision(o, decisions));
    if (!rows.length) { toast.error("No saved conversations to export yet."); return; }
    const header = ["Title", "Subreddit", "Score", "Classification", "Status", "Outcome", "Notes", "URL"];
    const lines = rows.map((o) => [o.title, o.subreddit, o.overallScore, o.classification, STATUS_LABEL[o.status], o.decision?.outcome, o.decision?.notes, o.url].map(csvEscape).join(","));
    download("prosp3ct-saved.csv", [header.join(","), ...lines].join("\n"), "text/csv");
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Settings" description="Preferences for this prototype workspace. Everything is stored on this device." />
      <Card title="Prototype workspace">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5"><span className="text-sm font-medium">Workspace name</span>
            <Input value={p.workspaceName} onChange={(e) => setP({ workspaceName: e.target.value })} /></label>
          <div className="space-y-1.5"><span className="text-sm font-medium">Default search profile</span>
            <p className="flex h-11 items-center rounded-lg border border-border bg-surface px-3.5 text-[15px]">{profile?.offerName ?? "None yet"}</p></div>
        </div>
      </Card>
      <Card title="Notifications">
        <ul className="space-y-3">
          {[["Email alerts", undefined], ["Daily digest", "dailyDigest"], ["Weekly summary", "weeklySummary"]].map(([label]) => (
            <li key={label} className="flex items-center justify-between gap-3">
              <span className="text-sm">{label} <span className="ml-2 rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">Coming later</span></span>
              <Switch disabled checked={false} aria-label={`${label} (coming later)`} />
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Display">
        <div className="flex flex-wrap gap-6">
          <div className="space-y-2"><p className="text-sm font-medium">Density</p>
            <Segmented label="Density" value={p.density} onChange={(v) => setP({ density: v })} options={[{ value: "comfortable", label: "Comfortable" }, { value: "compact", label: "Compact" }]} /></div>
          <div className="space-y-2"><p className="text-sm font-medium">Theme</p>
            <Segmented label="Theme" value={p.theme} onChange={(v) => setP({ theme: v })} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }, { value: "system", label: "System" }]} /></div>
        </div>
      </Card>
      <Card title="Data">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={exportProfile}><Download aria-hidden /> Export profile as JSON</Button>
          <Button variant="outline" onClick={exportSaved}><Download aria-hidden /> Export saved as CSV</Button>
          <ConfirmButton icon={RotateCcw} label="Reset results" title="Reset search results?" text="This removes opportunities, saved items and notes. Your profile stays." onConfirm={() => { workspace.resetResults(); toast.success("Results reset"); }} />
          <ConfirmButton icon={Trash2} label="Clear local data" title="Clear all local data?" text="This deletes your profile, draft, results and preferences from this browser. It cannot be undone." onConfirm={() => { workspace.clearAll(); toast.success("Local data cleared"); void navigate({ to: "/" }); }} />
        </div>
      </Card>
      <Card title="Responsible use">
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          {["Human review is required before engaging.", "Prosp3ct never posts automatically.", "Disclose your commercial affiliation.", "Respect each community’s rules.", "Do not try to infer anyone’s private identity."].map((t) => <li key={t} className="rounded-lg bg-surface px-3 py-2.5">{t}</li>)}
        </ul>
      </Card>
    </div>
  );
}
