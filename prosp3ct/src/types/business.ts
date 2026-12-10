export type OpportunitySignal =
  | "recommendation-request"
  | "alternative-search"
  | "competitor-frustration"
  | "urgent-business-problem"
  | "solution-comparison"
  | "task-guidance"
  | "purchase-or-implementation"
  | "budget-mentioned"
  | "specialist-search";

export type OfferType =
  | "saas"
  | "consultancy"
  | "professional-service"
  | "agency"
  | "digital-product"
  | "course-coaching"
  | "marketplace"
  | "physical-b2b"
  | "other";

export type DesiredConversion =
  | "visit-website"
  | "start-trial"
  | "book-call"
  | "request-quote"
  | "join-waitlist"
  | "download-resource"
  | "start-conversation";

export type Maturity = "available" | "beta" | "waitlist" | "validation";
export type ServiceMode = "fully-online" | "region-restricted" | "local";
export type SubredditPreference = "recommend" | "search-broadly" | "manual";
export type Recency = "24h" | "7d" | "30d" | "90d";
export type ParticipationStyle = "advice-first" | "balanced" | "product-opportunities";

export interface BusinessProfile {
  id: string;
  companyName?: string;
  website?: string;
  offerName: string;
  offerDescription: string;
  offerType: OfferType;
  desiredConversion: DesiredConversion;
  maturity: Maturity;
  idealCustomerDescription: string;
  customerTypes: string[];
  companySize: string;
  problemSituation: string;
  desiredOutcome: string;
  valuableSignals: OpportunitySignal[];
  alternatives: string[];
  differentiators: string;
  urgencyCriteria?: string;
  priceRange: string;
  regions: string[];
  serviceMode: ServiceMode;
  languages: string[];
  knownSubreddits: string[];
  subredditPreference: SubredditPreference;
  recency: Recency;
  participationStyle: ParticipationStyle;
  exclusions: string[];
  customExclusions?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RecommendedSubreddit {
  name: string;
  relevanceReason: string;
  audienceType: string;
  confidence: "high" | "medium" | "low";
  enabled: boolean;
}

export interface SearchAssumption {
  id: string;
  statement: string;
  basis: string;
  editable: boolean;
}

export interface MissingInformationItem {
  id: string;
  label: string;
  reason: string;
  severity: "important" | "useful";
}

export interface ProblemToDetect {
  id: string;
  statement: string;
  customerLanguage: string;
  relevance: "high" | "medium";
}

export interface CustomerUnderstanding {
  businessSummary: string;
  targetCustomerSummary: string;
  primaryProblems: string[];
  desiredOutcomes: string[];
  buyerLanguage: string[];
  highIntentPhrases: string[];
  lowerIntentPhrases: string[];
  alternatives: string[];
  differentiationPoints: string[];
  recommendedSubreddits: RecommendedSubreddit[];
  exclusionRules: string[];
  searchAssumptions: SearchAssumption[];
  confidence: number;
  missingInformation: MissingInformationItem[];
}
