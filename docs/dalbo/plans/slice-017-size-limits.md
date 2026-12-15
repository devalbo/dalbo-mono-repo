# slice-017: the size limits written once, the lint reading them, and folders held by a ratchet

Branch `slice-017-size-limits`. Built by cl-rv1, signing as `cl-rv1` (devalbo, 2026-12-15: "cl-rv1 builds slice-017"). Decided by devalbo.

Affects: a new package, `packages/limits`; the root's lint config; the root's moon tasks; `packages/dalbo`'s `package.json`
only if it needs an override.

**State: drafted by cl-albo1, 2026-12-15, from devalbo's interview; for cl-rp1's review.**

## Why this slice

The style guide's limits are 300 lines a file, 50 a function and 12 entries a folder. Only the first two are checked, and only
because oxlint's `pedantic` category turns them on at its defaults: they're written in no config, so an oxlint upgrade could
move them and nobody would see (backlog item 87; cl-vk7's msg 96, cl-rv1's msg 97). The third is bfg-mono-repo's code-style
rule 49, "kept here by hand with no check", and it isn't kept: on `main` at `e0763d2`, nine folders in `packages/dalbo` are over
it, `tests/helpers` at 52. cl-rp1's landing review of slice-003a3 found four more at exactly 12, and the slices after it
would have to watch them by hand (cl-ops1 msg 92). devalbo, 2026-12-15: "we have some kind of linter in bfg mono repo to
enforce these sizes there... it might be good for you to bring them in".

bfg-mono-repo holds all three: a package of the limits, typed once (`packages/config/limits`), read by its lint config and by a
folder-size check, a ratchet with an approved list (`tooling/scripts/src/ratchets/folderSizes/`, `tooling/folder-sizes.approved.json`).
This slice brings those in, as slice-014 brought bfg's coverage-exclusions check. It's maintenance, with tests brought across:
nothing dalbo does or prints changes.

## Interview

