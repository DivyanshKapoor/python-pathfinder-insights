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

## Tutor architecture
- Keep practice snippets and worked solutions in `src/lib/tutor.ts`, shared by routes and tests, to avoid divergent learning content.
- Keep the demo explicitly labeled; never present sample mastery, confidence or worked solutions as live Adaption predictions.
- Store real learning history in Lovable Cloud with owner-only access; a student ID in a URL is never authorization.
- Use leaf route metadata and shared semantic palette tokens; shared site chrome lives in `src/components/site.tsx`.
- Email sign-in uses confirmation links to the public auth page; the single root session subscriber updates account controls and directs confirmed sign-ins to the dashboard.
- Public demos remain available without sign-in; private history reads and practice inserts use the generated browser client with owner-only RLS, not URL student IDs.
- Keep practice history separate from sample mastery: a saved explanation is not evidence of correctness or model assessment.
- Keep the mock adaptation datasets and Recharts visuals in `src/components/adaptation-charts.tsx`, shared by the standalone page and dashboard tab, so both views stay consistent.
- Keep the keyword-only demo in `src/services/mockAdaption.js` with a sibling declaration for TypeScript consumers; browser `student_id` is a mock identifier, never authorization, and service calls belong in effects or event handlers.
- Call Adaption Responses only through the authenticated `/api/adaption` server route with server-held secrets; never expose provider keys in VITE variables, invent base-model scores, or label a mock fallback as a live prediction.
- Represent recoverable Adaption provider failures as `{ available: false, error }` handled outcomes so practice can show a labeled fallback without being mistaken for a preview server failure; keep authentication and validation failures as HTTP errors.
