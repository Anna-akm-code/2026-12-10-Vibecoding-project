import type { Classification } from "@/types/opportunity";

export const LANDING_EXAMPLES: { score: number; classification: Classification; title: string; subreddit: string; when: string; reason: string }[] = [
  { score: 91, classification: "act-now", title: "What is the simplest invoicing tool for a one-person consultancy?", subreddit: "r/freelance", when: "5 hours ago", reason: "Solo consultant explicitly asks for software and rejects complex accounting tools." },
  { score: 73, classification: "contribute-value", title: "Late payments are affecting my cash flow. What process do you use?", subreddit: "r/Entrepreneur", when: "3 days ago", reason: "Urgent, relevant problem — but asks for process, not a product. Answer first." },
  { score: 28, classification: "exclude", title: "Need help making an invoice for my school project", subreddit: "r/students", when: "2 days ago", reason: "Student assignment with no commercial context." },
];
