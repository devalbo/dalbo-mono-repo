# slice-033's verification: what shows any number of dalbos can use one store at once

**Its kind first:** a fix of two bugs, then maintenance. So the checks are of three things: each bug failing every time on
`main`, with no luck in it, and gone at the head; the new refusal and exit, case by case; and nothing else changed, since
Designs 1 to 3 rewrite how every command opens, holds and closes its store.

Template: verification, version 9, 2026-12-21T14:30Z.

Author: cl-rv1. Reviewer: cl-vk7.

From the plan at `bf46ff28` ("plan: approved" is `64dfd3aa`) and the contract on `records`,
`slices/slice-033/contract.md`, blob `10a38bba`, cases 1 to 18. Not from the implementation plan or its branch, which I
haven't read and won't before this plan's hand-off. **Said, so it can be judged:** before the halves were split, cl-vk7's
messages on the design (278, 280, 281) were taken into the contract, and I worked in the same `checks/` folder. I've read
its `hold-open.mjs`, `open-while-held.mjs` and, in part, `write-between-lists.mjs`, and the first lines of two more.

## The tests already in the area, read

Read at `bf46ff28`, whose tests are `main`'s at `f125945f`.

- **Replaced:** none as a file. Four lines pin words the contract changes, "another dalbo is making or migrating the store":
  `tests/unit/commands/factsCopyFill.test.ts`:98, `store/init.test.ts`:181 and :188, `store/judged.test.ts`:132. They're the
  builder's, with the words.
- **Extended:** `docs/dalbo/features/common.feature`, by a new file beside it (below), since what's added holds for every
  command, as that file's cases do.
- **Leveraged as they are:**
  - `tests/unit/facts/json/lockHeld.test.ts` and `layout/lock.test.ts`: the folder's lock, waited for, refused past the
    wait, let go by a killed holder. Case 3's core. They pass a wait as an argument, which becomes a `LockWait`.
  - `tests/unit/facts/parity/trio.test.ts` ("a lock held past the wait, nothing written"): a write through the trio. Not a
    list, which is what's new.
  - `common.feature`, ALL-14 to 14f, and `facts-copy.feature`, COPY-09: `STORE_PARITY` of a real gap, through every
    command. Case 7 from outside. They must pass unchanged: it's the "still said" half of bug 2.
  - `tests/property/txNumbers.test.ts`, TX-05: sends at once by several writers. The Done when has it pass on the trio
    without a rerun.
  - `tests/integration/jsonStoreBroken.test.ts`, J7: six commands at once on the JSON store, each done or `STORE_LOCKED`.
  - `tests/integration/commandsRecorded.test.ts`: a refused run's row, read back through `facts export`. Case 2's row is
    read the same way.
- **To read, each kept or changed:** the 17 files under `tests/integration`, `tests/helpers` and `tests/property` that call
  `close()` or make a `DatabaseSync`, `steps/steps.ts` and `heldStores.ts` among them. When `close` goes they stop
  compiling. Whose they are to change is question 5.

## What's new, and where it's tested

