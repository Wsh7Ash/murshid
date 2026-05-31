# ADR 0001: Initial Local Sandbox Architecture

## Status

Accepted

## Context

Murshid needs a runnable MVP that avoids external dependencies, paid model keys, and real sensitive integrations.

## Decision

Use a standard-library Node.js API, static UI, JSON fixtures, deterministic mock AI adapter, and explicit safety middleware.

## Consequences

The MVP is easy to run and test locally. It is not production-ready and does not include real identity, payment, health, education, government, or marketplace integrations.
