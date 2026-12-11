import { Ban, CircleDot, Lightbulb, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Classification } from "@/types/opportunity";
import { CLASSIFICATION } from "@/utils/labels";

const TONE_STYLES = {
  strong: "bg-success-soft text-success border-success/25",
  value: "bg-warning-soft text-warning border-warning/30",
  research: "bg-info-soft text-info border-info/25",
  excluded: "bg-muted text-excluded border-border",
} as const;

const TONE_ICON = { strong: Sparkles, value: Lightbulb, research: CircleDot, excluded: Ban } as const;

export function classificationTone(c: Classification) {
  return CLASSIFICATION[c].tone;
}

export function ClassificationBadge({ classification, short = false, className }: { classification: Classification; short?: boolean; className?: string }) {
  const meta = CLASSIFICATION[classification];
  const Icon = TONE_ICON[meta.tone];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium", TONE_STYLES[meta.tone], className)}>
      <Icon className="size-3.5" aria-hidden />
      {short ? meta.short : meta.label}
    </span>
  );
}

export function ScoreRing({ score, classification, size = "md" }: { score: number; classification: Classification; size?: "sm" | "md" | "lg" }) {
  const tone = CLASSIFICATION[classification].tone;
  const color = { strong: "text-success", value: "text-warning", research: "text-info", excluded: "text-excluded" }[tone];
  const dim = size === "lg" ? 76 : size === "sm" ? 44 : 56;
  const r = dim / 2 - 4;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: dim, height: dim }} role="img" aria-label={`Score ${score} out of 100`}>
      <svg width={dim} height={dim} className="-rotate-90">
        <circle cx={dim / 2} cy={dim / 2} r={r} fill="none" strokeWidth="4" className="stroke-border" />
        <circle
          cx={dim / 2}
          cy={dim / 2}
          r={r}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          className={cn("stroke-current transition-[stroke-dashoffset] duration-700", color)}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - score / 100)}
        />
      </svg>
      <span className={cn("absolute inset-0 grid place-items-center font-semibold tabular text-foreground", size === "lg" ? "text-2xl" : size === "sm" ? "text-sm" : "text-lg")}>
        {score}
      </span>
    </div>
  );
}

export function ConfidenceLabel({ confidence }: { confidence: "high" | "medium" | "low" }) {
  const label = { high: "High confidence", medium: "Medium confidence", low: "Low confidence" }[confidence];
  return <span className="text-xs text-muted-foreground">{label}</span>;
}

export function Chip({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground", className)}>{children}</span>;
}