| What the design adds or changes                                                                 | Covered already, by          | Where it's best tested, and why                                                                      |
| ----------------------------------------------------------------------------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------- |
| An open waits its turn (Design 1; case 1)                                                       | none                         | Integration: another process holds the file, the binary run. SQLite's own wait is what's in question |
| SQLite held past the wait: `STORE_LOCKED`, at the look, the open and a write (Design 2; case 2) | none                         | Integration, a scenario each; the words and the seconds, the units'                                  |
| The folder's lock past the wait, said the same (case 3)                                         | the units above              | Integration, one scenario: the new words, through the binary                                         |
| The run's row reads `refused`, `STORE_LOCKED` (Design 2)                                        | the form, `commandsRecorded` | Integration: read back once the lock is let go                                                       |
| Evolu's list is fresh, for the same author and another (Design 4; case 4)                       | none                         | Integration: the cache is Evolu's own, so no fake shows it                                           |
| A new author's database is found by a store already open (case 5)                               | none                         | Integration for the real folder; seams for who's asked, and when                                     |
| An author's database is there whole or not at all; a folder left by a dead maker (Design 4)     | none                         | Integration: the folder as it's left, made by hand                                                   |
| Parity looks twice, takes `exclusive` only on a gap (Design 5; cases 6 to 9, 12)                | a gap said, ALL-14           | Seams: `ParityParts` faked, so the write lands between two lists every time                          |
| Several lists at once; a list as `exclusive` begins (cases 14, 16)                              | none                         | Seams, and one scenario through a plain read; property, for orders nobody lists                      |
| Each author opened once, tried again after a failure (case 15)                                  | none                         | Seams: `OtherAuthors` faked and counted                                                              |
| The third store fails to open: the first two closed in reverse (Design 3; case 10)              | none                         | Seams: parity's open over stores that keep the order they close in                                   |
| The body's error over the close's (case 11)                                                     | none                         | Unit, the builder's: no store a user has fails to close                                              |
| A crash exits 2, its stack on stderr (Design 6; case 13)                                        | none                         | Integration: it's the binary's exit                                                                  |
| SQLite held partway through a longer command (case 17)                                          | stops, `storeRebuildHeld`    | Integration, `facts migrate`; each other place, the units'                                           |
| Two commands at once by one author (case 18)                                                    | TX-05, in part               | Integration, a few pairs; more by hand                                                               |
| Evolu alone takes the folder's lock to write, in a pair none (Design 7, C1)                     | none                         | Integration: the lock held by another process, the binary run                                        |
| One way to open, hold and close (Designs 1 to 3)                                                | none                         | The lint and the typecheck, the builder's; searched at sign-off                                      |

## Holes in the existing tests

| What isn't held, and where                                                                        | What could go wrong unseen                                                                                                                                                         | Decided                                                              |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Two commands at once by one author on **Evolu alone**, today. No test has it (cl-rv1 msg 316, T8) | One is refused `STORE_WRITE_FAILED … database is locked`: 6 of 24 pairs on `main`. Nothing is lost in silence, but `STORE_LOCKED` isn't said, and the Goal says any number at once | In, by devalbo: it takes the folder's lock (C1): HELD-07, AT-ONCE-01 |

## Acceptance criteria

From the plan's "Done when":

- **Two commands at once never crash:** HELD-01, HELD-02, HELD-07, AT-ONCE-01, TX-05, and H1 by hand.
- **`STORE_PARITY` only of a real gap:** Evolu's cache, FRESH-01 and 02; an author's first write, FRESH-03; a write between
  two lists, P6, P14 and FRESH-05. A real gap still said: P7, and ALL-14 unchanged.
- **A lock past its wait says `STORE_LOCKED`:** HELD-03 to HELD-09, P9.
- **A crash exits 2:** CRASH-01 and 02.
- **One way to open, to hold, to close:** S1 and S2 at sign-off, searches; the lint rule seen to refuse a planted line.
- **No slower for one command alone:** the builder's timings, and mine beside them at sign-off, H2.
- **The docs:** read against the build at sign-off.
- **`pnpm check`, coverage 100%:** the reconciler's at the candidate.

## Unit coverage, and the kinds past it

The implementation brings `packages/dalbo`'s unit tests to 100% coverage of what it adds and changes. Theirs to show:
`isBusy` for 5 and 261 and not for others; `StoreLocked`'s words for each `held`, `10 s` and `0.2 s`; `bodyError` in every
command that tells a refusal by its class (case 11, both halves); `LockWait` reaching each thing that waits;
`TEST_DALBO_LOCK_WAIT_MS` refused when it isn't a whole number, and read under `TEST_DALBO_STORE_DIR` alone. Past them:

- **Integration:** a new feature, `docs/dalbo/features/store-held.feature`, through the real binary, on the sets each case
  names. Its steps go in `tests/integration/steps/storeHeld/`.
- **Seams** (`tests/seams/`): `storeParity.test.ts` over `ParityParts`, `otherAuthors.test.ts` over `OtherAuthors`.
- **Property:** P-ORDER, below.
- **Conformance, browser, repo:** none. No port gains a second implementation here.
- **e2e:** none. The objective, many at once, is AT-ONCE-01 and TX-05; a longer story would show no more.
- **Misbehaviour:** a making folder left behind, live and dead (FRESH-06, 07).
- **Things at once, and kills:** HELD-01, AT-ONCE-01. Each prints every side's output and exit when it fails. One kill, to
  leave SQLite's `-wal` and `-shm`, by the holder on itself once it has written.

**No check rests on luck but AT-ONCE-01 and FRESH-05,** which are named so. Where another process holds a lock, it says "held" before
the command starts, and lets go when told; no check waits a time and hopes.

