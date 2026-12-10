# Leadameleon

AI search engine for solo software developers looking for customers.

## MVP
Three-field form: product description, target customer, problem solved. Find opportunities button. Results: source, short summary, reason for relevance, original URL.

## Architecture
Lovable UI and database → server-side POST /api/search → n8n webhook → AI query generation → Reddit, X and Google collectors → deduplicate → AI qualification → ranked results. Codex handles integration, custom logic and tests. First demonstrate a manually triggered search; add scheduled monitoring once the core works.

## Team
UI: Lovable form and result cards. Reddit, X, Google: independent collectors. Lead: n8n, AI qualification and integration on her laptop. Each member works on their own branch and opens a PR. See contracts.ts and AGENTS.md.

## Acceptance
At least one live source returns relevant original conversations, with evidence-based summaries and valid links. Handle partial failures; keep keys server-side; record costs. Use authorized data sources. No automated outreach.
