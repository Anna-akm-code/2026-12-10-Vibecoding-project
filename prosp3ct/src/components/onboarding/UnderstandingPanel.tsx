import { Sparkles } from "lucide-react";
import type { OnboardingValues } from "@/utils/validation";
import { CONVERSIONS, OFFER_TYPES, PARTICIPATION, RECENCY, SIGNALS } from "@/utils/labels";

function purpose(desc: string): string | null {
  const d = desc.trim();
  if (d.length < 40) return null;
  const m = d.match(/(?:helps?|lets?|allows?)\s+([^.]+)/i);
  const raw = m?.[1] ?? d.split(/[.!?]/)[1] ?? d.split(/[.!?]/)[0] ?? d;
  const s = raw.trim().replace(/^(it|we)\s+/i, "");
  return s.charAt(0).toLowerCase() + s.slice(1, 140);
}

/** Provisional phrases built from the form. The real agent will generate these. */
export function provisionalLanguage(v: Partial<OnboardingValues>): string[] {
  const who = (v.customerTypes?.[0] ?? "people like me").toLowerCase().replace(" or freelancer", "s").replace(/^solo entrepreneurs$/, "freelancers");
  const alt = v.alternatives?.[0];
  const problem = v.problemSituation?.toLowerCase() ?? "";
  const phrases = [
    `How do other ${who.endsWith("s") ? who : who + "s"} handle this?`,
    alt ? `Is there a simpler alternative to ${alt}?` : "Is there a simpler tool for this?",
  ];
  if (/invoice|payment|paid|owe/.test(problem)) phrases.push("I keep forgetting to follow up on late payments.");
  else if (problem.length > 20) phrases.push(`I keep running into this: ${problem.split(/[,.]/)[0]?.trim()}.`);
  else phrases.push("What do you use for this?");
  return phrases;
}

function PanelBlock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium text-info">{label}</p>
      <div className="mt-1 text-sm leading-relaxed text-foreground">{children}</div>
    </div>
  );
}

export function UnderstandingPanel({ step, values }: { step: number; values: Partial<OnboardingValues> }) {
  const offerNoun = OFFER_TYPES.find((o) => o.value === values.offerType)?.noun;
  const conversion = CONVERSIONS.find((c) => c.value === values.desiredConversion)?.phrase;
  const p = purpose(values.offerDescription ?? "");

  return (
    <div className="rounded-2xl border border-info/20 bg-info-soft p-5" aria-live="polite">
      <div className="mb-4 flex items-center gap-2">
        <Sparkles className="size-4 text-info" aria-hidden />
        <h2 className="text-sm font-semibold text-foreground">What Prosp3ct understands</h2>
      </div>
      <div className="space-y-4">
        {step === 0 &&
          (p && values.offerName ? (
            <PanelBlock label="Your offer">
              You offer {offerNoun ?? "an offer"} called <strong className="font-semibold">{values.offerName}</strong>. It helps customers {p}.
              {conversion ? ` Your preferred next step is ${conversion}.` : ""}
            </PanelBlock>
          ) : (
            <p className="text-sm leading-relaxed text-muted-foreground">Complete the offer description to help Prosp3ct understand what it should look for.</p>
          ))}

        {step === 1 && (
          <>
            <PanelBlock label="Customer">
              {values.idealCustomerDescription?.trim() || <span className="text-muted-foreground">Describe who benefits most.</span>}
            </PanelBlock>
            <PanelBlock label="Current problem">
              {values.problemSituation?.trim() || <span className="text-muted-foreground">Describe what is happening before they find you.</span>}
            </PanelBlock>
            <PanelBlock label="Desired outcome">
              {values.desiredOutcome?.trim() || <span className="text-muted-foreground">Describe what they want to achieve.</span>}
            </PanelBlock>
            {(values.problemSituation?.length ?? 0) > 20 && (
              <PanelBlock label="Possible customer language">
                <ul className="space-y-1.5">
                  {provisionalLanguage(values).map((ph) => (
                    <li key={ph} className="rounded-lg bg-card px-3 py-2 text-[13px]">“{ph}”</li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-muted-foreground">These are initial suggestions. You can edit them on the next screen.</p>
              </PanelBlock>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <PanelBlock label="A strong opportunity would look like">
              A recent post from {(values.customerTypes?.[0] ?? "your ideal customer").toLowerCase()} who is{" "}
              {values.valuableSignals?.[0]
                ? (SIGNALS.find((s) => s.value === values.valuableSignals?.[0])?.label ?? "").toLowerCase()
                : "showing a commercial signal"}{" "}
              and describes {values.problemSituation ? `“${values.problemSituation.split(/[,.]/)[0]?.trim().toLowerCase()}”` : "the problem you solve"}.
            </PanelBlock>
            {values.alternatives && values.alternatives.length > 0 && (
              <PanelBlock label="Switching signals">Mentions of {values.alternatives.slice(0, 3).join(", ")} raise relevance.</PanelBlock>
            )}
            <p className="rounded-lg bg-card px-3 py-2 text-[13px] text-foreground">Prosp3ct will not treat every mention of the topic as an opportunity.</p>
          </>
        )}

        {step === 3 && (
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Source</dt>
            <dd>Reddit</dd>
            <dt className="text-muted-foreground">Regions</dt>
            <dd>{values.regions?.length ? values.regions.join(", ") : "Not set"}</dd>
            <dt className="text-muted-foreground">Language</dt>
            <dd>{values.languages?.join(", ") || "Not set"}</dd>
            <dt className="text-muted-foreground">Recency</dt>
            <dd>{RECENCY.find((r) => r.value === values.recency)?.label}</dd>
            <dt className="text-muted-foreground">Participation</dt>
            <dd>{PARTICIPATION.find((r) => r.value === values.participationStyle)?.label}</dd>
            <dt className="text-muted-foreground">Exclusions</dt>
            <dd>{values.exclusions?.length ?? 0} selected</dd>
          </dl>
        )}
      </div>
    </div>
  );
}
