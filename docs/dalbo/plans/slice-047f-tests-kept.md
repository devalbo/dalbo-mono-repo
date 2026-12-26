# slice-047f: no test is lost without a word

Branch `slice-047f-tests-kept`. Decided by devalbo.

Affects: `packages/vitest-preset`: `src/daily/testsKept/`, `bin/`, `pnpm quick`; the root's `package.json`; the README, `AGENTS.md`; the guide's `dailies.md` and `test-design.md`

**State: approved** by devalbo, 2026-12-26: "yes", to the plan at blob `9f3dc0043b402af3241349d6964778f4a1182d4e` and the contract at `d4a18d799657ef98c0cc376b8261804c57cc6859`. Drafted 2026-12-24 (UTC) by cl-albo1, read against `main` at `09ad20c5`, agreed by its four readers. Its id is `5KWNWsjG`. A part of [slice-047](../slice-047/plan-draft.md). It needs no other slice.

## Why this slice

A test can be taken out and nothing says so till the next day, or ever:

- **`pnpm check` can't tell.** Coverage counts the unit tests alone, so a scenario or an integration, property or stress test taken out changes nothing in it; and a unit test can go where another runs the same lines.
- **The daily's part 12 sees some of it,** by cl-ops1's scripts: scenarios, integration and property tests by name, and any gone. The unit tests, 4,681 of them on 2026-12-24, it only counts, so five gone and ten new reads as five more. Seams and stress aren't in it.
- **bfg has the check,** and can't take its own out till dalbo has one.

## Interview

- devalbo, 2026-12-24, of slice-047c, which had left it out: "why leave the tests-kept check out?"
- devalbo, then, told that no counts were ever kept to hold it to: "assume zero and start recording"; "fine to do as subslice"; "this is a daily type of check anyway"; "design next subslice immediately".
- devalbo, then: "tests-kept should probably run as quick check as well, but i'd want daily reporting".

## Goal

`pnpm quick` says it while the branch is being worked on:

```text
tests-kept: 1 fewer integration test in docs/dalbo/features
  gone from docs/dalbo/features/view-conflicts.feature: CONF-06  an unknown slice is refused
  say in the hand-off why each went: what it tested went too, or what tests that now
```

And the daily, of every test there is, with the landings to ask about:

```text
$ pnpm tests:kept <the kept file>
tests-kept: 5,980 tests at 38bcd916; since fc915822, 37 added, 1 gone, 0 moved
  gone from packages/dalbo/tests/integration/steps/<file>: migrates the shared store released, or installed in no checkout
    changed by slice-045b, 267916e6
```

## Done when

- [x] A test taken out on a branch is named by `pnpm quick`, of each type there is, and where a package has fewer of any one type than `main` has, that's said first: five property tests gone beside ten unit tests more. _Shown by:_ `changedTests.test.ts`, dalbo's `testsKept.test.ts`, and `pnpm quick` run with a scenario, a row and four property tests taken out; `compared.test.ts`, "five property tests gone beside ten unit tests more".
- [x] The daily says how many there are of every type in every package, then and now (devalbo: "count tests per package and per type"); a type or a kind of run added and not counted doesn't compile. _Shown by:_ `record.test.ts`, "counts every type in every place, then and now"; a type and a run each added by hand, and neither compiled.
- [x] One that's there still but at another level, run by fewer runs, or with another `@store-setup`, is named with what it was and is: a check's made the daily's, by hand, or blocked; one moved from `integration/` to `stress/`; `@store-setup:each` made `sqlite-only`. It doesn't fail. _Shown by:_ `weaker.test.ts`; dalbo's `testsKept.test.ts`, "where it's on fewer stores".
- [x] One reworded is named, and one moved to another file, as strong as it was, isn't; neither fails. _Shown by:_ `changedTests.test.ts`, "one that's reworded" and "a test moved between them".
- [x] Two files with a test of one name, and one of the two taken out: it's gone, not moved. _Shown by:_ `compared.test.ts`, "that had one of its name already hasn't taken it in: it's gone".
- [x] A row taken out of a table that's written in the file, an `each`'s or an Outline's, is one fewer in `quick`. _Shown by:_ `written.test.ts` and `writtenInFeature.test.ts`; `changedTests.test.ts`, "ask why for a row out of a table written there".
- [x] `quick` takes no more than 3 s longer for it, on the largest landing since 2026-12-23. _Shown by:_ Timings: 1.1 s at the most, for 335 files.
- [x] `pnpm tests:kept <folder>` names every test gone since the last record, of every type, with each landing that changed its file; then writes the new record, and that commit's own, `landingTestsSchema`'s. _Shown by:_ dalbo's `testsKeptCommand.test.ts`, "names the test gone and the landing that took it, keeps both, and exits 0".
- [x] On a branch behind `main`, no test that landed since it left is named. _Shown by:_ by hand, with slice-031h2 as its base, whose own tests this branch never had: none of them named.
- [x] With fewer, the record is written all the same, and the next landing isn't asked about it. _Shown by:_ `testsKeptCommand.test.ts`, the same case, and "run once more at the same commit, finds nothing gone".
- [x] The same tests listed in two folders: nothing moved, nothing gone. _Shown by:_ `record.test.ts`, "is the same from another folder: nothing moved, nothing gone".
- [x] Each landing has its record: its counts by package, level and first run, each test gone and each weaker, under its commit. One refused has none, and changes nothing. The daily shows each landing's. _Shown by:_ `atLanding.test.ts`, "its own commit, the one before, its counts and what's gone"; `testsKeptCommand.test.ts`. It's run after a land, so one refused has none. The day's page is cl-ops1's.
- [x] The daily's own run, after the day's last landing, finds nothing moved; where it does, it says a landing wasn't recorded. _Shown by:_ `testsKeptCommand.test.ts`, "finds nothing gone and leaves the landing's record", and "names a landing that went by with no record of its own"; with one landing since, by the page (What went differently).
- [x] With no file there it finds nothing gone, and records what there is. _Shown by:_ `testsKeptCommand.test.ts`, "the first time".
- [x] A test file that can't load, or a kept file that can't be read, exits 2, naming it, and the record is left as it was. _Shown by:_ `testsKeptCommand.test.ts`, "where it can't look".
- [ ] The daily's part 12 runs it, in place of its two scripts and of `tests.md`. _cl-ops1's, at the landing: not ticked here._
- [x] It runs in a small repo that isn't this one, as `tests:list`'s own test does. _Shown by:_ `testsKeptCommand.test.ts`, every case.

