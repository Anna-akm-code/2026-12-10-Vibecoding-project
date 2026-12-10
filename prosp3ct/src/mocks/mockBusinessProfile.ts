import type { OnboardingValues } from "@/utils/validation";
import { DEFAULT_EXCLUSIONS } from "@/utils/labels";

/** Fictional demo company used for "View demo" and website-analysis suggestions. */
export const DEMO_PROFILE: OnboardingValues = {
  companyName: "ClearBill",
  website: "https://clearbill.example",
  offerName: "ClearBill",
  offerDescription:
    "Simple invoicing and payment-reminder software for freelancers and solo consultants. It creates professional invoices, shows which clients still owe money and sends automatic reminders.",
  offerType: "saas",
  desiredConversion: "start-trial",
  maturity: "available",
  idealCustomerDescription:
    "Freelancers, independent consultants and one-person professional service businesses in Europe and the UK who create invoices manually and regularly chase late payments.",
  customerTypes: ["Solo entrepreneur or freelancer", "Consultant"],
  companySize: "One person",
  problemSituation:
    "They create invoices manually in spreadsheets or Word, cannot easily see which invoices are unpaid and spend time every month writing awkward payment reminders.",
  desiredOutcome:
    "Create invoices quickly, understand payment status at a glance and reduce the time spent chasing late payments.",
  valuableSignals: [
    "recommendation-request",
    "alternative-search",
    "competitor-frustration",
    "urgent-business-problem",
    "solution-comparison",
  ],
  alternatives: ["Excel", "Google Sheets", "Word templates", "QuickBooks", "FreshBooks", "Manual email reminders", "Accountant"],
  differentiators:
    "Built specifically for solo businesses, five-minute setup, no accounting knowledge required, automatic payment reminders and a simple overview of unpaid invoices.",
  urgencyCriteria:
    "The person is losing money to late payments, is replacing a current tool or explicitly asks for recommendations.",
  priceRange: "Under €50",
  regions: ["Europe", "United Kingdom"],
  serviceMode: "fully-online",
  languages: ["English"],
  subredditPreference: "recommend",
  knownSubreddits: [],
  recency: "30d",
  participationStyle: "balanced",
  exclusions: [...DEFAULT_EXCLUSIONS],
  customExclusions: "Exclude enterprise procurement discussions and businesses outside Europe and the UK.",
};

export const EMPTY_PROFILE: OnboardingValues = {
  companyName: "",
  website: "",
  offerName: "",
  offerDescription: "",
  offerType: undefined as unknown as OnboardingValues["offerType"],
  desiredConversion: undefined as unknown as OnboardingValues["desiredConversion"],
  maturity: undefined as unknown as OnboardingValues["maturity"],
  idealCustomerDescription: "",
  customerTypes: [],
  companySize: "",
  problemSituation: "",
  desiredOutcome: "",
  valuableSignals: [],
  alternatives: [],
  differentiators: "",
  urgencyCriteria: "",
  priceRange: "",
  regions: [],
  serviceMode: "fully-online",
  languages: ["English"],
  subredditPreference: "recommend",
  knownSubreddits: [],
  recency: "30d",
  participationStyle: "balanced",
  exclusions: [...DEFAULT_EXCLUSIONS],
  customExclusions: "",
};

/** What the prototype "website analysis" suggests. Real agent will derive this from the site. */
export const WEBSITE_SUGGESTIONS: Partial<OnboardingValues> = {
  offerName: DEMO_PROFILE.offerName,
  offerDescription: DEMO_PROFILE.offerDescription,
  offerType: DEMO_PROFILE.offerType,
  desiredConversion: DEMO_PROFILE.desiredConversion,
  maturity: DEMO_PROFILE.maturity,
};
