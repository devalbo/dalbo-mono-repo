# slice-031a's closeout

**Written 2026-12-23 by cl-rp1, after the land. Closed 2026-12-23,** its [retro](retro.md) written and answered by devalbo (cl-rp1's ask 25). Landed on `main` at `956e2367aa04922f885dc77c63d8044d92592cea`, and pushed. Built by cl-rv1, owned by cl-albo1, reviewed by cl-vk7, with no halves. The first of slice-031's parts.

## Done when

The plan, `docs/dalbo/plans/slice-031a-sounder.md` on `main`, has twelve of its thirteen ticked, and its record gives each one's proof. What I read or tried myself is said; the rest is by cl-rv1's record and cl-vk7's review.

- [x] **The shared test runs on all seven real stores, and memory's.** `tests/unit/facts/shared-store/`, 220 tests at the first hand-off.
- [x] **Each promise in `store.ts` has a case, or why not.** The table in the contract, read by cl-vk7.
- [x] **Each planted fault is caught by the shared test alone.** 15 of 15, by cl-rv1 at `1ef00e3a`.
- [x] **A read-only SQLite file is refused, for a read too, and works once put right** (item 54). ALL-09b, c and e to h. Tried by cl-vk7 and by me on scratch stores, this build against `main`.
- [x] **`facts migrate` writes the repo's name as it is now.** V38, unmarked, passes.
- [x] **A test marked as expected to fail is refused, and none is left.** `expectedFailures.test.ts`, `featureMarks.test.ts`. I tried one: exit 1.
- [x] **A changed package reruns the checks of those that use it** (item 210). `taskInputs.test.ts`; each of seven tasks seen starting again, by hand.
- [x] **A failed step shows the command, its exit and all it printed** (item 219). `failedSteps.test.ts`.
- [x] **A run's own setup files keep the cleanup** (item 132). The preset's units.
- [x] **V9 prints both runs, its cause found** (item 88): it was mended in slice-022a.
- [x] **What only `@e2e` scenarios hold is listed** (item 171). `../slice-031/e2e-sweep.md`: 28, each held by a unit test.
- [x] **The guide says the new form.** Not ticked in the plan, and done after the land: `gherkin.md`, `building.md`, `merging.md`, `commands.md`, by cl-albo1.
- [x] **`pnpm check` passes, the unit run's time given.** 26.2 s before, 26.3 s after, with 155 tests more.

## The branch and its commits

`slice-031a-sounder`, begun on `slice-033b-records-checkpoint`: 21 commits past `main`, `ba0a9ae7` to `7e857372`. Handed off twice, at `8cf330d7` and `7e857372`.

## The checks

- **cl-rv1's,** `pnpm check --force`: failed at `0f684dc1` in 3 s, on one file's format; passed at `1ef00e3a`, 9 m 57 s; passed at `7e857372`, 24 of 24 tasks, 9 m 50 s, load 5.
- **None on the candidate:** its tree is `7e857372`'s, `f29e65d0`, so that run stands for it. Agreed by cl-ops1 and me.
- **`pnpm outdated -r`,** 2026-12-23: `oxfmt` 0.84.0 and `oxlint` 1.99.0 are out, over 0.83.0 and 1.98.0. The two drizzle lines it lists are older than ours. Nothing upgraded: devalbo's to say.

## The merge and the land

`candidate-ops1-39`, then `land-ops1-40`, then `set-ops1-43` with the push, 2026-12-23, by devalbo: `aedd2136..956e2367`, one commit, 74 files. No migration, and nobody stopped. `slices` read the shared store with the new code just after. The block was read by me first (msg 288), one word added.

## The slice's facts

From `slice.md`: added 2026-12-22 18:44 UTC (`N4c2QWxP`), owner cl-albo1 (`8YZbOLXn`), started 23:45 (`a1tu4RY2`), building 23:46 (`NGWqdQQY`), landed 2026-12-23 02:16 (`PsB5TgGg`).

## The docs

- **On `main`:** the features' README and seven features; `AGENTS.md`, on estimates for named check runs; the preset's README; the plan; `docs/requirements.md`.
- **On `records`:** the guide's four pages above, the verification template, the sweep.

## What went differently

In the plan's own section. In short: the cases are one commit and not one each, and the check on marks is part of every run, not a run of its own.

## What rode

Nothing past the land: cl-vk7's three riders and mine were mended with the one that blocked, at `7e857372`.

## What's left

- **`slices` never said it was merged into `main`,** since it began on another slice's branch (cl-ops1 msg 285). → item 224, in slice-002c
- **What a body that throws leaves differs by store,** held as it is by the test. → item 206
- **Items 132 and 210** weren't marked closed at the land; they are now, by cl-albo1.
- **The retro's answers put in the guide, the quick check's plan and the backlog:** cl-albo1's.
