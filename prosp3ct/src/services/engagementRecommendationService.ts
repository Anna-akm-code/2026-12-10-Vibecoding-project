import type { CustomerUnderstanding } from "@/types/business";
import type { FeedbackReason, Opportunity, OpportunityStatus } from "@/types/opportunity";
import { agent } from "./agent";
import { workspace } from "./workspaceStore";

export function generateEngagementRecommendation(opportunity: Opportunity, understanding: CustomerUnderstanding | null) {
  return agent.generateEngagementGuidance(opportunity, understanding);
}

export async function saveOpportunityStatus(opportunityId: string, status: OpportunityStatus): Promise<boolean> {
  return workspace.updateDecision(opportunityId, { status });
}

/** Stored locally today; the real API will receive this to improve future ranking. */
export async function submitOpportunityFeedback(
  opportunityId: string,
  feedback: { value: "relevant" | "not-relevant"; reason?: FeedbackReason },
): Promise<boolean> {
  const patch: Parameters<typeof workspace.updateDecision>[1] = { feedback: feedback.value };
  if (feedback.reason) patch.feedbackReason = feedback.reason;
  if (feedback.value === "not-relevant") patch.status = "dismissed";
  return workspace.updateDecision(opportunityId, patch);
}
