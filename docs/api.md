# API

The API is versioned under `/v1`. OpenAPI 3.1 is available at `packages/contracts/openapi.yaml`.

- `GET /v1/policy-documents`
- `POST /v1/search`
- `POST /v1/assistant/query`
- `POST /v1/memos/draft`
- `POST /v1/memos/{id}/review`
- `POST /v1/simulations/regulatory-impact`
- `GET /v1/simulations/{id}`
- `POST /v1/consultations/{id}/synthesize`
- `GET /v1/horizon-alerts/mock`

All responses are JSON and include demo-only status fields where applicable.
