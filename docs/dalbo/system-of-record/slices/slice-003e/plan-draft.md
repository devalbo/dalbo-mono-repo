# slice-003e: everything left till a slice is landed, worked back from landed

Branch `slice-003e-left-to-land`. Decided by devalbo.

Affects: `packages/dalbo`: `src/landing/`, the view, the catalog, its feature file; `packages/vitest-preset`: what its program offers; `packages/dalbo/moon.yml`; the guide

**State: the sixth draft, 2026-12-29 (UTC), by cl-albo1; not approved.** It takes the place of `f9b30df4`. Read against `main` at `9232221b`. slice-003e, a subslice of slice-003. What done means is agreed (devalbo, 2026-12-28 and 2026-12-29: "yes"). Built after slice-003f, once slice-049 is going.

## Why this slice

What a landing still needs is worked out by hand, by whoever writes `landing.md`, from messages, git and a run. A run that's stopped is started again whole in everybody's mind, though most of it had passed. And nobody can ask, of one slice, what's left and whose move it is.

## Interview

- devalbo, 2026-12-28: "if we're breaking things down into verifiable checks, can we describe a landing as a series of check assertions that needs to be tracked, not as a single run that has to be done?"
- The same day, of the cache: "we can still benefit from moon caches, too... yes, have albo1 do that"; and "let's have landing checks use cached results, then dailies can do everything afresh".
- devalbo, 2026-12-29: "we should be able to frame this as landing a single slice and back-calculating everything that has to happen to get it to landed, right?"; asked whether the first point of done says so now: "yes" (ask 244).
- The same day, asked whether sign-offs are read from messages' entries till slice-003b keeps them as rows: "yes" (ask 245).

## Goal

Anyone names a slice, and sees every step left till it's on `main`, each with its proof, or whose move it is.

## Done when

- [ ] **One command, given a slice, shows every step left till it's landed,** worked back from landed: each with its proof, or whose move it is and what it waits for.
- [ ] **A check that has passed stays passed** while all that could change its result is the same, whichever run it was in. A stopped run loses nothing that had finished.
- [ ] **What changes unticks itself,** and only that is run again.
- [ ] **A failure stays on the list.** One that failed and then passed over the same files shows both, and somebody says why.
- [ ] **Nothing lands with a line open.**

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder and verifies it.

### The design

Contract: [leftToLand.contract.ts](leftToLand.contract.ts).

