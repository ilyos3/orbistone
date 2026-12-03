# ORBISTONE Security & Tenant Isolation Audit

## 1. Current Findings
1. **Authentication is not production-ready.** `UserProfileContext` can simulate client-side sign-in. Server auth depends on Supabase and can fall back to a guest context when it is unavailable. `/api/health` currently reports Supabase as unconfigured; no secret values were inspected.
2. **Guest file isolation was defective and is now fixed in the application.** Previously, all anonymous visitors used the same `guest_session` owner key. Guest requests now receive a separate random HttpOnly cookie; file reads/deletes/downloads, import history, and exports use the user/session owner key. Two separate browser-cookie sessions were tested for isolation and cross-session reads return `403`.
3. **Guest storage is still temporary.** Without authenticated Supabase storage, uploaded bytes and records live in process memory. Session separation prevents cross-visitor access but does not provide durability, multi-instance consistency, or a substitute for account-level authorization.
4. **Import success was overstated; a durable corporate path is now implemented.** The prior `/api/imports` implementation summarized rows in memory and marked files `Imported` without writing destination records. Corporate statement imports now require authenticated Supabase, use RLS and a transaction, and only mark the file imported after commit. This code is not live-verified because Supabase is unconfigured. Other destination types remain unavailable.
5. **Demo/live provenance needs broader correction.** `/api/markets` calls Yahoo directly while the provider gateway reports a separate configured/demo state. Some derived volatility and fallback chart values are not verified observations. Provider licensing and redistribution rights are unknown.
6. **Tenant boundaries remain incomplete.** Private modules and API routes need verified server-side auth, role checks, organisation membership validation, RLS, and durable persistence before production use.
7. **Migration provisioning needs review.** The new migration adds auth-user profile provisioning and actuals/batch policies. Verify signup/provisioning and RLS against a disposable test project before applying anything to production.

## 2. Required Controls Before Production
- Require verified server-side identity for customer records; validate `user_id`, `organisation_id`, roles, and RLS on every private operation.
- Configure and verify profile provisioning, account lifecycle, and recovery flows.
- Store financial files durably in private storage; surface storage and database failures instead of silently falling back.
- Keep `SUPABASE_SERVICE_ROLE_KEY` and provider credentials exclusively in server-side environment variables.
- Validate API payloads and numeric limits; audit sensitive mutations and AI tool calls.
- Keep demo/simulated/estimated values visibly separate from observed data and disclose source, timestamp, delay, and limitations.
- Verify provider commercial licensing and redistribution rights before exposing data in a commercial deployment.
- Do not apply migrations, deploy, or modify customer data without explicit authorization and a reviewed backup/rollback plan.
