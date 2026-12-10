import type { OpportunitySignal } from "./business";

export interface EvidenceItem {
  label: string;
  value: string;
  sourceExcerpt?: string;
}

export interface OpportunityScore {
  problemSolutionFit: number;
  customerFit: number;
  intentStrength: number;
  businessContext: number;
  recency: number;
  engagementSuitability: number;
}

export interface SuggestedApproach {
  objective: string;
  tone: string;
  talkingPoints: string[];
  disclosureNeeded: boolean;
  draft?: string;
}

export type Classification = "act-now" | "contribute-value" | "research" | "exclude";
export type RecommendedAction =
  | "transparent-product-reply"
  | "value-first-reply"
  | "monitor"
  | "ignore";
export type OpportunityStatus = "new" | "reviewing" | "saved" | "acted" | "dismissed";
export type DetectedIntent = OpportunitySignal | "research" | "irrelevant";

export interface Opportunity {
  id: string;
  title: string;
  source: "reddit";
  subreddit: string;
  authorLabel: string;
  publishedAt: string;
  url: string;
  excerpt: string;
  detectedProblem: string;
  detectedIntent: DetectedIntent;
  customerFitSummary: string;
  evidence: EvidenceItem[];
  score: OpportunityScore;
  overallScore: number;
  confidence: "high" | "medium" | "low";
  classification: Classification;
  recommendedAction: RecommendedAction;
  actionReason: string;
  risks: string[];
  communityConsiderations: string[];
  suggestedApproach?: SuggestedApproach;
  status: OpportunityStatus;
  feedback?: "relevant" | "not-relevant";
  /** Prototype only: true while url points to a demonstration link rather than a real post. */
  isDemoLink?: boolean;
}

export type FeedbackReason =
  | "wrong-customer"
  | "wrong-problem"
  | "no-commercial-intent"
  | "too-old"
  | "promotion-unsuitable"
  | "other";

export type SelfReportedOutcome =
  | "no-response"
  | "received-reply"
  | "website-visit"
  | "trial-signup"
  | "meeting-booked"
  | "not-relevant-after-review"
  | "other";

/** User-owned decisions that live alongside agent output. */
export interface OpportunityDecision {
  status: OpportunityStatus;
  notes?: string;
  outcome?: SelfReportedOutcome;
  feedback?: "relevant" | "not-relevant";
  feedbackReason?: FeedbackReason;
  draft?: string;
  updatedAt: string;
  savedAt?: string;
}
