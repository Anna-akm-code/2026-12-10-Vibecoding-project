import type { BusinessProfile, CustomerUnderstanding } from "@/types/business";
import type { OnboardingValues } from "@/utils/validation";
import { newId } from "@/utils/formatting";
import { agent } from "./agent";

export function toBusinessProfile(values: OnboardingValues, existing?: BusinessProfile | null): BusinessProfile {
  const now = new Date().toISOString();
  const p: BusinessProfile = {
    id: existing?.id ?? newId("profile"),
    offerName: values.offerName.trim(),
    offerDescription: values.offerDescription.trim(),
    offerType: values.offerType,
    desiredConversion: values.desiredConversion,
    maturity: values.maturity,
    idealCustomerDescription: values.idealCustomerDescription.trim(),
    customerTypes: values.customerTypes,
    companySize: values.companySize,
    problemSituation: values.problemSituation.trim(),
    desiredOutcome: values.desiredOutcome.trim(),
    valuableSignals: values.valuableSignals,
    alternatives: values.alternatives,
    differentiators: values.differentiators.trim(),
    priceRange: values.priceRange,
    regions: values.regions,
    serviceMode: values.serviceMode,
    languages: values.languages,
    knownSubreddits: values.knownSubreddits,
    subredditPreference: values.subredditPreference,
    recency: values.recency,
    participationStyle: values.participationStyle,
    exclusions: values.exclusions,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  if (values.companyName.trim()) p.companyName = values.companyName.trim();
  if (values.website.trim()) p.website = values.website.trim();
  if (values.urgencyCriteria.trim()) p.urgencyCriteria = values.urgencyCriteria.trim();
  if (values.customExclusions.trim()) p.customExclusions = values.customExclusions.trim();
  return p;
}

export function analyzeWebsite(url: string) {
  return agent.analyzeWebsite(url);
}

export async function analyzeBusinessProfile(input: OnboardingValues, existing?: BusinessProfile | null): Promise<BusinessProfile> {
  return toBusinessProfile(input, existing);
}

export function generateCustomerUnderstanding(profile: BusinessProfile): Promise<CustomerUnderstanding> {
  return agent.analyzeBusiness(profile);
}
