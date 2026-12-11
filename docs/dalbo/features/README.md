# dalbo's features: the command contracts

What each command promises, case by case: given what, it does what, says what, and exits how. A
contract is per command and outlives the slices that build or change it (devalbo, 2026-12-07:
"contract should be per command in feature section of docs"). It's the basis the verifier writes
acceptance tests from, and it's kept up to date as tests are written (devalbo, 2026-12-07: "this
would be good for verifier to use as basis for writing acceptance tests and to be updated as tests
are developed").

| Command              | Contract                                                                  |
| -------------------- | ------------------------------------------------------------------------- |
| Every command        | [common.feature](common.feature): the author, the repo, Node, the stores, the usage |
| `dalbo slice add`    | [slice-add.feature](slice-add.feature)                                              |
| `dalbo slice start`  | [slice-start.feature](slice-start.feature)                                          |
| `dalbo slices`       | [slices.feature](slices.feature)                                                    |
| `dalbo slice set`    | [slice-set.feature](slice-set.feature)                                              |
| `dalbo slice assign` | [slice-assign.feature](slice-assign.feature)                                        |

`dalbo relay` and `dalbo help` have none yet.

## How a contract is kept

- **A contract is a Gherkin feature, and each entry a scenario,** tagged with its id
  (`@START-07`): what's given, the command as it's pasted (`When I run "pnpm dalbo …"`), what comes
  back, and the exit code. There's one copy, the one that runs.
- **The scenario is the entry's test.** quickpickle runs it in vitest, in `pnpm check`, on the real
  binary with a workspace and store of its own, never real git. A unit test that holds an entry too
  is named in a comment above it. From `packages/dalbo`, `npx vitest run --project features` runs
  them all, and `-t @START-07` one.
- **The steps are few and fixed,** in
  [`packages/dalbo/tests/integration/steps.ts`](../../../packages/dalbo/tests/integration/steps.ts):
  a scenario is written in those, and a plan names any step it adds.
- **The words are the whole output,** line for line. `…` stands for what varies in a line (an id, a
  time, a path): one character or more of that line, never a line's end. Words are dalbo's
  promise: changing what an entry says changes the contract.
- **`@e2e` marks a scenario that needs git.** The integration tests skip it; slice-002e's e2e tier
  runs it.
- **`@fails` marks an entry dalbo doesn't keep,** with why above it, until it's settled which of
  the two is right. It's an error for one to pass.
- **A slice's plan** says which entries it adds or changes, by id; approving the plan approves
  them. The slice changes the entries in the same commit as the code, as it does the other docs
  (docs/AGENT_CONDUCT.md §13).
- **Running one by hand is never required, and allowed:** paste its commands, and read each `Then`
  (devalbo, 2026-12-10: "Never required, allowed").
- **Later, dalbo checks them:** every refusal code in the source has an entry.

## Where they stand

Written 2026-12-07 by clanker-d-albo1 as Markdown tables, from what slice-002a1 built; made
features 2026-12-11 by slice-002a3, the same 69 entries (compared by a command, in its
[story](../system-of-record/slices/slice-002a3/story.md)):

- **46 run in `pnpm check`.** One of them, START-25, is `@fails`: dalbo refuses with
  `PLAN_INVALID`, where the entry says the usage.
- **23 are `@e2e`,** skipped until slice-002e and not run yet: START-01 to START-07, START-11,
  START-14 to START-17, START-30; SLICES-04 to SLICES-12, SLICES-14. Until then unit tests alone
  hold them. SLICES-09's words aren't the code's, which puts `not its plan` on the second line.
