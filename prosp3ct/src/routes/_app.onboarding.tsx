import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Clock, Loader2, Save } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/AppShell";
import { StepBoundaries, StepCustomer, StepOffer, StepSignals } from "@/components/onboarding/Steps";
import { UnderstandingPanel } from "@/components/onboarding/UnderstandingPanel";
import { DEMO_PROFILE, EMPTY_PROFILE } from "@/mocks/mockBusinessProfile";
import { analyzeBusinessProfile, generateCustomerUnderstanding } from "@/services/businessAnalysisService";
import { useWorkspace, workspace } from "@/services/workspaceStore";
import { STEP_FIELDS, onboardingSchema, type OnboardingValues } from "@/utils/validation";

export const Route = createFileRoute("/_app/onboarding")({
  validateSearch: (search: Record<string, unknown>): { demo?: boolean } =>
    search["demo"] === true || search["demo"] === "1" || search["demo"] === 1 ? { demo: true } : {},
  head: () => ({
    meta: [
      { title: "Build your search profile — Prosp3ct" },
      { name: "description", content: "Tell Prosp3ct what you sell, who needs it and which conversations matter." },
      { property: "og:title", content: "Build your search profile — Prosp3ct" },
      { property: "og:description", content: "A four-step guided consultation that teaches Prosp3ct about your business." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OnboardingPage,
});

const STEPS = ["Your offer", "Your customer", "Opportunity signals", "Search boundaries"];

function profileToValues(p: NonNullable<ReturnType<typeof useWorkspace>["profile"]>): OnboardingValues {
  return {
    ...EMPTY_PROFILE,
    companyName: p.companyName ?? "",
    website: p.website ?? "",
    offerName: p.offerName,
    offerDescription: p.offerDescription,
    offerType: p.offerType,
    desiredConversion: p.desiredConversion,
    maturity: p.maturity,
    idealCustomerDescription: p.idealCustomerDescription,
    customerTypes: p.customerTypes,
    companySize: p.companySize,
    problemSituation: p.problemSituation,
    desiredOutcome: p.desiredOutcome,
    valuableSignals: p.valuableSignals,
    alternatives: p.alternatives,
    differentiators: p.differentiators,
    urgencyCriteria: p.urgencyCriteria ?? "",
    priceRange: p.priceRange,
    regions: p.regions,
    serviceMode: p.serviceMode,
    languages: p.languages,
    subredditPreference: p.subredditPreference,
    knownSubreddits: p.knownSubreddits,
    recency: p.recency,
    participationStyle: p.participationStyle,
    exclusions: p.exclusions,
    customExclusions: p.customExclusions ?? "",
  };
}

function OnboardingPage() {
  const { hydrated } = useWorkspace();
  if (!hydrated) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }
  return <OnboardingForm />;
}

function OnboardingForm() {
  const { draft, profile } = useWorkspace();
  const { demo } = Route.useSearch();
  const navigate = useNavigate();
  const initialValues: OnboardingValues = demo ? DEMO_PROFILE : (draft?.values as OnboardingValues | undefined) ?? (profile ? profileToValues(profile) : EMPTY_PROFILE);
  const [step, setStep] = useState(demo ? 0 : Math.min(draft?.step ?? 0, 3));
  const [savedAt, setSavedAt] = useState<string | null>(draft?.savedAt ?? null);
  const [announce, setAnnounce] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  const methods = useForm<OnboardingValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: initialValues,
    mode: "onTouched",
  });
  const values = useWatch({ control: methods.control }) as Partial<OnboardingValues>;

  // Autosave the draft (debounced) on every change.
  useEffect(() => {
    const t = setTimeout(() => {
      workspace.saveDraft(methods.getValues(), step);
      setSavedAt(new Date().toISOString());
    }, 600);
    return () => clearTimeout(t);
  }, [values, step, methods]);

  const focusFirstError = (fields: (keyof OnboardingValues)[]) => {
    const errors = methods.formState.errors;
    const first = fields.find((f) => errors[f]);
    if (!first) return;
    const el = document.getElementById(`field-${first}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    el?.focus({ preventScroll: true });
    const msg = errors[first]?.message;
    setAnnounce(typeof msg === "string" ? msg : "Please review the highlighted field.");
  };

  const goTo = (n: number) => {
    setStep(n);
    setAnnounce(`Step ${n + 1} of 4: ${STEPS[n]}`);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const next = async () => {
    const fields = STEP_FIELDS[step] ?? [];
    const ok = await methods.trigger(fields, { shouldFocus: false });
    if (!ok) {
      focusFirstError(fields);
      return;
    }
    if (step < 3) {
      goTo(step + 1);
      return;
    }
    const all = await methods.trigger();
    if (!all) {
      const badStep = STEP_FIELDS.findIndex((fs) => fs.some((f) => methods.formState.errors[f]));
      if (badStep >= 0 && badStep !== step) setStep(badStep);
      setTimeout(() => focusFirstError(STEP_FIELDS[badStep] ?? []), 50);
      return;
    }
    setSubmitting(true);
    setAnnounce("Analysing your business profile");
    try {
      const p = await analyzeBusinessProfile(methods.getValues(), profile);
      workspace.saveProfile(p);
      const u = await generateCustomerUnderstanding(p);
      workspace.saveUnderstanding(u);
      workspace.saveDraft(methods.getValues(), 3);
      void navigate({ to: "/understanding" });
    } catch {
      toast.error("We couldn’t analyse the profile. Your draft is saved, so you can try again.");
      setSubmitting(false);
    }
  };

  const saveAndExit = () => {
    const ok = workspace.saveDraft(methods.getValues(), step);
    toast.success(ok ? "Your draft is saved on this device." : "This browser prevented local saving. You can continue, but progress may not remain after refresh.");
    void navigate({ to: "/" });
  };

  const fillDemo = () => {
    methods.reset(DEMO_PROFILE);
    toast.success("ClearBill demo profile added. Review it before continuing.");
  };

  const StepComp = [StepOffer, StepCustomer, StepSignals, StepBoundaries][step] ?? StepOffer;

  return (
    <FormProvider {...methods}>
      <div ref={topRef} className="scroll-mt-24" />
      <PageHeader
        title="Help Prosp3ct understand your business"
        description="The better the agent understands your customer and their situation, the more relevant the conversations will be."
        actions={
          <Button type="button" variant="outline" size="sm" onClick={fillDemo}>
            Use demo company
          </Button>
        }
      />
      <p className="sr-only" aria-live="assertive">{announce}</p>

      {/* Stepper */}
      <div className="mb-6 rounded-2xl border border-border bg-card p-4 shadow-card sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><Clock className="size-3.5" aria-hidden /> About 4 minutes</span>
          <span className="inline-flex items-center gap-1.5" aria-live="polite">
            <Check className="size-3.5 text-success" aria-hidden />
            {savedAt ? "Draft saved on this device" : "Not saved yet"}
          </span>
        </div>
        <ol className="grid grid-cols-4 gap-2">
          {STEPS.map((label, i) => {
            const state = i < step ? "done" : i === step ? "current" : "todo";
            return (
              <li key={label}>
                <button
                  type="button"
                  disabled={i > step}
                  onClick={() => i < step && goTo(i)}
                  aria-current={state === "current" ? "step" : undefined}
                  className="group block w-full text-left disabled:cursor-default"
                >
                  <span className={cn("block h-1.5 rounded-full transition-colors duration-200", state === "todo" ? "bg-border" : state === "current" ? "bg-coral" : "bg-navy")} />
                  <span className={cn("mt-2 hidden text-xs font-medium sm:block", state === "todo" ? "text-muted-foreground" : "text-foreground")}>
                    {i + 1}. {label}
                    {state === "done" && <span className="sr-only"> (completed)</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="mt-2 text-xs font-medium text-foreground sm:hidden">Step {step + 1} of 4 · {STEPS[step]}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void next();
          }}
          className="min-w-0"
        >
          <div key={step} className="animate-rise rounded-2xl border border-border bg-card p-5 shadow-card sm:p-8">
            <StepComp />
          </div>

          {/* Mobile understanding summary, below the step */}
          <Collapsible className="mt-4 lg:hidden">
            <CollapsibleTrigger className="flex min-h-11 w-full items-center justify-between rounded-xl border border-info/20 bg-info-soft px-4 text-sm font-medium text-foreground [&[data-state=open]>svg]:rotate-180">
              What Prosp3ct understands
              <ChevronDown className="size-4 transition-transform" aria-hidden />
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2">
              <UnderstandingPanel step={step} values={values} />
            </CollapsibleContent>
          </Collapsible>

          <div className="sticky bottom-0 z-20 -mx-4 mt-6 border-t border-border bg-background/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" onClick={() => goTo(step - 1)} disabled={step === 0 || submitting}>
                <ArrowLeft aria-hidden /> Back
              </Button>
              <Button type="button" variant="outline" onClick={saveAndExit} disabled={submitting} className="hidden sm:inline-flex">
                <Save aria-hidden /> Save and exit
              </Button>
              <Button type="submit" className="ml-auto flex-1 sm:flex-none" disabled={submitting}>
                {submitting ? <Loader2 className="animate-spin" aria-hidden /> : null}
                {submitting ? "Building customer understanding" : step === 3 ? "Review understanding" : "Continue"}
                {!submitting && <ArrowRight aria-hidden />}
              </Button>
            </div>
            <Button type="button" variant="link" onClick={saveAndExit} className="mt-1 h-10 w-full sm:hidden">
              Save and exit
            </Button>
          </div>
        </form>

        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <UnderstandingPanel step={step} values={values} />
          </div>
        </aside>
      </div>
    </FormProvider>
  );
}
