# slice-NNN: the sliks' relations and pages, and this repo's hand-written boxes migrated into rows

Branch `slice-NNN-<short>`. Built by <to decide>, signing as `<short form>`; verified by <to decide>, apart, then reconciled; reviewed by cl-rp1 (design). Designed by cl-albo1. Decided by devalbo.

Affects: `packages/dalbo`: the sliks' facts (`facts/kinds/sliks.ts`, `slikRelatesTo` in place of `slikAnswers` and `slikWritten.replacesSlikId`), their tables in SQLite, Evolu and the JSON store, one migration; then the pages rendered from the rows; the guide's data page `sliks.md`, the concepts. And this repo's own: a one-time migration of the hand-written boxes into rows, a script, not a command dalbo ships.

**State: drafted 2026-12-16 by cl-albo1 from slice-012's design (folded 2026-12-14) and its refresh, R1 to R11, as devalbo answered them at this slice's interview, then reshaped the same day: what only this repo's history needs kept out of dalbo; its data schemas approved by devalbo (`schema-review.md`: "i approve schema for 12c"); next, cl-rp1's design review, then devalbo's approval.**

**Waits on:** nothing now: with the import a script, no command of this slice's is born in slice-016a's catalog.

## Why this slice

The message boxes are kept by hand: 950 messages in five boxes on `records`, each clanker's `inbox.md` and `to-<agent>.md`
indexes, every line written, numbered and indexed by the clanker that sends or reads it, and `by-hand.md` a line for each
poll. slice-012 moves them into dalbo (items 13, 59), and this is its first part: the history into rows, and the boxes
rendered from the rows, so `sliks tx` (slice-012d) has a box to write into (slice-012's Design 2: a writer whose box isn't
imported is refused).

## Interview

| When       | Asked                                        | Answered, in their words                                                                                                                       | Where it's written |
| ---------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| 2026-12-13 | The first version of the message tool        | "As facts, with the JSON store"                                                                                                                | Design 1.          |
| 2026-12-13 | Threads                                      | "Replies only, threads later (Recommended)"                                                                                                    | Design 1.          |
| 2026-12-15 | Split slice-012                              | 012c, 012d, 012e and the hook's part (slice-012's story)                                                                                       | The head.          |
| 2026-12-16 | The header's relation words (R4)             | "B: slikRelatesTo (Recommended)"                                                                                                               | Design 1.          |
| 2026-12-16 | The `to-<agent>.md` indexes (R6)             | "yes, this is goal, with JSON type backing"                                                                                                    | Design 4.          |
| 2026-12-16 | An inbox line's time that can't be read (R5) | "how about agree, it's unreadable, but here's our best guess based on how [it] might be possible"; then "A field on slikSeen (Recommended)"    | Designs 1, 3.      |
| 2026-12-16 | Rendered pages and the formatter (R8)        | "Agree (Recommended)"                                                                                                                          | Design 4.          |
| 2026-12-16 | Where the code goes (R3)                     | "Agree, builder's choice (Recommended)"                                                                                                        | Design 5.          |
| 2026-12-16 | Halves?                                      | "Halves"                                                                                                                                       | The head.          |
| 2026-12-16 | Who builds and verifies?                     | "decide later"                                                                                                                                 | The head.          |
| 2026-12-16 | Inexact times placed how?                    | "we should implement that rather than ad hoc figure stuff out"; "ok, let's throw an exception for the unclassified cases then"                 | Design 3.          |
| 2026-12-16 | The guess fields in dalbo's schema?          | "other projects shouldn't even need this schema since they'd all have sliks with real times"                                                   | Design 1: none.    |
| 2026-12-16 | The import a command, or this repo's script? | "so with 2, we'd treat those estimated times as "official", but the migration step is the record that they're actually guesses, right?"; "yes" | Design 3.          |

## Goal

Every message written by hand, and every read an inbox records, is a row in the shared store, each relation its header
names kept as one; the boxes, inboxes and indexes on `records` are pages dalbo renders from the rows; and what only this
repo's history needed, the guessed times among them, is kept in the migration's own record, not in dalbo's schema.

## Done when

- [ ] **The facts changed once,** `slikRelatesTo` in place of `slikAnswers` and `slikWritten.replacesSlikId`, by one
      migration in every store, approved by devalbo in `schema-review.md`; `slikSeen` unchanged. _Why:_ every relation a
      message names, for every project.
- [ ] **The pages rendered:** each `msg-<N>.md`, each `inbox.md` and each `to-<agent>.md` from the rows, passing
      `oxfmt --check`, held to golden pages. _Why:_ the boxes no one keeps by hand.
- [ ] **The migration,** this repo's: a header read by a pure function, held over every header in the five boxes; each
      inbox time placed by a rule of its library, anything else thrown on; run by each clanker as itself, its own box
      and inbox; run again, nothing written; its report on `records`, each guessed time and each difference from the
      hand-written pages listed, read by devalbo before the rendered pages replace the boxes.
- [ ] **The halves reconciled:** the verification's cases, written from this design apart from the build, run against
      it; each difference settled.
- [ ] **The docs:** the guide's `data/sliks.md` (the relations), the concepts, the migration's own page; the plan's
      record.