## The locks, held (integration, `store-held.feature`)

The holder is a second process with its own connection. "Holds the file" is `locking_mode = EXCLUSIVE` and a write, with
nothing else open; "is writing" is `BEGIN IMMEDIATE`. The wait is `TEST_DALBO_LOCK_WAIT_MS`, 200, but in HELD-01 and 02.
On the sets with a SQLite store, but where it says.

- **HELD-01, an open waits its turn (case 1).** Another dalbo holds the file; `slices` is started; the hold is let go 2 s
  later; `slices` lists, exit 0. On `main` it crashes at once. A slow machine could only make it pass there, never fail here.
- **HELD-02, a write waits its turn (case 1).** The same, another dalbo writing, `slice add` started: added, once.
- **HELD-03, held at the open (case 2).** `slices`, then `slice add`: `STORE_LOCKED`, the contract's two lines, `0.2 s`, exit 2,
  nothing on stderr; `nothing was written`.
- **HELD-04, held at a write (case 2).** Another dalbo is writing: `slice add` refused the same, nothing written in any
  store of the set, no pages; `slices` still answers, exit 0.
- **HELD-05, held at the look (case 2).** A dalbo was killed with the store open, then another holds the file: `slices`,
  `STORE_LOCKED`, never `STORE_UNREADABLE`. That state is what holds the look off (my T9, `look-while-held.ts`).
- **HELD-06, the run's row.** After HELD-04's refusal and the lock let go, the author's next write: the refused run's row
  reads `refused`, `STORE_LOCKED`, read back through `facts export`.
- **HELD-07, the folder's lock (cases 3 and 18, C1).** On Evolu alone, the JSON store and the trio: `slice add` refused with the same words, nothing
  written; `slices` still lists, exit 0. On Evolu alone, held and let go 2 s later, `slice add` is added, once. **On the pair, `slice add` is added
  with the lock still held:** Evolu takes none of its own there. On `main`, Evolu alone adds it without waiting (`folder-held.mjs`), so this
  holds case 18 there with no luck.
- **HELD-08, partway (case 17, C16).** SQLite's store a migration behind, a slice in it, the file held: `facts migrate` is `STORE_LOCKED`, exit 2, no
  backup named, the store as it was; let go, the same command brings it up, and the slice is listed. On `main` it's `MIGRATE_FAILED` after 10 s
  (`migrate-behind-while-held.mjs`).
- **HELD-09, the refusal's one place (case 2).** The file held as in HELD-03: `poll --self`, and on the pair and the trio `facts copy`: the same words
  and exit.

## Fresh, and whole (integration, `store-held.feature`)

A store held open is one opened in the test's process, listed once, and listed again after the binary has written and ended.

- **FRESH-01 and 02 (case 4),** on Evolu and the trio: the write by another known author, then by the same one. The new row
  is listed, outside `exclusive`; then again with the second list inside it.
- **FRESH-03 (case 5):** the write by an author with no database yet. The row is listed.
- **FRESH-04 (case 5):** that author's making folder there, half made, its maker alive. `slices` by another author gives the rows
  without it, exit 0; the folder is byte for byte as it was; no file of that author's is in the Evolu folder.
- **FRESH-05 (case 14),** on the trio: `sliks`, a plain read listing five kinds at once, while messages are sent. Each run
  is exit 0. **By chance,** since nothing makes a message land between two lists: it shows the wiring; P14 holds the law.
- **FRESH-06a and 06b (C2):** a making folder whose maker is gone is cleared by that author's next command, which works: when the author has no database
  yet, and when there's one already, since a maker can be killed after its link.
- **FRESH-07:** one whose maker is still running is left, and that author's command works beside it. The maker is a process of
  the test's own.
- **SECRET-01 (C3):** a new author's first command is held between making its own secret's file and writing it, wherever under the Evolu store's folder that is; a
  second by the same author is run to its end, then the first let go. Both exit 0, both messages kept. Held by a preload in the test's own process, as
  `poll.feature`'s stand-in is, on the first file whose name has that author's `.secret`; if nothing is held, the check fails and says so.
  `group.secret` is made the same way: the units'.
