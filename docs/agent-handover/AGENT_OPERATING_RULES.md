# Agent Operating Rules

- Read `AGENTS.md` at the repo root before starting work; treat source code and runnable checks as authoritative over prose handovers.
- Follow the one-branch-per-milestone, one-commit-per-task/fix workflow, and run a fresh agent review before merging to `main`.
- Update `docs/implementation/` and `docs/agent-handover/` in the same pull request as the code they describe.
- Keep secrets in `.env` files; never commit credentials.
- Never display an organization logo or protected symbol (such as Olympic rings) without permission, even as a placeholder.
- Run `npm run ci` in `client/` and `server/` (and root `npm run ci`) before completing a task.
