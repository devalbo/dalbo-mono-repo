# slice-041a: a planned command answers `NOT_BUILT`, and one query of what isn't built

Branch `slice-041a-not-built-query`. Decided by devalbo.

Affects: `packages/vitest-preset`: the tag and its hook; `packages/dalbo`: `NOT_BUILT`, its scenarios' steps; `oxlint.config.ts`; the guide's `test-design.md`, `gherkin.md` and `dailies.md`

**State: slice-041a (`JBbNMayo`), slice-041's second part, added 2026-12-29; to be brought up to date with the first before its build, `../plan-draft.md`, which has the tag and its judging (Designs 1 to 6 here, but for a view's cell and a command's answer).** What follows is as it was approved whole. **Approved by devalbo with two changes, which are in, and agreed by all four readers,** 2026-12-28 (UTC), by cl-albo1, read against `main` at `2b366c8a`. Their words: "1 - has it landed? should come from the VCS interface, not directly from git... 2 - this should be embodied in a tool/query that is accessed by the command, but can be used by same "not built yet" reporter... 3- yes". First approved 2026-12-23, at blob `f8799c663e415975c94f80d738e30e9a3e7e59ad`. **slice-041** (`G1Uks-Ky`), backlog item 236.

**For its next version** (cl-vk7/907, 908; cl-rv1/1045, 1046): a cell or an answer is let by at the scenario's last step alone, which takes the place of the rule of one `Then`; dalbo's helpers put the mark on, by the list, and the judge is the first part's; a set's skip of what isn't its own has a mark; and the lint's refusal of `task.fails` is here.

## Why this slice

What we want and haven't built can be written down as a test today only if it's skipped, and then nothing says when it starts to work. A mark that a test is expected to fail is refused, since it would hide a fault as well.

## Interview

- devalbo, 2026-12-23: "one case for "failing tests" is making assertions that we want to work at some point, but aren't implemented yet... that dependency example is a good use case"; "i'd be OK if slice planning sets up failing test cases"; "maybe think of a qualified failure"; "yes... and a "daily sanity check" should be that these types of failures are only for open/not-implemented slices"; "part of design/review should be checking for existing test cases of this type"; "part of 41 should be reviewing for candidates for "not built yet" test cases".

## Goal

```text
$ pnpm check
not built yet, and failing as they say: 2 for slice-020, 1 for slice-002c
✗ view-roadmap.feature: WAITS FOR filled: it passes now: take not-built:slice-020 off
$ pnpm dalbo next
dalbo: NOT_BUILT: next isn't built yet: dalbo's slice-020 brings it
```

## Done when

- [ ] A scenario tagged `not-built:` a slice is let by only while its failing step found `not built`, of that slice (QUAL-01, 02).
- [ ] The day it passes, and any other failure, fails the check (QUAL-01).
- [ ] A test can't mark itself as failing (QUAL-01).
- [ ] A planned command answers `NOT_BUILT` and its slice (QUAL-03).
- [ ] The run says how many, by slice; the daily finds each one whose slice isn't open (QUAL-04).
- [ ] Every place in Design 9 has been looked through for candidates, each listed with yes or no and why, the list seen by devalbo, and each yes written (QUAL-05).
- [ ] The guide, the catalog and the README have it.

## Design and contracts

### Changed since it was approved

1. **Whether a slice has landed is asked of slice-059's `landingsOf`,** and not of the state somebody typed (Design 8). A slice merged and never marked is found too. The contract's `NoLongerToCome` takes that answer, for the tags. **It's asked through the interface to version control, `ctx.code`'s `branchesAt`, and never of git:** git is in its adapter alone, so another system (slice-028) gives the same answer by one of its own. Today `roadmapHoles.ts` goes by the state somebody typed; it takes this answer too.
2. **One query says what isn't built yet, and everything asks it** (devalbo): `notBuiltYet`, in `packages/dalbo/src/facts/notBuilt/`, a library function of no command's. It gives each thing on the list, what brings it, and where that stands. A planned command's refusal, the roadmap's holes and the daily's report each only show it, so none can say otherwise. **The run's last lines don't ask it:** they count the tags, and say nothing of where a slice stands, since a test run has neither the store nor version control (cl-rv1/858#1).
   - **Where each stands, by slice-059's nine answers** (cl-rp1/791#1): `landed-on-main` is `overdue`; `merged-still-open` on `main` is that, by name, since it may be between two of its subslices; `dropped` is `dropped`; every other is `to-come`. A list that names a purpose subslice is refused.
   - **`not-here`: the list's row isn't in this store.** Right in another repo, where it's shown as `to-come`; in this one the daily finds it, as a wrong `added` would else be to come for good (cl-rv1/858#2).
   - **`not-known`: version control couldn't answer.** The roadmap prints as ever and a planned command is refused as ever, each with what brings it from the list alone (cl-rv1/858#3, cl-rp1/791#2). The daily says it couldn't ask, and never that all is well. **`NOT_BUILT` is there already for one,** `dalbo view roadmap plan`, by slice-039. Its line and its exit are kept, and the rest of the planned commands say the same.
