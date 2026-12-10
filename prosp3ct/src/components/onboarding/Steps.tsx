import { Loader2, Wand2 } from "lucide-react";
import { useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ChipSelect, Field, OptionCards, TagInput, describedBy } from "@/components/forms/Field";
import { analyzeWebsite } from "@/services/businessAnalysisService";
import type { OnboardingValues } from "@/utils/validation";
import {
  COMPANY_SIZES,
  CONVERSIONS,
  CUSTOMER_TYPES,
  DEFAULT_EXCLUSIONS,
  LANGUAGES,
  MATURITY,
  OFFER_TYPES,
  PARTICIPATION,
  PRICE_RANGES,
  RECENCY,
  REGIONS,
  SERVICE_MODES,
  SIGNALS,
} from "@/utils/labels";
import { normalizeSubreddit } from "@/utils/formatting";

function StepIntro({ title, text }: { title: string; text?: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-[22px] font-semibold tracking-tight text-foreground sm:text-2xl">{title}</h2>
      {text && <p className="measure mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{text}</p>}
    </div>
  );
}

function useF() {
  const ctx = useFormContext<OnboardingValues>();
  const err = (k: keyof OnboardingValues) => ctx.formState.errors[k]?.message as string | undefined;
  return { ...ctx, err };
}

export function StepOffer() {
  const { register, control, watch, setValue, err } = useF();
  const [analysis, setAnalysis] = useState<"idle" | "loading" | "done" | "error">("idle");
  const website = watch("website");
  const desc = watch("offerDescription") ?? "";

  const runAnalysis = async () => {
    if (!/^https?:\/\/\S+\.\S{2,}$/i.test(website.trim())) {
      setAnalysis("error");
      return;
    }
    setAnalysis("loading");
    try {
      const s = await analyzeWebsite(website.trim());
      (Object.keys(s) as (keyof OnboardingValues)[]).forEach((k) => {
        const v = s[k as keyof typeof s];
        if (v !== undefined && k !== "website") setValue(k, v as never, { shouldDirty: true });
      });
      setAnalysis("done");
    } catch {
      setAnalysis("error");
    }
  };

  return (
    <div className="space-y-7">
      <StepIntro title="What should people discover?" text="Focus on one product or service. You can create more search profiles later." />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="field-companyName" label="Company name" error={err("companyName")}>
          <Input id="field-companyName" placeholder="Acme Studio" {...register("companyName")} aria-invalid={!!err("companyName")} />
        </Field>
        <Field id="field-website" label="Company website" helper="If available, the agent can use your website to suggest an editable business profile." error={err("website")}>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              id="field-website"
              type="url"
              inputMode="url"
              placeholder="https://yourcompany.com"
              {...register("website")}
              aria-invalid={!!err("website")}
              aria-describedby={describedBy("field-website", "y", err("website"))}
            />
            <Button type="button" variant="outline" onClick={runAnalysis} disabled={analysis === "loading" || !website}>
              {analysis === "loading" ? <Loader2 className="animate-spin" aria-hidden /> : <Wand2 aria-hidden />}
              {analysis === "loading" ? "Analysing" : "Analyse website"}
            </Button>
          </div>
        </Field>
      </div>
      <div aria-live="polite">
        {analysis === "loading" && <p className="rounded-lg bg-info-soft px-3 py-2 text-sm text-info">Reading the website and drafting an editable offer description…</p>}
        {analysis === "done" && <p className="rounded-lg bg-success-soft px-3 py-2 text-sm text-success">Suggestions added. Review them before continuing.</p>}
        {analysis === "error" && (
          <p className="rounded-lg bg-warning-soft px-3 py-2 text-sm text-warning">We couldn’t analyse this website. Continue by describing the offer manually.</p>
        )}
      </div>

      <Field id="field-offerName" label="Product or service name" required error={err("offerName")}>
        <Input id="field-offerName" placeholder="SimpleInvoice" {...register("offerName")} aria-invalid={!!err("offerName")} aria-describedby={describedBy("field-offerName", undefined, err("offerName"))} />
      </Field>

      <Field
        id="field-offerDescription"
        label="What product or service do you want to distribute?"
        required
        helper="Describe the specific offer you want potential customers to discover, not your whole company."
        error={err("offerDescription")}
        counter={{ value: desc.length, min: 40, max: 500 }}
      >
        <Textarea
          id="field-offerDescription"
          placeholder="We provide invoicing software for freelancers. It creates professional invoices, tracks overdue payments and sends automatic reminders."
          {...register("offerDescription")}
          aria-invalid={!!err("offerDescription")}
          aria-describedby={describedBy("field-offerDescription", "y", err("offerDescription"))}
        />
      </Field>

      <Field id="field-offerType" label="Type of offer" required error={err("offerType")}>
        <Controller control={control} name="offerType" render={({ field }) => (
          <OptionCards id="field-offerType" name="offerType" options={OFFER_TYPES} value={field.value} onChange={field.onChange} invalid={!!err("offerType")} />
        )} />
      </Field>

      <Field id="field-desiredConversion" label="What should an interested person do next?" required error={err("desiredConversion")}>
        <Controller control={control} name="desiredConversion" render={({ field }) => (
          <OptionCards id="field-desiredConversion" name="desiredConversion" options={CONVERSIONS} value={field.value} onChange={field.onChange} invalid={!!err("desiredConversion")} />
        )} />
      </Field>

      <Field id="field-maturity" label="Can someone use or buy the offer now?" required error={err("maturity")}>
        <Controller control={control} name="maturity" render={({ field }) => (
          <OptionCards id="field-maturity" name="maturity" columns={2} options={MATURITY} value={field.value} onChange={field.onChange} invalid={!!err("maturity")} />
        )} />
      </Field>
    </div>
  );
}

export function StepCustomer() {
  const { register, control, watch, err } = useF();
  const problem = watch("problemSituation") ?? "";
  return (
    <div className="space-y-7">
      <StepIntro title="Who needs this, and what is happening before they find you?" text="Describe observable situations. Reddit conversations rarely use formal buyer-persona language." />
      <Field id="field-idealCustomerDescription" label="Who benefits most from this offer?" required helper="Include who they are, their context and the situation that makes the problem relevant." error={err("idealCustomerDescription")}>
        <Textarea
          id="field-idealCustomerDescription"
          placeholder="Freelancers and solo consultants in Europe who create invoices manually and regularly spend time following up on late payments."
          {...register("idealCustomerDescription")}
          aria-invalid={!!err("idealCustomerDescription")}
          aria-describedby={describedBy("field-idealCustomerDescription", "y", err("idealCustomerDescription"))}
        />
      </Field>
      <Field id="field-customerTypes" label="Primary customer types" required helper="Select up to three." error={err("customerTypes")}>
        <Controller control={control} name="customerTypes" render={({ field }) => (
          <ChipSelect id="field-customerTypes" options={CUSTOMER_TYPES.map((c) => ({ value: c, label: c }))} value={field.value} onChange={field.onChange} max={3} invalid={!!err("customerTypes")} />
        )} />
      </Field>
      <Field id="field-companySize" label="Typical customer organisation size" required error={err("companySize")}>
        <Controller control={control} name="companySize" render={({ field }) => (
          <OptionCards id="field-companySize" name="companySize" options={COMPANY_SIZES.map((c) => ({ value: c, label: c }))} value={field.value || undefined} onChange={field.onChange} invalid={!!err("companySize")} />
        )} />
      </Field>
      <Field
        id="field-problemSituation"
        label="What is happening when someone needs your offer?"
        required
        helper="Describe the situation before the customer finds you. Avoid general claims such as ‘they need better efficiency’."
        error={err("problemSituation")}
        counter={{ value: problem.length, min: 60, max: 600 }}
      >
        <Textarea
          id="field-problemSituation"
          placeholder="They spend several hours every month creating invoices manually, forget to follow up on overdue payments and cannot clearly see which clients still owe them money."
          {...register("problemSituation")}
          aria-invalid={!!err("problemSituation")}
          aria-describedby={describedBy("field-problemSituation", "y", err("problemSituation"))}
        />
      </Field>
      <Field id="field-desiredOutcome" label="What are they trying to achieve?" required error={err("desiredOutcome")}>
        <Textarea
          id="field-desiredOutcome"
          placeholder="They want to create professional invoices quickly, understand what has been paid and reduce the time spent chasing clients."
          {...register("desiredOutcome")}
          aria-invalid={!!err("desiredOutcome")}
          aria-describedby={describedBy("field-desiredOutcome", undefined, err("desiredOutcome"))}
        />
      </Field>
    </div>
  );
}

export function StepSignals() {
  const { register, control, err } = useF();
  return (
    <div className="space-y-7">
      <StepIntro title="What would make a conversation worth your attention?" text="Topic relevance is not enough. Select the signals that suggest a real problem, active evaluation or commercial need." />
      <Field id="field-valuableSignals" label="Valuable signals" required helper="Select up to five." error={err("valuableSignals")}>
        <Controller control={control} name="valuableSignals" render={({ field }) => (
          <ChipSelect
            id="field-valuableSignals"
            options={SIGNALS.map((s) => ({ value: s.value, label: s.label }))}
            explain={Object.fromEntries(SIGNALS.map((s) => [s.value, s.explain]))}
            value={field.value}
            onChange={field.onChange}
            max={5}
            invalid={!!err("valuableSignals")}
          />
        )} />
      </Field>
      <Field id="field-alternatives" label="What do customers use instead?" badge="Recommended" helper="Include competitors, manual workarounds and the option of doing nothing.">
        <Controller control={control} name="alternatives" render={({ field }) => (
          <TagInput id="field-alternatives" value={field.value} onChange={field.onChange} placeholder="Excel, QuickBooks, manual reminders, accountant" describedById="field-alternatives-helper" />
        )} />
      </Field>
      <Field id="field-differentiators" label="Why might your offer fit better?" required helper="Give two or three concrete reasons. Avoid general claims such as ‘innovative’, ‘high quality’ or ‘the best’." error={err("differentiators")}>
        <Textarea
          id="field-differentiators"
          placeholder="It is designed for one-person businesses, takes less than five minutes to set up and does not require accounting knowledge."
          {...register("differentiators")}
          aria-invalid={!!err("differentiators")}
          aria-describedby={describedBy("field-differentiators", "y", err("differentiators"))}
        />
      </Field>
      <Field id="field-urgencyCriteria" label="What would make the problem especially urgent?" error={err("urgencyCriteria")}>
        <Textarea
          id="field-urgencyCriteria"
          placeholder="The person is losing money, has an immediate deadline, is replacing a current tool or explicitly asks for recommendations."
          {...register("urgencyCriteria")}
        />
      </Field>
      <Field id="field-priceRange" label="What level of investment does your offer require?" required helper="This helps distinguish casual interest from realistic commercial intent." error={err("priceRange")}>
        <Controller control={control} name="priceRange" render={({ field }) => (
          <OptionCards id="field-priceRange" name="priceRange" options={PRICE_RANGES.map((c) => ({ value: c, label: c }))} value={field.value || undefined} onChange={field.onChange} invalid={!!err("priceRange")} />
        )} />
      </Field>
    </div>
  );
}

export function StepBoundaries() {
  const { register, control, watch, err } = useF();
  const pref = watch("subredditPreference");
  return (
    <div className="space-y-7">
      <StepIntro title="Where should Prosp3ct search, and what should it avoid?" />
      <Field id="field-regions" label="Where can you serve customers?" required error={err("regions")}>
        <Controller control={control} name="regions" render={({ field }) => (
          <ChipSelect id="field-regions" options={REGIONS.map((c) => ({ value: c, label: c }))} value={field.value} onChange={field.onChange} invalid={!!err("regions")} />
        )} />
      </Field>
      <Field id="field-serviceMode" label="How do you deliver the offer?" required error={err("serviceMode")}>
        <Controller control={control} name="serviceMode" render={({ field }) => (
          <OptionCards id="field-serviceMode" name="serviceMode" options={SERVICE_MODES} value={field.value} onChange={field.onChange} />
        )} />
      </Field>
      <Field id="field-languages" label="Conversation languages" required helper="The prototype currently prioritises English-language Reddit conversations." error={err("languages")}>
        <Controller control={control} name="languages" render={({ field }) => (
          <ChipSelect id="field-languages" options={LANGUAGES.map((c) => ({ value: c, label: c }))} value={field.value} onChange={field.onChange} invalid={!!err("languages")} />
        )} />
      </Field>
      <Field id="field-subredditPreference" label="Do you already know relevant subreddits?" required>
        <Controller control={control} name="subredditPreference" render={({ field }) => (
          <OptionCards
            id="field-subredditPreference"
            name="subredditPreference"
            options={[
              { value: "recommend", label: "Recommend communities for me" },
              { value: "search-broadly", label: "Search broadly" },
              { value: "manual", label: "I’ll add communities" },
            ]}
            value={field.value}
            onChange={field.onChange}
          />
        )} />
      </Field>
      {pref === "manual" && (
        <Field id="field-knownSubreddits" label="Communities to search" required helper="Enter names with or without “r/”." error={err("knownSubreddits")}>
          <Controller control={control} name="knownSubreddits" render={({ field }) => (
            <TagInput
              id="field-knownSubreddits"
              value={field.value}
              onChange={field.onChange}
              placeholder="freelance, r/consulting"
              normalize={normalizeSubreddit}
              invalidMessage="Community names use letters, numbers and underscores, 2–21 characters."
              describedById="field-knownSubreddits-helper"
            />
          )} />
        </Field>
      )}
      <Field id="field-recency" label="How recent should opportunities be?" required>
        <Controller control={control} name="recency" render={({ field }) => (
          <OptionCards id="field-recency" name="recency" columns={2} options={RECENCY} value={field.value} onChange={field.onChange} />
        )} />
      </Field>
      <Field id="field-participationStyle" label="How should your company participate?" required>
        <Controller control={control} name="participationStyle" render={({ field }) => (
          <OptionCards id="field-participationStyle" name="participationStyle" options={PARTICIPATION} value={field.value} onChange={field.onChange} />
        )} />
      </Field>
      <Field id="field-exclusions" label="Which conversations should Prosp3ct avoid?" helper="Selected by default. Deselect anything you do want to see.">
        <Controller control={control} name="exclusions" render={({ field }) => (
          <ChipSelect id="field-exclusions" options={DEFAULT_EXCLUSIONS.map((c) => ({ value: c, label: c }))} value={field.value} onChange={field.onChange} />
        )} />
      </Field>
      <Field id="field-customExclusions" label="Anything else to avoid?" error={err("customExclusions")}>
        <Textarea id="field-customExclusions" placeholder="Exclude enterprise procurement discussions and businesses outside Europe." {...register("customExclusions")} />
      </Field>
    </div>
  );
}
