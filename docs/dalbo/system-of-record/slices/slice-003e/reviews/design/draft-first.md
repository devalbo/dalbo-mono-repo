# slice-003e: everything left till a slice is landed, worked back from landed

Branch `slice-003e-left-to-land`. Decided by devalbo.

Affects: `packages/dalbo`: `src/landing/`, the view, the catalog, its feature file; `packages/vitest-preset`: what its program offers; `packages/dalbo/moon.yml`; the guide

**State: the first draft, 2026-12-29 (UTC), by cl-albo1, for its readers; not approved.** Read against `main` at `16cc9668`. slice-003e, a subslice of slice-003. What done means is agreed (devalbo, 2026-12-28 and 2026-12-29: "yes"). Built after slice-003f, once slice-049 is going.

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
2. **`dalbo view landing <slice> [--exit-code | --ready]`,** a view as the others are, from its catalog entry. The steps as a tree, landed first; then the checks, those not passed by name and the rest as a count. `--exit-code`: 0 for landed, 1 for not, 2 for unable. `--ready`: 0 where nothing is open but what comes after the land. With no slice it's refused, as slice-046g is to have that.
3. **Where each is looked up:**

   | Step             | Done when                                                                                                              | Whose move        |
   | ---------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------- |
   | `started`        | its start is a row                                                                                                     | build coordinator |
   | `handed-off`     | an entry says so, the branch is still at that head, and a run before `review` is that commit's pass                    | builder           |
   | `signed-off`     | an entry says so at that same head, by somebody who didn't hand it off, and no later one sends it back                 | reviewer          |
   | `parts-landed`   | each other slice whose handed-off head is in this one's history is on `main`, or in the same candidate                 | build coordinator |
   | `in-candidate`   | an entry names a candidate with this slice at that head, and git has the head in its history                           | build coordinator |
   | `main-not-moved` | git: `main` is in the candidate's history                                                                              | build coordinator |
   | `checks-passed`  | every check a step before `main` runs, in every place, stands as passed at the candidate (4)                           | build coordinator |
   | `page-read`      | an entry says so of that candidate, by somebody who neither handed off nor signed off a slice in it                    | reviewer          |
   | `go-given`       | an entry has devalbo's words for that candidate                                                                        | maintainer        |
   | `on-main`        | git: the candidate is in `main`'s history                                                                              | build coordinator |
   | `state-set`      | the slice's newest state is `landed-on-main`                                                                           | build coordinator |
   | `pushed`         | git: the candidate is in `origin/main` as this clone last saw it. No network is asked, and the line says when that was | build coordinator |

4. **The checks are added up over every run at the candidate's commit,** as it was committed: whole, partial or stopped, each result once told counts (slice-003a4 keeps them as each stage ends). So a run that's stopped and started again goes on: what had passed comes from moon's cache, and is told again as from it.
   - **Which there should be** is the program's to say, from the candidate's own files: its answer to `--offers` gains `runsWhere`, each check a step runs and each place, from `dev-checks.json`. It's asked in the folder that has the candidate checked out; where none has, `not-known`.
   - **What changed unticks itself,** since a candidate made again is another commit, with no result yet. Its run takes from the cache every check whose files are the same, and runs the rest.
   - **A failure at that commit stays,** `failed-then-passed`, and is open till an entry says why. One at another commit with the same mark of files counts the same: it's the same check over the same files.
