# Architecture Overview

## Status

Detected from the existing repository; pending team confirmation.

## Current or intended architecture

The repository currently appears to use a feature/module-oriented architecture. Evidence: modules or features directory detected Preserve the existing structure unless an approved architecture decision changes it.

## Technology

- Language: TypeScript
- Framework: React
- Database: Not detected

## Boundaries

- Keep business behavior separate from transport and framework code.
- Keep data access and external integrations behind explicit interfaces.
- Follow the repository's existing module or layer boundaries.
- Do not introduce cross-module data access without an approved decision.
- Avoid circular dependencies and premature shared abstractions.

## Change policy

Architecture changes require explicit approval. Existing projects must not be restructured merely to match a preferred template.
