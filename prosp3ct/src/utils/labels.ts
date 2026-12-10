import type {
  DesiredConversion,
  Maturity,
  OfferType,
  OpportunitySignal,
  ParticipationStyle,
  Recency,
  ServiceMode,
} from "@/types/business";
import type {
  Classification,
  DetectedIntent,
  FeedbackReason,
  OpportunityStatus,
  RecommendedAction,
  SelfReportedOutcome,
} from "@/types/opportunity";

export const OFFER_TYPES: { value: OfferType; label: string; noun: string }[] = [
  { value: "saas", label: "SaaS or software", noun: "software" },
  { value: "consultancy", label: "Consultancy", noun: "a consultancy service" },
  { value: "professional-service", label: "Professional service", noun: "a professional service" },
  { value: "agency", label: "Agency service", noun: "an agency service" },
  { value: "digital-product", label: "Digital product", noun: "a digital product" },
  { value: "course-coaching", label: "Course or coaching", noun: "a course or coaching programme" },
  { value: "marketplace", label: "Marketplace", noun: "a marketplace" },
  { value: "physical-b2b", label: "Physical B2B product", noun: "a physical B2B product" },
  { value: "other", label: "Other", noun: "an offer" },
];

export const CONVERSIONS: { value: DesiredConversion; label: string; phrase: string }[] = [
  { value: "visit-website", label: "Visit the website", phrase: "a website visit" },
  { value: "start-trial", label: "Start a free trial", phrase: "a free trial" },
  { value: "book-call", label: "Book a call", phrase: "a booked call" },
  { value: "request-quote", label: "Request a quote", phrase: "a quote request" },
  { value: "join-waitlist", label: "Join a waitlist", phrase: "joining the waitlist" },
  { value: "download-resource", label: "Download a resource", phrase: "a resource download" },
  { value: "start-conversation", label: "Start a conversation", phrase: "starting a conversation" },
];

export const MATURITY: { value: Maturity; label: string }[] = [
  { value: "available", label: "Available now" },
  { value: "beta", label: "Beta or early access" },
  { value: "waitlist", label: "Waitlist only" },
  { value: "validation", label: "Still validating the idea" },
];

export const CUSTOMER_TYPES = [
  "Solo entrepreneur or freelancer",
  "Founder",
  "Small business owner",
  "Consultant",
  "Agency",
  "Marketing professional",
  "Sales professional",
  "Developer or technical leader",
  "HR or recruitment professional",
  "Operations professional",
  "E-commerce business",
  "Other",
];

export const COMPANY_SIZES = ["One person", "2–10 employees", "11–50", "51–250", "250+", "Any size"];

export const SIGNALS: { value: OpportunitySignal; label: string; short: string; explain: string }[] = [
  { value: "recommendation-request", label: "Asking for a product or service recommendation", short: "Recommendation request", explain: "The author is actively asking what to use or who to hire." },
  { value: "alternative-search", label: "Looking for an alternative", short: "Alternative search", explain: "The author wants to replace a current tool or approach." },
  { value: "competitor-frustration", label: "Complaining about an existing solution", short: "Competitor frustration", explain: "Dissatisfaction with a current option often precedes switching." },
  { value: "urgent-business-problem", label: "Describing an urgent business problem", short: "Urgent problem", explain: "A cost, deadline or risk makes the problem worth solving now." },
  { value: "solution-comparison", label: "Comparing products or approaches", short: "Solution comparison", explain: "The author is evaluating options and open to input." },
  { value: "task-guidance", label: "Asking how to complete a relevant task", short: "Task guidance", explain: "Useful for value-first contributions; intent to buy is lower." },
  { value: "purchase-or-implementation", label: "Planning to buy, hire or implement something", short: "Purchase planning", explain: "The author has decided to act and is choosing how." },
  { value: "budget-mentioned", label: "Mentioning budget or willingness to pay", short: "Budget mentioned", explain: "Explicit budget separates casual interest from commercial intent." },
  { value: "specialist-search", label: "Looking for a consultant, agency or specialist", short: "Specialist search", explain: "The author wants outside expertise rather than a tool." },
];

