import type { CustomerUnderstanding } from "@/types/business";
import type { Opportunity } from "@/types/opportunity";
import { actionFor, classify, totalScore } from "@/utils/scoring";

/**
 * Re-derives total, classification and action from the dimension scores.
 * The real agent supplies the dimension scores; these rules stay in the frontend
 * so the ranking is explainable and consistent.
 */
export async function scoreConversation(conversation: Opportunity, _understanding: CustomerUnderstanding | null): Promise<Opportunity> {
  const hard = conversation.classification === "exclude" && conversation.detectedIntent === "irrelevant";
  const classification = classify(conversation.score, hard);
  return { ...conversation, overallScore: totalScore(conversation.score), classification, recommendedAction: actionFor(classification) };
}
