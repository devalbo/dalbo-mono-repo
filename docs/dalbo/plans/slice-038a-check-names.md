# slice-038a: a renamed check is never skipped unseen

Branch `slice-038a-check-names`. Decided by devalbo.

Affects: `packages/vitest-preset`: the list, its type and the test; `bin/daily.ts`; the style guide

**State: approved** (devalbo, 2026-12-23: "can we call it check:all instead of check:whole?; package tag changes should be able to be caught in review/historical comparisons; i approve with these changes"), the design and the contract, both changes in. Drafted the same day by cl-albo1; signed by cl-vk7 and cl-rp1, and by cl-rv1 with its last point in. **slice-038a** (`VJKJfp_9`), part of [slice-038](plan-draft.md), backlog item 245. **Starts once slice-031e is on `main`,** whose code it changes. Built by cl-vk7; its cases by cl-rv1, before it's built.

## Why this slice

`moon run` and `moon exec` drop a task that isn't there with no word, and exit 0 (cl-rp1/398#3, cl-vk7/371). So a check renamed in one place stops running, and everything still passes. A check's name is a plain string today, in our code, in `package.json` and in moon's files.

## Interview

- devalbo, 2026-12-23: "check "types" should really be branded"; "let's call them DevCheckType"; "having devchecktype replacement ready to go makes sense from only having to look at the lines of code one time each".

## Goal

```text
$ pnpm check
✗ package.json's check names "scenarios-all", which isn't a check: moon would skip it and say nothing
✗ "scenarios" is a check, and no moon.yml has it
```

## Done when

- [x] A check's name in our own code that isn't in the list doesn't compile (DEVCHECK-01).
- [x] A check renamed in `package.json` alone, in moon's files alone, or in the list alone fails `pnpm check`, saying which name and where (DEVCHECK-02).
- [x] A check that no script runs fails (DEVCHECK-03).
- [x] `check` and `check:all` run the same checks, but `check` has `scenarios` and `check:all` has `scenarios-whole`, and neither has the other's (DEVCHECK-04).
- [x] A script of the root's that runs moon and isn't one of the four looked at fails (DEVCHECK-02).
- [x] No check's name is left as a plain string in `packages/*/src` and `packages/*/bin`.
- [ ] The style guide says how a check is added: its name in the list, its task, its scripts.
- [x] A package that loses a check, by its tag or its task, fails `pnpm check` till `dev-checks.json` says so (DEVCHECK-05).
- [x] `pnpm check:all` is the full check's name, and `check:whole` is nowhere but in what's past.

## Design and contracts

**The contract, as code:** [devCheck.contract.ts](devCheck.contract.ts), with [examples](devCheck.examples.ts).

