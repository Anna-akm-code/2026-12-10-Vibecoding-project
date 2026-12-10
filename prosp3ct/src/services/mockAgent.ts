import type { BusinessProfile, CustomerUnderstanding, MissingInformationItem, RecommendedSubreddit } from "@/types/business";
import type { Opportunity, SuggestedApproach } from "@/types/opportunity";
import type { SearchStrategy } from "@/types/search";
import { DEMO_LINK, MOCK_OPPORTUNITIES } from "@/mocks/mockOpportunities";
import { MOCK_STRATEGY_BASE } from "@/mocks/mockSearchStrategy";
import { WEBSITE_SUGGESTIONS } from "@/mocks/mockBusinessProfile";
import { CUSTOMER_TYPES, OFFER_TYPES, RECENCY, SIGNALS } from "@/utils/labels";
import { actionFor, classify, totalScore } from "@/utils/scoring";
import type { Prosp3ctAgent } from "./agent";

export const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const agentDelay = () => delay(700 + Math.floor(Math.random() * 700));

export const SEARCH_STAGES = [
  "Understanding customer language",
  "Building problem and intent queries",
  "Identifying relevant communities",
  "Reviewing recent discussions",
  "Excluding weak and unsuitable matches",
  "Ranking qualified opportunities",
];

function firstSentence(text: string): string {
  const s = text.split(/(?<=[.!?])\s/)[0] ?? text;
  return s.trim().replace(/\.$/, "");
}

function splitPoints(text: string): string[] {
  return text
    .split(/[,;.\n]| and /)
    .map((s) => s.trim())
    .filter((s) => s.length > 3)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .slice(0, 5);
}

const BASE_SUBREDDITS: RecommendedSubreddit[] = [
  { name: "r/freelance", relevanceReason: "Freelancers regularly ask about invoicing, pricing and late-paying clients.", audienceType: "Freelancers and independent professionals", confidence: "high", enabled: true },
  { name: "r/consulting", relevanceReason: "Independent consultants discuss tooling and client administration.", audienceType: "Consultants", confidence: "high", enabled: true },
  { name: "r/smallbusiness", relevanceReason: "Owners discuss cash flow, payment follow-up and software choices.", audienceType: "Small business owners", confidence: "medium", enabled: true },
  { name: "r/Entrepreneur", relevanceReason: "Broad founder audience; useful for urgent-problem discussions.", audienceType: "Founders", confidence: "medium", enabled: true },
  { name: "r/freelanceWriters", relevanceReason: "Writers frequently share payment-reminder frustrations.", audienceType: "Freelance writers", confidence: "medium", enabled: true },
  { name: "r/accounting", relevanceReason: "Mostly practitioners; useful for research rather than engagement.", audienceType: "Accounting professionals", confidence: "low", enabled: false },
];

export class MockProsp3ctAgent implements Prosp3ctAgent {
  async analyzeWebsite(url: string): Promise<Partial<BusinessProfile>> {
    await delay(1200);
    // Simulate a failure for obviously unreachable addresses so the error state can be seen.
    if (/fail|invalid|localhost/i.test(url)) throw new Error("website-unreachable");
    return { ...WEBSITE_SUGGESTIONS, website: url };
  }

  async analyzeBusiness(p: BusinessProfile): Promise<CustomerUnderstanding> {
    await agentDelay();
    const offerNoun = OFFER_TYPES.find((o) => o.value === p.offerType)?.noun ?? "an offer";
    const missing: MissingInformationItem[] = [];
    if (p.alternatives.length === 0)
      missing.push({ id: "alternatives", label: "Alternatives customers use today", reason: "Alternatives help Prosp3ct find switching and comparison conversations.", severity: "important" });
    if (!p.urgencyCriteria)
      missing.push({ id: "urgency", label: "What makes the problem urgent", reason: "Urgency criteria help separate pressing problems from general curiosity.", severity: "useful" });
    if (!p.website)
      missing.push({ id: "website", label: "Company website", reason: "A website lets the agent check that the profile matches your public positioning.", severity: "useful" });
    if (p.subredditPreference !== "manual" && p.knownSubreddits.length === 0)
      missing.push({ id: "communities", label: "Communities you already know", reason: "Known communities can confirm or refine the recommended list.", severity: "useful" });

    const completeness = 100 - missing.reduce((s, m) => s + (m.severity === "important" ? 10 : 4), 0);
    const confidence = Math.max(45, Math.min(92, completeness - 4));

    const subreddits: RecommendedSubreddit[] =
      p.subredditPreference === "manual" && p.knownSubreddits.length > 0
        ? p.knownSubreddits.map((name) => ({ name, relevanceReason: "Added by you during onboarding.", audienceType: "Your selection", confidence: "high", enabled: true }))
        : BASE_SUBREDDITS.map((s) => ({ ...s }));

    const alt = p.alternatives;
    const altPhrase = alt[0] ?? "spreadsheets";

    return {
      businessSummary: `${p.companyName || p.offerName} offers ${offerNoun} called ${p.offerName}. ${firstSentence(p.offerDescription)}.`,
      targetCustomerSummary: firstSentence(p.idealCustomerDescription) + ".",
      primaryProblems: [
        firstSentence(p.problemSituation),
        "Cannot clearly see which clients still owe money",
        "Spends time writing awkward payment reminders",
        "Current tools feel too complex for a one-person business",
      ],
      desiredOutcomes: splitPoints(p.desiredOutcome).slice(0, 4),
      buyerLanguage: [
        "What is the simplest invoicing tool for a freelancer?",
        `Is there an alternative to tracking invoices in ${altPhrase}?`,
        "How do solo consultants follow up on late payments?",
        "QuickBooks feels too complicated for my small business.",
        "What do other freelancers use for invoices?",
      ],
      highIntentPhrases: p.valuableSignals.map((s) => SIGNALS.find((x) => x.value === s)?.short ?? s),
      lowerIntentPhrases: ["General questions about invoice formatting", "Sharing a personal template", "Accounting theory discussions"],
      alternatives: alt.length ? alt : ["Spreadsheets", "Manual reminders", "Doing nothing"],
      differentiationPoints: splitPoints(p.differentiators),
      recommendedSubreddits: subreddits,
      exclusionRules: [...p.exclusions, ...(p.customExclusions ? [p.customExclusions] : [])],
      searchAssumptions: [
        { id: "a1", statement: `${p.customerTypes[0] ?? CUSTOMER_TYPES[0]} contexts are considered commercially relevant even without a registered company.`, basis: "Based on your customer types and company size.", editable: true },
        { id: "a2", statement: `${p.languages.join(", ")}-language discussions from ${p.regions.join(", ")} are eligible.`, basis: "Based on your regions and languages.", editable: true },
        { id: "a3", statement: "Recommendation requests receive higher priority than general problem discussions.", basis: `Based on the ${p.participationStyle.replace("-", " ")} participation style.`, editable: true },
        { id: "a4", statement: "Student and hobby contexts are excluded.", basis: "Based on your exclusions.", editable: true },
      ],
      confidence,
      missingInformation: missing,
    };
  }

