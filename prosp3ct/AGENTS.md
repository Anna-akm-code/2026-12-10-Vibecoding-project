<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Prosp3ct architecture
- All agent work goes through the `Prosp3ctAgent` interface in src/services/agent.ts; UI never imports mocks directly. Why: the mock can be swapped for the real API (VITE_PROSP3CT_AGENT=api) without UI changes.
- Real API responses must be parsed with the Zod schemas in src/utils/validation.ts. Why: keep runtime data matching src/types.
- Mock data lives only in src/mocks. Why: separates demo content from components.
- Workspace state persists in localStorage via src/services/workspaceStore.ts with versioned `prosp3ct:v1:*` keys; invalid records reset individually. Why: prototype has no backend yet.
- User decisions (status, notes, feedback, drafts) are stored separately from agent output and merged with `withDecision`. Why: re-running a search must not lose user work.
- Total score and classification are derived in src/utils/scoring.ts from dimension scores. Why: rankings stay explainable and consistent.
- Product routes live under the pathless `_app` layout (src/routes/_app.*.tsx). Why: shared sidebar shell.
