# ADR 0001: Deterministic First

## Status

Accepted.

## Decision

The factory must generate a complete storefront demo without Codex. AI is a bounded enhancement layer, not the source of the core project structure.

## Consequences

Input validation, template copying, image processing, site data generation, build checks, and QA reports are implemented in deterministic code. Codex stages must be optional, auditable, and recoverable.
