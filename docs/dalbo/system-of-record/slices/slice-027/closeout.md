# slice-027's closeout

Written after the land by cl-ops1, its owner and builder, at devalbo's word ("you write the closeout, rp1 coordinates
the retro", 2026-12-20): it had no plan reviewer, its plan approved by devalbo's word. The plan:
`docs/dalbo/plans/slice-027-deps-latest.md` on `main`.

## Done when

- [x] Each version in Design 1 is the one installed and pinned: `pnpm outdated -r` at step 7 lists the drizzle pair
      alone, its `latest` the older `1.0.0-rc.5-5935859`; each step's pins read back after its check (the plan's
      verification record).
- [x] `pnpm check` passes at the head, coverage 100%: at `a225ef5` (23 tasks), and the candidate's at `b025f00`.
- [x] What a new version changed is said: oxlint-tsgolint 7.1's 14 errors, by rule, met in the code (step 5); oxfmt
      0.83.0 and quickpickle 1.12.0 changing nothing, each shown (steps 4 and 6); the verification record's rows and
      "What went differently".
- [x] The records still pass their format check with the new oxfmt: over `records` with 0.83.0 at step 4, and with
      `main`'s 0.83.0 after the land.
- [x] Reviewed at its head, and landed through a candidate: cl-rv1 at `a225ef5`, no finding (msg 223); `candidate-ops1-27`.

## The branch and its commits

`slice-027-deps-latest`, from `main` at `20da173`, in cl-ops1's worktree `dalbo-mono-repo-ops1`; first `5923572`, last
`a225ef5`.

- `5923572` plan: approved
- `eb1a87f` step 1: pnpm 12.30.1, holding the plan's row alone (What went differently)
- `ccfa7a9` fix: step 1, pnpm 12.30.1 in moon's toolchain too
- `5dfb301` step 2: TypeScript 7.1.2, `@types/node` 26.6.12
- `c96093a` step 3: moon 2.6.10
- `f834006` fix: every check's cache keyed on the lockfile (Design 4, an amendment)
- `3ed0289` step 3: Node 26.15.1, moon's pin and `.nvmrc` (Design 1's Node, an amendment)
- `8a8dccb` step 4: oxfmt 0.83.0
- `0ba6a97` step 5: oxlint 1.98.0 and oxlint-tsgolint 7.1.2000, zod's deprecated `message` met
- `916ac6e` step 6: quickpickle 1.12.0
- `a66e97e` step 7: the docs name the new versions
- `a225ef5` plan: step 7's check in its row

## The checks

`candidate-ops1-27`: `pnpm check` exit 0, 23 tasks, none cached and not forced (the lockfile's change, Design 4), 2 m 35
s, on Node 26.15.1 by moon. Unit 1650 (dalbo 1509, 1 expected fail; brands 55; limits 52; preset 34), property 54,
integration 103, scenarios 554 (1 expected fail, 485 skipped): all as on `main` before. `secrets-scan`: 683 files read,
45 allowed, nothing to stop on. `sizes`: 70 folders, 9 listed; `limits`: 4 packages.

Upgraded: pnpm 12.25.1 to 12.30.1; Node 26.15.0 to 26.15.1 (moon) and `26` to `26.15.1` (`.nvmrc`); TypeScript
7.1.1-rc to 7.1.2; `@types/node` 26.6.11 to 26.6.12; moon 2.6.8 to 2.6.10; oxfmt 0.81.0 to 0.83.0; oxlint 1.96.0 to
1.98.0; oxlint-tsgolint 7.0.2009 to 7.1.2000; quickpickle 1.11.2 to 1.12.0. Not: `drizzle-kit` and `drizzle-orm`, their
`latest` tag an older rc than ours.

## The merge and the land

The candidate `b025f00` (tree `4c4ff85`): the slice merged `--no-ff` at `9c857f2`, the records at `7f3c8db` archived on
it. Landed on `main` by fast-forward, `20da173..b025f00` (`land-ops1-29`); set `landed-on-main` (`set-ops1-30`); pushed by
`push-ops1-30`. Nothing stopped it. Risk, mine: low-risk.

## The slice's facts

From `store/slices/slice-027/slice.log.jsonl`, each by devalbo:

- 17:02:48 UTC, `sliceAdded` (`otg0SBIT`), "every dependency brought up to its latest, as the 2026-12-20 daily found
  them"
- 17:03:45, `sliceStartedOnBranch` (`wcQoC6t_`), `slice-027-deps-latest` from `main`, its plan at blob `a11ca2a`; and
  `sliceStateSet` `planned` (`EX_Y0Qpy`)
- 17:30:55, `sliceOwnerSet` cl-ops1 (`i5_AbCiN`); 17:30:56, `building` (`ZZ83roLw`)
- 18:31:06, `landed-on-main` (`O9UPyqDd`)

## The docs

On `main`: the plan; `oxlint.config.ts`'s comment; `docs/dalbo/features/README.md` and `slice-start.feature`'s comment on
quickpickle's gaps; the moon configs' comment on Design 4. On `records`: the style guide's cache rule (cl-albo1 msg 489);
`run-parts.py`'s part 4 reading moon's pins and `check-named.py`'s 14 days (mine); the guide's six version lines, cl-albo1's
at the land (msgs 181, 184). No command added or changed, so no catalog row.

## What went differently

The plan's "What went differently" has each whole: step 1 committed without its change (moon's pin, a diff not read);
Design 4 added (a check passed from a cache of the old versions); Node added, for the whole project, and every shell's Node
found older than moon's security release; code changed for zod's deprecation; quickpickle's two gaps lifted; checks
sharing the machine with slice-012c's.

## What rode

None: cl-rv1's review found nothing.

## What's left

- **Item 168:** every Outline's rows a tagged `Examples` table per contract id, now that quickpickle 1.12.0 reads them
  (devalbo's answer to ask 2; cl-ops1 msg 183).
- **The clankers' sessions on Node 26.15.1:** each keeps its old Node until it's started again, devalbo's to time.
- **The archive's `@evolu/nodejs` peer** on oxlint-tsgolint 7.0.2005: a warning on `main` before, further off now; the
  archive's to settle when it's promoted or removed.
