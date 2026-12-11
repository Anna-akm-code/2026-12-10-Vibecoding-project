import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Ban, Briefcase, Building2, CheckCircle2, CircleDot, ExternalLink, Flame, GitCompareArrows, Lightbulb, Menu, MessageCircleQuestion, Repeat, Rocket, Sparkles, Store, User, Users } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Wordmark } from "@/components/brand/Wordmark";
import { ClassificationBadge, ScoreRing } from "@/components/feedback/Badges";
import { LANDING_EXAMPLES } from "@/mocks/landingExamples";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Prosp3ct — Find the conversations where your product belongs" },
      { name: "description", content: "Prosp3ct learns what you sell, who needs it and how customers describe the problem, then finds relevant Reddit conversations and explains which deserve your attention." },
      { property: "og:title", content: "Prosp3ct — Find the conversations where your product belongs" },
      { property: "og:description", content: "Customer-aware Reddit conversation discovery for B2B companies." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const NAV = [["How it works", "#how"], ["What it finds", "#finds"], ["Who it’s for", "#who"], ["Example output", "#examples"]] as const;

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <Link to="/" aria-label="Prosp3ct home"><Wordmark /></Link>
          <nav aria-label="Sections" className="ml-6 hidden gap-6 text-sm text-muted-foreground md:flex">
            {NAV.map(([l, h]) => <a key={h} href={h} className="hover:text-foreground">{l}</a>)}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link to="/onboarding" search={{ demo: true }} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "hidden sm:inline-flex")}>View demo</Link>
            <Link to="/onboarding" className={buttonVariants({ size: "sm" })}>Build my search profile</Link>
            <Sheet>
              <SheetTrigger className="grid size-11 place-items-center rounded-lg hover:bg-accent md:hidden" aria-label="Open menu"><Menu className="size-5" aria-hidden /></SheetTrigger>
              <SheetContent side="right" className="w-72">
                <SheetHeader className="text-left"><SheetTitle><Wordmark /></SheetTitle></SheetHeader>
                <nav aria-label="Sections" className="mt-4 flex flex-col px-4">
                  {NAV.map(([l, h]) => <a key={h} href={h} className="flex min-h-11 items-center border-b border-border text-sm">{l}</a>)}
                  <Link to="/onboarding" search={{ demo: true }} className={buttonVariants({ variant: "outline", className: "mt-4" })}>View demo</Link>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-20">
          <div>
            <p className="text-sm font-medium text-primary">B2B conversation discovery</p>
            <h1 className="mt-4 text-[40px] font-semibold leading-[1.05] tracking-tight sm:text-[52px] lg:text-[60px]">Find the conversations where your product belongs.</h1>
            <p className="measure mt-6 text-[17px] leading-relaxed text-muted-foreground">Prosp3ct learns what you sell, who needs it and how potential customers describe the problem. It then finds relevant Reddit conversations and explains which ones deserve your attention.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/onboarding" className={buttonVariants({ size: "lg" })}>Build my search profile <ArrowRight aria-hidden /></Link>
              <a href="#examples" className={buttonVariants({ size: "lg", variant: "outline" })}>View example opportunities</a>
            </div>
            <p className="mt-6 flex items-start gap-2 text-sm text-muted-foreground"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />No automatic posting. No mass messaging. Every opportunity stays under your control.</p>
          </div>
          <HeroPreview />
        </section>

        {/* Problem */}
        <section className="border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <h2 className="max-w-2xl text-[28px] font-semibold tracking-tight sm:text-4xl">Your customers rarely use your marketing language.</h2>
            <div className="mt-10 grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-center">
              <figure className="rounded-2xl border border-border bg-surface p-6">
                <figcaption className="text-xs font-medium text-muted-foreground">Company language</figcaption>
                <blockquote className="mt-3 text-lg leading-snug">“Automated accounts-receivable workflow for independent professionals.”</blockquote>
              </figure>
              <ArrowRight className="mx-auto size-5 rotate-90 text-coral md:rotate-0" aria-hidden />
              <figure className="rounded-2xl border border-info/20 bg-info-soft p-6">
                <figcaption className="text-xs font-medium text-info">Customer language</figcaption>
                <blockquote className="mt-3 text-lg leading-snug">“I’m a freelancer and keep forgetting which clients still owe me money. Is there a simple tool for this?”</blockquote>
              </figure>
            </div>
            <p className="measure mt-8 text-[15px] leading-relaxed text-muted-foreground">Prosp3ct translates product descriptions into the questions, frustrations, alternatives and buying signals customers actually use.</p>
          </div>
        </section>

        {/* How */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
          <h2 className="text-[28px] font-semibold tracking-tight sm:text-4xl">How it works</h2>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Describe your business", "Tell the agent what you sell, who benefits and what problem exists before someone finds you."],
              ["Confirm the understanding", "Review the generated customer profile, buyer language and search assumptions."],
              ["Discover conversations", "Prosp3ct searches for relevant problem, recommendation and alternative discussions."],
              ["Review qualified opportunities", "See the original link, evidence, fit score and recommended next step."],
            ].map(([t, d], i) => (
              <li key={t} className="rounded-2xl border border-border bg-card p-6 shadow-card">
                <span className="grid size-8 place-items-center rounded-lg bg-navy text-sm font-semibold text-navy-foreground tabular">{i + 1}</span>
                <h3 className="mt-4 font-semibold">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Finds */}
        <section id="finds" className="scroll-mt-20 bg-navy text-navy-foreground">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <h2 className="text-[28px] font-semibold tracking-tight sm:text-4xl">What it finds</h2>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                [MessageCircleQuestion, "Recommendation requests", "“What do other solo consultants use for invoices?”"],
                [Repeat, "Competitor alternatives", "“FreshBooks alternative for a very small business?”"],
                [Flame, "Urgent business problems", "“Late payments are hurting my cash flow this month.”"],
                [GitCompareArrows, "Solution comparisons", "“Spreadsheet or invoicing app for six clients?”"],
              ].map(([Icon, t, ex]) => {
                const I = Icon as typeof Flame;
                return (
                  <div key={t as string} className="rounded-2xl border border-navy-foreground/10 bg-navy-foreground/5 p-6">
                    <I className="size-5 text-coral" aria-hidden />
                    <h3 className="mt-4 font-semibold">{t as string}</h3>
                    <p className="mt-2 text-sm opacity-75">{ex as string}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Noise */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="text-[28px] font-semibold tracking-tight sm:text-4xl">How it rejects noise</h2>
          <p className="measure mt-3 text-muted-foreground">A useful opportunity system must know what not to recommend.</p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              [CheckCircle2, "Relevant", "Solo consultant asks for an alternative to manual invoicing.", "border-success/25 bg-success-soft", "text-success"],
              [CircleDot, "Research", "Founder asks generally how other businesses manage late payments.", "border-info/25 bg-info-soft", "text-info"],
              [Ban, "Excluded", "Student asks for help creating a school invoice template.", "border-border bg-muted", "text-excluded"],
            ].map(([Icon, t, d, box, ic]) => {
              const I = Icon as typeof Ban;
              return (
                <div key={t as string} className={cn("rounded-2xl border p-6", box as string)}>
                  <p className={cn("flex items-center gap-2 text-sm font-semibold", ic as string)}><I className="size-4" aria-hidden />{t as string}</p>
                  <p className="mt-3 text-foreground">“{d as string}”</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Who */}
        <section id="who" className="scroll-mt-20 border-y border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <h2 className="text-[28px] font-semibold tracking-tight sm:text-4xl">Who it’s for</h2>
            <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3">
              {[[User, "Solo entrepreneurs"], [Rocket, "B2B SaaS teams"], [Briefcase, "Consultants"], [Users, "Specialist agencies"], [Building2, "Professional services"], [Store, "Early-stage growth teams"]].map(([Icon, t]) => {
                const I = Icon as typeof User;
                return <li key={t as string} className="flex min-h-16 items-center gap-3 rounded-xl border border-border bg-surface px-4 text-sm font-medium"><I className="size-4 text-muted-foreground" aria-hidden />{t as string}</li>;
              })}
            </ul>
          </div>
        </section>

        {/* Examples */}
        <section id="examples" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
          <h2 className="text-[28px] font-semibold tracking-tight sm:text-4xl">Example output</h2>
          <p className="measure mt-3 text-muted-foreground">Illustrative results for a fictional invoicing tool, ClearBill.</p>
          <ul className="mt-10 grid gap-4 lg:grid-cols-3">
            {LANDING_EXAMPLES.map((e) => (
              <li key={e.title} className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Reddit · {e.subreddit} · {e.when}</p>
                    <h3 className="mt-1.5 font-semibold leading-snug">{e.title}</h3>
                  </div>
                  <ScoreRing score={e.score} classification={e.classification} size="sm" />
                </div>
                <div className="mt-3"><ClassificationBadge classification={e.classification} short /></div>
                <p className="mt-3 flex-1 text-sm text-muted-foreground">{e.reason}</p>
                <a href="https://www.reddit.com/" target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline", size: "sm", className: "mt-5 self-start" })} aria-label={`Open original conversation (demo link): ${e.title}`}>
                  <ExternalLink aria-hidden /> Open original conversation
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="rounded-3xl bg-navy px-6 py-14 text-center text-navy-foreground sm:px-12">
            <h2 className="mx-auto max-w-2xl text-[28px] font-semibold tracking-tight sm:text-4xl">Stop monitoring everything. Start reviewing what matters.</h2>
            <p className="mt-4 opacity-75">Build a customer-aware search profile in approximately four minutes.</p>
            <Link to="/onboarding" className={buttonVariants({ size: "lg", className: "mt-8" })}>Create my Prosp3ct profile <ArrowRight aria-hidden /></Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center">
          <Wordmark size="sm" />
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <a href="#finds" className="hover:text-foreground">Product</a>
            <a href="#how" className="hover:text-foreground">How it works</a>
            <Link to="/settings" className="hover:text-foreground">Privacy</Link>
            <Link to="/settings" className="hover:text-foreground">Responsible use</Link>
            <a href="mailto:hello@prosp3ct.example" className="hover:text-foreground">Contact</a>
          </nav>
          <p className="text-xs text-muted-foreground md:ml-auto">Prototype workspace · data stays in your browser</p>
        </div>
      </footer>
    </div>
  );
}

function HeroPreview() {
  return (
    <div className="relative" aria-label="Product preview" role="img">
      <svg className="pointer-events-none absolute -left-2 top-16 hidden h-40 w-24 text-coral sm:block" viewBox="0 0 100 160" fill="none" aria-hidden>
        <path d="M10 10 C 90 20, 10 130, 90 150" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="animate-draw" opacity="0.6" />
      </svg>
      <div className="ml-auto max-w-sm rounded-2xl border border-info/20 bg-info-soft p-4 shadow-card">
        <p className="flex items-center gap-1.5 text-xs font-medium text-success"><CheckCircle2 className="size-3.5" aria-hidden />Customer profile understood</p>
        <p className="mt-1.5 text-sm font-medium">Solo consultants struggling with overdue invoices</p>
      </div>
      <div className="relative mt-6 rounded-2xl border border-border bg-card p-5 shadow-raised before:absolute before:inset-y-0 before:left-0 before:w-1 before:rounded-l-2xl before:bg-success">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Reddit · r/freelance · 5 hours ago</p>
            <p className="mt-1.5 font-semibold leading-snug">What is the simplest invoicing tool for a one-person consultancy?</p>
          </div>
          <ScoreRing score={91} classification="act-now" />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <ClassificationBadge classification="act-now" />
          <span className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-0.5 text-xs font-medium"><Sparkles className="size-3 text-info" aria-hidden />Explicit recommendation request</span>
        </div>
        <p className="mt-4 text-xs font-medium text-muted-foreground">Why it matches</p>
        <ul className="mt-1.5 space-y-1 text-sm">
          {["Author identifies as a solo consultant", "Currently relies on spreadsheets", "Explicitly rejects complex accounting tools"].map((t) => (
            <li key={t} className="flex gap-2"><span className="mt-2 size-1 shrink-0 rounded-full bg-coral" />{t}</li>
          ))}
        </ul>
        <span className={buttonVariants({ variant: "secondary", size: "sm", className: "mt-4" })}><ExternalLink aria-hidden />Open original conversation</span>
        <Lightbulb className="hidden" aria-hidden />
      </div>
    </div>
  );
}
