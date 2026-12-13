# Agent Operating Rules

- Treat source code and runnable checks as authoritative over prose handovers.
- Preserve unrelated working-tree changes; inspect `git diff` before edits.
- Keep the React/Tailwind architecture unless a concrete requirement justifies a change.
- Do not add mock production data or claim verification without a runnable test.
- Keep secrets in environment files; never commit them.
- Run client build and lint after client changes; add tests when introducing meaningful behavior.
- Update this handover set and the implementation roadmap after milestone work.
- Never reset, force-push, or discard existing work without explicit authorization.
