# Murshid

Evidence-grounded AI policy analysis, drafting, and regulatory simulation sandbox.

> DEMO / بيانات تجريبية. This repository is a local sandbox MVP. It is not production software and must not be connected to real sensitive systems.

## Mission and scope

Murshid demonstrates: Policy analyst searches a synthetic corpus, asks a cited question, drafts a memo, runs a reproducible impact simulation, and marks it for review.

The default AI adapter is deterministic and local. External model adapters are documented extension points only.

## Architecture

```mermaid
flowchart LR
  UI[Policy Studio static UI] --> API[Node.js demo API]
  API --> AI[AI orchestrator: mock model, RAG, safety]
  API --> DOMAIN[simulator demo adapter]
  AI --> DOCS[Synthetic RAG documents]
  AI --> AUDIT[Audit log]
  DOMAIN --> DATA[Seeded synthetic JSON]
```

## MVP features

- Bilingual English/Arabic static UI with RTL toggle.
- Versioned HTTP API with health, chat, catalog, workflow, review or approval routes.
- Deterministic mock AI adapter with RAG citations, safety refusal, uncertainty, and human escalation.
- Tool allowlist and audit log for every simulated tool action.
- Synthetic data only, including Noura Policy Demo, Water Authority Sandbox, Consultation Desk Sandbox.
- Node test suite, lightweight lint/build checks, CI workflow, and Docker Compose files.

## Prerequisites

| Tool | Required | Notes |
| --- | --- | --- |
| Node.js 22+ | Yes | Uses standard-library ESM and node:test. |
| Git | Yes | Local repository workflow. |
| Docker | Optional | Compose file is included, but the app runs without Docker. |
| GitHub CLI | Optional | Needed only to publish to Wsh7Ash/murshid. |

## One-command local setup

```bash
npm run verify
npm start
```

Open http://localhost:4101 after starting the server.

## Environment variables

Copy `.env.example` for local overrides. Defaults are safe for local demo mode.

| Variable | Default | Purpose |
| --- | --- | --- |
| PORT | 4101 | API and UI port. |
| APP_ENV | development | Runtime label. |
| DEMO_MODE | true | Must remain true for this MVP. |
| AI_MODEL_ADAPTER | mock | Deterministic local model adapter. |

## API examples

```bash
curl http://localhost:4101/health
curl http://localhost:4101/v1/policyDocuments
curl -X POST http://localhost:4101/v1/assistant/query \
  -H 'content-type: application/json' \
  -d '{"message":"Give me a grounded demo answer","locale":"en"}'
```

OpenAPI: [packages/contracts/openapi.yaml](packages/contracts/openapi.yaml)

## AI safety and human review

The assistant refuses requests matching the project safety boundary, returns source citations for grounded answers, records uncertainty, and marks sensitive actions for human review. It cannot access real services, records, payments, patients, learners, or credentials.

## Privacy and compliance limitations

This repository uses synthetic local data. See [NOT_FOR_PRODUCTION.md](NOT_FOR_PRODUCTION.md), [docs/security-privacy.md](docs/security-privacy.md), and [docs/ai-safety.md](docs/ai-safety.md).

## Roadmap

- Policy document citation-quality benchmark
- Legislative-draft contradiction detection module
- Public consultation fairness and bias evaluation
- Regulatory impact simulation calibration guide
- Anti-surveillance misuse-prevention checklist

## Arabic quick start

See [docs/ar/QUICKSTART.md](docs/ar/QUICKSTART.md).

## Contributing and license

Contributions should preserve demo-only boundaries and tests. Licensed Apache-2.0.
