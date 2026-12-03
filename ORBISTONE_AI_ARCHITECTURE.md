# ORBISTONE AI Architecture

## Current implementation

`/api/ai` accepts a validated agent name, prompt, and optional structured financial inputs. It does not call an external language model. It runs deterministic functions for supported WACC, DCF, and fundamental-metric inputs, then returns a fixed response template and an uncertainty/disclaimer message.

- If structured calculation inputs are present, the response is labeled `ESTIMATED` and returns the calculation payload.
- Without structured inputs, the response is labeled `UNAVAILABLE`; it does not produce company-specific financial facts.
- The citation refers to the ORBISTONE calculation engine, not to an external filing or live dataset.
- No AI provider, conversation persistence, tenant-scoped data retrieval, usage metering, or audit trail is verified.

## Required design before connecting a model

1. Authenticate and authorize the user and organisation on the server.
2. Retrieve only records the user is permitted to access; do not trust client-supplied identity or arbitrary private context.
3. Keep deterministic financial calculations separate from generated language and return their inputs, assumptions, units, and results.
4. Cite actual source records and timestamps; distinguish sourced facts from estimates and model-generated text.
5. Configure provider credentials, privacy/retention terms, request limits, usage accounting, and auditable tool calls.
6. Surface provider failure and uncertainty explicitly; never replace missing financial data with invented values.

Until these controls and an approved provider are implemented, the endpoint should be described as deterministic financial tooling, not a connected AI assistant.
