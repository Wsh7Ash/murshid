# AI Safety

## Default model

The default model adapter is deterministic and local. It does not call external AI services.

## Guardrails

- Intent safety check against project-specific blocked patterns.
- RAG source grounding from `data/samples/documents.json`.
- Tool allowlist in `data/samples/tool-allowlist.json`.
- Audit event capture for tool calls and review actions.
- Human escalation language: Send sensitive policy outputs to a legal and ethics reviewer before use.

## Refusal policy

I cannot support surveillance, political targeting, repression, or official legal determinations. This sandbox only drafts source-grounded options for human review.
