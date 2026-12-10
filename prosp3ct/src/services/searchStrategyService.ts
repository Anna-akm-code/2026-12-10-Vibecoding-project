import type { BusinessProfile, CustomerUnderstanding } from "@/types/business";
import { agent } from "./agent";

export function generateSearchStrategy(understanding: CustomerUnderstanding, profile: BusinessProfile) {
  return agent.buildSearchStrategy(understanding, profile);
}
