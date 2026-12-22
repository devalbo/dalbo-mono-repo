# slice-012f: this repo's hand-written boxes migrated into rows, and the switch-over

Branch `slice-012f-boxes-migrated`. Built by cl-vk7, signing as `cl-vk7`; verified by cl-rv1, apart (devalbo, 2026-12-21: "yes, vk7 builds and rv1 verifies; add 189 to 12f"); the build reconciled, its candidate run and landed by cl-ops1 (devalbo, 2026-12-21, on trial); reviewed by cl-rp1 (design). Designed by cl-albo1. Decided by devalbo.

Affects: this repo's own: a one-time migration of the hand-written boxes on `records` into rows, a script, not a command dalbo ships; `packages/dalbo`'s `Code` port gaining a folder's files at a commit; a feature flag, read through an injected port, that keeps the sliks' pages off until the switch-over; the switch-over, after which no box is written by hand.

**State: split out of slice-012c's design on 2026-12-20 (its R6), as approved there by devalbo on 2026-12-16 and
reviewed by cl-rp1 (rounds 1 to 5); to be refreshed against slice-012c, 012d and 012e as built, and approved again,
before it starts.**

**Kind: migration, with feature parts** (cl-rp1's round 2, 11: `Code.filesAt`, the flags port, item 189's
refusal, each verified as a feature, case by case) (devalbo, 2026-12-21: "i guess the "type" of slice needs to be spelled out... for migration, verification is more about data integrity and portability than was a specific feature implemented correctly (because migrating the data IS the feature)"): verified by the data's integrity and portability, from the boxes to the rows and back,
the contract's correspondence.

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
- [ ] **Each clanker's rehearsals, on cloned data** (contract answer 36): its own box migrated in a scratch copy of the
      shared store and `records`, `--gate`, and spot-check sets with new seeds, until it's comfortable; each set in its
      note. _Why:_ devalbo: "several sets of samples until it's comfortable the migration ran well".
- [ ] **Every rehearsal lesson closed** (contract answer 38): each clanker's `rehearsals/by-<agent>.md`, cl-ops1's
      `lessons.md`, each lesson fixed and checked or accepted by devalbo. _Why:_ devalbo: "learnings from failed migration
      steps should be ported from one iteration to the next and be shared with peer clankers".
- [ ] **The gate passed and the sample read, before the switch-over** (contract answers 34 and 35): every report's
      identities holding, nothing waiting, every difference with an allowed `why`, every author's run at one commit;
      devalbo's word on the listed lines; each author's spot check of its own box, some 20 seeded messages and the odd ones, field by field (cl-vk7's read by
      cl-rv1 too);
      both in `landing.md`. _Why:_ the checks prove the report true on fixtures; these prove the real run right.
- [ ] **The switch-over,** one block of devalbo's: the setting on, the render in place, the `records` commit; from then
      no box written by hand. **The poll hook on, saying when it fires**
      (devalbo, 2026-12-22: "let's keep the hook, but can we have it print a line that it's firing whenever it fires?"; contract answer 80), in place of 2026-12-21's "no poll hook"; its line seen once in a real session.
- [ ] **The docs:** the migration's own page; the guide's messages process, the boxes no longer kept by hand; the
      plan's record.
- [ ] Reviewed and approved at its head; `pnpm check` passes, coverage 100%.
- [ ] **`sliks tx` refuses `nobody` with another addressee** (item 189, cl-rp1's finding at slice-012e's land, msg 170;
      (devalbo, 2026-12-21: "yes, vk7 builds and rv1 verifies; add 189 to 12f")): `--to nobody,<agent>` refused `VALUE_INVALID`, exit 2, nothing written, as `nobody` in a read's option
      is (012e's answer 19). _Why:_ from the switch-over `tx` writes the messages, and the catalog has `nobody` alone.
- [ ] **The migration code retired, the slice's wrap-up** (contract answers 51, 72; item 194 folded in): after the
      switch-over, the script and every test of it removed, the reports kept on `records`; a last land. _Why:_ devalbo,
      2026-12-21: "we'll need to retire this migration script as part of cleanup/wrap up of this slice"; "oh, wait... if
      cleanup was part of 12f, keep it that way".
- [ ] **Then slice-012's own retro,** over 012a to 012f, by cl-rp1 (devalbo, 2026-12-21: "not until end of all of 12";
      `slice-012/notes.md`).

