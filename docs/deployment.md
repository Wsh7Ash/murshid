# Deployment

This MVP is intended for local development only.

## Local

```bash
npm run verify
npm start
```

## Docker Compose

A Compose file is included at `infra/docker-compose.yml` for environments with Docker installed:

```bash
docker compose -f infra/docker-compose.yml up --build
```

Do not deploy this demo to production without replacing synthetic storage, adding authentication, threat modeling, operational monitoring, and domain review.