  async buildSearchStrategy(u: CustomerUnderstanding, p: BusinessProfile): Promise<SearchStrategy> {
    await agentDelay();
    return {
      ...MOCK_STRATEGY_BASE,
      problemQueries: [...u.primaryProblems.slice(0, 2).map((s) => s.toLowerCase()), ...MOCK_STRATEGY_BASE.problemQueries.slice(0, 2)],
      recommendationQueries: [...MOCK_STRATEGY_BASE.recommendationQueries, ...u.buyerLanguage.slice(0, 1)],
      subreddits: u.recommendedSubreddits.filter((s) => s.enabled).map((s) => s.name),
      languages: p.languages,
      regionRules: p.regions.map((r) => `Prefer discussions that indicate ${r}, or do not state a location`),
      recency: RECENCY.find((r) => r.value === p.recency)?.label ?? "Last 30 days",
    };
  }

  async discoverConversations(strategy: SearchStrategy, onStage?: (i: number) => void): Promise<Opportunity[]> {
    for (let i = 0; i < SEARCH_STAGES.length; i++) {
      onStage?.(i);
      await delay(950);
    }
    onStage?.(SEARCH_STAGES.length);
    const now = Date.now();
    return MOCK_OPPORTUNITIES.map(({ hoursAgo, hardExclusion, ...t }) => {
      const classification = classify(t.score, hardExclusion);
      const opp: Opportunity = {
        ...t,
        source: "reddit",
        url: DEMO_LINK,
        isDemoLink: true,
        publishedAt: new Date(now - hoursAgo * 3600_000).toISOString(),
        overallScore: totalScore(t.score),
        classification,
        recommendedAction: actionFor(classification),
        status: "new",
      };
      return opp;
    }).sort((a, b) => b.overallScore - a.overallScore);
  }

  async generateEngagementGuidance(o: Opportunity, u: CustomerUnderstanding | null): Promise<SuggestedApproach> {
    await agentDelay();
    const productMention = o.recommendedAction === "transparent-product-reply";
    const diff = u?.differentiationPoints.slice(0, 2).join(" and ").toLowerCase() || "a simpler setup";
    const draft = productMention
      ? `I was in a similar spot — spreadsheets work until you have more than a handful of clients and then it’s easy to lose track of who has paid.\n\nA few things worth looking for in any tool: a clear list of unpaid invoices, automatic reminders you can tone down, and no accounting setup if you don’t need it.\n\nFull disclosure: I work on ClearBill, which was built for exactly this one-person case (${diff}). There’s a free trial if you want to compare it with the others people suggest here. Happy to answer questions either way.`
      : `This is such a common situation. What has worked for me:\n\n1. Send the first reminder a few days after the due date, short and friendly, with the invoice attached again.\n2. For the second, state the amount, the original date and a specific new date.\n3. Keep a simple list of what is outstanding so nothing slips — even a spreadsheet works if you check it weekly.\n\nMost clients pay after a clear, polite second nudge.`;
    return {
      objective: productMention
        ? "Answer the request honestly and mention the product as one option, with disclosure."
        : "Help with the question itself. Do not lead with a product or link.",
      tone: productMention ? "Helpful, peer-to-peer, transparent" : "Practical and generous, no sales language",
      talkingPoints: productMention
        ? ["What to look for in a simple invoicing tool", "Your own experience with the problem", "Disclose your relationship with the product", "Invite questions rather than pushing a sign-up"]
        : ["Concrete steps or wording the author can use today", "Acknowledge the relationship concern", "Leave the product out unless asked"],
      disclosureNeeded: productMention,
      draft,
    };
  }
}