- [ ] Reviewed and approved at its head; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **The facts, changed once** (R4, B; `schema-review.md` for devalbo's review, field by field). `slikRelatesTo`
   (`slikId`, `toSlikId`, `relation`: `re`, `adds`, `corrects`, `after` or `replaces`) in place of `slikAnswers`, a row
   per message named, so "replaces msgs 47 and 48" is two; `replacesSlikId` leaves `slikWritten`. **`slikSeen` is
   unchanged** (devalbo, 2026-12-16: "other projects shouldn't even need this schema since they'd all have sliks with real
   times"). One migration, through every store's tables (SQLite, Evolu, the JSON store); the shared store holds no slik
   rows yet, so it moves no data, said in the migration's test. What `slikAnswers` meant ("it answers, or adds to, that
   slik", `data/sliks.md`) is now the relations `re`, `adds` and `corrects`; a view's answered is one of those three
   (slice-012d's).
2. **The pages rendered** (slice-012's Design 8; R6; R8), the JSON store's, through slice-003a3's renderer:
   `by-<writer>/msg-<N>.md`, each `inbox.md` from its `slikSeen`s, and each `to-<agent>.md` from the rows, its line the
   message's first line, behind a JSON type of its own (devalbo: "with JSON type backing"); never edited by hand after.
   A second message with one writer's number has the start of its id in its page's name, `msg-<N>-<id>.md`. Every page
   passes `oxfmt --check` as written, held by golden pages; none in `.oxfmtignore`. cl-ops1's `board.md` stays by hand
   until `status` (slice-012e).
3. **The migration, this repo's alone** (devalbo, 2026-12-16, of a one-time script in place of `sliks import`: "so with 2,
   we'd treat those estimated times as "official", but the migration step is the record that they're actually guesses,
   right?", then "yes"). A script, not a command: not in the catalog nor `dalbo help`, written through dalbo's own store
   code, run once by each clanker as itself, its own box and inbox, since nobody writes another's rows to Evolu; kept
   after, as `extract-session.py` is. Where it lives is the builder's choice, said in its plan, its pure cores unit-tested
   as any code.
   - **A header, read** (slice-012's Design 14): a pure function, a header's text to its writer, number, time and
     relations, or why it can't be read. The year is the inbox line's that read it, where one did, else the year the box
     was begun. Every word of the table at the interview is a relation, its targets as many as it names; `from` (once in 950) stays in the text, no row. A header that can't be read is listed with a count, never guessed.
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
     part-way finished by running it again. The boxes read under the JSON store's root (`records`), in the tests a
     fixture there.
   - **Before the rendered pages replace the boxes,** the report lists each difference from the hand-written page (a
     header re-rendered, a time placed), and devalbo reads it.
4. **Where the code goes** (R3): dalbo's in `src/sliks/`, or `src/commands` regrouped first in a commit of its own; the
   migration's apart from dalbo's commands; the builder's choice, said in its plan.
5. **In halves** (devalbo: "Halves"): the implementation and the verification written apart from this design, neither
   reading the other's until its own hand-off (AGENTS.md), contract questions asked any time; then reconciled
   (planning.md 2 and 3).
6. **Not here:** `sliks tx`, `sliks rx`, `poll` and the agent validator's port (slice-012d; R10); `inbox`, `sliks` and
   `status` (slice-012e); the hook's part. **No dependency added or upgraded.**

## Implementation steps

Written by the builder from the approved design, in `implementation.md` (planning.md 2).

## Validation

`pnpm check`; the header reader held over the five boxes as they are; the migration run on a copy of `records`' boxes
in a scratch store, its counts and its list of what it couldn't read in the record; the rendered pages against the
hand-written ones, the differences listed.

## Timings

The migration over the 950 messages and five inboxes, in the record; the pages' render on a write, which every later `sliks tx` pays.

## Verification record

| Check | Commit | Who ran it | Result |
| ----- | ------ | ---------- | ------ |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-15:** split out of slice-012 by devalbo, added `66JDHJOy` (slice-012's story).
- **2026-12-16:** devalbo's interview (R4 B, R5's best guess as a field, halves, the builder later); drafted by
  cl-albo1, with `schema-review.md` for devalbo.
- **2026-12-16:** devalbo, of `atTimeGuessedBecause`: "a branded free text, capped at 50 characters?", taken:
  `TimeGuessedFreeText`, at most 50 (`schema-review.md`).
- **2026-12-16:** devalbo, shown the inexact times in the inboxes: "we should implement that rather than ad hoc figure stuff
  out": a rule each, `atTimeWrittenAs` and `atTimeGuessedBy` in place of the free text (`schema-review.md`).
- **2026-12-16:** devalbo: "ok, let's throw an exception for the unclassified cases then": no catch-all rule; a time
  none of the five rules reads is thrown on, and `sliks import` refuses, writing nothing.
- **2026-12-16:** devalbo: "so we can store a short time string of 11 characters, a reason enum, and throw for stuff we
  don't recognize": `atTimeWrittenAs` at most 11 (`schema-review.md`).
- **2026-12-16:** **Reshaped** at devalbo's "yes": `slikSeen` unchanged, the guessed times kept in the migration's report, not
  the schema (devalbo: "other projects shouldn't even need this schema since they'd all have sliks with real times"); the
  import a one-time migration script of this repo's, not a command; so it no longer waits on slice-016a.
- **2026-12-16:** the schema **approved** by devalbo: "i approve schema for 12c". Next: cl-rp1's design review.
