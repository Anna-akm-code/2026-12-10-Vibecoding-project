import type { SearchStrategy } from "@/types/search";

export const MOCK_STRATEGY_BASE: Omit<SearchStrategy, "subreddits" | "languages" | "regionRules" | "recency"> = {
  problemQueries: [
    "keep forgetting which clients still owe me money",
    "spending hours every month on invoices",
    "client paid late again and I forgot to follow up",
    "can't see which invoices are unpaid",
  ],
  recommendationQueries: [
    "simplest invoicing tool for a freelancer",
    "what do solo consultants use for invoices",
    "invoice app that sends payment reminders",
  ],
  alternativeQueries: [
    "alternative to tracking invoices in Excel",
    "FreshBooks alternative for a very small business",
    "QuickBooks too complicated for one person",
  ],
  triggerQueries: [
    "late payments affecting my cash flow",
    "first freelance client, how do I invoice",
    "switching from spreadsheets to invoicing software",
  ],
  negativeQueries: [
    "school or homework invoice templates",
    "enterprise accounts-payable procurement",
    "job postings for accounting roles",
    "vendor self-promotion threads",
  ],
};