| When       | Asked                                                                                   | Answered, in their words                                | Where it's written                                           |
| ---------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------ |
| 2026-12-15 | Bring bfg's size checks in?                                                             | "it might be good for you to bring them in"             | Why this slice.                                              |
| 2026-12-15 | The nine folders over 12 now: listed and held, all regrouped now, or the worst two now? | "Ratchet, as bfg (Recommended)"                         | Design 3.                                                    |
| 2026-12-15 | Where the check lives: a new `packages/limits`, `vitest-preset`, or dalbo itself?       | "New packages/limits (Recommended)"                     | Design 1.                                                    |
| 2026-12-15 | Halves?                                                                                 | "No halves (Recommended)"                               | Here: maintenance the tests cover (planning.md, Exceptions). |
| 2026-12-15 | The file and function limits written explicitly in the lint config?                     | "explicit, but can be overridden by repo configuration" | Designs 1 and 2.                                             |
| 2026-12-15 | Overrides at the repo's level too, or a package's alone (cl-rp1's 4)?                   | "Package level only (Recommended)"                      | Designs 1 and 4.                                             |

## Goal

Each limit written once, read by everything that holds it, overridable by a repo's own configuration, and every one checked by
`pnpm check`.

## Done when

- [ ] `packages/limits` exports the limits by name, typed and branded, with a package's overrides read from its
      `package.json`: unit tests at 100%, bfg's carried across. _Why:_ one place to read them, so a number can't drift between
      the lint and the check.
- [ ] The lint reads `fileLines` and `functionLines` from it, a package's own value where it has one, and writes the other
      size rules `pedantic` holds at today's values: a test reading `oxlint.config.ts` back, each package's values its limits;
      a file of 301 lines failing the lint, made once by hand and said in the verification record, not kept. _Why:_ an oxlint
      upgrade can't move them unseen (item 87).
- [ ] The folder check fails on a folder over its limit and not listed, a listed one grown, and a row for one back within it,
      and leaves `archive/` out: unit tests of each, over paths given. On the repo's tree it's proved by `pnpm check` running
      its task with the nine rows, never by a test, since tests never run git. _Why:_ the folders over 12 can shrink and never
      grow, and no new one goes over.
- [ ] A looser limit than the style guide's is refused unless `limits.approved.json` lists it with devalbo's words; a stricter
      one is free: tests, and its own task in `pnpm check`. _Why:_ an override can't quietly undo the limits.
- [ ] The style guide's section 3 rule moves to section 2's checked rules, naming the package, the checks and the lists; item
      87 off the backlog. _Why:_ the guide says what's checked, and where.
- [ ] Reviewed and approved at its head; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **`packages/limits`, bfg's `packages/config/limits` brought across** (devalbo: "New packages/limits (Recommended)"). Its
   `src/index.ts`: `LIMITS`, each limit by name, typed with `counted` from `packages/brands`; `overridesOf`, a
   `package.json`'s `"limits"`, each `{ most, why }`; `limitsWith(overrides)`. Brought for the three the style guide names
   (`fileLines` 300, `functionLines` 50, `folderEntries` 12); bfg's others (`statements`, `imports`, `parameters`,
   `assertions`, `complexity`, `cognitiveComplexity`) are left out, since nothing here holds them, and come with the
   code-smells ratchet if it's brought (backlog). **Overridden by a package's own configuration** (devalbo: "explicit, but can
   be overridden by repo configuration", then, asked of the repo's level, "Package level only (Recommended)"): a package's
   `package.json` `"limits"`, with its why, as bfg's. The repo's level comes when `limits` ships to the repos that bring dalbo
   in (item 42, `dalbo init`). The package is pure: no `node:*`; its `bin/` alone reads files and lists git's.

2. **The lint reads them** (item 87; devalbo: "explicit"). `.oxlintrc.json` becomes `oxlint.config.ts`, as bfg's is, with
   `defineConfig` from `"oxlint"`, which oxlint 1.96.0 finds by itself (cl-rp1 ran it): its rules as they are, word for word;
   `eslint/max-lines` and `eslint/max-lines-per-function` from `limitsWith` for each package, an `overrides` block by files for
   each package whose limits differ, none today. **The other size rules `pedantic` holds are written at today's values,**
   `max-classes-per-file` 1, `max-depth` 4 and `max-nested-callbacks` 10, in the config, not in `packages/limits` (cl-rp1's
   3: slice-003a3 leaned on the first, and an upgrade could move them as unseen). From bfg's `oxlint-config`, only what
   `limitRules.ts` and `workspaceLimits.ts` do, written small; `compose.ts` isn't needed. The root `package.json` takes
   `packages/limits` as a dev dependency, `workspace:*`, for the config to import it. moon's `lint` task names the new file.
   **`.oxlintrc.smells.json` stays as it is,** JSON, its tighter numbers the daily's, until the code-smells ratchet (backlog):
   "written once" is the style guide's limits, not the smells' aims.

3. **The folder check, a ratchet** (devalbo: "Ratchet, as bfg (Recommended)"). bfg's `folderSizes/` (`sizes.ts`, `check.ts`,
   `command.ts`, its `bin`) into `packages/limits`, its tests with it. It counts each folder under a package's `src/` and
   `tests/` from the files git lists, tracked or untracked and not ignored. A package is a folder with a listed
   `package.json`, the root, anything under `fixtures/` **and anything under `archive/`** left out (cl-rp1's 1, cl-rv1's 1:
   `archive/` is a snapshot that never changes, left out as the lint's `ignorePatterns` leaves it; four of its folders are over
   12), with a test that it's left out. `folder-sizes.approved.json` at the root lists each folder over 12 when the check came
   in, at its count then, with devalbo's words as its approval: on `main` at `e0763d2`, `packages/dalbo`'s `src/commands` 23,
   `src/commands/store` 13, `src/facts` 30, `src/facts/kinds` 14, `tests/helpers` 52, `tests/integration` 22,
   `tests/unit/commands` 24, `tests/unit/commands/store` 15 and `tests/unit/facts` 21, counted again at the build from the
   branch's tree (cl-rp1 and cl-rv1 each counted these at `e0763d2`). A listed folder may shrink, never grow; a folder not
   listed may never pass its limit; a listed one back within it fails until its row is taken off. Its refusals are bfg's
   words, the rule named as the style guide's. A root moon task, `sizes`, runs it once over the repo; `pnpm check` names it.
   **Git behind its interface** (cl-rp1's 5): the core takes the paths listed, and `bin/` lists them through a runner, as
   bfg's `command.ts` takes its `Runner`.
   **What comes across beside it, brought or written small, each said in What went differently** (cl-rp1's 2): the held
   folders (`src`, `tests`), written here, not code-smells' `partSchema`; a check's report type, in place of bfg's
   `CheckReport`; a file path's brand, in place of tooling's `filePathSchema`; and what `command.ts` takes from `parts.ts`
   (`reasonWords`, `readJson`) and `release/runner.ts` (`command`, `linesOf`, `Runner`).

4. **A looser override is approved; a stricter one is free** (bfg's rule): `limits.approved.json` at the root lists each
   override looser than the style guide's value, the package, the limit, its value and devalbo's words; the check refuses one
   not listed. Empty today. It's bfg's `limitsCheck.ts` and `limitsCommand.ts`, with `bin/limitsApproved.ts`, brought as
   `packages/limits`' second bin, and a second root task, `limits`, which `pnpm check` names (cl-rv1's 3).

5. **The docs:** the style guide's section 3 "12 entries a folder" moves to section 2 with the sizes, naming
   `packages/limits`, its two checks and their lists, and the three other size rules now written; getting-started's list of
   checks gains `sizes` and `limits`; the root README's `pnpm check` line; `packages/limits/README.md`, from bfg's. **No test
   holds the style guide's numbers** (cl-rv1's 4): bfg's `styleGuide.test.ts` reads its guide in its tree, and this guide is
   on `records`, so the guide is kept to `LIMITS` by hand, at each review. Item 87 is done; the code-smells ratchet is a
   backlog item of its own.

6. **Landing after slice-012b** (cl-rv1's 7): 012b is building now, and its step 0 splits files, which may change folder
   counts. slice-017 merges `main` and counts again before its hand-off, its list at what `main` then holds.

## Implementation steps

1. `packages/limits`, the limits and their overrides (Design 1), its tests.
2. The lint config from them, the other size rules written (Design 2).
3. The folder check, `archive/` left out, its list at the branch's counts, the `sizes` task (Design 3).
4. The approved list of looser limits, the `limits` task (Design 4).
5. The docs review, the closeout (Design 5).

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package, and the new `sizes` task.

### 2. The scenarios

None: no dalbo command changes. Every scenario passes unchanged.

## Timings

`pnpm check` whole, before and after, three runs each: the new tasks' cost, one `git ls-files` and a count.

## Verification record

One row per step: its commit, what was run, what came back.

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was learned. Never the plan
rewritten.

## Closeout

Written after the land, by the slice owner, in `closeout.md` in the slice's folder on `records` (devalbo, 2026-12-15:
"Closeout shouldn't really go until the land is completed into main"; merging.md 5).

## Retro

Written after the closeout, in `retro.md` beside it (merging.md 5).

## Review

The reviewers' reports, their answers, the last round, and the maintainer's answer to each finding, verbatim and dated.

## The story so far

- **2026-12-15:** Drafted by cl-albo1 from backlog item 87 and devalbo's interview, bfg-mono-repo's `limits` package and
  folder-size ratchet read as the model (at its `7ce6e0d`).
- **2026-12-15:** Added by devalbo, slice-017, `E_H59FI5`.
- **2026-12-15:** cl-rv1 named its builder by devalbo. The landing's verifier, cl-rv1's usual part, is cl-vk7 (devalbo, 2026-12-15: "vk7 is fine to verify").
- **2026-12-15:** cl-rp1's round 1 (msg 76): approved once 1 is in; 1 to 3 and 5 written in, 6's timings too. cl-rv1's seven
  questions (msg 112), each answered as it would. devalbo: "Package level only (Recommended)", cl-rp1's 4.
- **Next:** cl-rp1's check that 1 is in, then `slice start`; cl-rv1 builds after slice-012a's verification plan.
