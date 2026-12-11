import type { Classification, OpportunityScore, RecommendedAction } from "@/types/opportunity";

/** Maximum points per dimension. Sums to 100. */
export const SCORE_WEIGHTS: Record<keyof OpportunityScore, { max: number; label: string }> = {
  problemSolutionFit: { max: 25, label: "Problem-solution fit" },
  customerFit: { max: 20, label: "Ideal-customer fit" },
  intentStrength: { max: 20, label: "Commercial intent" },
  businessContext: { max: 15, label: "Business context" },
  recency: { max: 10, label: "Recency" },
  engagementSuitability: { max: 10, label: "Engagement suitability" },
};

export const SCORE_KEYS = Object.keys(SCORE_WEIGHTS) as (keyof OpportunityScore)[];

export function clampScore(score: OpportunityScore): OpportunityScore {
  const out = { ...score };
  for (const k of SCORE_KEYS) {
    out[k] = Math.max(0, Math.min(SCORE_WEIGHTS[k].max, Math.round(score[k])));
  }
  return out;
}

export function totalScore(score: OpportunityScore): number {
  const c = clampScore(score);
  return SCORE_KEYS.reduce((sum, k) => sum + c[k], 0);
}

/**
 * Classification needs both a total and enough intent: a well-fitting topic with no
 * commercial signal should never be presented as "act now".
 */
export function classify(score: OpportunityScore, hardExclusion = false): Classification {
  if (hardExclusion) return "exclude";
  const total = totalScore(score);
  if (total >= 80 && score.intentStrength >= 15) return "act-now";
  if (total >= 65) return "contribute-value";
  if (total >= 40) return "research";
  return "exclude";
}

export function actionFor(classification: Classification): RecommendedAction {
  switch (classification) {
    case "act-now":
      return "transparent-product-reply";
    case "contribute-value":
      return "value-first-reply";
    case "research":
      return "monitor";
    case "exclude":
      return "ignore";
  }
}

export function confidenceLabel(confidence: number): "Strong" | "Good" | "Needs detail" {
  if (confidence >= 80) return "Strong";
  if (confidence >= 60) return "Good";
  return "Needs detail";
}
