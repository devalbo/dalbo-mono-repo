# slice-NNN: the secret tests: secrets generated, test values built from parts, a scan before a push, property tests a pattern

Branch `slice-NNN-<short>`. Built by cl-rv1, signing as `cl-rv1`; reviewed by cl-vk7. Designed by cl-albo1. Decided by devalbo. Split out of slice-022a (devalbo, 2026-12-15, interviewed on 022a: "Two landings (Recommended)"; "022a and a new 022c (Recommended)"), its second landing, after slice-022a ("Rebuild first").

Affects: `packages/dalbo`'s secret tests (`tests/property/secrets.ts` and V2, V4, `scrubPlaces`), every test value the
scrubber would take, `bin/scrubCheck.ts` and `src/secrets/check.ts` (a text-only use); `packages/vitest-preset` (the
seeded helper); the moon tasks (a `property` task by tag); the dailies' `run-parts.py` part 5 (cl-ops1's); cl-ops1's
candidate block (the scan's line).

**State: drafted by cl-albo1, 2026-12-15, from backlog items 121, 122 and 124 and slice-022a's design review; reviewed in
slice-022a's design (cl-rp1 msg 92, approved there), its own look by cl-rp1 asked; for devalbo's approval.**

**Waits on:** slice-022a on `main` (devalbo: "Rebuild first").

## Why this slice

The secret tests generate where a secret sits but not what it is (item 121), GitHub refused slice-012a's push for a test
value written whole (item 124), and property tests aren't a pattern across packages (item 122). The reasons and devalbo's
words are slice-022a's draft's "Why", where they were first written.

## Interview

The rows of slice-022a's interview that bear on these parts hold here: one judge, the scrubber ("All the scrubber
takes"); the scan at the candidate's end, for code pushes only, short ("we can do 1, but i'm worried how long it might
add"; "Code pushes only"); the scan built here ("In 022a, with the secrets (Recommended)", before the split).

## Goal

The secret tests find a shape's edge themselves; no test holds a value the scrubber would take whole, so no host's
scanner refuses a push; a push is scanned before it's made, in seconds; and every package's property tests run in
`pnpm check` and each daily with a fresh seed.

## Done when

- [ ] **Secrets generated** (item 121): each kind from its shape's grammar, at and around its thresholds; near-misses for V4;
      two or three secrets in a line, and one against a quote; each shown failing with its shape weakened. Property tests.
- [ ] **Property tests a pattern** (item 122): the `property` task shared, run in any package with `tests/property/`; the
      seeded helper in `dalbo-vitest-preset`; the dailies' part 5 running `moon run :property` with the day's fresh seed
      (cl-ops1's change to `run-parts.py`).
- [ ] **No secret-shaped value written whole in a test** (item 124; cl-rv1 msg 162, 3): every one built from parts as it
      runs, `secrets.ts`'s first; a grep for each issuer's prefix written whole in `tests/` finds none, kept as a check
      in `pnpm check`'s exclusions or a unit test over the test files.
- [ ] **The scan before a push** in the candidate's last step, over the changed files alone, its time kept: a scenario
      or test of a found value stopping the land, and of a clean diff passing (cl-ops1's candidate words with it).
- [ ] Reviewed by cl-vk7 at its head and approved; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **Secrets generated, not only placed** (item 121). For each kind of Design 1's table in slice-012a, a generator from its
   shape: a token's prefix and a body of its charset, at, below and above its length threshold (`sk-` at 31, 32, 33); a key's
   `BEGIN` and `END` lines for `RSA`, `EC`, `OPENSSH`, its body across words; a login with a URL-encoded password; a named
   secret with and without quotes, glued (A6) or separated. **Near-misses for V4:** prose with `password` or `token:`, a URL
   with no login, `git@github.com:o/r`, an email address, generated among ordinary words: each comes through unchanged. **No secret-shaped value written whole in a test** (item 124, after GitHub refused slice-012a's push for
   `secrets.ts`'s made-up Slack token): every one, the generated and the hand-written, the unit tests' too, built from
   parts as it runs, so the scrubber sees it whole and a host's scanner doesn't.
   **Several at once:** two or three secrets in a line, and one against a closing quote or backtick (cl-rv1's nit 2). **Each
   shown failing with its shape weakened,** once, by hand in the scratch worktree, said in the record, as V2's was. A
   generated secret below a threshold that the shape rightly doesn't take is a near-miss, not a leak: the generator says
   which it made.
2. **Property tests a pattern** (item 122): the `property` task in a file of its own, `.moon/tasks/property.yml`, `inheritedBy: tags:
   ["property"]`, so only a package that opts in by the tag takes it (cl-rp1's nit 9), `packages/dalbo/moon.yml`'s own removed; the seeded helper (`generated`, `Random`) moved to
   `dalbo-vitest-preset`, every package's property tests taking one seed from `DALBO_SEED` and naming a failing seed alike;
   `pnpm check`'s line unchanged. The dailies' part 5 runs `moon run :property` with its fresh seed (random, kept in
   `runs.json`): `run-parts.py` is cl-ops1's, so the change is given to cl-ops1 as words, at the landing.
3. **A scan before a push, the candidate's last step** (item 124; devalbo: "we can do 1, but i'm worried how long it
   might add to a check/run"): `bin/scrubCheck.ts --text` for the code's pushes alone, `main` and slice branches, not `records` (devalbo: "Code pushes only"; `records`' messages
   quote slice-012a's made-up secrets as examples, by design), over only the files the push changes (`git diff --name-only
   origin/<branch>`, the candidate's own git), so it's seconds, not the tree's; timed like every step (item 118), and
   back to devalbo if it's ever slow. Found something: the land waits, and devalbo decides, as at slice-012a's gate.

**From slice-022a's design review** (cl-rp1 msg 90, cl-rv1 msg 163, cl-vk7 msg 148), as written there:

- **A4, property tests opted into** (cl-rp1's 4): a package takes the shared `property` task by a tag in its own
  `moon.yml`, as moon inherits tasks by tag, so `brands`, `limits` and `vitest-preset` don't run one with no tests.
- **A6, a weakening written down** (cl-vk7's 12; cl-rp1's 7): each "seen failing with its shape weakened" is recorded as
  the exact change, a diff, so the reviewer can reproduce it; the helpers moved to `dalbo-vitest-preset` come with their
  own tests, its coverage at 100%.
- **A7, one judge for secret-shaped values** (devalbo: "All the scrubber takes"; cl-rv1's 2, cl-vk7's 9): no value
  `scrubText` would take is written whole in `tests/` or `docs/dalbo/features/`, R10's address and `password=` among
  them, each built from parts as it runs; held by `bin/scrubCheck.ts --text` over those files, exit 0, in `pnpm check`.
- **A8, the scan before a push, made runnable** (cl-rp1's 3, cl-rv1's 1 and 4, cl-vk7's 10): `bin/scrubCheck.ts` gains a
  text-only use, `--text <file>…` with no export, its empty read a run given no file at all, exit 2 (slice-012a's C3 for
  an export unchanged). The candidate gives it the files changed against `origin/main` (a slice's own branch may not be
  on origin yet), deleted and empty files left out, and every path but `docs/dalbo/system-of-record/` (the records'
  archive, quoting slice-012a's examples by design) and `archive/`. Its judging is unit-tested over files given, never
  git; the git line is the candidate block's alone.

## Implementation steps

0. `main` merged in, slice-022a with it; a file at its limit split first.
1. Design 1: the generators, the near-misses, several at once; each seen failing with its shape weakened, the weakening
   recorded as its diff (A6).
2. A7: every value the scrubber would take built from parts in `tests/` and `docs/dalbo/features/`, `secrets.ts`'s
   first; `scrubCheck --text` over them in `pnpm check`, exit 0.
3. A8 and Design 3: `scrubCheck`'s text-only use, unit-tested over files given; cl-ops1's candidate block's line.
4. Design 2 and A4: the `property` task by tag, the seeded helper in `dalbo-vitest-preset`; cl-ops1's words for the
   dailies' part 5.
5. The docs and the record; `pnpm check --force`; the hand-off.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package, and the `sizes` and `limits` tasks.

### 2. The scenarios

None added or changed for dalbo's commands; `scrubCheck`'s text-only use held by its unit tests and V8's.

## Timings

The scan before a push, timed at each candidate (devalbo: "i'm worried how long it might add"); the property run's
time before and after the generators.

## Verification record

One row per step: its commit, what was run, what came back.

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was learned. Never the
plan rewritten.

## Closeout

Written after the land, by the slice owner, in `closeout.md` in the slice's folder on `records` (merging.md 5).

## Retro

Written after the closeout, in `retro.md` beside it (merging.md 5).

## Review

The design: reviewed within slice-022a's (cl-rp1's rounds 1 to 3, msgs 90, 92, 93), its own approval with devalbo's.
The build: cl-vk7's review at its head, here when it's written.

## The story so far

- **2026-12-15:** Split out of slice-022a by devalbo's interview, its second landing; added as slice-022c (`MrbdIpbS`),
  assigned to cl-rv1 (`x7EGUW2X`).
