import type { BusinessProfile, CustomerUnderstanding } from "@/types/business";
import type { Opportunity, SuggestedApproach } from "@/types/opportunity";
import type { SearchStrategy } from "@/types/search";
import { MockProsp3ctAgent } from "./mockAgent";
import { ApiProsp3ctAgent } from "./apiAgent";

/**
 * The contract between the UI and the conversation-discovery agent.
 * Every method returns structured data matching src/types. Model prompts live
 * behind this interface (server-side in the real implementation), never in components.
 */
export interface Prosp3ctAgent {
  analyzeWebsite(url: string): Promise<Partial<BusinessProfile>>;
  analyzeBusiness(input: BusinessProfile): Promise<CustomerUnderstanding>;
  buildSearchStrategy(understanding: CustomerUnderstanding, profile: BusinessProfile): Promise<SearchStrategy>;
  discoverConversations(strategy: SearchStrategy, onStage?: (stageIndex: number) => void): Promise<Opportunity[]>;
  generateEngagementGuidance(opportunity: Opportunity, profile: CustomerUnderstanding | null): Promise<SuggestedApproach>;
}

/**
 * Swap point. When the real API is ready, set VITE_PROSP3CT_AGENT=api and implement
 * ApiProsp3ctAgent. Nothing in the UI needs to change.
 */
export function getAgent(): Prosp3ctAgent {
  if (import.meta.env["VITE_PROSP3CT_AGENT"] === "api") return new ApiProsp3ctAgent();
  return new MockProsp3ctAgent();
}

export const agent: Prosp3ctAgent = getAgent();
