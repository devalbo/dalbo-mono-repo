# slice-NNN: this repo's hand-written boxes migrated into rows, and the switch-over

Branch `slice-NNN-<short>`. Built by <to decide>, signing as `<short form>`; verified by <to decide>, apart, then reconciled; reviewed by cl-rp1 (design). Designed by cl-albo1. Decided by devalbo.

Affects: this repo's own: a one-time migration of the hand-written boxes on `records` into rows, a script, not a command dalbo ships; `packages/dalbo`'s `Code` port gaining a folder's files at a commit; a setting in `dalbo-store.json` that keeps the sliks' pages off until the switch-over; the switch-over, after which no box is written by hand.

**State: split out of slice-012c's design on 2026-12-20 (its R6), as approved there by devalbo on 2026-12-16 and
reviewed by cl-rp1 (rounds 1 to 5); to be refreshed against slice-012c, 012d and 012e as built, and approved again,
before it starts.**

**Waits on:** slice-012e landed (devalbo, 2026-12-20: "i don't think migration should happen until sliks are complete";
asked where, "Own slice after 012e"), so the message tool is whole on the day the boxes become dalbo's.

## Why this slice

The message boxes are kept by hand on `records`: some 1,037 messages in five boxes (2026-12-20), each clanker's
`inbox.md` and `to-<agent>.md`, every line written by the clanker that sends or reads it. slice-012c renders the pages
from rows, 012d writes and reads them (`sliks tx`, `sliks rx`, `poll`), 012e gives the reads (`inbox`, `sliks`,
`status`'s part). This slice brings the history in and switches over, once, with nothing missing after.

## Interview

Taken whole from slice-012c's (its rows of 2026-12-16 on the import, the inexact times and their rules, and the guess
fields), and its reviews: cl-rp1's design review rounds (`slices/slice-012c/reviews/design/by-cl-rp1.md`), cl-rv1's
contract points (msg 198), cl-vk7's six (msg 166). Asked again at its refresh.

## Goal

Every message written by hand, and every read an inbox records, is a row in the shared store, each relation its header
names kept as one; the boxes, inboxes and indexes on `records` become pages dalbo renders from the rows, in one
switch-over; and what only this repo's history needed, the guessed times among them, is kept in the migration's own
record, not in dalbo's schema.

## Done when

- [ ] **The migration,** this repo's: a header read by a pure function, held over every header in the five boxes; each
      inbox time placed by a rule of its library, anything else thrown on; run by each clanker as itself, its own box
      and inbox; run again, nothing written; its report on `records`, each guessed time and each difference from the
      hand-written pages listed, read by devalbo before the rendered pages replace the boxes.
      _Why:_ the history in, with nothing guessed unsaid.
