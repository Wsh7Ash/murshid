# Data Model

Synthetic tables/entities represented in this MVP:

- `policy_documents`
- `jurisdictions`
- `legal_references`
- `consultations`
- `simulations`
- `policy_options`
- `generated_memos`
- `review_decisions`
- `source_citations`
- `audit_events`

The current implementation stores deterministic JSON fixtures under `data/samples`. Future production work would require migrations, access control, retention policies, encryption, and privacy review.
