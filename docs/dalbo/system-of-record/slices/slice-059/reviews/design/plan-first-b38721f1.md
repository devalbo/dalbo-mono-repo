# slice-059: whether a slice has landed is worked out in one place

Branch `slice-059-landing`. Decided by devalbo.

Affects: `packages/dalbo`: `src/slices/`, new; `src/adapters/git/`, one new read, and its place in `ports.ts`; the fake context's; the README

**State: the first version,** 2026-12-27 (UTC), by cl-albo1, read against `main` at `6e0ce49cd105ac777d863c486d7b90b274a9fe69`. What done means is agreed by devalbo. slice-059, `mRwhDRff`.

## Why this slice

Whether a slice has landed is worked out in at least four places in dalbo, each its own way, and `slice start` doesn't ask at all: so four starts have been refused, each for a parent that had landed ([the idea](idea.md)).

## Interview

- devalbo, 2026-12-27: "knowing if a slice has landed in general sounds like a potentially useful bit of functionality"; "so we should probably add that into our code somewhere, then commands can leverage it"; "then have the command implementation make decisions or report errors based on what the result was".
- devalbo, the same day: "there should be a slice to create the functionality, then update all the areas of code that can use it to use it as subslices, then a subslice to review other code areas, and a final subslice to update existing designs that might benefit from this"; then "ok, let's design 59".
- devalbo, the same day, asked whether what's under "Done when" is right: "yes, but we should be able to show its flow/decision making process and answer via diagram".

## Goal

Any command can ask where a slice has got to, and gets one answer it can act on.

## Done when

- [ ] **Asked of any slice, it gives one of eight answers:** a purpose subslice, not started, its branch unknown, its branch not there, being built, merged and still open, landed (on `main` or on its parent), or dropped.
- [ ] **Each row of the table below has its test,** with no real git.
- [ ] **Asked of every slice in this repo's own store,** it says what the table under "What was tried" says, or each difference is explained.
- [ ] **Its rule can be drawn, and so can the way one slice went through it, to its answer.** The drawing is made from the rule, and a page has it, held to the rule by a test.
- [ ] **No command does otherwise than before:** none asks it yet. slice-059a is the first.

## Design and contracts

### The subslices

This is the function alone: a builder, and a reviewer who isn't the builder. What uses it is slices 059a to 059d, each designed by itself ([the idea](idea.md)).

### The design

1. **Two things are asked, and one answer given.** What's been said of the slice, its state, is a person's decision. Where its branch's work is, is git's. Neither is enough: a parent whose subslices land one at a time has all its work on `main` between them and isn't done.
2. **It only answers.** It refuses nothing and prints nothing. What to do is each command's, by a `switch` over `is` with no `default`, so an answer added later has to be considered by each.
3. **The rule, in the order it's read:**

   | The slice                     | Its start | Its branch, by git                           | The answer                       |
   | ----------------------------- | --------- | -------------------------------------------- | -------------------------------- |
   | a purpose subslice            | any       | not asked                                    | `purpose`, and the slice it's of |
   | dropped                       | any       | any                                          | `dropped`                        |
   | landed on `main`              | none kept | not asked                                    | `landed`, `main`, whole          |
   | landed on `main`              | kept      | gone, nothing yet, or all on `main`          | `landed`, `main`, whole          |
   | landed on `main`              | kept      | work of its own, or all on its parent's only | `landed`, `main`, not whole      |
   | landed on its parent          | kept      | all on `main`                                | `landed`, `main`, whole          |
   | landed on its parent          | none kept | not asked                                    | `landed`, `parent`, whole        |
   | landed on its parent          | kept      | gone, nothing yet, or all on its parent's    | `landed`, `parent`, whole        |
   | landed on its parent          | kept      | work of its own                              | `landed`, `parent`, not whole    |
   | building                      | none kept | not asked                                    | `branch-unknown`                 |
   | planned, backlog, or no state | none kept | not asked                                    | `not-started`                    |
   | any still open                | kept      | gone                                         | `branch-not-there`               |
   | any still open                | kept      | nothing yet, or work of its own              | `being-built`                    |
   | any still open                | kept      | all on `main`, or on its parent's            | `merged-still-open`, and which   |

