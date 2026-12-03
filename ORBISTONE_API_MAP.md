# ORBISTONE Frontend-Backend & API Map

This map describes the current implementation, not target functionality. “Demo” and “memory” responses are not durable customer records.

| Route / endpoint | Current behavior | Important status |
| --- | --- | --- |
| `/api/health` | Reports process status, provider status, timestamp, and whether Supabase URL/key are present. | `status: ok` does not mean the database or other services are ready. Current local response reports Supabase unconfigured and `demo-seed`. |
| `/api/markets` | Combines seeded instruments/macro indicators with direct Yahoo chart requests for quotes, movers, and snapshots. | Does not use the provider gateway for Yahoo calls. Provenance can be inconsistent; licensing and some derived/fallback values need review. |
| `/api/research` | Seeded company profiles and quote lookup/fallback. | Not a durable research workspace. |
| `/api/portfolio` | Returns demo/simulated portfolio data. | Customer transaction and holding persistence is not verified. |
| `/api/watchlist` | Demo/seed-backed watchlist behavior. | Durable server-side ownership/persistence is not verified. |
| `/api/budgets` | Deterministic calculations with demo-backed inputs. | No verified durable customer budget workflow. |
| `/api/forecasts` | Deterministic estimated forecast calculations. | No verified durable forecast/scenario workflow. |
| `/api/ai` | Validates and runs deterministic financial tools. | No configured external AI provider is implied. |
| `/api/reports` | Demo/placeholder report responses. | No verified durable report storage. |
| `/api/notifications` | Demo/placeholder alerts and read state. | No verified durable notification storage. |
| `/api/billing` | Demo plan/usage response. | No payment processor or real subscription state is verified. |
| `/api/admin` | Admin-guarded diagnostics/provider status. | Requires configured server auth and role provisioning. |
| `/api/files` | Parses and previews CSV/XLSX/XLS/text PDF; authenticated Supabase storage is optional. | Without configured authenticated Supabase storage, records/blobs use temporary process memory. Guest file ownership is isolated by an HttpOnly session cookie. |
| `/api/files/[id]` | Reads/deletes a file after owner check. | Guest access is scoped to the guest session; memory-backed records are not durable. |
| `/api/files/[id]/download` | Downloads the original file after owner check. | Supabase-backed or temporary memory-backed, depending on configuration. |
| `/api/imports` | `GET` lists persisted import batches for authenticated users. `POST` validates a complete statement and calls the transactional Supabase import function. | Only corporate income statement, balance sheet, and cash flow are supported. Requires authenticated Supabase and the new migration; otherwise returns an explicit `401`/`503`. |
| `/api/corporate-actuals` | Reads tenant-scoped imported actuals under RLS. | Requires authenticated Supabase and the new migration; not live-verified locally. |
| `/api/exports` | Exports up to 25 import-batch summaries as CSV. Authenticated results use Supabase RLS; guests get only current-session memory batches. | Summary metadata only, not the underlying financial actuals or a complete report. |

The catch-all page at `src/app/[...slug]/page.tsx` renders `SubpageWorkbench`; routes rendered through it are generic workbenches, not proof of completed dedicated features.
