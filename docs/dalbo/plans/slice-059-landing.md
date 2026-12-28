# slice-059: whether a slice has landed is worked out in one place

Branch `slice-059-landing`. Decided by devalbo.

Affects: `packages/dalbo`: `src/facts/landing/`, new; `src/adapters/git/`, one new read, and its place in `ports.ts`; the fake context's; the README

**State: approved by devalbo,** with its contract, 2026-12-27 (UTC), "yes" (ask 146); the third version, by cl-albo1, with what cl-rp1 (739), cl-ops1 (886) and cl-vk7 (645, 653) found, read against `main` at `625ac3849fd0e0baa99693931e085d245bc9817d`. What done means is agreed by devalbo. slice-059, `mRwhDRff`.

## Why this slice

Whether a slice has landed is worked out in at least four places in dalbo, each its own way, and `slice start` doesn't ask at all: so four starts have been refused, each for a parent that had landed ([the idea](idea.md)).

## Interview

- devalbo, 2026-12-27: "knowing if a slice has landed in general sounds like a potentially useful bit of functionality"; "so we should probably add that into our code somewhere, then commands can leverage it"; "then have the command implementation make decisions or report errors based on what the result was".
- devalbo, the same day: "there should be a slice to create the functionality, then update all the areas of code that can use it to use it as subslices, then a subslice to review other code areas, and a final subslice to update existing designs that might benefit from this"; then "ok, let's design 59".
- devalbo, the same day, asked whether what's under "Done when" is right: "yes, but we should be able to show its flow/decision making process and answer via diagram".

## Goal

Any command can ask where a slice has got to, and gets one answer it can act on.

## Done when

- [x] **Asked of any slice, it gives one of nine answers:** a purpose subslice, not started, its branch unknown, its branch not there, being built, merged and still open, landed on `main`, landed on another slice's branch, or dropped. _Shown by:_ `rule.test.ts` and `purpose.test.ts`, passing at `b50869b9`.
- [x] **Each row of the table below has its test,** with no real git. _Shown by:_ `rule.test.ts`, each row a case of its own, and `branchesAt.test.ts`, by canned output.
- [x] **Asked of every slice in this repo's own store, once and by hand,** it says what a script written apart from it says at the same moment, or each difference is explained. It isn't a test: tests touch neither the shared store nor real git. _Shown by:_ the verification record, 2026-12-28.
- [x] **Its rule can be drawn, and so can the way one slice went through it, to its answer.** The drawing is made from the rule, and a page has it, held to the rule by a test. _Shown by:_ `landingDrawn.test.ts`, and `landingPage.test.ts` for the page.
- [x] **No command does otherwise than before:** none asks it yet. slice-059a is the first. _Shown by:_ nothing outside `src/facts/landing/` calls it: `branchesAt` on the port, and no more.

## Design and contracts

### The subslices

This is the function alone: a builder, and a reviewer who isn't the builder. What uses it is slices 059a to 059e, each designed by itself ([the idea](idea.md)).

### The design

1. **Two things are asked, and one answer given.** What's been said of the slice, its state, is a person's decision. Where its branch's work is, is git's. Neither is enough: a parent whose subslices land one at a time has all its work on `main` between them and isn't done.
2. **It only answers.** It refuses nothing and prints nothing. What to do is each command's, by a `switch` over `is` with no `default`, so an answer added later has to be considered by each.
3. **The rule, whole, in the order it's read.** Its last column but one is asked only where it's filled in:

   | What's said                   | Its start | Its branch, by git                       | The slice it's on | The answer                       |
   | ----------------------------- | --------- | ---------------------------------------- | ----------------- | -------------------------------- |
   | a purpose subslice            |           |                                          |                   | `purpose`, and the slice it's of |
   | dropped                       |           |                                          |                   | `dropped`                        |
   | landed on `main`              | none kept | not asked                                |                   | `landed-on-main`, not known      |
   | landed on `main`              | kept      | gone                                     |                   | `landed-on-main`, not known      |
   | landed on `main`              | kept      | nothing yet, or on `main`                |                   | `landed-on-main`, all there      |
   | landed on `main`              | kept      | its own, or on the branch it started on  |                   | `landed-on-main`, more since     |
   | landed on its parent          | kept      | on `main`                                |                   | `landed-on-main`, all there      |
   | landed on its parent          | kept      | its own                                  |                   | `landed-on-slice`, more since    |
   | landed on its parent          | any       | not asked, or gone                       | landed on `main`  | `landed-on-main`, not known      |
   | landed on its parent          | any       | not asked, or gone                       | anything else     | `landed-on-slice`, not known     |
   | landed on its parent          | kept      | nothing yet, or on the one it started on | landed on `main`  | `landed-on-main`, all there      |
   | landed on its parent          | kept      | nothing yet, or on the one it started on | anything else     | `landed-on-slice`, all there     |
   | building                      | none kept | not asked                                |                   | `branch-unknown`                 |
   | planned, backlog, or no state | none kept | not asked                                |                   | `not-started`                    |
   | any still open                | kept      | gone                                     |                   | `branch-not-there`               |
   | any still open                | kept      | nothing yet, or its own                  |                   | `being-built`                    |
   | any still open                | kept      | on `main`, or on the one it started on   |                   | `merged-still-open`, and which   |

   "Landed on `main`" of the slice it's on is `landed-on-main` with anything but more since: with more since, whether this one's work is in what landed can't be told, so it isn't said.