- [ ] **The switch-over,** one block of devalbo's: the setting on, the render in place, the `records` commit; from then
      no box written by hand. **And the poll hook on** (slice-012d's R13b; devalbo, 2026-12-20: "yes, add the hook to
      012d and 012f and to skill content"): its `settings.json` entry put in place in the same block, so from then an
      idle `/dalbo poll` is answered by `poll --exit-code` with no model turn.
- [ ] **The docs:** the migration's own page; the guide's messages process, the boxes no longer kept by hand; the
      plan's record.
- [ ] Reviewed and approved at its head; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **The migration, this repo's alone** (devalbo, 2026-12-16, of a one-time script in place of `sliks import`: "so with 2,
   we'd treat those estimated times as "official", but the migration step is the record that they're actually guesses,
   right?", then "yes"). A script, not a command: not in the catalog nor `dalbo help`, written through dalbo's own store
   code, run once by each clanker as itself, its own box and inbox, at its next poll (devalbo: "Each at its next poll"), since
   nobody writes another's rows to Evolu; kept
   after, as `extract-session.py` is. Where it lives is the builder's choice, said in its plan, its pure cores unit-tested
   as any code.
   - **A header, read** (slice-012's Design 14): a pure function, a header's text to its writer, number, time and
     relations, or why it can't be read. The year is the inbox line's that read it, where one did, else the year the box
     was begun. Every word of the table at the interview is a relation, its targets as many as it names; `from` (once in the boxes) stays in the text, no row. A header that can't be read is listed with a count, never guessed.
   - **Each message** whose header is read becomes its rows, its number kept, gaps and all, its text what follows the
     header; relations found by writer and number in a second pass, so order doesn't matter. None labelled `request`; the
     inbox lines with no "answered by" listed.
   - **Each inbox line** becomes a `slikSeen` for each message it names (R5), at its time. **A time not read whole is
     placed by a rule,** each a pure helper with its tests (devalbo: "we should implement that rather than ad hoc figure
     stuff out"): `window` ("17:3x", its first minute), `window-after-line-before`, `day` (a date alone, its first
     minute), `day-after-line-before`, `about` ("about 03:58", the time said). **A time none of them reads is thrown on**
     (devalbo: "ok, let's throw an exception for the unclassified cases then"): the migration refuses, naming each such
     line and writing nothing; a held test that today's inboxes give none. The "Read up to" line a floor, every message of
     that writer up to its number seen by then where no line says sooner.
   - **The placed time is the row's,** as official as any (devalbo: "we'd treat those estimated times as "official""),
     and **the migration's report is the record that it was a guess**: on `records` beside the boxes, a line for each
     placed time (the message, the agent, the words as written, the rule, the time it gave), committed with the rows'
     import; the store alone can't tell a placed time from a read one, and doesn't need to: every such time is from
     before the migration.
   - **Written only where not there,** by writer and number: a second run writes nothing and says so; a run stopped
     part-way finished by running it again.
   - **The report keeps every header as written,** whole, beside the rows it gave (devalbo, of `from`: "can we not back
     into it? i thought we were, so we shouldn't need a new field"): the header isn't stored in a row (slice-012's Design
     1: it's rendered), so what no row holds, `from devalbo` and `msg 70's point 1` among it, is kept in the report and can
     be read back from there; no field for it.
   - **What was owed before isn't worked out here** (devalbo: "can we retroactively work out/record what was owed or would
     we need to do it as part of the migration?"): it can be, later, from the rows alone, since they hold who each message
     was to and what answered it; so the migration labels none `request` and lists the lines with no answer, and item 152
     works out what was owed, if it's wanted, as labels added after, each with its because.
   - **Before the rendered pages replace the boxes,** the report lists each difference from the hand-written page (a
     header re-rendered, a time placed), and devalbo reads it.
   - **The grammar, every form the boxes hold** (cl-rp1's design review, its run over the boxes as they were, msg 104;
     cl-rv1's contract points, msg 198), each with a unit test over the real line that showed it; any form not here is
     thrown on, as an unplaced time is, so a new one is seen and added, never guessed:
     - **A header** runs from `[msg N` to its `]:`; a `;` ends its relations, and what follows it to the `]:` stays in
       the text, no row, listed in the report (`by-cl-vk7/msg-162.md`: `re cl-ops1 msg 156; devalbo: "give rv1 what it
       needs for closeout"`; cl-rp1's round 3, 10). It runs across a line break where it wraps (`by-cl-albo1/msg-71.md`). Its
       relation words are the table's (`re`, `after`, `replaces`, `adds` or `adds to`, `corrects`; `from`, text only),
       each followed by one or more targets: `<writer> msg N`; `<writer> msgs A and B`, `A, B and C`; a range
       `<writer> msgs A to B` (28 headers), every number from A to B that the writer's box holds, a missing one listed;
       a target with no writer (`re msg 401`, `msg 13 and msg 14`) is the writer of the target before it in the same
       header, or the header's own writer where it's the first; `msg 70's point 1` is msg 70, the point left in the text.
     - **An inbox line** is one of these, each named with what it writes:
       - `<writer> msg N read <date> <time> …` and its lists and ranges (`msgs 159 to 161 read`, `cl-ops1 msgs 104, 105,
         cl-rv1 msg 119 read …`): a `slikSeen` each, at its time as the rules place it;
       - `devalbo <date> <time>: poll; read <writer> A to B, <writer> C D; …` (cl-ops1's 105): the same, its time a window
         most often;
       - `… answered <date> by <writer> msg N`, `answered … by msg N`: a `slikSeen` of the message answered, at that
         time, the answer's relation coming from its own header;
       - `followed up <date> <time>`, `followed: ping read`: a `slikSeen`, at its time or the line before's;
       - `Read up to …`: the floor (R5);
       - **a read of a message not to the reader writes nothing:** `Seen … by ping, none to me: …` (cl-ops1's 16) and
         "read …, to their first lines: not to me" (cl-rv1's five), since a `slikSeen` by an agent a message isn't to is
         refused (slice-012's Design 1); each listed in the report, never a row.
     - **A name with no box here** (`clanker-1`, bfg-mono-repo's, in 3 inbox lines): its message isn't in this store, so
       the line writes nothing and is listed, as a target that matches no message is.
   - **A message's key** is its writer and number; the boxes hold no number twice in one box (checked at the run), and a
     second file with one writer's number is thrown on, not keyed by its id (cl-rv1's 3).
   - **The report has a type** (cl-rv1's 5): a JSON line for each placed time, each line listed and each difference,
     under a zod schema of the migration's own, and its page rendered from them, as the boxes' are; the verification
     asserts on the lines.
   - **The tests read the boxes at a named `records` commit,** read through the git port (below), never the live boxes,
     which change with each message (cl-rv1's 6); the run over the live boxes, as they are at the run, is the migration's own
     first step, its counts in the report (cl-rp1's 4).
   - **"Each clanker as itself", in a test** (cl-rv1's 7): the migration given one author and one box, through dalbo's
     store code: the fake context in unit tests, scenarios for integration (below); the halves test that.
   - **Names, canonical** (devalbo, of cl-vk7's 1: "this means we need canonical names for agents/clankers", then "these
     should be stored in repo/workspace config, ultimately"; item 148): the migration takes this repo's agents as its
     input, each soul's short form and full name (`cl-vk7`, `clanker-d-albo-vk7`), and resolves every name a header or
     line holds through it; a name not in it (`clanker-1`, another repo's) is listed, no row. Item 148 moves the list
     into the workspace's config, where item 115's validator reads it.
   - **Run order across clankers** (cl-vk7's 1): each run writes what it can; a relation or a read whose target is in a
     box not yet migrated waits, listed in that run's report by whose box it waits on; a later run, of anyone, writes
     what's become possible, "only where not there". The migration is done when a run by each of the five finds
     nothing waiting. A scenario holds it: cl-vk7's run, cl-rv1's, cl-vk7's again.
   - **A message is `msg-<N>.md` alone** (cl-vk7's 3): any other file in a box (`by-cl-ops1/board.md`, cl-albo1's
     `2026-12-13-evolu-rebuilds-by-author.md` and `reference/`) is listed and left where it is, never read as a message,
     never written over (the check above).
   - **The boxes at a named commit, through the git port** (devalbo: "what about extending git interface/stub", then
     "ok"; cl-vk7's 2): `Code` (`src/adapters/ports.ts`) gains a folder's files at a commit; the Node adapter reads them
     with git; the fake context serves a fixture, so no test runs git. The migration reads `records` at a named commit
     through it, the report naming the commit.
   - **The switch-over** (cl-vk7's 4): the first render goes to a folder of its own, diffed against the boxes, the report
     listing each difference; devalbo reads it (devalbo: "I read it"); then the render in place, run on purpose past the check, in one `records`
     commit; from then nobody writes a box by hand.
   - **Its integration cases are scenarios** (devalbo, of cl-vk7's 5: "yes"; "i'd rather avoid typescript based
     integration tests"): `Given`s that put boxes in place, a step that runs the migration as an agent (`When cl-vk7 runs
     the migration`), the run order a scenario; unit tests for the pure cores.
   - **A second file with one writer's number** stays thrown on: `sliks tx` gives numbers after the migration, so it
     can't arise; the page name for it (`msg-<N>-<id>.md`) is gone from Design 2.
2. **The sliks' pages are off until the switch-over turns them on** (cl-rp1's round 3, 9: from the first clanker's
   migration to the switch-over, some 1,000 slik pages can't be written over the hand-kept boxes, so every write would
   say so for each, and every checkpoint's check would refuse). A setting in the store's config, `dalbo-store.json`,
   **on by default** (cl-rp1's round 4, 14: off by default would make this repo's stopgap every project's), a scenario
   with no setting holding it: while it's off, a slik fact renders no page and `pages render`, `--check` with it, walks
   the two slice kinds alone, saying the three are off. **This store's is set off by a block of devalbo's before the
   first migration;** the switch-over turns it on again. The config is under `~/.local/share/dalbo/`, outside git
   (cl-rp1's round 4, 13), so **the switch-over is one block:** the setting on, the render in place, then the `records`
   commit, the block saying so (Design 1). A scenario each way.

3. **In halves,** as slice-012c (devalbo: "Halves"), unless the refresh says otherwise.

## Implementation steps

Written by the builder from the approved design, in `implementation.md` (planning.md 2).

## Validation

`pnpm check`; the header reader held over the five boxes as they are; the migration run on a copy of `records`' boxes
in a scratch store, its counts and its list of what it couldn't read in the record; the rendered pages against the
hand-written ones, the differences listed.

## Timings

The migration over the boxes as they are at the run, in the record.

## Verification record

| Check | Commit | Who ran it | Result |
| ----- | ------ | ---------- | ------ |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-20:** split out of slice-012c (its R6) by devalbo, walking through that design: "i don't think migration
  should happen until sliks are complete"; asked where, "Own slice after 012e". Added as slice-012f (`s8zTiHcJ`).
  Drafted by cl-albo1 from slice-012c's Design 3, the setting from its Design 2 (cl-rp1's round 3, 9; round 4, 13 and 14) and its Done when row, moved word for word; its history before then is slice-012c's story.
- **2026-12-20:** the switch-over turns slice-012d's poll hook on (R13b; devalbo: "yes, add the hook to 012d and 012f and
  to skill content").
