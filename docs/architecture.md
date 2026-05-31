# Architecture

Murshid is a compact local MVP with a static bilingual UI, standard-library Node.js API, deterministic AI orchestrator, project-specific demo adapter, synthetic JSON data, and file-backed audit events.

## Components

- `apps/policy-studio`: static demo UI with English/Arabic text and RTL toggle.
- `services/api`: HTTP server and route handlers.
- `services/ai-orchestrator`: mock model, RAG source retrieval, safety middleware, and tool allowlist.
- `services/simulator`: domain-specific sandbox operations.
- `packages/contracts`: OpenAPI and JSON Schemas.
- `packages/prompts`: versioned prompt registry and evaluation fixtures.

## Data flow

User requests enter the UI or API, pass through safety checks, retrieve synthetic sources, call allowlisted tools only when required guardrails are present, and append audit events.