1. **One list, `DEV_CHECK_TYPES`, the 16 there are,** counted at `d44d90ac` in moon's files, and to be counted again as it starts. `DevCheckType` is branded from it.
2. **In our code** a check is named by `devCheck("coverage")`, which takes the list's words alone, with no cast (cl-vk7/372, tried). `DAILY_TASKS`' values and what `daily.ts` passes on are `DevCheckType`s.
3. **Outside it, where no compiler looks,** a unit test reads the names in the root's scripts and the tasks in the root's `moon.yml`, `.moon/tasks/*.yml` and `packages/*/moon.yml`, and gives every way they disagree with the list. It takes over slice-031e's test of `DAILY_TASKS`, and its reading of moon's files. Its task names each of those files in its inputs, or it would pass from the cache (AGENTS.md; cl-rp1/398#2).
4. **`daily`'s names are `DAILY_TASKS`' own; `stress`'s is the one its script names,** as `dalbo:stress`, of which the second half is the check.
5. **A kind of test and a check stay two lists:** the kind `unit` is run by the check `coverage` (cl-rv1/428). So `testKindSchema` in `src/reports.ts`, a run's report by its kind, stays as it is, `scenarios-whole` in it and all (cl-vk7/373#3).
6. **slice-031g's `MoonTask`,** a package's task as `dalbo:coverage`, takes its second half from this, when that slice is built.

7. **`pnpm check:whole` is renamed `pnpm check:all`** (devalbo). The command alone, wherever it's named: `package.json`, `AGENTS.md`, the READMEs, comments, and the guide's pages, which are cl-albo1's, held till it lands. The old name is gone, with nothing in its place. `scenarios-whole` and `DALBO_TEST_RUN=whole` stay, being names nobody types.
8. **Where each check runs is kept, in `dev-checks.json` at the root** (devalbo, of a package's tag: "should be able to be caught in review/historical comparisons"). It's each check and its packages, by moon's files: a task of the package's own, or one its tags bring, less what it excludes. The test holds the file to them, and a script writes it. So a tag lost fails the check, by package; and one meant to go is a line in the diff, which the reviewer reads and git keeps.
   - **It needs nobody's approval but the review's.** A package that loses a check is asked about there, by name.

### The cases

| Case        | How  | Shows                                                                                                                                                                                                                                                                                                               |
| ----------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DEVCHECK-01 | unit | `devCheck` of a word that isn't in the list, and a plain `"coverage"` where a `DevCheckType` is wanted: neither compiles                                                                                                                                                                                            |
| DEVCHECK-02 | unit | this repo's own files agree; then a name changed in a script, in a moon file, in the root's `moon.yml`, and in the list, each found by name; a name only in a comment isn't a task; another script with `moon run` in it, as `quick`                                                                                |
| DEVCHECK-03 | unit | a check with a task that no script runs is found                                                                                                                                                                                                                                                                    |
| DEVCHECK-04 | unit | one in `check` alone, and one in `check:all` alone; `scenarios` in both, `scenarios-whole` in both, the two swapped, and either gone from its script with nothing in its place, each found; `check:all` without `--force` or `DALBO_TEST_RUN=whole`, found. cl-rv1's `checks/sameTasks.test.ts` is this one's start |
| DEVCHECK-05 | unit | `dev-checks.json` is as moon's files say; then `property` taken off a package's tags, a task excluded, one added, a package gone: each found, by check and package                                                                                                                                                  |

## Implementation steps

1. The list, its type, `devCheck`, and `DAILY_TASKS` moved to it.
2. The test in place of slice-031e's; the style guide; the times; the hand-off.

### Risks

- **A task that isn't a check,** if one is ever wanted in moon's files, would fail. Then the list says so, as a kind of its own. None today.

## Validation

`pnpm check:all`. A check renamed by hand in each of the three places, each seen failing, then put back.

## Timings

`pnpm check` before and after: a unit test more, and nothing that runs by itself. As built: `vitest-preset:coverage`, which has it, takes 1.8 s in all, and `pnpm check:all` 11 m 13 s, where slice-031e's took 11 m 14 s.

## Verification record

| Step   | Commit                 | Verified by                   | Came back                                                                                                                                                                       |
| ------ | ---------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1      | `8d277f98`, `4c768d0f` | cl-vk7                        | `check:all`; the list, its type, `dev-checks.json`, the same as `moon query tasks` gives for all 16                                                                             |
| 1, 2   | `9e4ef915`             | cl-rv1's cases, run by cl-vk7 | DEVCHECK-01 to 05 pass; coverage at 100%                                                                                                                                        |
| all    | `9e4ef915`             | cl-vk7                        | `pnpm check:all` passed, 45 tasks in 11 m 13 s                                                                                                                                  |
| review | `d3928e68`             | cl-vk7                        | cl-rp1/439#1 and cl-rv1/440#1 mended, cl-rv1's eight cases and `moon exec` in `check` with them; `main` at `b5aa1686` merged in; `pnpm check:all` passed, 45 tasks in 10 m 59 s |
| review | `72fd0ccd`             | cl-vk7                        | cl-rp1/443 and cl-rv1/442's all mended, with cl-rv1's cases for them; the reader held against moon's own answer; `pnpm check:all` passed, 45 tasks in 11 m 35 s                 |

**Renamed by hand, each seen failing in `vitest-preset:coverage`, then put back** (at `b7127a6f` and `e9201971`): `sizes` in `package.json`, in the root's `moon.yml` and in the list; and `property` taken off dalbo's tags. Each is named, and so is where.

## What went differently from the plan, and why

- **A package's own task counts only with a command of its own, or its tag** (Design 8). `packages/dalbo/moon.yml` has a `property:` that only adds inputs. With the tag gone moon makes it `noop` and passes it, so counted by its name, a lost tag would never be found.
- **`no-task` is a check that runs in no package,** not one whose name no moon file has (cl-rv1/437#1). Else a tag lost, and `dev-checks.json` written again, would agree on nothing running.
- **`devCheckPlacesSchema` is a partial record keyed by the list's own words** (cl-rp1/423#1): a check that runs nowhere is named as a problem, where a whole record would only fail to parse; and by a branded key the type comes out as `{}`.
- **`pnpm dev-checks:write` writes `dev-checks.json`,** and the failure prints it (cl-rp1/423#2). The file is in the test's inputs.
- **Moon's files are read by their text,** as nothing in the repo reads YAML. `src/daily/moonForms.ts` lists the forms they may be written in, and any other line is refused by file and line: at the first hand-off only some were, and a task in braces or a comment after `tasks:` was passed over (cl-rp1/439#1, cl-rv1/440#1).
- **A task runs where its command, the package's own or else the shared one's, is there and isn't `noop`** (cl-rp1/443#1 and #2, cl-rv1/442#1): a shared one turned off for all was still counted. What a command then does isn't looked at.
- **Moon's projects are held to be every package,** read from `.moon/workspace.yml` (cl-rp1/443#3, cl-rv1/442#2), which Design 3 doesn't name.
- **The reader was held against moon itself,** once, by hand: each line of moon's files, but for what's within a list, changed in up to 17 ways, 1,375 changes. Of 750 something's said; of the other 625 moon runs the same checks as before, or refuses the file. The reader as handed off before fails it on each of the four shared checks made `noop`, so the comparison does find one.
- **The style guide's words are cl-albo1's to put in,** given in the hand-off's message, held with the guide's other pages till this lands.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-23:** found as slice-031e was reviewed; first put in slice-038, then in the backlog, then made this part of it (devalbo). Drafted by cl-albo1, with cl-vk7/372's two points in.
- **2026-12-23:** read by cl-vk7 (373) and cl-rp1 (405): all four taken, the scenarios' two swapped the one that blocked.
- **2026-12-23:** cl-rv1 (431) and cl-rp1 (411): `scenarios-whole` gone altogether, and a whole check that isn't whole, each a problem of its own now.
- **2026-12-23:** approved by devalbo, with two changes, both in: `check:all`, and where each check runs, kept.
- **2026-12-23:** DEVCHECK-01 to 05 written by cl-rv1, built by cl-vk7, and handed off.
- **2026-12-23:** reviewed: both found one fault, a moon file in a form not known passed over. Mended by listing the forms that are, and handed off again.
- **2026-12-23:** reviewed again: a shared task that runs nothing was still counted, and a package left out of moon's projects. Mended, and handed off a third time.
- **Next:** signed by cl-rp1 and cl-rv1 at the new head, then the candidate.
