import { Check, X } from "lucide-react";
import { useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Field({
  id,
  label,
  required,
  helper,
  error,
  children,
  counter,
  badge,
}: {
  id: string;
  label: string;
  required?: boolean;
  helper?: string;
  error?: string | undefined;
  children: ReactNode;
  counter?: { value: number; min?: number; max: number };
  badge?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <label htmlFor={id} id={`${id}-label`} className="text-sm font-medium text-foreground">
          {label}
          <span className="ml-2 text-xs font-normal text-muted-foreground">{required ? "Required" : "Optional"}</span>
          {badge && <span className="ml-2 rounded-md bg-info-soft px-1.5 py-0.5 text-[11px] font-medium text-info">{badge}</span>}
        </label>
        {counter && (
          <span
            className={cn(
              "text-xs tabular",
              counter.value > counter.max || (counter.min !== undefined && counter.value > 0 && counter.value < counter.min)
                ? "text-warning"
                : "text-muted-foreground",
            )}
            aria-live="polite"
          >
            {counter.value}/{counter.max}
            {counter.min !== undefined && counter.value < counter.min ? ` · min ${counter.min}` : ""}
          </span>
        )}
      </div>
      {helper && (
        <p id={`${id}-helper`} className="measure text-[13px] leading-relaxed text-muted-foreground">
          {helper}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className="text-[13px] font-medium text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function describedBy(id: string, helper?: string, error?: string) {
  return [helper ? `${id}-helper` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
}

/** Single-choice cards built on native radios for keyboard support. */
export function OptionCards<T extends string>({
  id,
  name,
  options,
  value,
  onChange,
  columns = 3,
  invalid,
}: {
  id: string;
  name: string;
  options: { value: T; label: string; description?: string }[];
  value: T | undefined;
  onChange: (v: T) => void;
  columns?: 1 | 2 | 3;
  invalid?: boolean;
}) {
  return (
    <div
      id={id}
      tabIndex={-1}
      role="radiogroup"
      aria-labelledby={`${id}-label`}
      aria-invalid={invalid || undefined}
      className={cn("grid gap-2 outline-hidden", columns === 3 ? "sm:grid-cols-2 lg:grid-cols-3" : columns === 2 ? "sm:grid-cols-2" : "")}
    >
      {options.map((o) => {
        const checked = value === o.value;
        return (
          <label
            key={o.value}
            className={cn(
              "relative flex min-h-11 cursor-pointer gap-3 rounded-xl border bg-card px-3.5 py-3 text-sm transition-colors duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
              checked ? "border-navy bg-surface" : "border-border hover:border-input",
              invalid && !value && "border-destructive/50",
            )}
          >
            <input type="radio" name={name} value={o.value} checked={checked} onChange={() => onChange(o.value)} className="sr-only" />
            <span
              aria-hidden
              className={cn("mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border", checked ? "border-navy bg-navy" : "border-input")}
            >
              {checked && <span className="size-1.5 rounded-full bg-navy-foreground" />}
            </span>
            <span className="min-w-0">
              <span className="block font-medium text-foreground">{o.label}</span>
              {o.description && <span className="mt-1 block text-[13px] leading-relaxed text-muted-foreground">{o.description}</span>}
            </span>
          </label>
        );
      })}
    </div>
  );
}

/** Multi-choice chips with an optional maximum. */
export function ChipSelect({
  id,
  options,
  value,
  onChange,
  max,
  invalid,
  explain,
}: {
  id: string;
  options: { value: string; label: string }[];
  value: string[];
  onChange: (v: string[]) => void;
  max?: number;
  invalid?: boolean;
  explain?: Record<string, string>;
}) {
  const atMax = max !== undefined && value.length >= max;
  return (
    <div id={id} tabIndex={-1} role="group" aria-labelledby={`${id}-label`} aria-invalid={invalid || undefined} className="outline-hidden">
      <div className={cn(explain ? "grid gap-2 sm:grid-cols-2" : "flex flex-wrap gap-2")}>
        {options.map((o) => {
          const checked = value.includes(o.value);
          const disabled = !checked && atMax;
          return (
            <label
              key={o.value}
              className={cn(
                "flex min-h-11 cursor-pointer items-start gap-2.5 border text-sm transition-colors duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                explain ? "rounded-xl px-3.5 py-3" : "rounded-full px-3.5 py-2.5 items-center",
                checked ? "border-navy bg-navy text-navy-foreground" : "border-border bg-card text-foreground hover:border-input",
                disabled && "cursor-not-allowed opacity-50",
                invalid && value.length === 0 && "border-destructive/50",
              )}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={checked}
                disabled={disabled}
                onChange={() => onChange(checked ? value.filter((v) => v !== o.value) : [...value, o.value])}
              />
              <span aria-hidden className={cn("grid size-4 shrink-0 place-items-center rounded border", explain && "mt-0.5", checked ? "border-navy-foreground/60" : "border-input")}>
                {checked && <Check className="size-3" />}
              </span>
              <span className="min-w-0">
                <span className="font-medium">{o.label}</span>
                {explain && checked && explain[o.value] && (
                  <span className="mt-1 block text-[13px] font-normal leading-relaxed opacity-80">{explain[o.value]}</span>
                )}
              </span>
            </label>
          );
        })}
      </div>
      {max !== undefined && (
        <p className="mt-2 text-xs text-muted-foreground" aria-live="polite">
          {value.length} of up to {max} selected
        </p>
      )}
    </div>
  );
}

export function TagInput({
  id,
  value,
  onChange,
  placeholder,
  normalize,
  invalidMessage,
  describedById,
}: {
  id: string;
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  normalize?: (raw: string) => string | null;
  invalidMessage?: string;
  describedById?: string | undefined;
}) {
  const [text, setText] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const commit = () => {
    const parts = text.split(",").map((p) => p.trim()).filter(Boolean);
    if (!parts.length) return;
    const next = [...value];
    for (const p of parts) {
      const n = normalize ? normalize(p) : p;
      if (!n) {
        setErr(invalidMessage ?? "That value is not valid.");
        return;
      }
      if (!next.some((v) => v.toLowerCase() === n.toLowerCase())) next.push(n);
    }
    setErr(null);
    onChange(next);
    setText("");
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commit();
    } else if (e.key === "Backspace" && text === "" && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div>
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-lg border border-input bg-card px-2 py-1.5 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/40">
        {value.map((v) => (
          <span key={v} className="inline-flex items-center gap-1 rounded-md bg-muted py-1 pl-2.5 pr-1 text-sm text-foreground">
            {v}
            <button
              type="button"
              onClick={() => onChange(value.filter((x) => x !== v))}
              className="grid size-6 place-items-center rounded hover:bg-accent"
              aria-label={`Remove ${v}`}
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKey}
          onBlur={commit}
          placeholder={value.length ? "Add another" : placeholder}
          aria-describedby={[describedById, err ? `${id}-tag-error` : null].filter(Boolean).join(" ") || undefined}
          aria-invalid={err ? true : undefined}
          className="h-8 min-w-[10rem] flex-1 bg-transparent px-1.5 text-[15px] outline-hidden placeholder:text-muted-foreground"
        />
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">Press Enter or comma to add.</p>
      {err && (
        <p id={`${id}-tag-error`} className="mt-1 text-[13px] font-medium text-destructive" role="alert">
          {err}
        </p>
      )}
    </div>
  );
}