1. **What each step needs is one table in the code, `NEEDS`,** and the list is worked out from it: `pushed` is what's wanted, and each thing it needs is looked for, down to what can be done now. A line is `done` with its proof, `open` with whose move it is, `waits`, or `not-known`. Nothing is kept, so nothing can be ticked that isn't so.
2. **`dalbo view landing <slice> [--exit-code | --ready]`,** a view as the others are, from its catalog entry. The steps as a tree, landed first; then the checks, those not passed by name and the rest as a count. `--exit-code`: 0 for landed, 1 for not, 2 for unable. `--ready`: 0 where every step before the land is done, however far down, so not for a slice sent back after the go. With no slice it's refused, as slice-046g is to have that.
3. **Where each is looked up:**

   | Step             | Done when                                                                                                                                                                                             | Whose move        |
   | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
   | `started`        | its start is a row                                                                                                                                                                                    | build coordinator |
   | `handed-off`     | an entry says so, at a commit of the slice's branch that the branch is still at. The newest run before `review` is shown beside it, with its commit                                                   | builder           |
   | `signed-off`     | an entry says so at that same head, with no condition, by somebody who didn't hand it off, and no later one sends it back                                                                             | reviewer          |
   | `parts-landed`   | each other slice whose handed-off head is in this one's history is on `main`, or in the same candidate. A hand-off in that history that can't be read makes it `not-known`                            | build coordinator |
   | `in-candidate`   | an entry names a candidate with this slice at that head, and git has the head in its history                                                                                                          | build coordinator |
   | `main-not-moved` | git: `main` is in the candidate's history                                                                                                                                                             | build coordinator |
   | `checks-passed`  | every check a step before `main` runs, in every place, stands as passed at the candidate (4)                                                                                                          | build coordinator |
   | `counts-kept`    | each checker's counts at the candidate are there, `historic/runs/<commit>` in the records' folder, committed or not                                                                                   | build coordinator |
   | `join-read`      | git makes the candidate's own tree of the heads alone; or an entry says that what the join changed was read, by somebody who didn't make it, at the candidate or at another commit with the same tree | reviewer          |
   | `page-read`      | an entry says so of that candidate and the page as it is now, looked for among the pages of all that land with it, by somebody who neither handed off nor signed off a slice in it                    | reviewer          |
   | `go-given`       | an entry has devalbo's words for that candidate                                                                                                                                                       | maintainer        |
   | `on-main`        | git: the slice's head is in `main`'s history                                                                                                                                                          | build coordinator |
   | `state-set`      | the slice's newest state is `landed-on-main`                                                                                                                                                          | build coordinator |
   | `records-pushed` | git: the row that says so is in `origin/records` as this clone last saw it                                                                                                                            | build coordinator |
   | `pushed`         | git: the candidate is in `origin/main` as this clone last saw it. No network is asked, and the line says when that was                                                                                | build coordinator |
   - **A slice that has landed stays landed.** Once git has its head on `main`, every step before `on-main` is judged by the candidate its entry names, that one having been checked: where two land together, the first one's own commit never was. The `main` it was made on is below its first slice's commit. A branch taken away or a later landing changes nothing. **One that landed before there were `candidate` entries** has those steps as `not-known`, saying so, and is landed all the same: `on-main` is git's to say, or its state's where no hand-off can be read.
   - **A candidate may be made before a sign-off,** so as not to wait for one and then the other, as slices 062 and 063's was. The go can't be given before it.
   - **A commit added after the sign-off opens both lines again,** and `handed-off` says how many there are: "the branch has 1 commit since". The guide has it already that nobody adds to a head once it's signed off (`merging.md` 1); what's to land later goes on the later slice's branch. slice-062 had four tests added so, as its candidate was being checked (cl-rv1/995).
   - **A hand-off needs no whole run of its own.** devalbo has agreed that a mend goes to the candidate for that (cl-rv1/988#2, cl-ops1/1285#2), and `checks-passed` holds the candidate to all of them.
   - **What the join changed is in no slice's head,** as a line in `AGENTS.md` or an approved list, so no sign-off covers it (cl-ops1/1285#3). The files are named.
   - **The install has no line,** since nothing is kept that would prove one. The land's block holds it, by going no further where it doesn't end 0.

4. **The checks are added up over every run at the candidate's commit,** as it was committed: whole, partial or stopped, each result once told counts (slice-003a4 keeps them as each stage ends). **A pass counts only from a run whose files are known to have stood still,** `as-committed`; a failure counts from any. So a run that was killed outright, whose end nobody saw, ticks nothing, and the next takes the same from the cache. So a run that's stopped and started again goes on: what had passed comes from moon's cache, and is told again as from it.
   - **Which there should be** is the program's to say, from the candidate's own files: its answer to `--offers` gains `runsWhere`, each check a step runs and each place, from `dev-checks.json`. It's asked in the folder that has the candidate checked out; where none has, `not-known`.
   - **What changed unticks itself,** since a candidate made again is another commit, with no result yet. Its run takes from the cache every check whose files are the same, and runs the rest.
   - **A failure at that commit stays,** `failed-and-passed`, whichever came first, and is open till an entry says why. **That entry covers the failures told before it was sent,** and names the commit each was at; one that fails again after it is open again.
   - **Once it has landed, results told after the land aren't counted,** as a daily's at the same commit, whose `property` tries more. One at another commit with the same mark of files counts the same: it's the same check over the same files.
5. **A landing's pass from the cache is the commit's own.** `--before main --cached` tells `allowed` in place of `not-for-this-step` (`packages/vitest-preset/src/runs/steps.ts`), so `dalbo runs` no longer says of it "and this step asks for a fresh run" (cl-ops1/1289). The daily stays `none`, and `--cached` with any other step stays as it is. **`scenarios-whole` may come from the cache.** Its `cache: false` goes. moon's hash has a task's command and its environment, and this one's has `DALBO_SCENARIOS: whole`, and `$DALBO_TEST_RUN` is among its inputs, so an ordinary pass can't be taken for one. Tried on moon 2.6.10 by cl-rv1 (988), eight ways. The daily and an uncached `check:all` still run it afresh, by `--force`.
6. **The entries are read by one parser, whole or not at all.** One that begins as one of the forms and can't be read is shown as unread, with who sent it, and proves nothing. **What's about a design is passed over,** as most that begin so are (cl-rp1/907#3): its words before `at` name a design, a plan, a contract, a draft or a version. A sign-off with a condition is `open`, and shows the condition. A superseded message's entries aren't read, and `withdrawn:` takes one back where one of the forms follows it; else it's passed over. **Whose move it is:** the builder is whoever handed off a commit of the slice's branch; a plan for the build queue is no commit of it, and is `queued:` from now on, a word this doesn't read. **`sliks tx` says so as it's sent,** `not read: signed off: slice-062 at 350fe3af (a full hash)`, so its sender sends it again at once; it isn't refused, since a message says more than its entries. When slice-003b keeps rows, it takes the parser's place behind the same port.
7. **Five entries are new:** `candidate`, `landing page read`, `join read`, `go` and `withdrawn`. The page's names its blob, so one changed after the yes is read again. A `go` has the time devalbo said it ("yes, and anywhere else approvals might be required", 2026-12-29T04:37:44.916Z). It asks nothing of anybody, so it's sent `--for-the-record`. It's sent by whoever is told, with devalbo's words, before the land; the state's `--because` has them after, as today.
8. **Nothing lands with a line open:** a land's block begins with `dalbo view landing <slice> --ready`, and goes no further on anything but 0. It's a rule for whoever runs the block till slice-003c lands by itself, and asks the same function.
9. **Where a store, git or the log can't be asked,** the line says `not-known` and why, and `--ready` isn't 0. The log of runs is this computer's own: on another, the checks are `not-known`.
10. **Too slow** is over two seconds on a computer that isn't busy. The messages are read once, for this slice and those that land with it.
11. **Not here:** a slice that lands on a parent, refused; a landing with no slice named (046g); a hand-off's own checklist, slice-068's, which adds its lines under `handed-off`; the critical path (item 117); a picture of `NEEDS` (034); a clean room's passes (003d); landing by itself (003c).

### What it rests on

moon is 2.6.10. Its docs were read 2026-12-29, and are for the newest version, not ours.

| It relies on                                                  | The source says                                                                                                                                | Where                                                     | So                                                                                                                                                                                                      |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| a whole pass of the scenarios isn't taken for an ordinary one | of what a hash is made of: "Command (`command`) being ran and its arguments (`args`)", "Environment variables (`env`)"                         | [moon](https://moonrepo.dev/docs/concepts/cache)          | the two tasks differ in `env`, so never have one hash (5). Seen on 2.6.10 too: `moon hash` of an ordinary run shows `env` as a part of its own                                                          |
| the daily still runs everything                               | "Force run and bypass cache, ignore changed files, and skip affected checks"                                                                   | [moon](https://moonrepo.dev/docs/commands/exec), `-f`     | `--force` stays in the daily and in `check:all` without `--cached`                                                                                                                                      |
| a failed check is never given from the cache                  | only tried, by cl-rv1 on 2.6.10 (988), beside a pass that did come from it; moon's docs, as read, don't say                                    | `sliks/messages/by-cl-rv1/msg-988.md`                     | a test can't hold it: moon has no cache where there's no git, and our tests run none. The test `wholeApart.test.ts` holds that the two tasks' hashes differ, and the failure is tried by hand           |
| a pass lasts as long as a landing takes                       | of `pipeline.cacheLifetime`: "Defaults to "7 days""                                                                                            | [moon](https://moonrepo.dev/docs/config/workspace)        | one older than that is run again, and nothing is wrong                                                                                                                                                  |
| not used: moon's own report of a run, to say what has passed  | "These reports live in `.moon/cache`, so they may be overwritten or deleted between runs. Copy the report elsewhere if you need to persist it" | [moon](https://moonrepo.dev/docs/commands/ci), Reports    | dalbo's own log is read (4), which keeps every run. Tried on 2.6.10: the main checkout's `runReport.json` has one run, and no commit in it                                                              |
| not used: `moon query affected`, to say what a change unticks | "query for all affected projects and tasks based on the state of the workspace and VCS"                                                        | [moon](https://moonrepo.dev/docs/commands/query/affected) | it says what files have changed since, and not what has passed. Tried on 2.6.10 in a folder with nothing uncommitted: `{}`. So a candidate made again is run, and moon's hashes say what's the same (4) |

### What it changes, and what that reaches

- **Adds:** the table and what works back from it, the entries' parser, the view, `runsWhere`, five entries. **Reworks:** `sliks tx`'s last lines; the `scenarios-whole` task. **Takes out:** by hand, the page's list of what's signed off and checked; the page keeps the commands and what a person has to say.
- **Tests:** none goes. No test holds `scenarios-whole` as never cached; the comment above it in `packages/dalbo/moon.yml` says so, and goes with 5.
- **No row, no migration, no dependency.**
- **Crosses:** slice-003f, whose environment contract the program's words go by: after it. slice-049, which moves the messages and the views: built on whichever has landed. slice-046f1, a view beside it. slices 003b and 035, which take the entries over.
- **The guide's pages, and their words:** `processes/messages.md`, the table of entries: the five new ones and `failed before`, each with its form, and: "A sign-off with anything after its hash is one with a condition. It counts once a plain one is sent." `processes/merging.md`, section 4: "A land's block begins with `dalbo view landing <slice> --ready`, and goes on only at 0." Section 3: that the whole scenarios are run in full goes. `commands.md`: `view landing <slice>`. `recipes.md`: "what's left till a slice lands, and whose move is it".

## Implementation steps

1. `NEEDS`, and what works back from it over made-up answers: pure.
2. The entries' parser, and `sliks tx`'s line.
3. `runsWhere`, and the checks added up over the runs.
4. The lookups behind ports, the view, its scenarios.
5. `scenarios-whole` from the cache, and the docs.

## Validation

- **Each step open in turn,** the rest done: the right line, whose move, and what waits on it. A scenario outline, a row a step.
- **`NEEDS`:** no step needs itself, however far round, and `pushed` comes to every one.
- **A sign-off at an older head,** one by whoever handed it off, and one followed by `sent back`: open, each saying why.
- **A commit added after the signed head:** `handed-off` is open and says one, and `--ready` isn't 0. Added once the slice is on `main`: landed all the same.
- **Every form of entry, whole and spoilt:** a short hash, a slice that isn't one, a missing word. Spoilt, it's shown and proves nothing.
- **A run stopped between its two stages, then started again:** what had passed is passed, the rest is run. **Two runs at the candidate at once,** one failing where the other passes: both are shown, and it's open.
- **A candidate made again after `main` moved:** no check ticked till its run, and those of the same files from the cache.
- **A slice sent back while its candidate is checked:** the other in it says so.
- **A run killed after a file was edited:** its passes aren't counted, and its failures are. **A check that fails again after its `failed before`:** open again. **A daily that fails at a landed slice's commit:** its lines are as they were.
- **A failed check, run again with nothing changed:** run, and not from the cache, with a pass beside it that is: by hand, on moon itself, in a scratch folder with git. **The hashes of the two scenario tasks differ:** a test, since moon works them out with no git.
- **A slice landed two landings ago,** its branch gone and `main` moved on: landed. **The first of two that landed together:** landed, by the candidate and not by its own commit. **One from before there were `candidate` entries:** landed, its earlier steps `not-known`.
- **A slice sent back after the go:** `--ready` isn't 0. **A candidate made and passed before its sign-off:** its check shows as passed, and the go waits.
- **A landing's pass from the cache:** `dalbo runs` says passed. A scenario beside RUNS-03c.
- **A candidate whose join changed a file no head has:** `join-read` is open and names it. **The join read at another commit of the same tree:** done. **A page changed after it was read:** open again.
- **A sign-off with a condition, one withdrawn, one in a superseded message:** none proves.
- **Its forms over every entry ever sent,** as cl-rp1 did for 907: of the last ten slices signed off, each shows as handed off and signed off at its head, and no design's entry is among the unread.
- **On the last two landings, slice-003a4's, and slices 033d2 and 049a's, by hand:** what the list says beside what `landing.md` said. `@test-phase:by-hand`, since it reads this repo's own messages.
- **A message sent as the list is read:** the list is of one moment, and nothing is written.
- `pnpm check`.

## Timings

The view over the shared store's messages, and on this repo's git, five times, said at the hand-off.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** asked for by devalbo through cl-ops1/1128; added; what done means agreed.
- **2026-12-29:** devalbo has it worked back from one slice's landing (ask 244), with sign-offs read from messages till slice-003b (ask 245). The first draft.
- **2026-12-29, the second draft:** cl-ops1/1285's five, cl-rp1/907's seven and cl-rv1/988's three. All are in but cl-rp1's #6, a whole run at the head handed off: the other two ask that it not be needed, and devalbo has agreed to that for a mend. The first is in `reviews/design/`.
- **2026-12-29, the third draft:** cl-ops1/1293's six and the small one, cl-rp1/910's #8 to #10, and #6 taken back by cl-rp1. The second is in `reviews/design/`.
- **2026-12-29, the fourth draft:** cl-vk7/843's four, and cl-ops1 (1296) with nothing more. The third is in `reviews/design/`.
- **2026-12-29, the fifth draft:** cl-rv1/995's one; its three of 988 are agreed. The fourth is in `reviews/design/`.
- **2026-12-29, the sixth draft:** two rows in "What it rests on", of what moon offers for this and isn't used, as the plan check asks since that day; and a `go` has its time. The rest of the design is as it was. The fifth is in `reviews/design/`.
- **Next:** cl-vk7's look at its four, then `main` as it is then, then devalbo.
