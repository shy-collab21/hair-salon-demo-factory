# ADR 0002: Ports and Adapters

## Status

Accepted.

## Decision

Core generation logic is isolated behind ports. Node-specific capabilities live in `runtime-node`, while `cli` only handles presentation and command concerns.

## Consequences

`packages/core` can be tested with fake ports and reused later by workers or Web APIs without copying generation logic.
