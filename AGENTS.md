# Agent Guidelines

The `omnibox-search` project provides browser extensions for omnibox searching built with WXT and TypeScript.

## Project Structure

- `packages/`: Modular workspace packages for each target service extension.
  - `github/`: Browser extension for searching GitHub via the omnibox (`@gh`).
  - `npm/`: Browser extension for searching the npm registry via the omnibox (`@npm`).

## Agent Workflow

When executing tasks in this project, follow these sequential steps:

1. **Implement Changes**: Review existing implementations, follow local coding conventions, and implement changes cleanly.
2. **Verify & Validate**: Run verification, formatting, linting, dead-code analysis, and builds in order using the commands below.
3. **Update Documentation**: Update relevant documentation and `AGENTS.md` when architectural patterns or conventions change.

### Verification Commands

- `bun i` (when dependencies change)
- `bun run -b ec`
- `bun run -b tombi format --error-on-warnings`
- `bun run -b tombi lint --error-on-warnings`
- `bun run -b oxlint --fix -f=agent`
- `bun run -b oxfmt`
- `FALLOW_TYPE_AWARE_BACKEND=tsrs bun run -b fallow dead-code` (after structural changes)
- `bun run --filter '*' build` (when verifying build output)

## Commit Message Conventions

Every commit message must adhere to Conventional Commits format:

- Format: `<type>(<scope>): <description>`
- Types: `build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`, `revert`, `style`, `test`
- Scope: Target package or area name (e.g., `github`, `npm`, `deps`).
- Examples:
  - `feat(github): add repository search suggestions`
  - `fix(npm): escape quotes in package descriptions`
  - `chore: update project configurations`
