export interface SearchStrategy {
  problemQueries: string[];
  recommendationQueries: string[];
  alternativeQueries: string[];
  triggerQueries: string[];
  negativeQueries: string[];
  subreddits: string[];
  languages: string[];
  regionRules: string[];
  recency: string;
}