## Design and contracts

### Refreshed against what's built (2026-12-21, cl-albo1)

1. **slice-012c, on `main`:** the sliks' rows and their relations, built as `re`, `adds`, `corrects`, `after` and
   `supersedes` (R12: "Supersedes only, no replace"), so a header's `replaces` is imported as `supersedes`; `pages
   render` and its `--check`. **The setting of Design 2 below was dropped there** (its R6, cl-rp1's round 6, 18): "a
   slik page exists only where a row puts it there". So once the import writes a row, its page is one the render
   expects, and each write renders the pages it touches, over the hand-kept file at that path. Design 2 is reopened as
   a question (below).
2. **slice-012d, on `main`:** `sliks tx`, `rx`, `owed`, `receipts`, `poll`, the labels (`request` among them); the
   poll hook built, its entry `skills/dalbo-work/poll-hook.settings.json`, off; `tx` refused `BOX_NOT_IMPORTED` while
   a box holds a `msg-<N>.md` with no row. A clanker runs its own messaging writes from the switch-over (its Design 8).
3. **slice-012e, reconciled, to land before this starts:** `inbox --unread`, `sliks`, `status`; `boxesRefusal` over
   every box, on every read and on `tx`. **So every message command on the shared store is refused from now until the
   last box is imported,** and from the first import to the last as well: the import is done in full before any of
   them answers. A box written by hand after its import refuses them all again, till it's imported again.
4. **Not built yet, still this slice's:** `Code`'s files at a commit (the git port has `head`, `holds` and `hashOf`, no
   folder's files); the canonical names (item 148), so the migration still takes this repo's agents as its input.
5. **Imported messages and seen** (from slice-012e, cl-vk7 msg 231; its answer 2, put here, not in `slice.md`, which
   dalbo renders): every message an inbox line names is seen at its time (Design 1 below), and "read up to" is the
   floor, so what stays unseen is what no inbox records. **Not covered:** devalbo, who has no inbox, so every message
   to devalbo would count unseen in `inbox --unread` and `status`. A question (below).
6. **The contract in the new form** (planning.md 2, the contract template, 2026-12-21): the parsed header, an inbox
   line, a placed time with its rule and a report line each a zod schema at design, their types inferred from them, in a
   `*.contract.ts` on the slice's branch; the scenarios' new steps stubs that parse and throw; the interactions and data
   exact, the report's words rough.

### Decided at the refresh (2026-12-21, devalbo; cl-albo1 asks 19 to 22)

- **A feature flag, in a config folder of its own** (ask 19: "do we need the concept of a feature flag? this could be
  a repo/project/workspace config section", then "i think we need a config specific directory at this point, and the
  file should be called feature-flags.json"): `docs/dalbo/system-of-record/config/feature-flags.json` on `records`, beside the pages (devalbo, 2026-12-21: "On records, beside the pages"; the contract's answer 1), committed, under a zod schema, read by
  every dalbo; its first flag keeps the sliks' pages off. Set off before the first import, on in the switch-over's
  `records` commit. Design 2 below is this, in the repo's config, not the store's. Whether `dalbo/branches.json` and
  `workflows.json` move into the folder is a backlog item, not this slice.
- **devalbo's history seen at the switch-over** (ask 20: "do i need an inbox?"; no file, the inbox a view; then "Seen at
  the switch-over (Recommended)"): one write of devalbo's in the switch-over block marks every earlier message to
  devalbo seen at that time.
- **One sitting** (ask 21: "One sitting (Recommended)"): the five imports and the switch-over in a row, devalbo polling
  each clanker to run its own; no message written by hand meanwhile.
- **`follows` is `after`** (ask 22: "i think 1 because we are assuming the reader has read the message that the follower
  precedes"): new to the grammar, added; `by-cl-albo1/msg-171.md`'s `re your Evolu trial note` kept in the report, no
  relation.

- **The seams, first used here** (devalbo, 2026-12-21: "yes, i love the idea of "the seams"!"): the contract names
  each port the migration is given (the git port's files at a commit, the store, the clock) with its fake, agreed by
  cl-vk7 and cl-rv1 before the design's approval (devalbo: "a design and testability mutual decision"), and the verifier
  writes the seam checks from it, in `tests/seams/`. That folder's vitest config and moon task are this
  slice's to add, the builder's, before the verifier's checks run there.

### The boxes as they are (2026-12-21, cl-albo1, a scan over `records`' working copy)

- **1,426 messages** (cl-albo1 569, cl-ops1 210, cl-rp1 163, cl-rv1 260, cl-vk7 224), up from 1,037; **2,038 inbox
  lines** (cl-albo1 424, cl-ops1 292, cl-rp1 335, cl-rv1 486, cl-vk7 501). Every message file has a header, its number
  the file's.
- **Relation words:** `re` 1,024, `after` 144, `adds to` 29, `replaces` 16, **`follows` 10, new**, `corrects` 6,
  **`supersedes` 1, new**, `from` 1. Every target is `<writer> msg N`, `msgs A and B`, `A to B` or a list of them,
  as the grammar has it, but one: **`by-cl-albo1/msg-171.md`, `re your Evolu trial note`,** no message named.
- **Inbox lines, forms new since the grammar:** a range written with a hyphen, `msgs 25-28` (32 lines); a line begun
  with its time, `2026-12-21 01:05 by poll: read cl-ops1 198 and 203, …` (28); a date with no time, `… read 2026-12-21
  012d …` (cl-albo1's since 2026-12-21), placed by `day`; devalbo's lines that read nothing (`poll; nothing new`,
  `land-ops1-19 … pasted`), each listed, no row.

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
     box not yet migrated waits, listed in that run's report by whose box it waits on; the same author's next run
     writes what's become possible (the contract's answer 2), "only where not there". The migration is done when the second round, each of the five again, finds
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
   say so for each, and every checkpoint's check would refuse). **A feature flag, `sliksPages`, read through the
   injected config port, its first section** (devalbo, 2026-12-21: "really, the feature flags should be an interface injected and where it lives/how it gets loaded is an implementation concern"): `ctx.workspaceConfig.featureFlags`, kept in `config/feature-flags.json` in the JSON store's root on `records`, beside the pages (devalbo:
   "On records, beside the pages"; "where/how they persist is an important design aspect"), how it's loaded the
   builder's;
   **on by default** (cl-rp1's round 4, 14: off by default would make this repo's stopgap every project's). While it's
   off, a slik fact renders no page, and `pages render`, `--check` with it, walks the two slice kinds alone, saying the
   three are off. **Off before the first import, on in the switch-over,** one block. A scenario each way (the contract's
   answer 1).

**What's kept, where, and when** (planning.md 1; devalbo, 2026-12-21: "where/how/when data persists ... are some of
the most important decisions to handle in DESIGN PHASE"):

- **The rows:** slice-012c's slik, relation and seen kinds, in the trio, by dalbo's write path; the pattern there.
  Written by each author's run, never another's; each placed time its row's `at`.
- **The report:** `sliks/migration/<author>.jsonl` in the JSON store's root on `records`, under the contract's
  `migrationReportLineSchema`, appended a run at a time; its page `<author>.md` rendered from it, as the store's pages are;
  committed with the import, by devalbo. A new kind of file in a known place, the JSON store's pattern (logs and pages).
- **The flags:** `config/feature-flags.json` in the same root, committed, under `featureFlagsSchema`; written by
  devalbo's block before the first import and at the switch-over; read through `ctx.workspaceConfig.featureFlags` where slik pages render.
  New: the JSON store's root has no `config/` yet; this slice makes it. Written as a file, as `branches.json` is, by devalbo's block and the
  scenarios' `Given`; `config/` is none of the store's logs or pages, so "written by dalbo alone" doesn't apply to it.
- **The agents' names:** `scripts/migrate-boxes/agents.json` on `main`, committed with the script, until item 148 puts
  them in the workspace's config.
- **The run:** a `commandRan`, as every dalbo run's is.

3. **In halves,** as slice-012c (devalbo: "Halves"), unless the refresh says otherwise.

4. **`sliks tx` refuses `nobody` with another addressee** (item 189): `txRefusals.ts`, beside `--to`'s other refusals;
   the catalog's `tx` row and `tx`'s page say it. Small, and apart from the migration.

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
- **2026-12-21:** refreshed against slice-012c, 012d and 012e as built, and the boxes scanned (cl-albo1; devalbo: "we should
  start planning 12f", then "do 1 now", "then 2 and 3").
- **2026-12-21:** cl-rp1's rounds 2 to 4 (msgs 173, 175 to 177): every finding, 1 to 16, closed by contract answers 1
  to 29; **approved by cl-rp1,** round 4, risk high (msg 177). The seams agreed by cl-vk7 (msg 245) and cl-rv1 (msgs 277,
  278). Next, devalbo's approval.
- **2026-12-21:** cl-rp1's round 5, the first held to the software principles (msg 178): still approved, 17 to 19 not
  blocking; contract answers 30 to 32, item 194 the script's removal. cl-rv1's seams agreed outright (msg 279), N1 and N2
  answer 33.
- **2026-12-21:** cl-rp1 closes round 5 (msg 179): answers 30 to 33 read, every finding closed, **approved**. Next,
  devalbo's approval.
- **2026-12-21:** devalbo asks how the reports show the migration succeeded, and how messages are sampled; contract
  answers 34 (the gate) and 35 (a seeded spot check, by cl-rv1) added ("yes"), and a "Done when" line. Back to cl-rp1
  for a look, and the halves.
- **2026-12-21:** each clanker rehearses its own migration on cloned data, several spot-check sets until comfortable,
  then the same for real (devalbo: "i'm actually with each clanker running their own migration and doing their own
  several spot checks"); contract answer 36, answer 35's checker changed. cl-ops1 orchestrates it all ("but reconciler
  orchestrates?"): the commit cloned, the rehearsals asked and read, the real runs' blocks in order, the gate, `landing.md`.
- **2026-12-21:** cl-rp1's round 6 (msg 180, 20 and 21 blocking), cl-rv1's A1 to A3 (msg 280), cl-vk7's H1, H2 and G (msg
  246), agreeing: contract answer 37, a rehearsal the whole sitting on a copy made a scratch store, the gate after
  devalbo's run with its contract, `header-unread` failing it, `facts export` for the spot checks, a named copy to
  restart from with the relay out for the sitting. Back to cl-rp1.
- **2026-12-21:** rehearsal lessons carried forward and shared (devalbo); contract answer 38, a "Done when" line.
- **2026-12-21:** cl-rp1's round 7, **approved** (msgs 181, 182; 1 to 24 closed, 25 to 28 not blocking); cl-ops1 holds
  the copy's making (msg 213); cl-vk7's guard as contract (msg 247): contract answer 39, `MIGRATION_STORE_UNSAFE`, the
  gate's line a union and its result a command's, the relay's change printed. Next, devalbo's approval.
- **2026-12-21:** the roles for a migration slice, from design hand-off to the land (devalbo: "yes, but this arrangement
  of roles is somewhat unique to this (and other migration) scenario"): `roles.md`, Reconciler, "In a migration slice";
  cl-albo1 the design, contract, plans' reconciliation and record, cl-ops1 the build's reconciliation, the migration
  orchestrated and the land.
- **2026-12-21:** **approved by devalbo:** "yes". Next, its owner set and the start, onto `main`.
- **2026-12-21:** after the approval, cl-rv1's U1 (msg 281), a wording fix: contract answer 40, the guard's path rule
  for any store not the shared one; L1 taken.
- **2026-12-21:** the start refused `PLAN_INVALID`: the three sections ahead of "Why this slice" (the refresh, its
  decisions, the boxes' scan) moved, whole, to the head of "Design and contracts" as its first subsections, so the
  headings are the template's; nothing in them changed. Then `--onto main`, slice-012 having no start of its own.
- **2026-12-21:** **started** on `slice-012f-boxes-migrated` from `main` at `ae4deda8`, `--onto main` (slice-012 has no
  start), the plan at `fd7c0211`; its owner cl-albo1 (`yme5a1o0`). The halves begin (msg 644).
- **2026-12-21:** its parts added by devalbo: `.implementation` cl-vk7 (`uem3pK_t`), `.verification` cl-rv1
  (`86k6aKnF`), `.reconciliation` cl-ops1 (`bGIUUc8T`), the plans' reconciliation within it cl-albo1's. Records at
  `06d397e8`.
- **2026-12-21:** **amended by devalbo after the approval:** the switch-over no longer turns slice-012d's poll hook on
  ("i'd rather trigger the poll hook manually and NOT have it be a hook"); a poll stays devalbo's to trigger. The hook's
  entry and bin removed by item 195; cl-albo1's ask 18 closed by it.
- **2026-12-21:** cl-rv1's verification plan handed off at `bde153ff` (msg 282). cl-vk7's contract questions (msgs 248,
  249): contract answers 41 (the round trip compares the message, not the page), 42 (the flags' types in
  `src/workspace/`), 43 (the contract commit); cl-rp1's 29, the guard's row. **The contract commit `159e404d`** on
  `slice-012f-boxes-migrated`, by cl-albo1, compiled.
- **2026-12-21:** both plans handed off, cl-vk7's at `490be049` (msg 250), cl-rv1's at `25bca4e7` (msg 283); merged in
  one merge on `slice-012f.reconciliation` at `14eddde4`. Reconciled by cl-albo1 (`reconciliation.md`): nine rows match,
  one gap (answer 22's index check, cl-rv1's), one watch (the flags read only where pages render, cl-vk7's). Then the
  cross-reviews.
- **2026-12-21:** **answer 41 approved by devalbo** ("the message and metadata is what is critical, so good call... page
  rendering is malleable"); cl-rp1's 30 and 31 (msg 184): the header forms in every spot-check set, and the notes kept in
  the report, devalbo's earlier word recalled. Contract answer 44.
- **2026-12-21:** the plans cross-reviewed (msgs 251, 252, 284, 285): every finding taken; contract answer 45 (which
  header failures are which); both merged on the reconciliation at `9c2ac380`. Waiting on cl-rv1's approval there.
- **2026-12-21:** **the plans approved both ways** (cl-rv1 msgs 286, 287; cl-vk7 msg 251) and reconciled: the
  reconciliation merged into the slice's branch at `ee43ad1a`. Next, the build, each half from `ee43ad1a`.
- **2026-12-21:** **amended by devalbo:** cl-rp1 runs every spot check, every box, each rehearsal and the sitting ("maybe
  rp1 should be running the spot checks"; "cl-rp1 does them all"). Contract answer 46.
- **2026-12-21:** cl-rp1's early read (msg 186) and answer 46's two questions (msg 187), placed by cl-ops1 (msg 214);
  cl-vk7's parts 0 and 1 (msg 253). Contract answers 47 (each kind keyed by what it is), 48 (script entries outside
  coverage, **approved by devalbo** as a rule), 49 (cl-rp1 reads a rehearser's store, **allowed by devalbo**,
  read-only), 50 (**devalbo** reads one of cl-rp1's sitting sets).
- **2026-12-21:** **amended by devalbo:** the script retired within this slice, its wrap-up, a last land after the
  switch-over; item 194 folded in. Contract answer 51.
- **2026-12-21:** cl-vk7's part 2 at `13cd8c63` (msg 255) and its scan of the boxes as they stand (msg 256): contract
  answers 52 (the flags' port carried by the JSON store's ports, `Context` unchanged this slice), 53 to 55 (headers),
  56 (the inbox read by the messages found, not by forms listed).
- **2026-12-21:** cl-rv1's checks handed off at `4bb1d8d9` (msgs 288, 289), failing till the build's reconciliation as
  agreed. Contract answer 57, Q1 to Q8: the guard probes for a running relay, and the blocks stop it (answer 37
  corrected: the config's relay can't be taken out); each inbox line counted once, by its fate; seens by distinct pair.
- **2026-12-21:** cl-rv1's checks at `4dea561e` (msg 290), cl-rp1's 6 (msg 189): contract answer 58, `--relay` on the
  script and the gate, and the relay down from the first copy to the last deleted.
- **2026-12-21:** cl-vk7's part 4 at `6b42bb93` (msg 258): 1,548 of 1,548 headers read, 2,167 inbox lines, none
  unplaced; coverage back to 100%. Contract answer 59 confirms its three readings of answer 56.
- **2026-12-21:** cl-vk7's parts 5 to 8 and 10 (`bfb2b38a`, `d950d517`, `b0653d6f`, `dae96949`, `1c6d77fa`; msgs 259 to
  262), `pnpm check` passing but `sizes`, cl-ops1's at the reconciliation. Contract answer 60, Q1 to Q11: Q4's
  `to-in-byte-order` unblocks the rehearsals; `DIFFERENCE_UNLISTED`; `forTheRecord` on `listed`; the words as typed.
- **2026-12-21:** answer 60 built at `6db61585`; an in-memory rehearsal over every real box, two rounds, nothing
  waiting, the identities held (cl-vk7's msg 263); cl-rv1's checks at `bc74a2f3` (msg 293). Contract answer 61:
  `relations-in-row-order` (Q12), `DIFFERENCE_UNLISTED` held in the unit tests (Q10).
- **2026-12-21:** answer 61 built at `9c6976a7`, the in-memory rehearsal through both rounds with nothing refused
  (cl-vk7's msg 264); cl-rp1's landing 7 (msg 191). Contract answer 62: the record names `scripts/migrate-boxes`; R13 a
  scenario again; part 11's words written at the build's land.
- **2026-12-21:** cl-rv1's checks at `0a48a86a`, no open questions (msg 294); cl-vk7's Q13 (msg 265). Contract answer
  63: the record's `commandName` is `scripts migrate-boxes`.
- **2026-12-21:** **the implementation handed off** at `4edddbbd` (cl-vk7's msg 266), answer 63 built, no open
  questions; `pnpm check` passing but `sizes`, the reconciliation's. The verification at `0768765b`. Next, cl-ops1's
  reconciliation of the build.
- **2026-12-21:** **the build reconciled** by cl-ops1 at `071c42fe` (msgs 217, 219), tsc and the seams passing,
  `migrate-boxes.feature` failing 18 on each store: four of cl-rv1's steps, four contract questions. Contract answers 64
  (`FileOps`) and 65 (`MESSAGE_DIFFERS`; prose lines `reads-nothing`; `06:xx` unplaced).
- **2026-12-21:** answer 65 built at `8255b4de` (cl-vk7's msg 267); cl-rv1's steps fixed at `0a5252b1`, 12 left, all
  answer 65's (msg 297). Contract answer 66: a held message's relations in `MESSAGE_DIFFERS`.
- **2026-12-21:** **amended by devalbo:** what can't be mapped is kept whole in an `unmapped` report line, never
  guessed, and accepted by name in `accepted.json` before the gate passes; `FORM_UNKNOWN`, `TIME_UNPLACED` and
  `DIFFERENCE_UNLISTED` become it. Contract answer 67.
- **2026-12-21:** **amended by devalbo:** the rehearsals stage, `--stage <folder>` writing the rows to a file and no
  store; the spot checks and acceptance read it; no copy of the shared store for a rehearsal; the sitting writes only
  what was staged, the gate's `rows-as-staged`. Contract answer 68.
- **2026-12-21:** cl-ops1's reconciliation at `c693a220` through answer 66, the three features passing, 308 (msg 221);
  answer 66 at `6ff9c5d1` (cl-vk7's msg 268); cl-rv1's checks for 67 and 68 at `5a5085b9` (msg 300). Contract answer 69:
  answer 66 corrected (a relation not yet held is still to write); `rows-as-staged` held before the sitting.
- **2026-12-21:** answer 67 at `f29e1b09`, `pnpm check` all but `sizes`, no `unmapped` line over the real boxes (cl-vk7's
  msg 269). Contract answer 70: answer 68's shapes (the gate's reports, the staged row, devalbo's seens by key) and
  `accepted.json` through `ctx.files`.
- **2026-12-21:** **amended by devalbo:** the migration code cleaned up in a slice of its own after 012f, not as 012f's
  wrap-up; answer 51 and part 12 fall; item 194 taken back out. Contract answer 71.
- **2026-12-21:** **answer 71 withdrawn by devalbo** ("oh, wait... if cleanup was part of 12f, keep it that way"): the
  cleanup stays 012f's wrap-up, with every test of it. Contract answer 72.
- **2026-12-21:** answer 68 built at `838d991a`, `pnpm check` all but `sizes` (cl-vk7's msg 270); cl-rv1's checks pass
  over answer 67's build (msg 302). Contract answer 73: the sitting's gate is the `--stage` one.
- **2026-12-21:** **the build reconciled** by cl-ops1 at `3e81bdf1` (msg 223), both halves through answer 73, the
  features 322 passing; the candidate's `pnpm check` devalbo's, the land's review cl-rp1's. Part 11's docs written on
  `records` for the land: `pages render`'s line and `FLAGS_INVALID` in the catalog, `migrating-the-boxes.md` in the
  guide.
- **2026-12-21:** cl-rp1's build-land review, not yet approved (msgs 192, 193). **devalbo decided** a `;` clause that's
  a relation is one (8). Contract answer 74: 8, `waiting`'s `of` and `from` (9), the counts named by identity (10);
  brands (11) cl-vk7's. The guide page's 12 put right.
- **2026-12-21:** cl-rp1's msgs 194, 195: devalbo's word on 8 (answer 74), ask 14's six proposals and ask 15's line,
  written in the guide (contract template, planning 1 and 3, Gherkin rule 16, building 1 and 2, getting started 2).
  cl-rv1's msg 304: `rows-as-staged`'s other ways held; contract answer 75, `relayAnswers` at the retirement.
- **2026-12-21:** **amended by devalbo:** the leftovers are best effort, the clankers' own call, no contract question,
  but what would lose or guess at a message's data. Answer 74's 9 and 10 fall. Contract answer 76.
- **2026-12-21:** answer 76 taken by both halves: the checks at `973fd1cb` (cl-rv1's msg 307), the `;` relations and
  the brands built at `ac11b372` (cl-vk7's msg 271), no leftovers found; cl-ops1's merge and the candidate's check next.
- **2026-12-21:** cl-rp1 closes 8, 11 and 12 at `ac11b372` with `973fd1cb`, and approves the build's land at their merge
  once cl-ops1 names its head (msg 196); its own box restaged, relations named 266 → 270.
- **2026-12-22:** **the build landed on `main`** at `e6e641b7` (cl-ops1's msg 226), `candidate-ops1-35` exit 0 over
  `cb510bab`, cl-rp1's approval there (msg 197); not pushed yet. The verification and reconciliation
  `landed-on-parent`, the implementation `building` for part 12. Next: the records checkpoint naming the commit the
  stagings read, then the stagings in `agents.json`'s order. dalbo can't record a land in parts: item 196, ask 23.
- **2026-12-22:** the first round staged at `records`' `ac89fd54` (cl-ops1's msg 229): no refusal, nothing `unmapped`;
  cl-rp1's spot checks next. Contract answer 77: a seen placed before its message stays as placed (Q23, (a)).
- **2026-12-22:** cl-rp1's set 1 over round 1 (msg 200): 37 read right but S1-1, a target with no writer read across
  clauses in cl-albo1's msgs 210 and 216. Contract answer 78: within its own clause; built and landed before round 2.
  cl-rp1 takes Q23's (a) with answer 77.
- **2026-12-22:** answer 78 checked at `e3ddb2d9`, C1f (cl-rv1's msg 308), and built at `772d34a1` (cl-vk7's msg 272):
  over every real header, exactly cl-albo1's msgs 210 and 216 change. cl-ops1's merge, the candidate and the land next.
- **2026-12-22:** answer 78 on `main` at `7b3bb61a` (`candidate-ops1-36`, exit 0; cl-ops1's msgs 230, 231), not
  pushed. Round 1 staged again in `dalbo-012f-staging-2`: only cl-albo1's msgs 210 and 216 differ, two `after` rows to
  its own 209 and 214, S1-1 closed. Round 2 and devalbo's box next, then cl-rp1's set 2.
- **2026-12-22:** round 2 staged with devalbo's run in `dalbo-012f-staging-2` (cl-ops1's msg 232): 6,790 rows, nothing
  waiting, nothing `unmapped`; each relation without a row listed. cl-rp1 read 78's land with no finding (msg 201), and
  set 2 is next, then the gate, `--gate --stage`. cl-rp1's lesson in `lessons.md`: read what the script does with a
  line before rewriting it (cl-albo1's 13 lines, msg 679).
- **2026-12-22:** the rehearsals pass, `gate-ops1-1` all eight over `dalbo-012f-staging-2` (cl-ops1's msg 233).
  **Amended by devalbo:** devalbo runs the real runs in one block, each signed as its clanker. Contract answer 79: that,
  the flags file, "clean" outside `store/`. The boxes close at the answers to msg 233; cl-albo1's msg 681 the last in
  its box before the sitting.
- **2026-12-22:** the switch-over done, `records` `606f2518`, `main` `cad2af2d`, which turned the poll hook on against the
  plan (found by cl-rp1, its ask 16). **Amended by devalbo:** the hook is kept and prints a line whenever it fires. Their
  2026-12-21 answer had followed cl-albo1's wrong account of what it does. Contract answer 80, built with part 12.
- **2026-12-22:** part 12 handed off by cl-vk7 at `31b8d8ff`, `pnpm check` passing there (msg 275), the retirement as
  answers 71 and 72 list it. It crossed answer 80 (msgs 684, 685), so the land waits for the poll hook's line on top of
  it. Contract answer 81: the staged folder isn't kept.
- **2026-12-22:** answer 80 built at `82b49d08` (cl-vk7's msg 276) and its scenarios at `d4d09f7b` (cl-rv1's msg 311);
  devalbo saw the line in a scratch session (cl-rp1's msg 210). Contract answer 82: 80 stands as built. The halves merge
  without a conflict; cl-ops1's reconciliation, the sign-off, cl-rp1's review and the land are next.
