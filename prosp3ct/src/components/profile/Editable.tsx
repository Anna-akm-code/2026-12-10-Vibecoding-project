import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function SectionCard({
  id,
  title,
  influence,
  editing,
  onToggleEdit,
  children,
  className,
  tone = "default",
}: {
  id?: string;
  title: string;
  influence: string;
  editing?: boolean;
  onToggleEdit?: () => void;
  children: ReactNode;
  className?: string;
  tone?: "default" | "info";
}) {
  return (
    <section
      id={id}
      aria-labelledby={id ? `${id}-title` : undefined}
      data-density-card
      className={cn("scroll-mt-24 rounded-2xl border p-5 shadow-card sm:p-6", tone === "info" ? "border-info/20 bg-info-soft" : "border-border bg-card", className)}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <h2 id={id ? `${id}-title` : undefined} className="text-base font-semibold text-foreground sm:text-[17px]">{title}</h2>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{influence}</p>
        </div>
        {onToggleEdit && (
          <Button type="button" variant={editing ? "secondary" : "outline"} size="sm" onClick={onToggleEdit} aria-pressed={editing}>
            {editing ? <Check aria-hidden /> : <Pencil aria-hidden />}
            {editing ? "Done" : "Edit"}
            <span className="sr-only"> {title}</span>
          </Button>
        )}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function EditableList({
  items,
  onChange,
  editing,
  label,
  quote,
  variant = "list",
}: {
  items: string[];
  onChange: (items: string[]) => void;
  editing: boolean;
  label: string;
  quote?: boolean;
  variant?: "list" | "chips";
}) {
  const [draft, setDraft] = useState("");
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [editText, setEditText] = useState("");

  if (!editing) {
    if (items.length === 0) return <p className="text-sm text-muted-foreground">Nothing added yet.</p>;
    if (variant === "chips")
      return (
        <ul className="flex flex-wrap gap-2">
          {items.map((it) => (
            <li key={it} className="rounded-full border border-border bg-surface px-3 py-1.5 text-sm text-foreground">{it}</li>
          ))}
        </ul>
      );
    return (
      <ul className="space-y-2">
        {items.map((it) => (
          <li key={it} className="rounded-lg bg-surface px-3.5 py-2.5 text-sm leading-relaxed text-foreground">
            {quote ? `“${it}”` : it}
          </li>
        ))}
      </ul>
    );
  }

  const add = () => {
    const t = draft.trim();
    if (!t) return;
    onChange([...items, t]);
    setDraft("");
  };

  return (
    <div className="space-y-2">
      <ul className="space-y-2">
        {items.map((it, i) => (
          <li key={`${it}-${i}`} className="flex items-start gap-2 rounded-lg border border-border bg-card p-2">
            {editIdx === i ? (
              <>
                <Textarea value={editText} onChange={(e) => setEditText(e.target.value)} className="min-h-[64px]" aria-label={`Edit ${label} ${i + 1}`} autoFocus />
                <div className="flex flex-col gap-1">
                  <Button type="button" size="icon" variant="secondary" aria-label="Save change" onClick={() => {
                    const t = editText.trim();
                    if (t) onChange(items.map((x, j) => (j === i ? t : x)));
                    setEditIdx(null);
                  }}>
                    <Check aria-hidden />
                  </Button>
                  <Button type="button" size="icon" variant="ghost" aria-label="Cancel change" onClick={() => setEditIdx(null)}>
                    <X aria-hidden />
                  </Button>
                </div>
              </>
            ) : (
              <>
                <p className="flex-1 px-1.5 py-2 text-sm leading-relaxed">{quote ? `“${it}”` : it}</p>
                <Button type="button" size="icon" variant="ghost" aria-label={`Edit “${it}”`} onClick={() => { setEditIdx(i); setEditText(it); }}>
                  <Pencil aria-hidden />
                </Button>
                <Button type="button" size="icon" variant="ghost" aria-label={`Delete “${it}”`} onClick={() => onChange(items.filter((_, j) => j !== i))}>
                  <Trash2 aria-hidden />
                </Button>
              </>
            )}
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
          placeholder={`Add ${label}`}
          aria-label={`Add ${label}`}
        />
        <Button type="button" variant="outline" onClick={add}>
          <Plus aria-hidden /> Add
        </Button>
      </div>
    </div>
  );
}

export function EditableText({ value, onChange, editing, label }: { value: string; onChange: (v: string) => void; editing: boolean; label: string }) {
  if (!editing) return <p className="measure text-[15px] leading-relaxed text-foreground">{value}</p>;
  return <Textarea value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} />;
}