export function signalShort(intent: DetectedIntent): string {
  if (intent === "research") return "Research only";
  if (intent === "irrelevant") return "No commercial signal";
  return SIGNALS.find((s) => s.value === intent)?.short ?? intent;
}

export const PRICE_RANGES = [
  "Free",
  "Free trial or freemium",
  "Under €50",
  "€50–€500",
  "€500–€2,000",
  "€2,000–€10,000",
  "More than €10,000",
  "Varies significantly",
];

export const REGIONS = ["Worldwide", "Europe", "United Kingdom", "United States", "Canada", "Finland", "Custom countries"];
export const LANGUAGES = ["English", "Finnish", "Swedish", "German", "Spanish", "French", "Other"];

export const SERVICE_MODES: { value: ServiceMode; label: string }[] = [
  { value: "fully-online", label: "Fully online" },
  { value: "region-restricted", label: "Online with regional restrictions" },
  { value: "local", label: "Local or in-person" },
];

export const RECENCY: { value: Recency; label: string; days: number }[] = [
  { value: "24h", label: "Last 24 hours", days: 1 },
  { value: "7d", label: "Last 7 days", days: 7 },
  { value: "30d", label: "Last 30 days", days: 30 },
  { value: "90d", label: "Last 3 months", days: 90 },
];

export const PARTICIPATION: { value: ParticipationStyle; label: string; description: string }[] = [
  { value: "advice-first", label: "Advice first", description: "Prioritise conversations where your expertise can help, even if the product should not be mentioned immediately." },
  { value: "balanced", label: "Balanced", description: "Prioritise relevant conversations and recommend the product only when it naturally fits." },
  { value: "product-opportunities", label: "Product opportunities", description: "Prioritise explicit recommendation requests, alternative searches and purchasing discussions." },
];

export const DEFAULT_EXCLUSIONS = [
  "Student assignments and homework",
  "Personal or sensitive circumstances",
  "Hobby projects without business context",
  "Job-seeking discussions",
  "Posts where promotion is prohibited",
  "Very old or inactive discussions",
  "Weakly related keyword matches",
  "Vendor self-promotion",
];

export const CLASSIFICATION: Record<Classification, { label: string; tone: "strong" | "value" | "research" | "excluded"; short: string }> = {
  "act-now": { label: "Strong opportunity", short: "Act now", tone: "strong" },
  "contribute-value": { label: "Value-first conversation", short: "Contribute value", tone: "value" },
  research: { label: "Research insight", short: "Research", tone: "research" },
  exclude: { label: "Excluded as noise", short: "Exclude", tone: "excluded" },
};

export const ACTIONS: Record<RecommendedAction, string> = {
  "transparent-product-reply": "Transparent product reply",
  "value-first-reply": "Value-first contribution",
  monitor: "Monitor",
  ignore: "Ignore",
};

export const STATUS_LABEL: Record<OpportunityStatus, string> = {
  new: "New",
  reviewing: "Reviewing",
  saved: "Saved",
  acted: "Acted",
  dismissed: "Dismissed",
};

export const FEEDBACK_REASONS: { value: FeedbackReason; label: string }[] = [
  { value: "wrong-customer", label: "Wrong customer" },
  { value: "wrong-problem", label: "Wrong problem" },
  { value: "no-commercial-intent", label: "No commercial intent" },
  { value: "too-old", label: "Too old" },
  { value: "promotion-unsuitable", label: "Promotion unsuitable" },
  { value: "other", label: "Other" },
];

export const OUTCOMES: { value: SelfReportedOutcome; label: string }[] = [
  { value: "no-response", label: "No response yet" },
  { value: "received-reply", label: "Received a reply" },
  { value: "website-visit", label: "Website visit" },
  { value: "trial-signup", label: "Trial or sign-up" },
  { value: "meeting-booked", label: "Meeting booked" },
  { value: "not-relevant-after-review", label: "Not relevant after review" },
  { value: "other", label: "Other" },
];