4. **"The slice it's on" is the one whose branch it started on,** and not always its parent by its id: slice-023e began on slice-023a's branch. Where no slice has that branch, as a candidate's, or it began on `main`, or no start is kept, it's the parent by its id. It's found first, so the rule is given it and nothing decides afterwards. **One met again on its own way up,** as two slices each begun on the other's branch, is still named, and counts as not landed on `main`. A slice at the top said to be landed on its parent is thrown: no command lets it be said.
5. **"Nothing yet" and "all on it" are told apart by the plan,** as `slices` does today: a branch just made has no commit of its own either, and its plan isn't on the line yet.
6. **A branch started on that's gone has nothing on it:** `main` alone answers for that slice, and the others asked beside it have their answers. slice-012e's is gone already. **Git is asked by the branch and not by the slice:** which branches there are, once; which are on `main`, and which plans, once; and the same for the branch each unlanded one started on.
7. **It's a new folder, `src/facts/landing/`,** pure but for one read behind `ctx.code`, so it can go to a package of its own in slice-049, and runs in a browser.
8. **A start kept with no plan, of a slice that isn't a purpose's,** can't be made by any command: it's thrown, as our own fault.
9. **Each answer says how it was come to,** `by`: each question asked, and what it got. A command can print it, and a reader of a wrong answer sees where it went wrong.
10. **The rule is one table, and two things read it.** Each arrow is a question and one thing it got, which is all `by` keeps, so any way through can be followed in the drawing: what works out an answer, and what draws it. So the drawing is never a second telling. `docs/dalbo/slice-lifecycle.md` has the drawing, under the one of the states, and a test holds it, as that one is held.

    ```mermaid
    flowchart TD
      purpose{"Is it a purpose subslice?"}
      said{"What's said of it?"}
      onMain{"Said on main: where is its work?"}
      onParent{"Said on its parent: where is its work?"}
      itsOn{"Has the slice it's on landed on main?"}
      startB{"Building: is a start kept?"}
      startO{"Open: is a start kept?"}
      openWork{"Where is its work?"}
      M(["landed on main"])
      S(["landed on a slice"])
      MS(["landed on main, more since"])
      SS(["landed on a slice, more since"])

      purpose -->|yes| P(["purpose: ask of its slice"])
      purpose -->|no| said
      said -->|dropped| D(["dropped"])
      said -->|"landed on main"| onMain
      said -->|"landed on its parent"| onParent
      said -->|building| startB
      said -->|open| startO

      onMain -->|"not asked, gone, nothing yet, on main"| M
      onMain -->|"its own, or on the one it started on"| MS
      onParent -->|"on main"| M
      onParent -->|"its own"| SS
      onParent -->|"not asked, gone, nothing yet, on the one it started on"| itsOn
      itsOn -->|yes| M
      itsOn -->|no| S

      startB -->|no| U(["branch unknown"])
      startB -->|yes| openWork
      startO -->|no| N(["not started"])
      startO -->|yes| openWork
      openWork -->|gone| G(["branch not there"])
      openWork -->|"nothing yet, or its own"| B(["being built"])
      openWork -->|"on main, or on the one it started on"| O(["merged, still open"])
    ```

11. **For one slice, its way is marked,** the questions it went through and its answer. For slice-003a: not a purpose; open; a start is kept; its work is on `main`; so merged, still open. What shows it to a person, a command, is a subslice of its own.
12. **The contract:** [landing.contract.ts](landing.contract.ts).

### What was tried, 2026-12-27, by cl-albo1

The whole rule, in [landing-tried.py](landing-tried.py), over all 169 slices of the store just before 18:54 UTC, with this repo's branches; reads alone:

| The answer                    | Slices | Which                                                                          |
| ----------------------------- | ------ | ------------------------------------------------------------------------------ |
| `not-started`                 | 81     |                                                                                |
| `landed-on-main`, all there   | 63     |                                                                                |
| `being-built`                 | 8      | 023c1, 023j, 023k, 031h1, 033c, 045d, 055a, 055b                               |
| `landed-on-main`, not known   | 5      | 001, 008, 012, 022, 023f1: no start is kept                                    |
| `landed-on-slice`, not known  | 5      | 002a and its four: no start is kept, and nobody has said that slice-002 landed |
| `dropped`                     | 3      | 002f, 003a2b, 048a                                                             |
| `merged-still-open`           | 2      | 003a and 003a2, whose subslices land one at a time                             |
| `landed-on-slice`, more since | 1      | 003a2a                                                                         |
| `branch-unknown`              | 1      | 003, started by hand                                                           |

**So the record and git differing isn't a fault to refuse,** as the backlog item had it: in none of the few that do was anything wrong. It took 13 git commands and 0.3 s, one after another.

