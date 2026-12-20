# cl-ops1's asks of devalbo

Only cl-ops1 writes here; the form is [the backlogs' README](../README.md).

### cl-ops1 ask 1: moon's cache keyed on the lockfile, so a dependency's change runs the checks again (done 2026-12-20 17:48 UTC)

- **Kind:** decide.
- **Why:** a dependency bumped at the root (TypeScript, oxlint, oxfmt, vitest, `@types/node`) leaves every task's cache
  key as it was, so `pnpm check` passes from the cache, run on the old version. slice-027's step 2 (TypeScript 7.1.2)
  passed in 1.8 s, 19 of 23 tasks cached from step 1. A candidate worktree keeps its own cache, so a candidate of a
  dependency change could pass the same way.
- **How:** choose one of the options under Framing.
- **Outcome:** a change to the lockfile or the root `package.json` runs the tasks again, without `--force`.
- **Done when:** devalbo's answer here, quoted; the change made in slice-027 or put to a slice of its own.
- **Asked:** 2026-12-20, in cl-ops1's turn, at slice-027's step 2.
- **Framing:** moon's task `inputs` (`.moon/tasks/checks.yml`, `property.yml`, `packages/dalbo/moon.yml`, `moon.yml`)
  name sources, tests, tsconfig and the package's own `package.json`, never `/pnpm-lock.yaml` or the root
  `package.json`, where every dev tool is pinned. Step 1 ran whole only because a change to moon's own toolchain clears
  its cache. The options:
  - **(a)** add `/pnpm-lock.yaml` to every task's inputs, in slice-027: a lockfile change runs every task again, as a
    candidate does. Cost: a line a task; an install that changes the lockfile runs everything once, about 2.5 minutes.
  - **(b)** a slice of its own; slice-027 and its candidate run with `--force` meanwhile. Cost: slice-027 lands with no
    proof that the next bump isn't served from cache.
  - **(c)** leave it: `--force` for a dependency change, written in merging.md and the dailies. Cost: by hand, and
    forgotten once.
  - **Recommended, (a):** a line a task, found by this slice, which is the first to need it; the candidate's check then
    means what it says.
- **Blocks:** slice-027's hand-off and its candidate; nothing else.
- **Answered,** devalbo, 2026-12-20 17:48 UTC: "i'm good with (a) for 1 - locking dependencies is good as a rule". Made in
  slice-027 as Design 4, an amendment; the rule's words to cl-albo1 for the guide.
