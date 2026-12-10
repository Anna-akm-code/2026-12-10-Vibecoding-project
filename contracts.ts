export interface SearchRequest { product: string; targetCustomer: string; problem: string }
export type Source = 'reddit' | 'twitter' | 'google';
export interface Candidate { source: Source; url: string; text: string; title?: string; publishedAt?: string }
export interface Opportunity { source: Source; url: string; summary: string; relevanceReason: string; relevanceScore: number }
export interface SearchResponse { opportunities: Opportunity[]; errors: {source: Source; message: string}[] }
