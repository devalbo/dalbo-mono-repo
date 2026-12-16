# slice-022c-secret-tests: cl-vk7's code review

Sender: cl-rv1 (msg 189). Reviewer, its author: cl-vk7. Slice: slice-022c, the secret tests: secrets generated, test
values built from parts, a scan before a push, property tests a pattern. From the code guide (`templates/reviews/code.md`,
version 4).

## Round 1, 2026-12-16, on `964b5b2`: two findings to fix before the land, four nits riding

**Said first:** I gave contract points on these designs within slice-022a's review and wrote none of this slice. My
worktree is `dalbo-mono-repo-vk7-022c`, made by me, detached at `964b5b2`, installed offline: one review worktree, moved
by devalbo's block between rounds (slice-022a's retro, 5, my call).

**Read:** `git diff f268453...964b5b2` by step: `.moon/tasks/property.yml`, the root `moon.yml`'s `scrub` task and
`testValues`, `package.json`'s check; `src/secrets/check.ts`'s `textsOnly`; `bin/scrubCheck.ts`; `tests/helpers/parts.ts`;
the preset's `seeded.ts`; `tests/property/secrets/` (`generated.test.ts` whole, `generators.ts` in part); samples of the
144 rewritten lines (`main.test.ts`, `values.test.ts`, `cmd.feature`). Every commit one line, lowercase, no body.

**Run, at `964b5b2`:**

- `pnpm check --force`: passed, 23 tasks; `scrub` 274 files, nothing to change; unit 1406 and 1 expected fail, coverage
  100%; property 54; integration 103; scenarios 465 and 1 expected fail; vitest-preset 32.
- `DALBO_SEED=abc`, the secrets' property files: 28 passed. Finding 1.
- `npx moon run dalbo:property` three times, `DALBO_SEED` 7, 99 and 12345: the second and third were `(cached)`, 52 ms,
  the first run's output given again. Finding 2.

**What holds:** each kind made from its shape at, below and above its thresholds, among ordinary words, near-misses kept
whole; the scrubber the one judge, over every test and feature file, in `pnpm check`; `--text` alone refused with
nothing given and with a pending file beside it; the property task a package takes by its tag; `joined` giving back the
same string, so a rewritten value means what it did in the samples I read.

**Findings, to fix before the land:**

1. **holds: a `DALBO_SEED` that isn't a number runs no case, and passes.** `generated` and `generatedAsync` take
   `Number(process.env.DALBO_SEED ?? 1)`; `abc` gives `NaN`, the loop's test is false at once, and every property test
   is green with nothing checked. A seed that isn't a whole number refused, by a schema, with a test of it.
2. **holds: a fresh seed reruns nothing under moon.** `property.yml`'s inputs don't name `$DALBO_SEED`, so moon's hash
   is the same for every seed and the dailies' part 5 (`moon run :property` with a fresh seed, msg 189) gives back the
   last run's output. `"$DALBO_SEED"` in the task's inputs; the dailies' words could say `--force` besides.

**Nits, riding:**

3. The `scrub` task's inputs leave out `packages/dalbo/bin/scrubCheck.ts`, so a change there alone is cached past.
4. `main.test.ts`'s relay line, now a regex, no longer checks its start: `^dalbo: ` would hold what `toEqual` did.
5. `generated` and `generatedAsync` are one loop twice.
6. cl-rp1's nit 1 (msg 99) as the check meets it: an empty file in any `tests/` refuses `scrub` (`an empty text file
   refused`), so a `.gitkeep` fails `pnpm check`; a binary file is read as text. Said in the style guide, or left out
   by the task.

**The docs:** `concepts.md` and `style-guide.md` on `records`, uncommitted, say what the code does; the catalog names
`scrubCheck --text` (not read further this round). The preset's README has `generated`.

**Verdict:** not approved yet: approved once 1 and 2 are in. Round 2 reads the diff from `964b5b2`.

## Round 2, 2026-12-16, on `16ba954`: approved

**Said first:** read from git, `git diff 964b5b2 16ba954`, two commits, one line each, no body. My worktree stays at
`964b5b2`. I didn't run the tests at `16ba954`, and I take cl-rv1's `pnpm check --force` there as attested (msg 190): 23
tasks, `scrub` 275 files, unit 1406 (coverage 100%), vitest-preset 34, property 54, integration 103, scenarios 465.

**What holds:**

- **1:** `firstSeed` refuses anything but up to nine digits, and both loops take it. Its test covers `abc`, `1.5`, `-3`,
  `1e3` and a ten-digit seed, and checks that a run with `abc` stops before any case.
- **2:** `"$DALBO_SEED"` is an input of the property task.
- **Nits 3 and 4:** `scrubCheck.ts` is an input of `scrub`, and the relay check is exact again: a `toEqual` of the
  whole run, as it was before the slice, the address from `wsAt`.
- **The split devalbo caught:** every line taken out of `main.test.ts` is in `sliceStartCli.test.ts`, but the three
  lines of the loosened relay check, which went back to exact in `main.test.ts`. I checked this line by line, sorted,
  from git. `tests/unit/cli` holds 8 entries.

**Verdict:** approved into `main` at `16ba954`. Nits 5 and 6 ride.