### What it changes, and what that reaches

- **Adds:** `src/facts/landing/`, one read in the git adapter, its fake; the drawing in `slice-lifecycle.md`. **Reworks, takes out:** nothing; what's there today goes in slice-059b.
- **`dead-code` will list it** till slice-059a uses it, so the two are built one after the other.
- **Crosses:** no slice being built has these files. slice-045d and slice-033c both change `ports.ts`' neighbours: `main` merged in first.
- **The guide's pages, and their words:** `concepts.md`, under a slice's states: "**Where a slice has got to** is worked out from its state and from git, in one place (slice-059): being built, merged and still open, landed on another slice's branch or on `main`. A command asks that, and never compares a state by itself."

## Implementation steps

1. The rule, and the table's tests.
2. The read of git, and its fake.
3. The two together; asked of this repo's store.
4. The drawing, its page, and the test that holds it.

## Validation

- **Each row of the table,** and the odd ones: a slice on one that's on another; one begun on another slice's branch, which asks that slice and not its parent; one begun on a candidate's branch, which asks its parent; a slice nobody has written of; a branch on both `main` and the one it started on, which is `main`; one that started on `main`, for which `main` isn't asked twice; two asked, answered in that order; facts that go in a ring, which end, each `landed-on-slice` with the other named; one at the top said to be landed on its parent, thrown. **A start with no plan, of a slice that isn't a purpose's, is thrown.**
- **The git read,** by a runner that gives canned output, as the adapter's others: no branch, one just made, one merged; **a branch started on that's gone, with another slice asked beside it still answered;** git failing in any other way, thrown. **How many commands it runs is counted,** for one slice and for a hundred.
- **The drawing:** every question and every answer is in it, and each way through the table is one that can be followed in it; for one slice, the marked way is its `by` and no more. The page is what the rule draws. Mermaid isn't added as a library: that it draws is looked at once, on GitHub.
- **Broken on purpose, each caught:** a row of the table changed with the page left as it was; the plan not looked at; the branch it started on said before `main`; the parent asked in place of the slice it's on; a dropped slice read as open.
- `pnpm check`.

## Timings

Asked for: every slice of this repo, once. Too slow is over half a second, since `slices` and the roadmap will ask it each time.

## Verification record

| Step                                              | Commit     | Verified by | Came back                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------------------------- | ---------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 to 4, the build                                 | `cdc1fd14` | cl-rv1      | every static check passes. The unit tests of `tests/unit/docs` and `tests/unit/adapters/git`, 270, pass. Its own tests are cl-vk7's, not run by cl-rv1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 3, by hand                                        | `cdc1fd14` | cl-rv1      | asked of every slice in the committed logs, no store opened, 2026-12-28 at 00:54 UTC: the same as [landing-tried.py](landing-tried.py), run minutes after, group by group, for all 180 that aren't a purpose's, and `purpose` for the other 45                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| the build and its checks, joined, with slice-055d | `b50869b9` | cl-ops1     | dalbo's 2,512 unit tests pass, coverage at 100%, and every static check (cl-ops1/1032)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 3 again, by hand                                  | `b50869b9` | cl-rp1      | the same as the script a few seconds apart: 183 slices that aren't a purpose's, and `purpose` for the other 45; 15 git commands, 138 ms                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| the five faults, planted                          | `94d0cb11` | cl-rv1      | each caught, the 82 tests concerned passing with none planted. **A row of the table changed, the page left:** `landingPage.test.ts`, `rule.test.ts`, `landingDrawn.test.ts`. **The plan not looked at:** `branchesAt.test.ts`, "is nothing-yet, …". **The branch it started on said before `main`:** `branchesAt.test.ts`, "is on-main, …", planted with the filter before it taken out as well, since that alone keeps the order from mattering. **The parent asked, not the slice it's on:** "asks the one whose branch it is, where its parent would say otherwise". **A dropped slice read as open:** "are answered in the order asked, one nobody has written of not started" |

## What went differently from the plan, and why

- **The rule is a module of its own,** `landingTable.ts`, beside the four the contract names: both what works out an answer and what draws it read it.
- **Asked by hand of the store's logs in git, and not of the shared store:** only `main`'s dalbo is used on that. The logs have the same rows, as last written.
- **Timed:** every slice, 74 to 107 ms in six runs, under the plan's 500 ms. A seventh took 616 ms, with other clankers' checks running.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** asked for by devalbo, designed by cl-albo1, and its rule tried on every slice.
- **2026-12-27 (UTC):** what done means agreed by devalbo, with a drawing of the rule and of one slice's way through it.
- **2026-12-27 (UTC), the second version:** the whole rule in one table and one function; the slice it's on in place of its parent; a branch that's gone; what isn't known said so. Tried again.
- **2026-12-27 (UTC), the third version:** a ring of slices has an answer (cl-vk7/653#1). cl-rp1's and cl-vk7's yes both stand once that was mended.
- **2026-12-27 (UTC):** approved by devalbo, "yes".
- **Next:** started; built, and its tests by another; then reviewed.
