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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Cargo tracking: both static lookup and the preview server function use `lookupPublic` with the fixed Sectorlink tracking URL; never use KARGO_API_URL, API keys or a Render fallback for tracking. Normalize responses before returning them to the UI.
- Site photos are CDN assets under src/assets/gallery, resolved by number via src/lib/gallery.ts; add photos there, not in public/.
- Call/WhatsApp/quote clicks fire `trackConversion()` → GA4 events in src/lib/analytics.ts; gtag.js loads only after analytics consent, so never add a GA/Ads tag to the head directly.
- Corporate portal: preview calls `/api/kurumsal-portal`, which forwards to the fixed Sectorlink public endpoints with the client's bearer token; static mode calls those same endpoints directly. The upstream API remains the auth boundary. Never add an automatic Render fallback. `/portal` is `ssr: false` with a storage-based redirect only; pure helpers live in src/lib/portal.ts and browser session/API calls in src/lib/portal-session.ts.
- Two builds share one codebase: Lovable (TanStack Start, vite.config.ts) and a server-less static site for the owner's Apache hosting (`bun run build:static`, vite.static.config.ts → dist/static-site with .htaccess, per-route HTML and downloaded images). `IS_STATIC` (src/lib/runtime.ts) switches data access to the upstream's public CORS endpoints (src/lib/kargo-api.ts); any new server function or /api route needs a static-mode path there, or the owner's site breaks.
- Page titles/descriptions/OG tags live in `PAGES` (src/lib/seo.ts) and routes use `pageHead(path)`; the static build writes the same tags into each route's HTML, so add new pages there.
- Admin panel (`public/admin/`) is a standalone no-build HTML/CSS/JS page that calls `api.diyartaskargo.com.tr` directly; its strict CSP forbids inline scripts, `style` attributes, CDNs and libraries (charts are SVG + CSSOM), and the staff token lives in memory only, because it ships as-is to the owner's Apache hosting.
- Deployment: save changes through the existing GitHub integration; do not edit GitHub Actions publishing workflows, API connections, or security settings unless the owner explicitly asks, and never publish separately through Lovable.