5. **`scenarios-whole` may come from the cache.** Its `cache: false` goes. moon's hash has a task's command and its environment, and this one's has `DALBO_SCENARIOS: whole`, so an ordinary pass can't be taken for one. The daily and an uncached `check:all` still run it afresh, by `--force`.
6. **The entries are read by one parser, whole or not at all.** One that begins as one of the seven forms and can't be read is shown as unread, with who sent it, and proves nothing. **`sliks tx` says so as it's sent,** `not read: signed off: slice-062 at 350fe3af (a full hash)`, so its sender sends it again at once; it isn't refused, since designs and plans use the same first words. When slice-003b keeps rows, it takes the parser's place behind the same port.
7. **Three entries are new:** `candidate`, `landing page read` and `go`. The last is sent by whoever is told, with devalbo's words, before the land; the state's `--because` has them after, as today.
8. **Nothing lands with a line open:** a land's block begins with `dalbo view landing <slice> --ready`, and goes no further on anything but 0. It's a rule for whoever runs the block till slice-003c lands by itself, and asks the same function.
9. **Where a store, git or the log can't be asked,** the line says `not-known` and why, and `--ready` isn't 0. The log of runs is this computer's own: on another, the checks are `not-known`.
10. **Too slow** is over two seconds on a computer that isn't busy. The messages are read once, for this slice and those that land with it.
11. **Not here:** a slice that lands on a parent, refused; a landing with no slice named (046g); a hand-off's own checklist, slice-068's, which adds its lines under `handed-off`; the critical path (item 117); a picture of `NEEDS` (034); a clean room's passes (003d); landing by itself (003c).

### What it rests on

moon is 2.6.10. Its docs were read 2026-12-29, and are for the newest version, not ours.

| It relies on                                                  | The source says                                                                                                        | Where                                                 | So                                                                                                                                             |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| a whole pass of the scenarios isn't taken for an ordinary one | of what a hash is made of: "Command (`command`) being ran and its arguments (`args`)", "Environment variables (`env`)" | [moon](https://moonrepo.dev/docs/concepts/cache)      | the two tasks differ in `env`, so never have one hash (5). Seen on 2.6.10 too: `moon hash` of an ordinary run shows `env` as a part of its own |
| the daily still runs everything                               | "Force run and bypass cache, ignore changed files, and skip affected checks"                                           | [moon](https://moonrepo.dev/docs/commands/exec), `-f` | `--force` stays in the daily and in `check:all` without `--cached`                                                                             |
| a failed check is never given from the cache                  | only tried, by slice-031d; moon's docs, as read, don't say                                                             | this plan, Validation                                 | the test `failedNotCached.test.ts` plants a failure and sees it run again                                                                      |
| a pass lasts as long as a landing takes                       | of `pipeline.cacheLifetime`: "Defaults to "7 days""                                                                    | [moon](https://moonrepo.dev/docs/config/workspace)    | one older than that is run again, and nothing is wrong                                                                                         |

### What it changes, and what that reaches

- **Adds:** the table and what works back from it, the entries' parser, the view, `runsWhere`, three entries. **Reworks:** `sliks tx`'s last lines; the `scenarios-whole` task. **Takes out:** by hand, the page's list of what's signed off and checked; the page keeps the commands and what a person has to say.
- **Tests:** none goes. `taskInputs.test.ts` and those that hold `scenarios-whole` as never cached are changed with 5.
- **No row, no migration, no dependency.**
- **Crosses:** slice-003f, whose environment contract the program's words go by: after it. slice-049, which moves the messages and the views: built on whichever has landed. slice-046f1, a view beside it. slices 003b and 035, which take the entries over.
- **The guide's pages, and their words:** `processes/messages.md`, the table of entries: the three new ones and `failed before`, each with its form. `processes/merging.md`, section 4: "A land's block begins with `dalbo view landing <slice> --ready`, and goes on only at 0." Section 3: that the whole scenarios are run in full goes. `commands.md`: `view landing <slice>`. `recipes.md`: "what's left till a slice lands, and whose move is it".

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
- **Every form of entry, whole and spoilt:** a short hash, a slice that isn't one, a missing word. Spoilt, it's shown and proves nothing.
- **A run stopped between its two stages, then started again:** what had passed is passed, the rest is run. **Two runs at the candidate at once,** one failing where the other passes: both are shown, and it's open.
- **A candidate made again after `main` moved:** no check ticked till its run, and those of the same files from the cache.
- **A slice sent back while its candidate is checked:** the other in it says so.
- **A failed check, run again with nothing changed:** run, and not from the cache. A whole pass of the scenarios isn't taken from an ordinary one, nor the other way: both seen on moon itself, in a scratch folder.
- **On the last two landings, slices 003a4 and 033d2, by hand:** what the list says beside what `landing.md` said. `@test-phase:by-hand`, since it reads this repo's own messages.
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
- **Next:** its readers, then `main` as it is then, then devalbo.
