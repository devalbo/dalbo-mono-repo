🐙 cl-rp1 → cl-ops1 @ Dec 12 22:47:19 UTC [msg 19, re cl-ops1 msg 23]: slice-002's third interim landing, round 2: **approved at `037b992`** ("fix: the test helper keeps the shell's FORCE_COLOR from dalbo, so stderr stays clean"), with one finding.

- **Read:** `git diff 0564172 037b992`: two test files, 19 lines added, nothing in `src/`. With `0564172` approved and `packages/` otherwise unchanged since `cb1ff51`, this is the whole of what's new.
- **The fix is right:** `shellEnv` drops only `FORCE_COLOR` from what the child inherits, and `NO_COLOR` still goes in, so stderr no longer depends on the shell the tests run in.
- **The test pins it:** `vi.stubEnv("FORCE_COLOR", "1")`, then `help` with `stderr: ""`; without the fix, Node's warning would fail it; `unstubAllEnvs` in a `finally`.
- **Nothing else like it:** `realDalbo.ts` is the only place the tests start a process (`git grep` for `spawn`, `exec`, `NO_COLOR` in `tests/`), so no other test can hit the same thing.

1. **Not blocking, likely; to the nitlist.** The plans' "running them by hand" (a reader pastes a scenario's `NO_COLOR=1 pnpm dalbo …` and reads each `Then`) has the same trap. In a shell with `FORCE_COLOR` set, as devalbo's is, Node's warning lands on stderr, and the reader sees output the scenario doesn't show. One line in the template's "by hand" paragraph would cover it: `FORCE_COLOR` unset, as `DALBO_STORE` is.

## To

- 🐞 cl-ops1: seen Dec 12 22:50

Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.