- **SECRET-02 (C17):** an author's secret left empty by an older dalbo: that author's command is an error naming the file, exit 2, and the file is as it was.
- **BACKUP-01 (C9):** a making folder there, its maker running, and an Evolu store a migration behind: `facts migrate`'s backup holds the authors'
  databases and no `making-*`, and the making folder is as it was.
- **FRESH-08 (contract's answer 4):** an empty file left by an older dalbo is completed by its author's next command, with no error.

## Together, by one author (integration)

- **AT-ONCE-01 (case 18), by chance and named so:** on Evolu alone and on the trio, three pairs of `sliks tx` started together, by an author with a
  database, and three by one with none: each exit 0, both messages kept, one database file for the author, no making folder
  left. On `main` it crashed once in 24 pairs, so its passing alone shows little; HELD-01, 02 and 07, and FRESH-07, are what
  hold it.

## A crash (integration)

- **CRASH-01 (case 13),** the SQLite set: a kind's table dropped from the store, then `slices`: the error and its stack on
  stderr, nothing on stdout, exit 2.
- **CRASH-02:** the same with `poll --self --exit-code`: exit 2, never 1.

## Parity's looks (seams, `storeParity.test.ts`)

`devParityStore` over stores in memory, on the pair and the trio, each list and each taking of `exclusive` counted.

A row lands as a write does: in every store before `exclusive` is given to anyone, never while it's held (C14).

- **P6:** a row landing between the first two stores' lists: given, after one taking.
- **P7:** a row truly missing: `StoreParityError` naming it, each store listed twice; inside `exclusive`, once.
- **P8:** no gap: `exclusive` never taken.
- **P9:** a gap, and an `exclusive` that throws `StoreLocked`: that, not the parity error.
- **P10 (case 10):** parity's open, over a fake of the ports it opens by, Evolu's own among them, the third store refusing: the first two closed, last opened first, its error given.
- **P12:** the JSON store opened with a hold, a gap: the row given, the lock taken no second time, the clock never asked to
  sleep.
- **P14:** three kinds listed at once, each with a passing gap: all three given. And two with one truly missing: that one
  throws, the other is given.
- **P16:** a list begun before a command's `exclusive`, meeting a gap while the body runs: it's given after the body ends. A
  body that lists isn't kept waiting by it. Each finishes, by a limit on turns, not on time.

## The other authors (seams, `otherAuthors.test.ts`)

- **O1:** an author there only at the second look: opened then, its rows in that list.
- **O2 (case 15):** two lists at once both finding it: opened once, closed once with the store.
- **O3 (case 15):** the open fails, the list says so; the next list tries again, and gives the rows.

That `now()` leaves the runner out is the port's, so it isn't asked over a fake (C15): the builder's unit test, on a real folder.

## Whatever the order (property)

- **P-ORDER,** by seed: up to five lists, some inside one `exclusive`, over stores in memory whose rows land at any point between any two lists
  begun outside it, some never landing. **No row is partway in while `exclusive` is held** (C14): one begun is in every store before it's given, and
  the next waits. A list is given if its rows had landed everywhere by its last look; it says `STORE_PARITY` only of a kind with a row truly
  missing; and every list ends. In `tests/property/`.

## The step sentences

Each new; the words and meanings, for the contract:

- `Given dalbo waits 200 ms for a lock`: every command after it runs with `TEST_DALBO_LOCK_WAIT_MS=200`.
- `Given another dalbo holds SQLite's file`: a second process holds it so nobody else can open it, until let go.
- `Given another dalbo is writing to SQLite`: a second process holds the write lock; others can read.
- `Given another dalbo holds the store's folder`: a second process holds `dalbo-store.lock`.
- `Given a dalbo was killed with SQLite open`: its `-wal` and `-shm` are left beside the file.
- `When the other dalbo lets go`: whichever of those is held is let go, and its process has ended.
- `When I run "<command>" and the other dalbo lets go 2 s later`: the command started while it's held.
- `Given <agent> has the store open, and has listed its slices`: opened in the test's process, and kept.
- `Then <agent>'s open store lists <slice>`: listed again in that same store.
- `Given <agent>'s database is being made by a dalbo still running` / `by a dalbo that's gone`: the making folder, half made.
- `Given <agent>'s secret was left empty by an older dalbo`: the file there, nothing in it.
- `Given SQLite's store is a migration behind, holding <slice>`: made with every migration but the last, set up by `init`.
- `Given SQLite has lost its <kind> table`: dropped by hand, as nothing expects.
- `When these are run at once:`: a table of commands started together; each exit and output kept.

## By hand, once

- **H1, many at once:** `two-sends-one-author.mjs` and `two-sends-at-once.mjs` at the head, 24 pairs and 40, on the trio and on Evolu alone, and
  24 on Evolu alone with a relay running, since Evolu writes what a sync brings when dalbo's lock isn't held: none fails. Recorded in the sign-off, as chance.
- **H2, timings:** `slices` and `poll`, `main` and the head, three runs each, on a store of a few hundred messages by five
  authors, beside the builder's.
- **H3, each fault planted** in the build at sign-off, one at a time: the wait set after WAL; `cache: false` gone; the second
  look with no turn; `exclusive`'s flag read as the list ends; a live maker's folder cleared; Evolu alone's lock gone; one taken by Evolu in a pair; the crash's exit 1. Each is
  caught by a check above, or it's a finding.
- **S1, one way to open:** no `DatabaseSync` made in `src/` but in `sqliteFile.ts`; the lint refuses one planted elsewhere.
- **S2, one way to hold and close:** `BEGIN` in the three files alone; no `close`, `end` or `using()` helper of a store left.

## What it changes that it didn't say

To be read at sign-off against the plan's Affects. What I'd look for, from the design:

- `STORE_LOCKED`'s words change for `init`, `import`, `copy` and `migrate` too. Anyone matching "making or migrating" is touched.
- A read can now wait up to ten seconds, on a gap. The poll hook runs reads: how long it waits is worth a look.
- A crash's exit goes from 1 to 2 for every command, scripts that read 1 included.
- A new folder can be seen under the Evolu store's while an author's database is made; a backup taken then would hold it.

## What "done" means

- Every check above built, passing on the head handed off; each seen failing without the feature, for its own reason,
  and on a planted fault.
- **HELD-02, and HELD-07's pair, pass on `main`,** so neither can be seen failing without the feature: a write there waits ten seconds already, and a pair
  takes no folder's lock. They hold what mustn't change, and are seen failing on a planted fault alone.
- **Each check of the bugs seen failing on `main` every time,** ten runs of ten: HELD-01, 03, 08, HELD-07 on Evolu alone, FRESH-01 to 03, SECRET-01,
  P6, P14.
- **My checks tried on a stand-in I write from the contract, before the hand-off,** where one can be small: the seams' and
  the property's (my retro note on slice-012).
- ALL-14 to 14f, COPY-09, J7 and TX-05 pass with no change to what they say.
- Nothing regressed: the reconciler's `pnpm check` at the reconciled head.
- The sign-off in `slices/slice-033/reviews/sign-off/by-cl-rv1.md`, naming each run.

## Questions on the contract, answered

By cl-albo1 at the reconciliation (msg 714; the contract's C1 to C12, blob `201d6aed`):

1. **Case 18's stores:** every one. devalbo, of Evolu alone: "no, we should add the lock and get this working clean/reliably for messaging".
2. **The making folder:** `making-<author>-<pid>-<unique>` in the Evolu store's folder (C2).
3. **The run's row:** kept pending, written with that author's next write (C6).
4. **The step sentences:** the contract's, as written (C12).
5. **What calls `close`:** cl-vk7's to change, my steps included (C11).
6. **`factsOver`:** takes one object, `FactsGiven` (C4).

## What went differently from the plan, and why

As of the hand-off, 2026-12-22:

- **P-ORDER found a hole in the contract's flag, at its seed 7.** A list begun by something else while a command's body runs reads the flag as up, so its
  one look is taken as final; but it can still be listing after that body ends, when a row may land between two stores' lists: a false `STORE_PARITY`.
  "It's sound, since the lock is held while the flag is up" isn't so for that list. On the stand-in, one look taken as final only if the body it
  began in is still running as the look ends, and a second look otherwise, passes all 300 seeds. Not known to happen in dalbo: two places in `signing.ts`
  call `exclusive`, and each command has one body. Asked of cl-albo1 (msg 321); till it's answered, P-ORDER holds what the cases say, not the flag's words.
- **The stand-in went further than the seams' and the property's:** one crude enough to throw away, for the scenarios too, since a check only ever seen
  failing may be one that can't pass. It found two of mine wrong: HELD-08's slice was under another repo's id, so it could never have been listed; and
  FRESH-01's other author had no database when the store was opened, so it was FRESH-03 again. Both put right, and all 59 pass on it.
- **P12 doesn't ask that the clock never sleeps:** it counts the lock's tries, one, which a second taking would make two.
- **`nothing was written` isn't asked in HELD-03,** since it opens the store that's held: the slices are listed once it's let go. HELD-06 reads the kept row by
  the step that's there, not `facts export`.
- **HELD-07 is three scenarios** (refused, let go, the pair), HELD-03, 09, FRESH-02 and AT-ONCE-01 two or three each, by a letter.
- **P14 was weak:** it passed with a second look that takes no turn. The fake's lock now refuses a store asked for it twice at once, as SQLite's `BEGIN` does.
- **Sentences the plan didn't list,** for the contract: `it says the error and its stack on stderr`; `<agent>'s open store lists <slice>, every other writer held
  off`; `the making folder is as it was`, and `is gone`; `<agent> has no database`, and `has one database, and no making folder is left`; `an older dalbo left
  <agent>'s database empty`; `<agent>'s secret is still empty`; `Evolu's store is a migration behind`; `the backup holds <agent>'s database, and no making
  folder`; `<agent> sends "<one>", and "<two>" while the first is making its secret`; `each of them exits 0`.

## Amendments

1. **2026-12-22, from the reconciliation** (M2, G1, G2): FRESH-06 split in two; BACKUP-01 and SECRET-01 added; the questions answered above.
   SECRET-01's fault was seen first on `main`, 3 of 3 (`slices/slice-033/checks/secret-half-made.mjs`).
2. **2026-12-22, from devalbo's amendment of C1, cl-vk7's review (msgs 284, 285) and C13 to C17** (blob `0522e308`): Evolu alone in HELD-07, AT-ONCE-01 and H1, one
   run with a relay; HELD-08 on a store a migration behind; P-ORDER's rows never partway in under `exclusive`; O4 dropped; SECRET-01 held wherever the secret is
   written; HELD-09 and SECRET-02 added; what passes on `main`, and what's chance, said.
3. **2026-12-22, from C20 and case 19** (cl-albo1 msg 734): **B1** and **B2**, `tests/seams/boxesFirst.test.ts`, on the trio, for each read that takes no lock (`sliks`,
   `inbox --unread`, `status`, `sliks owed`, `sliks receipts`). Another's message is sent whole just before, or just after, each look the read makes at the boxes'
   files or the messages' rows, every moment in turn. B1: exit 0. B2: a file truly with no row is refused still, and is the one named. On today's code
   both fail, "after rows". `poll`, `sliks rx` and `sliks tx` look inside `exclusive`, where nobody else's send can land, so they aren't asked. Seen passing on a
   stand-in that lists the files first.
4. **2026-12-22, from C21 and case 20** (cl-albo1 msg 737, answering P-ORDER's seed 7): **P17**, `storeParity.test.ts`, on the pair and the trio: a list begun by something else in a
   command's body, which ends before the look does, with no other body running then, and with another: it looks again, and the row is given. P-ORDER has none, one or two
   bodies, one after the other. Planted: the flag as it was, caught by both; any body taken for the same one, caught by P17 alone, never by P-ORDER's 300
   seeds.
5. **2026-12-22, from software principle 14** (cl-albo1 msg 742): **a seed of P-ORDER didn't give the same order twice,** six orders in six runs, since the fake worked each row's id out on a thread, as dalbo does. It's
   worked out at once now, and six runs gave one order. No false failure was seen, with every core busy. The checks here still count turns of the event loop, as the bound past which a look is waiting on
   itself, and as P-ORDER's seeded schedule; nothing in them is on a thread or a timer, so a busy machine can't change what they say.
6. **2026-12-22, from C24, C26 and case 21** (cl-albo1 msgs 745 and 751): `freshSteps.ts` gives `factsOver` its clock, and **HELD-10**, a write while another process has SQLite's file open and holds no lock, on SQLite and on the pair. My
   first holder only read, and HELD-10 passed on the faulty build: a store is looked at the way that brought the fault on only with something in its `-wal`. The holder writes first now, and the step checks its own `-wal`. Run on both builds, each merged with these checks
   in a throwaway clone: it fails at `b9e744b5`, "attempt to write a readonly database", and passes at `9bba6d60`.
