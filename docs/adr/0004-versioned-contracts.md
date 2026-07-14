# ADR 0004: Versioned Contracts

## Status

Accepted.

## Decision

Briefs, normalized briefs, template manifests, generated site data, image manifests, generation manifests, and QA reports use explicit versioned contracts.

## Consequences

Compatibility is checked before generation. Future Web UI and worker layers consume the same contracts as the CLI.
