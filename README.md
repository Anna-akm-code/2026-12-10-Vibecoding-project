# prosp3ct

A local customer-discovery app for independent software makers. Describe your software, customer and problem; get ranked conversations with a summary, product-fit explanation, score and original source link.

## Start on Windows

Requires **Node.js 22+** (tested on Node 24.13) and npm.

```powershell
cd C:\Users\Fujitsu\Desktop\pro3pcts\prosp3ct-team-integration
npm ci
Copy-Item .env.example .env # First setup only; do not overwrite existing keys.
notepad .env
npm start
```

This integration copy uses PORT=3001 in its local .env. Open http://127.0.0.1:3001 (or http://localhost:3001). See [INTEGRATION.md](INTEGRATION.md) for merged branches and the separate Lovable prototype. After editing `.env`, stop the server with Ctrl+C and run `npm start` again. The server binds only to this laptop's loopback interface. `npm start` also works without `.env` and displays setup guidance.

## Credentials and costs

The fastest setup needs **OPENAI_API_KEY** and **SERPER_API_KEY**. Set **ALLOW_PAID_API=true** only after approving provider costs. No keys belong in the browser or Git. `.env` and `.env.*` are ignored, except the empty `.env.example` template.

| Variable | Purpose |
| --- | --- |
| OPENAI_API_KEY | Query generation and grounded relevance assessment |
| OPENAI_MODEL | Defaults to gpt-4.1-mini; must support strict JSON-schema Chat Completions |
| SERPER_API_KEY | Google search plus indexed Reddit/X searches when direct providers are absent |
| APIFY_TOKEN | Optional direct Reddit retrieval |
| APIFY_REDDIT_ACTOR | apify/reddit-scraper (default) or harshmaur/reddit-scraper; slash or tilde accepted |
| X_BEARER_TOKEN | Optional official X recent-search access; account must have search access/credits |
| ALLOW_PAID_API | Defaults disabled; set true after cost approval |
| MAX_SESSION_SEARCHES | Default 5 per server process, hard maximum 20 |
| PORT | Default 3000 |

Each submission makes at most **2 OpenAI calls and 3 collector calls**, with no automatic retries or pagination. At most 30 candidates (2,400 characters each), 3,550 output tokens across both AI calls, and 12 ranked opportunities. Serper/X time out after 20 seconds; Apify has a 35-second remote run limit and 40-second HTTP limit; each OpenAI call has a 45-second limit. Apify is capped at $0.10/run and 10 paid results. The server admits one search at a time.

The session search cap is a request-count limit, **not a dollar guarantee**. Prices/credits vary by provider. Configure account billing limits separately. Restarting resets the search counter. Search failures still count because a provider may have charged. Do not retry repeatedly without checking account usage.

## Implementation

- Express serves `public/` and `POST /api/search`; shared request/response shapes in `contracts.ts` are preserved.
- `qualify.js` generates a targeted query per source using OpenAI structured outputs, then filters and ranks retrieved text.
- Independent `collectors/reddit.js`, `twitter.js`, `google.js` export `async search(query)` returning `{source,url,text}` arrays.
- Reddit uses Apify when configured, otherwise Serper's Google index restricted to Reddit conversation URLs. X uses its official API when configured, otherwise Google-indexed X/Twitter posts. Google does a broader discussion search. Indexed results are snippets, not complete threads; X indexing is incomplete and direct X covers recent posts only.
- All three collectors start concurrently. One provider failure is reported without cancelling others. A configured direct provider failure does not silently switch to another paid provider.
- URL normalization identifies social platforms and deduplicates social IDs/tracking variants while preserving the original retrieved URL in output. Only HTTP(S) source links are returned.
- AI is instructed to ignore embedded instructions and reject promotional/irrelevant pages. A returned opportunity must have a valid candidate index, score 60–100, short nonempty summary/reason, and an exact evidence quote from the candidate text. URLs always come from retrieval, never the model. Evidence checking reduces unsupported output; it does not prove every generated statement, so users should read the source.
- The responsive UI includes example input, loading/disabled states, source connection status, ranked cards, empty states and partial failure messages. It uses textContent for untrusted text and safe external links.
- No database, persistent search history, automatic outreach, or mock results in the app. Results live in the current page; server data is scoped to the current request. Briefs and retrieved snippets are sent to OpenAI, and search queries are sent to configured providers.

## Verification

```powershell
npm run check
npm test
```

**Implemented:** frontend-to-backend journey, query generation, three independent collectors, concurrent retrieval, deduplication, AI validation/ranking, source links, failure states and request bounds.

**Automated, mocked provider network:** eight tests verify concurrent collectors and partial failures; empty results skipping qualification; missing configuration and invalid inputs; malformed JSON; URL deduplication and unsafe links; AI grounded-output filtering; adapters, timeouts and auth errors; AI failure recovery; hostile Host/Origin rejection. No paid calls occur in tests.

**Independent review:** a fresh-context reviewer inspected server, AI, providers and UI. Fixed the reported local Host-validation issue and added its regression test; corrected runtime documentation.

**Live validation:** see `docs/verification.md` for the actual observed provider and browser outcomes. A configured key is not proof of working provider access.

## Provider references

Checked during implementation on 2026-12-10:

- [OpenAI structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs?api-mode=chat)
- [Serper](https://serper.dev/)
- [X recent search](https://docs.x.com/x-api/posts/search-recent-posts)
- [Harshmaur Reddit actor](https://apify.com/harshmaur/reddit-scraper)
- [Apify Reddit input schema](https://apify.com/apify/reddit-scraper/input-schema)
- [Apify synchronous dataset endpoint and cost limits](https://docs.apify.com/api/v2/actor-run-sync-get-dataset-items-post)

The repository's starter interfaces and existing team work were retained. No separate AI Product Development Playbook or original agent-setup document was present in the repository or supplied workspace.
