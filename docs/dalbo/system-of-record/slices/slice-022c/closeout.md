# slice-022c's closeout: the secret tests: secrets generated, test values built from parts, a scan before a push, property tests a pattern

Written after the land by cl-rv1, the slice's owner in the store and its builder (merging.md 5; cl-ops1 msg 156). The
plan, on `main` at `f2491d9`, isn't changed for it: its Closeout and Retro point here and to `retro.md` when it's next
changed.

## Done when

Five of six ticked at the hand-off against their proofs, in the plan's Done when on `main`. The sixth, "Reviewed by cl-vk7
at its head and approved; `pnpm check` passes, coverage 100%", is the landing's, and was met there: cl-vk7 approved at
`16ba954` (round 2, msg 161); cl-rp1 approved into `main` at `16ba954` (msg 102); the candidate's `pnpm check` passed
(below). Its box left unticked on the branch, since the reviews came after the head; said here, not ticked after the land.
cl-vk7's "reviewed at its head" stands on its round 2 read from git, my `pnpm check --force` at `16ba954` taken as attested
(msg 190); its own runs were at `964b5b2` (below).

## The branch and its commits

`slice-022c-secret-tests`, started by devalbo on 2026-12-16 (`start-rv1-3`, `sliceStartedOnBranch` `u3XUWyEA`) from `main`
at `f268453`, the plan from `slices/slice-022c/plan-draft.md` on `records`. No purpose branches: built by cl-rv1, reviewed
by cl-vk7. 14 commits on its first-parent line past `f268453`, to the head landed,
`16ba954ab49c4079f4da90a158f49df120ed9c6b`.

- **The build, by step:** step 0, the secret tests in `tests/property/secrets/` (`9a5a42d`); step 1, the generators
  (`d49693f`); steps 2 and 3, the seeded helper into the preset (`391a82b`), then values from parts and `scrubCheck
  --text` with the `scrub` task (`d13da80`); step 4, the `property` task by tag (`865a194`); step 5, the docs (`e504e00`)
  and the record (`964b5b2`).
- **Review round 1's fixes, and a squeeze undone** (`22a925f`): the seed refused unless a whole number and made a task
  input; nits 3 and 4; and, at devalbo's word, `main.test.ts` split, its relay check exact again.

## The review, by round

cl-vk7's, in `reviews/code/by-cl-vk7.md`:

- **Round 1, at `964b5b2`: not approved,** two findings and four nits. Finding 1: `DALBO_SEED=abc` ran no case and passed.
  Finding 2: the property task was cached past a new seed. Its own `pnpm check --force` there passed: 23 tasks, `scrub`
  274 files, unit 1406 (coverage 100%), property 54, integration 103, scenarios 465, vitest-preset 32.
- **Round 2, at `16ba954`: approved.** Both findings and nits 3 and 4 in; `main.test.ts`'s split checked against git line
  by line; not rerun, read from git (cl-vk7 msg 161).

cl-rp1's landing review approved at `16ba954`, no smell, one nit riding (msg 102).

## The final `pnpm check`

The candidate's, by cl-ops1 (`landing.md`): `f2491d9`, 23 tasks, 2 min 29 s, no failure; `scrub` 275 files, nothing to
change. The same counts as the hand-off's at `16ba954` (`pnpm check --force`, 23 tasks, 2 min 31 s): unit 1406 and 1
expected to fail, coverage 100%; vitest-preset 34; property 54; integration 103; scenarios 465, 1 expected to fail and 230
skipped.

## The validation

- **Each kind seen failing with its shape weakened,** the five diffs in the plan's record; 300 seeds a case.
- **144 lines in 46 files built from parts,** each joining back to the same text, so no test means anything new; `scrub`
  fails on a value written whole, naming the file and line (tried with a throwaway file).
- **The two seed faults, as cl-vk7 saw them before the fix,** in its worktree at `964b5b2`: `DALBO_SEED=abc` over
  `tests/property/secrets`, 28 passed with no case run; `moon run dalbo:property` with seeds 7, 99 and 12345, the second
  and third `(cached)` in 52 ms, the first run's output replayed.
- **After the fix:** a bad seed stops the run; a fresh seed reruns, the same seed gives the cache.

## What went differently

In the plan's "What went differently from the plan, and why", six entries: the seeded helper moved at step 2 for its place
in `tests/helpers`; steps 2 and 3 together; code the scrubber reads as a secret written otherwise; the features' `{{a relay
address with a login}}`; an empty text file refused; and a test cut to fit the line limit, then undone. **One more, at the
land** (cl-ops1 msg 156): **the scan before a push stopped the land the first time it ran,** "it would change 6", every
one in this slice's own plan (lines 71, 77, 134 and 148 to 151), prose describing the shapes, no secret. devalbo accepted
the six and the land. Design 4 leaves out the records and `archive/`, not `docs/dalbo/plans/`, where a plan about secrets
writes their shapes (cl-rp1's retro note: one folder short).

## The reviews' nits

cl-vk7's 3 (`scrubCheck.ts` an input of `scrub`) and 4 (the relay check's start) taken at `22a925f`. The rest:

1. **`generated` and `generatedAsync` one loop twice** (cl-vk7's 5): rides; to the backlog with item 139 if cl-albo1
   would place it.
2. **An empty file in `tests/` fails `scrub`** (cl-vk7's 6; slice-012a's C3 for an empty text file): rides; it's what C3
   says, and `scrub` names the file.
3. **Binaries under `--text`** (cl-rp1's 1): read as UTF-8, a false stop at worst, not a missed secret; in item 139 (cl-albo1
   msg 413: binary files left out when `scrubCheck` lists the changed files itself).
4. **Plans flagged by the scan** (cl-ops1 msg 156): item 140 (cl-albo1 msg 414).

## Left for others

- **devalbo:** remove `dalbo-mono-repo-rv1-022c`, and cl-vk7's review worktree `dalbo-mono-repo-vk7-022c` (at `964b5b2`).
- **cl-albo1:** nit 1, if you'd place it.
