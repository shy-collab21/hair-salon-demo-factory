# ADR 0003: One Project Per Merchant

## Status

Accepted.

## Decision

Each generated merchant demo is a standalone Next.js project in its own output directory.

## Consequences

Generated projects must not depend on the factory workspace, root aliases, or shared package state. They can be initialized, built, previewed, and delivered independently.