3. **No other list:** the list is `NOT_BUILT_YET`, which gains the commands and moves from `packages/dalbo/src/pages/views/roadmapHoles.ts` to beside the query, and `BroughtBy`, `BroughtStands` and the two schemas of a hole with it, from `view.contract.ts`, which then imports them: the query leans on no view (cl-rv1/858#4, cl-vk7/714). The lint's refusal of `task.fails` is a rule of our own in `packages/lint`, an error from its first day, as there are none.

**The contract, as code:** [notBuilt.contract.ts](notBuilt.contract.ts), over slice-039's, from the one cl-rv1's checks were written from. It adds what they left: the slice's row id in the list, by which slice-039 looks it up; a planned command's words; and why one isn't let by.

1. **`not-built:` a slice, a new tag, for scenarios alone,** as only they have a `Then`; on any other test the tags' check refuses it. One at most, and never in the list Vitest is told to skip. `blocked-by:` stays what it is, a test that can't be run yet, skipped: the 28 that wait for slice-002e.
2. **It's run, and let by only if both are so:**
   - **It failed at a `Then`.** The hook knows an `And` after one for a `Then` too.
   - **What the failing step itself found was `not built`,** and never what else was printed, since a view says `not built` every time (cl-vk7/354#1, cl-rv1/408#1). In a view a step reads one cell, as `Then slice-002's WAITS FOR is "slice-001"`, and what it found is exactly `not built`, in a column the list gives to the tag's slice. For a command, the whole answer is `NOT_BUILT`'s line.
   - **The step says it in a field on its error,** the cell or the whole answer, with its column, and the hook reads that alone, never the error's words. An error without it never qualifies, so a crash or a timeout can't (cl-vk7/356#1).
   - **A tagged scenario has that one `Then` and no more,** since it stops at its first failure. What's true today goes in one of its own, untagged (cl-vk7/356#2). The tags' check refuses a tagged scenario with a second `Then`, or an `And` after one (cl-rp1/369).
3. **Any other failure is a failure; if it passes, it fails,** saying to take the tag off.
4. **How: an `After` hook skips it, with why** (cl-vk7's way, tried, `../../slice-039/checks/qualified-trial/`). Nothing is marked as failing, so `expectedFailures.ts` stays as it is, and one let by is never reported as passed. **It's the last `After`,** or it hides what another hook found (cl-rv1/408), slice-031d's comparing of the stores among them. **What that found is asked as well,** since where a step has failed it only adds its words to that step's error: with something else found too, it's never let by (cl-rv1/414#1).
5. **The way round is closed:** a test that sets `task.fails` in its own body passes today, and nothing says so (cl-rp1/358#1, tried). The lint refuses it anywhere, in three forms: the test's own, `task` taken out first, and `task["fails"]`. `Object.assign` is left: nobody types it by accident (cl-rv1/412#4).
6. **The run ends with how many, by slice,** counted by the tag, once a scenario and not once a store set, and told apart from the `blocked-by:` ones. A candidate's record has the count beside its passes.
7. **`NOT_BUILT`,** for a planned command, by the query, `notBuiltYet`. It's asked only once a word isn't a command that's there, so no other command waits for it. **Where the stores or version control can't be had it still says so,** with what brings it from the list alone: `dalbo: NOT_BUILT: next isn't built yet: dalbo's slice-020 brings it`, exit 2. The same for a planned command under a built one, `slice link`, and a planned option, `next --all`, and with no author named. A word nobody has planned still has the usage error.
8. **The daily's check** (part 22): each slice that a `not-built:` or `blocked-by:` tag or the list names is open: the list's by the query, and the tags' by `landingsOf`: neither on `main`, nor merged there and still said to be open (`merged-still-open` with `main` as its `line`), nor dropped. One landed on its parent's branch is open still, and so is one merged there with nobody having said so. One that isn't open is a finding. **A slice whose subslices land one at a time is found between them** (cl-rv1/849, cl-rp1/785#24), which is no fault of the slice's: the finding says "all its branch has is on `main`: is it done, or does a subslice bring this? Then name that one". **A purpose subslice is refused as the tag is written,** since it never lands by itself (cl-ops1/1054). Those with no slice yet are listed with their backlog items.

9. **The candidates are looked for, as part of this slice,** and not left to whoever thinks of one. `candidates.md` in this folder: each, where it's from, its slice, yes or no, and why.
   - **Where:** slice-039's columns; the commands in the catalog not built yet; the scenarios already written for approved slices, slice-020's among them; the 28 that wait for slice-002e and any other test skipped; and what the features and the README say in words is to come.
   - **Yes, if** a slice brings it, that slice's contract is approved, so the words won't change under the test, and the first thing it needs that isn't built is what its `Then` asks about. One whose `Given` needs something not built can't qualify: it waits in its slice's `checks/`.
   - **One or two for each thing to come, the plainest,** and not a slice's whole set of scenarios, which would be written twice.
   - **From then on,** whoever designs a slice does the same for its own, once its contract is approved: a line in `processes/planning.md`.

### The cases

| Case    | How         | Shows                                                                                                                                                                                                                                                                                                                               |
| ------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| QUAL-01 | integration | a real run of a small feature: let by at a `Then` and at an `And`; failed for another slice, at its `Given`, by a crash, another column wrong, a row not there, a `Then` timed out, a pass; one row of an Outline apart; the hook's place; `task.fails` refused; the tag on an `it` refused, and on a scenario with a second `Then` |
| QUAL-02 | scenario    | a slice that waits for nothing: `WAITS FOR` is `-`, tagged `not-built:slice-020`, let by                                                                                                                                                                                                                                            |
| QUAL-03 | scenario    | a planned command, one under a built command, and a planned option: its line, exit 2, no author needed; a word nobody planned: the usage error                                                                                                                                                                                      |
| QUAL-04 | unit        | the daily's check: a slice open, landed on its parent, on `main`, merged and still said to be open, dropped, not there                                                                                                                                                                                                              |
| QUAL-06 | integration | a real run on all the stores together, one store's row changed by hand after it's written: the scenario fails; so the comparing's hook is called, and this slice's comes after it                                                                                                                                                   |
| QUAL-07 | unit        | the query: where each thing on the list stands, by its row; and version control not answering                                                                                                                                                                                                                                       |

**QUAL-05,** by reading: the reviewer holds `candidates.md` to the places in Design 9, none left out.

A new check, so cl-rv1 writes these before cl-vk7 builds it.

## Implementation steps

1. The tag, the hook, and the lint's refusal, with QUAL-01.
2. `docs/dalbo/features/README.md` line 167 put right, 28 and not 26 (cl-ops1/317), and its line saying no scenario is marked as failing; `NOT_BUILT` and the one list; `candidates.md`, by cl-rv1, seen by devalbo; each yes written as a scenario.
3. The daily's check; the docs, the times, the hand-off.

### Risks

- **It's in every scenario's run.** One with no such tag has to come out as it did: the whole run's results held against the last one's, scenario by scenario.

## Validation

`pnpm check`, whole, before and after: the same passes, and the tagged ones counted apart.

## Timings

The scenarios' run before and after.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-23:** drafted by cl-albo1 as slice-039's first step, then taken out of it, at cl-vk7's, cl-rp1's and cl-rv1's asking.
- **2026-12-23:** agreed by cl-vk7 (356), cl-rp1 (364) and cl-rv1 (411), with cl-vk7's two, which are in.
- **2026-12-23:** devalbo: "part of 41 should be reviewing for candidates for "not built yet" test cases". Design 9 and QUAL-05.
- **2026-12-23:** approved (devalbo: "yes").
- **2026-12-23, since approved:** cl-rv1/412's four, found by writing the checks, agreed by cl-vk7 and cl-rp1. QUAL-02 asks for `-`, since a link can't be made yet.
- **2026-12-23, since approved:** its contract written as code, which it had none of. What's designed stands.
- **2026-12-23:** the contract signed off by cl-vk7 (363); cl-rv1's two and cl-vk7's one are in.
- **2026-12-23:** the contract check passed, against `main` at `cab91f6f`.
- **2026-12-23:** the contract signed off by cl-vk7 (364) and cl-rp1 (374), and cl-rp1's two (374#8, #9): a column is slice-039's shape, one definition; and what no state means, in.
- **2026-12-23:** QUAL-06, from slice-031d's review: with the comparing's hook made to do nothing, all 80 scenarios tried still passed (cl-rv1/420#1). This slice changes that hook, so it's held here.
- **2026-12-28 (UTC):** read again against `main`, and three things changed.
- **2026-12-28 (UTC):** all four agree the three; `merged-still-open` counts on `main` alone. cl-rv1's `noLongerToCome.test.ts` has it so.
- **2026-12-28 (UTC):** devalbo, asked again: yes, with version control asked by its interface, and one query for all that say "not built yet". The version before is `../reviews/design/plan-eb471922.md`.
- **2026-12-28 (UTC):** its readers' finds in: three ask the query and not four, the daily among them, and it has a word for a row that isn't here and one for not known. The version before is `../reviews/design/plan-66221.md`.
- **2026-12-28 (UTC):** cl-rv1's yes (863), with the query's own checks written, QUAL-07; handed to cl-ops1's build queue.
- **2026-12-29:** added as slice-041a (devalbo, to cl-albo1, 2026-12-29T20:33:06.850Z: "yes", ask 290).
- **Next:** brought up to date with slice-041's first part, once that's on `main`; then its build.
