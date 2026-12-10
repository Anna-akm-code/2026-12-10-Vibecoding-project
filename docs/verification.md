# Verification record — 2026-12-10

## Implemented

Local Express app, responsive three-field UI, AI query generation, parallel provider collection, normalization/deduplication, AI intent filtering and grounded summaries, original source URLs, ranked cards, empty/error/partial-failure states, credentials outside Git, bounded API calls.

## Automated checks

- `npm run check`: passed.
- `npm test`: 8/8 passed. HTTP integration tests use a real ephemeral local Express server. Provider calls and AI output are mocked; tests incur no provider costs.
- Tests cover source concurrency, one/all source failures, empty results, missing configuration, input validation, malformed JSON, duplicate/unsafe URLs, AI validation, grounded evidence, provider authentication errors/timeouts, both Reddit actor schemas, and hostile Host/Origin rejection.
- `npm install`: 66 audited packages, zero reported vulnerabilities at installation.
- Independent fresh-context review performed twice. Fixed local Host allowlisting and Node-version documentation. Follow-up review found no remaining material blockers and independently reran 8/8 passing tests.

## Live validation

Browser-tested through the real frontend at http://127.0.0.1:3000 using the example invoicing/reminders brief, with configured OpenAI, Serper and Apify keys. User approved up to $1 for verification. No direct X key was configured.

Observed final successful run:

- UI submitted the three fields and showed loading/disabled buttons.
- OpenAI query generation and qualification completed.
- Configured collectors completed without provider error messages: Reddit via Apify `harshmaur/reddit-scraper`, Google via Serper, X discovery via the Google index.
- UI rendered **3 real Reddit opportunities**, sorted **90, 85, 80**, each with summary, relevance explanation and original conversation link.
- Example returned source: https://www.reddit.com/r/Invoice/comments/1vv07nc/how_do_you_handle_late_invoice_payments_from/
- Other returned discussions were in r/smallbusinessindia and r/Freelancers.
- Desktop rendering visually inspected. Mobile viewport requested at 390 × 844; document client and scroll widths both 375px (no horizontal overflow), form and cards readable. Viewport override reset afterward.
- The in-app demo tab is left open with real results.

Early live checks found an unsupported configured actor, over-specific query generation and article false positives. Added the matching actor schema, broadened query generation and added deterministic article-path exclusion plus a validated intent category. The final successful browser run followed these fixes. A final small actor-option cleanup replaced ignored `skipComments` with documented `crawlCommentsPerPost=false`; its request mapping is covered by the passing mocked adapter test.

## Limits and unverified behavior

- Official X API adapter is implemented and mocked-tested, **not live-validated**. Indexed X queries completed, but no X opportunity survived the final assessment; this is not evidence that X will always return results.
- Alternate `apify/reddit-scraper` actor is documentation-checked and mocked-tested, not live-validated; the configured harshmaur actor was used live.
- No billing receipt was fetched. Verification was limited to two UI searches plus one diagnostic Google/AI check; the Apify run had a $0.10 cap. No claim is made about exact final charges.
- URLs were preserved from provider responses and displayed as HTTPS links; original threads were not independently opened or checked for current availability.
- AI scoring is probabilistic. Exact-quote validation and article filtering cannot guarantee every summary inference. No recency guarantee for Google-indexed results.
- The app is for a trusted local demo, not a public multiuser deployment. No authentication, persistence or outreach is implemented.
