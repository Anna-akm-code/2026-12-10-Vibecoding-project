import { z } from "zod";

const signalEnum = z.enum([
  "recommendation-request",
  "alternative-search",
  "competitor-frustration",
  "urgent-business-problem",
  "solution-comparison",
  "task-guidance",
  "purchase-or-implementation",
  "budget-mentioned",
  "specialist-search",
]);

/* ---------- Onboarding form ---------- */

export const onboardingSchema = z.object({
  companyName: z.string().max(80, "Keep the company name under 80 characters."),
  website: z
    .string()
    .trim()
    .refine((v) => v === "" || /^https?:\/\/[^\s.]+\.[^\s]{2,}$/i.test(v), {
      message: "Enter a full address such as https://yourcompany.com.",
    }),
  offerName: z.string().trim().min(2, "Name the product or service you want people to discover.").max(60, "Keep the name under 60 characters."),
  offerDescription: z
    .string()
    .trim()
    .min(40, "Describe the specific offer in at least 40 characters.")
    .max(500, "Keep the description under 500 characters."),
  offerType: z.enum(["saas", "consultancy", "professional-service", "agency", "digital-product", "course-coaching", "marketplace", "physical-b2b", "other"], { message: "Choose the type of offer." }),
  desiredConversion: z.enum(["visit-website", "start-trial", "book-call", "request-quote", "join-waitlist", "download-resource", "start-conversation"], { message: "Choose what an interested person should do next." }),
  maturity: z.enum(["available", "beta", "waitlist", "validation"], { message: "Tell Prosp3ct whether the offer is available." }),
  idealCustomerDescription: z.string().trim().min(30, "Describe who benefits in at least 30 characters.").max(600, "Keep this under 600 characters."),
  customerTypes: z.array(z.string()).min(1, "Select at least one customer type.").max(3, "Select up to three customer types."),
  companySize: z.string().min(1, "Choose a typical organisation size."),
  problemSituation: z
    .string()
    .trim()
    .min(60, "Explain the customer’s situation in at least 60 characters.")
    .max(600, "Keep the situation under 600 characters."),
  desiredOutcome: z.string().trim().min(20, "Describe the outcome in at least 20 characters.").max(500, "Keep this under 500 characters."),
  valuableSignals: z.array(signalEnum).min(1, "Select at least one commercial signal.").max(5, "Select up to five signals."),
  alternatives: z.array(z.string()),
  differentiators: z.string().trim().min(30, "Give two or three concrete reasons, in at least 30 characters.").max(600, "Keep this under 600 characters."),
  urgencyCriteria: z.string().max(500, "Keep this under 500 characters."),
  priceRange: z.string().min(1, "Choose an investment level."),
  regions: z.array(z.string()).min(1, "Choose where your customers can be served."),
  serviceMode: z.enum(["fully-online", "region-restricted", "local"], { message: "Choose how you deliver the offer." }),
  languages: z.array(z.string()).min(1, "Choose at least one conversation language."),
  subredditPreference: z.enum(["recommend", "search-broadly", "manual"]),
  knownSubreddits: z.array(z.string()),
  recency: z.enum(["24h", "7d", "30d", "90d"]),
  participationStyle: z.enum(["advice-first", "balanced", "product-opportunities"]),
  exclusions: z.array(z.string()),
  customExclusions: z.string().max(500, "Keep this under 500 characters."),
}).superRefine((v, ctx) => {
  if (v.subredditPreference === "manual" && v.knownSubreddits.length === 0) {
    ctx.addIssue({ code: "custom", path: ["knownSubreddits"], message: "Add at least one community, or let Prosp3ct recommend them." });
  }
});

export type OnboardingValues = z.infer<typeof onboardingSchema>;

export const STEP_FIELDS: (keyof OnboardingValues)[][] = [
  ["companyName", "website", "offerName", "offerDescription", "offerType", "desiredConversion", "maturity"],
  ["idealCustomerDescription", "customerTypes", "companySize", "problemSituation", "desiredOutcome"],
  ["valuableSignals", "alternatives", "differentiators", "urgencyCriteria", "priceRange"],
  ["regions", "serviceMode", "languages", "subredditPreference", "knownSubreddits", "recency", "participationStyle", "exclusions", "customExclusions"],
];

/* ---------- Future API response validation ---------- */

export const customerUnderstandingSchema = z.object({
  businessSummary: z.string(),
  targetCustomerSummary: z.string(),
  primaryProblems: z.array(z.string()),
  desiredOutcomes: z.array(z.string()),
  buyerLanguage: z.array(z.string()),
  highIntentPhrases: z.array(z.string()),
  lowerIntentPhrases: z.array(z.string()),
  alternatives: z.array(z.string()),
  differentiationPoints: z.array(z.string()),
  recommendedSubreddits: z.array(
    z.object({
      name: z.string(),
      relevanceReason: z.string(),
      audienceType: z.string(),
      confidence: z.enum(["high", "medium", "low"]),
      enabled: z.boolean(),
    }),
  ),
  exclusionRules: z.array(z.string()),
  searchAssumptions: z.array(z.object({ id: z.string(), statement: z.string(), basis: z.string(), editable: z.boolean() })),
  confidence: z.number().min(0).max(100),
  missingInformation: z.array(z.object({ id: z.string(), label: z.string(), reason: z.string(), severity: z.enum(["important", "useful"]) })),
});

export const searchStrategySchema = z.object({
  problemQueries: z.array(z.string()),
  recommendationQueries: z.array(z.string()),
  alternativeQueries: z.array(z.string()),
  triggerQueries: z.array(z.string()),
  negativeQueries: z.array(z.string()),
  subreddits: z.array(z.string()),
  languages: z.array(z.string()),
  regionRules: z.array(z.string()),
  recency: z.string(),
});

const scoreSchema = z.object({
  problemSolutionFit: z.number(),
  customerFit: z.number(),
  intentStrength: z.number(),
  businessContext: z.number(),
  recency: z.number(),
  engagementSuitability: z.number(),
});

export const suggestedApproachSchema = z.object({
  objective: z.string(),
  tone: z.string(),
  talkingPoints: z.array(z.string()),
  disclosureNeeded: z.boolean(),
  draft: z.string().optional(),
});

export const opportunitySchema = z.object({
  id: z.string(),
  title: z.string(),
  source: z.literal("reddit"),
  subreddit: z.string(),
  authorLabel: z.string(),
  publishedAt: z.string(),
  url: z.string().url(),
  excerpt: z.string(),
  detectedProblem: z.string(),
  detectedIntent: z.union([signalEnum, z.literal("research"), z.literal("irrelevant")]),
  customerFitSummary: z.string(),
  evidence: z.array(z.object({ label: z.string(), value: z.string(), sourceExcerpt: z.string().optional() })),
  score: scoreSchema,
  overallScore: z.number(),
  confidence: z.enum(["high", "medium", "low"]),
  classification: z.enum(["act-now", "contribute-value", "research", "exclude"]),
  recommendedAction: z.enum(["transparent-product-reply", "value-first-reply", "monitor", "ignore"]),
  actionReason: z.string(),
  risks: z.array(z.string()),
  communityConsiderations: z.array(z.string()),
  suggestedApproach: suggestedApproachSchema.optional(),
  status: z.enum(["new", "reviewing", "saved", "acted", "dismissed"]),
  feedback: z.enum(["relevant", "not-relevant"]).optional(),
  isDemoLink: z.boolean().optional(),
});
