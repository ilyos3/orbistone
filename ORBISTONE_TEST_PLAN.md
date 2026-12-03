# ORBISTONE Test Plan

## Current validation baseline

- `npx tsc --noEmit` — TypeScript check.
- `npm run lint` — ESLint; currently exits successfully with pre-existing warnings.
- `npm run build` — production compilation and static generation.
- `src/lib/finance/calculationEngine.test.ts` contains Node assertion checks, but `package.json` does not define a test script or test runner.
- The guest-isolation change was manually checked with two independent cookie jars: each session saw only its own file and cross-session reads returned `403`.
- The live corporate import and actuals readback paths require Supabase and the latest migration; they have not been integration-tested in this environment.

Manual checks are not a substitute for repeatable automated regression tests.

## Required focused coverage

### Unit

- Financial calculations: zero/missing inputs, sign conventions, precision-sensitive cases, and financial invariants.
- File parsing: malformed CSV, quoted fields, incorrect spreadsheet/PDF formats, no-text PDFs, page/size limits, and statement-period extraction.
- Import validation: mapping, duplicate/retry behavior, currency/units, invalid rows, and balance-sheet checks.

### API integration

- Authentication, owner/organisation scoping, RLS behavior, and guest-session isolation.
- Upload limits, parser failures, durable private storage, and storage/database failure reporting.
- Import transaction behavior: success only after destination writes commit; retries must not duplicate records; source-file deletion must be blocked while actuals reference it.
- Export scope, error codes, provider timeout/failure, and accurate data provenance.

### End-to-end

- Upload a representative three-statement file, review all sheets and periods, map and validate, import, then verify values in the Corporate Finance module.
- Verify that two users/organisations cannot read or alter one another’s files, actuals, models, or exports.
- Exercise empty, loading, failure, and narrow-screen states.

## Release gate

Do not claim production readiness until tests run through documented project commands against disposable test data, migrations are verified on a test project, and hosted configuration and recovery procedures have been checked.
