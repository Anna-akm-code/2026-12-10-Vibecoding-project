import type { BusinessProfile, CustomerUnderstanding } from "@/types/business";
import type { Opportunity, SuggestedApproach } from "@/types/opportunity";
import type { SearchStrategy } from "@/types/search";
import {
  customerUnderstandingSchema,
  opportunitySchema,
  searchStrategySchema,
  suggestedApproachSchema,
} from "@/utils/validation";
import type { Prosp3ctAgent } from "./agent";

/**
 * Placeholder for the real agent. Each method will call a server function (or API route)
 * that runs the model and returns JSON. Responses are validated with Zod before reaching the UI.
 *
 * Example future wiring:
 *   const raw = await analyzeBusinessFn({ data: input });   // createServerFn in src/lib/agent.functions.ts
 *   return customerUnderstandingSchema.parse(raw);
 */
export class ApiProsp3ctAgent implements Prosp3ctAgent {
  private notConnected(): never {
    throw new Error("The Prosp3ct agent API is not connected yet.");
  }

  async analyzeWebsite(_url: string): Promise<Partial<BusinessProfile>> {
    return this.notConnected();
  }

  async analyzeBusiness(_input: BusinessProfile): Promise<CustomerUnderstanding> {
    const raw: unknown = this.notConnected();
    return customerUnderstandingSchema.parse(raw) as CustomerUnderstanding;
  }

  async buildSearchStrategy(_u: CustomerUnderstanding, _p: BusinessProfile): Promise<SearchStrategy> {
    const raw: unknown = this.notConnected();
    return searchStrategySchema.parse(raw);
  }

  async discoverConversations(_s: SearchStrategy): Promise<Opportunity[]> {
    const raw: unknown = this.notConnected();
    return opportunitySchema.array().parse(raw) as Opportunity[];
  }

  async generateEngagementGuidance(_o: Opportunity, _p: CustomerUnderstanding | null): Promise<SuggestedApproach> {
    const raw: unknown = this.notConnected();
    return suggestedApproachSchema.parse(raw) as SuggestedApproach;
  }
}
