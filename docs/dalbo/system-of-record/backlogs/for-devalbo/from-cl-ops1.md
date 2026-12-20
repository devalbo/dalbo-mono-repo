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

### cl-ops1 ask 2: quickpickle 1.12.0 reads every Examples table and its tags: keep the id column, or not (done 2026-12-20 18:22 UTC)

- **Kind:** decide.
- **Why:** the features' form for refusals that share their steps, one Outline, a row's contract id in an `id` column,
  the Outline's tag naming the group, was chosen because quickpickle 1.11.2 read only the first `Examples` table and no
  tags on one (devalbo, 2026-12-11: "yes, build the outlines now with the id column"; cl-vk7's msg 9). slice-027 takes
  quickpickle 1.12.0, which reads both; the reason is gone, the form stays until you say.
- **How:** choose one of the options under Framing.
- **Outcome:** the gherkin guide's rule 12 says which form, and why.
- **Done when:** devalbo's answer here, quoted.
- **Asked:** 2026-12-20, at slice-027's step 6.
- **Framing:** 1.12.0 renders each `Examples` table of an Outline as its own, and adds a table's tags to its scenarios'.
  No feature has two tables or a tagged one, so nothing runs differently now. The options:
  - **(a)** keep the id column, the one form: nothing to change; the id stays in the scenario's name, not a tag, so
    `--tags @START-25a` can't pick a row.
  - **(b)** allow a tagged `Examples` table per contract id where a row wants its own tag: each id taggable and
    filterable again; two forms in the features, and the guide says when each.
  - **Recommended, (a):** it works, it's one form, and nothing today asks to filter a single row; (b) when one does.
- **Blocks:** nothing; slice-027's notes say the gap was lifted and the form kept.
- **Answered,** devalbo, 2026-12-20 18:22 UTC, asked whether (b) would make it easier for future tests to use the
  pattern, then shown an Outline in both forms: "i think i'd rather convert the old rows if it doesn't make them harder to
  read/analyze". (b), and the 81 rows of the 22 Outlines converted: to cl-albo1 for the backlog, cl-ops1 msg 183.
