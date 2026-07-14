# ADR 0005: Codex Change Guard

## Status

Accepted.

## Decision

Codex may only modify files declared by the selected template manifest and current stage scope.

## Consequences

The runtime records pre/post file hashes, restores unauthorized changes, archives prompts/events/diffs, and fails the AI stage on scope violations.