## Design and contracts

The contract is [testsKept.contract.ts](testsKept.contract.ts), its examples beside it.

1. **One comparison, two lists.** What's gone, moved, added, and where there are fewer. `quick` gives it the tests as written, in the files a branch changed; the daily, every test as Vitest lists it. So the two can't come to different rules.
2. **Fewer is said first, then what's gone; neither fails** (amended, 4). Tried on `main`'s last 30 landings, reading each one's changed files before and after:

   |                                      |                                                          |
   | ------------------------------------ | -------------------------------------------------------- |
   | landings that ended with fewer tests | none, all counted together; **one, by package and type** |
   | names gone                           | 39, in 13 landings, 14 at the most in one                |
   | names added                          | about 1,290                                              |

   Most of those I looked at were reworded: `are unit, integration, property, seams and scenarios` had `stress` added to it. So failing on a name gone would stop work for nothing, and failing on fewer would have stopped one landing in 30.

   **That one is slice-031f's:** four unit tests gone from `dalbo` and none added there, their check having moved to `vitest-preset` with new tests of its own. Nothing was lost, and a line in the hand-off says so. The total alone wouldn't have shown it. **It can miss one:** a test taken out where another is added is a name in a list, for whoever reads it.

3. **In `quick`, from the files alone.** It loads no test: the files a branch changed are read at its base and as they are now, by the readers `test-tags` has, `taggedInTypeScript`'s and quickpickle's. The whole listing takes 44 s on every core, too long for `quick`. Tried: under 2.5 s for all but three of the 30 landings, and those with 102 files or more; and with a git command for each file, which the build can ask once for all.
   - **A table's rows are counted where they're written there,** an Outline's Examples or an `each`'s array: at least 171 of the 327 lines with an `.each` on `main` have theirs (cl-rp1/620#4). A table that's a name or a call counts one, and a row out of it is seen at the landing, which has a name for each.
   - **Its base is the commit where the branch left `main`,** as `quick`'s is already (`git merge-base`), and never `main`'s tip, or each test landed since would read as gone.
   - **A file that doesn't parse** ends `quick` with 2, naming it. The names are `declaringCalls`', under `taggedInTypeScript`, which gives lines and tags alone (cl-rp1/620#7).
4. **Amended 2026-12-26: `quick` says it and passes.** devalbo, asked whether it should report without failing: "ok... deleting a test is not a "normal operation" if we're adding code/features... but if we're deleting/refactoring, it could be part of the rework". Before, fewer failed `quick`, and nothing in `check` did: what fails at one step mustn't pass at the next.
   - **The hand-off says why each test went:** what it tested went too, or which test has it now.
   - **The reviewer reads it by what the slice is for.** In one that adds, a test gone is out of the ordinary, and one with no reason is sent back. In one that takes code out or reworks it, it can be part of the work. The tool doesn't judge which: it can't tell. **The hand-off has the names gone whenever there are any,** fewer or not (cl-rp1/620#5): by the trial, 39 names over 30 landings, in 13 of them. So one taken out while another is added is read before the land, while mending it is cheap. No approved list: one landing in 30 would have had a row, too few for a file to keep. **`pnpm check` hasn't got it,** as devalbo has it: quick, the landing's record, and the daily.
5. **Kept at every landing, as smells are, and reported by the daily** (devalbo, 2026-12-24: "test counts should also be recorded every landing as well, like smells"). One command, `pnpm tests:kept <folder>`, run at both:
   - **At a landing, straight after the land,** in the candidate's folder, which is then `main`'s commit (cl-ops1/720#1). So one that's refused has written nothing, and it's always compared with the landing before: a test gone is that landing's for certain. Where one check lands two slices, both are named. **It stops nothing:** the land is done, its exit 1 says only that there are fewer, with the record written all the same, and the hand-off had said why.
   - **How long:** `tests:list` takes 44 s on every core, without asking the shared workers. cl-ops1's script took 27 s for the same configs two at a time, so that's tried in step 3 (cl-ops1/720#3).
   - **Two things are kept,** in `dailies/tests/` on `records`: `landings/<commit>.json`, that landing's counts, gone and weaker, for good; and `tests.json`, every name, about 6,000, written over each time, its history git's. Both move to `historic/` with slice-023h, if that's not there first. **None there is none kept:** nothing is worked out for the past.
   - **In the daily,** each of the day's landings with what it moved, and the day's counts first and last. It runs the command once more: with every landing recorded it finds nothing, and if it finds something, a landing went by unrecorded.
   - **So nobody's branch ever touches them,** and no two conflict in them, as they do in the approved lists.
   - **`tests.md` stops** the day the first record is made (cl-ops1/720#2). The last stays as it is, with a line saying where the names are now.
   - **Each gone is said once,** at its landing, and in that day's page. The day's page answers it, reworded or taken out and why, from the slice that landed it; one nobody can answer for is a finding.
6. **It lists by `tests:list`'s own code,** every kind in `DAILY_KINDS`, so a kind added later is in it. It's in place of `list-tests.py` and `count-tests.py`, cl-ops1's, not beside them. The counts by kind that part 12 has are from the same record. **They're given in slice-023h's shape too,** with the smells' (its Design 13), so one trend shows both; whichever of the two slices is second does it.
7. **Every type is counted, from the one list of them,** `testTypeSchema`, slice-031f's: unit, property, seams, integration, e2e and stress (devalbo: "we should count all test types"; "hopefully we have an enum that covers all different test types"). A test's type is its tag's, or else its folder's, by `typeByFolder`.
   - **There's a second list, of runs,** `testKindSchema`, which has `scenarios` three ways and no e2e, since a scenario is an integration or an e2e test by its folder or tag. Nothing ties the two today. `TYPE_OF_KIND` does, with a line for every kind.
   - **Each test is kept with its level and the first run that has it** (devalbo: "tests-kept should also record level, right?"): `testTypeSchema`'s and `testPhaseSchema`'s, or `blocked`. So one that's still there but no longer run by a check is seen, which names alone would miss. It's from its tags, which Vitest 5.1.2's report already gives for each test, so nothing more is run or read.
   - **One switched off needs nothing here.** `it.skip`, `it.todo` or `it.skipIf(true)` with no tag fails the suite's own run, by `refusingWrittenOff`, since slice-040, so `pnpm check` stops it before a land (cl-rv1/647#1 asked, cl-vk7/525 tried it). A stress case so skipped is stopped by the next daily, since `pnpm check` runs none (cl-rp1/624#1). With its `blocked-by:` tag it's `blocked`, and named as weaker.
   - **Why it's there has no list:** a feature's, a fault's once found, a command misused. Not needed here; backlog item 308.
8. **A name is compared without its trailing tags,** as `count-tests.py` does, and its folder's path without the root it was listed in, or every test would seem moved in another folder. A scenario is there once, with its `store-setup:` tag's value (cl-rp1/620#6, cl-vk7/521#1): Vitest lists every feature in all four store projects, whichever it's for, so counting them would say 4 of each. **A name is moved only where another file has one more of it than before,** or two tests of one name would hide one being taken out.
9. **For any project:** it needs Vitest's configs, `packages/` and git, and no records. **bfg begins from nothing kept, too.** Its own check adds up packages that share a count, for code split between two; here a test moved between packages is found by its name, so it needs no such list.

**No dependency is added.**

### The subslices

One slice, whole: a builder, a reviewer, and its cases by somebody else.

### What it changes, and what that reaches

- **Changes:** `packages/vitest-preset`, `pnpm quick`, one script more; the daily's part 12 and a landing's steps, which are cl-ops1's pages.
- **Reaches:** `quick`'s own tests, and `testsListed.test.ts`, which both have to pass.
- **Crosses:** slice-047c, which changes `testsList.ts` and `testsListed.ts` too, so whichever is second merges; slice-031h2, by how a run that only lists is known; slice-047a, whose list of checks it joins.

### Left out

- Whether a test that's there still tests anything: planted faults do that, by hand.
- A test that skips itself as it runs, which the scenarios do for their stores.
- A project taken out of a Vitest config whole, its tests still listed by another: that's read in the config's diff.

## Implementation steps

1. The comparison, with its cases written by someone other than the builder.
2. The tests as written, and `quick`.
3. The record and `tests:kept`.
4. The docs, and part 12 and the landing's steps by cl-ops1.

## Validation

`pnpm check`; before the hand-off, by name, `testsListed.test.ts` and `quick`'s own. Then by hand: a test of each kind taken out on a throwaway branch, one reworded and one moved; and the daily's command twice, the second against the first.

## Timings

`pnpm quick` with it and without, on a large branch; the command beside `tests:list`, and what it adds to a landing.

Taken 2026-12-26 by cl-vk7, on 14 cores:

| What                                                           | Time                     | Load      |
| -------------------------------------------------------------- | ------------------------ | --------- |
| what `quick` runs for it, 41 files changed, three times        | 0.5 to 0.9 s             | about 20  |
| the same, 335 files, more than any one landing since 12-23     | 0.8 to 1.1 s             | about 20  |
| `tests:kept`, 6,478 tests                                      | 31 s                     | 26        |
| `tests:list` and then `tests:kept`, twice, beside other suites | 72 and 90 s, 81 and 65 s | up to 239 |

So `quick` is about a second longer for it, and the command takes as long as `tests:list`, whose run is all but the whole of it. **A landing is longer by that:** half a minute on a quiet computer.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

- **The first line is in two.** How many tests there are, and at which commit the last were kept, is a line; what's added, gone, moved and weaker is the next, the words `quick` has too.
- **A landing's own record is never written over.** The daily runs at the same commit as the day's last landing, and would have put "nothing gone" in place of what that landing took out.
- **A landing that went by unrecorded is named** where there's more than one since the last record. With one since, the command can't tell a landing from the daily, and says when the last was kept.
- **A folder with no Vitest config exits 2,** or every test would read as gone.
- **With anything not committed it exits 2** (cl-rp1/647#2): what it found would be kept for good under a commit that hasn't got it. A new file git hasn't been told of counts, since Vitest lists it. The folder's own records don't.
- **`bin/ran.ts` was `bin/quick/ran.ts`:** three commands run programs by it now.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** designed by cl-albo1, and tried on 30 landings. The outline said only a review would see a test gone; the daily's part 12 sees some, so it's built on.
- **2026-12-24 (UTC), the second version:** sent back by cl-rp1 (620) and cl-ops1 (720). What a landing keeps has a shape and a place; it's made after the land; the record is given the tags and the root; one that moves and is weaker is said. And what rode.
- **2026-12-25 (UTC), the third version:** yes to the second from cl-ops1 (725). cl-vk7 (521, 525) sent it back for two: the setup tag's value is kept, not a count of projects; and what's moved is paired one for one. What rode is in. cl-rv1's `it.skip` (647) is held by the suite's run already.
- **2026-12-26 (UTC), an amendment as it's built:** `quick` says what's gone and doesn't fail (Design 4), by devalbo's "ok".
- **2026-12-26 (UTC), steps 2 and 3 built, by cl-vk7:** `quick` amended, with cl-rv1's cases in; `main` in, with slice-047c; `pnpm tests:kept`, 31 s for 6,478 tests, tried on this repo and on a small one.
- **2026-12-26 (UTC), handed to cl-rp1:** cl-rv1's 19 cases for `tests:kept` in, 20 faults planted by them and all caught; no test taken out.
- **2026-12-26 (UTC), a yes from cl-rp1** (647) at `ac458b5b`, four riding. In: `tests:kept` refuses what isn't committed, and a `quick` that couldn't look isn't kept as one that went right. `main` merged with slice-031h2: both sides kept in four files, and `ONLY_LISTS` taken from `loadedFor.ts`, where it is now. The guide's words are cl-ops1's.
- **Next:** cl-rp1 reads what the merge decided by hand; then a candidate.