4. **Then, a slice landed whole on its parent is on `main` once the parent is:** its answer says `main` where its parent's says `landed`, `main`, whole. It goes up as many parents as there are.
5. **"Nothing yet" and "all on it" are told apart by the plan,** as `slices` does today: a branch just made has no commit of its own either, and its plan isn't on the line yet.
6. **Git is asked by the line and not by the slice:** which branches there are, once; which are on `main`, and which plans, once; and the same for the branch each unlanded one started on.
7. **It's a new folder, `src/slices/`,** pure but for one read behind `ctx.code`, so it can go to a package of its own in slice-049, and runs in a browser.
8. **A start kept with no plan, of a slice that isn't a purpose's,** can't be made by any command: it's thrown, as our own fault.
9. **Each answer says how it was come to,** `by`: each question asked, and what it got. A command can print it, and a reader of a wrong answer sees where it went wrong.
10. **The rule is one table, and two things read it:** what works out an answer, and what draws it. So the drawing is never a second telling. `docs/dalbo/slice-lifecycle.md` has the drawing, under the one of the states, and a test holds it, as that one is held.

    ```mermaid
    flowchart TD
      purpose{"Is it a purpose subslice?"}
      said{"What's said of it?"}
      landedWork{"Where is its branch's work?"}
      parentLanded{"Has its parent landed on main, whole?"}
      start{"Is a start kept?"}
      openWork{"Where is its branch's work?"}

      purpose -->|yes| P(["purpose: ask of its slice"])
      purpose -->|no| said
      said -->|dropped| D(["dropped"])
      said -->|"landed, on main or its parent"| landedWork
      said -->|"open, or building"| start

      landedWork -->|on main| M(["landed on main"])
      landedWork -->|"said on main: not asked, gone, or nothing yet"| M
      landedWork -->|"said on main: its own, or on its parent's"| MN(["landed on main, not whole"])
      landedWork -->|"said on its parent: its own"| PN(["landed on its parent, not whole"])
      landedWork -->|"said on its parent: any other"| parentLanded
      parentLanded -->|yes| M
      parentLanded -->|no| PW(["landed on its parent"])

      start -->|"no, and building"| U(["branch unknown"])
      start -->|"no, and not building"| N(["not started"])
      start -->|yes| openWork
      openWork -->|gone| G(["branch not there"])
      openWork -->|"nothing yet, or its own"| B(["being built"])
      openWork -->|"on main, or on its parent's"| O(["merged, still open"])
    ```

11. **For one slice, its way is marked,** the questions it went through and its answer. For slice-003a: not a purpose; open; a start is kept; its work is on `main`; so merged, still open. What shows it to a person, a command, is a subslice of its own.
12. **The contract:** [landing.contract.ts](landing.contract.ts).

### What was tried, 2026-12-27, by cl-albo1

The rule in a script of mine, over all 167 slices of the store, with this repo's branches; reads alone:

| The answer                    | Slices | Which                                                                                   |
| ----------------------------- | ------ | --------------------------------------------------------------------------------------- |
| `not-started`                 | 81     |                                                                                         |
| `landed`, `main`              | 68     | 9 of them said to be landed on their parent, which has landed since                     |
| `being-built`                 | 6      | the six that are: 023c1, 023j, 031h1, 033c, 045d, 055a                                  |
| `landed`, `parent`            | 5      | 002a and its four: no start is kept, and Design 4, which the script hadn't, says `main` |
| `dropped`                     | 3      | 002f, 003a2b, 048a                                                                      |
| `merged-still-open`, `main`   | 2      | 003a and 003a2, whose subslices land one at a time                                      |
| `landed`, `parent`, not whole | 1      | 003a2a, with commits made since                                                         |
| `branch-unknown`              | 1      | 003, started by hand                                                                    |

**So the record and git differing isn't a fault to refuse,** as the backlog item had it: in none of the three was anything wrong. It took 11 git commands and 0.3 s, one after another.

### What it changes, and what that reaches

- **Adds:** `src/slices/`, one read in the git adapter, its fake; the drawing in `slice-lifecycle.md`. **Reworks, takes out:** nothing; what's there today goes in slice-059b.
- **`dead-code` will list it** till slice-059a uses it, so the two are built one after the other.
- **Crosses:** no slice being built has these files. slice-045d and slice-033c both change `ports.ts`' neighbours: `main` merged in first.
- **The guide's pages, and their words:** `concepts.md`, under a slice's states: "**Where a slice has got to** is worked out from its state and from git, in one place (slice-059): being built, merged and still open, landed on its parent or on `main`. A command asks that, and never compares a state by itself."

## Implementation steps

1. The rule, and the table's tests.
2. The read of git, and its fake.
3. The two together; asked of this repo's store.
4. The drawing, its page, and the test that holds it.

## Validation

- **Each row of the table,** and the odd ones: a parent of a parent; a slice nobody has written of; a branch on both `main` and its parent's, which is `main`; two asked, answered in that order.
- **The git read,** by a runner that gives canned output, as the adapter's others: no branch, one just made, one merged, git failing. **How many commands it runs is counted,** for one slice and for a hundred.
- **The drawing:** every question and every answer is in it, and each way through the table is one that can be followed in it; for one slice, the marked way is its `by` and no more. The page is what the rule draws. Mermaid isn't added as a library: that it draws is looked at once, on GitHub.
- **Broken on purpose, each caught:** a row of the table changed with the page left as it was; the plan not looked at; `parent` said before `main`; a dropped slice read as open.
- `pnpm check`.

## Timings

Asked for: every slice of this repo, once. Too slow is over half a second, since `slices` and the roadmap will ask it each time.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** asked for by devalbo, designed by cl-albo1, and its rule tried on every slice.
- **2026-12-27 (UTC):** what done means agreed by devalbo, with a drawing of the rule and of one slice's way through it.
- **Next:** its readers; devalbo's approval.
