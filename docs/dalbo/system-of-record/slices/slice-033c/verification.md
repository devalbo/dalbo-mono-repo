# slice-033c's verification: what shows it holds as the design says

**Its kind: a feature,** checked case by case: who's kept waiting, and what two commands that meet decide, keep and show.

Template: verification, version 11, 2026-12-23T02:20Z.

Author: cl-vk7. Reviewer: cl-rv1, who builds it.

From `plan-draft.md` alone, as approved at `866336741219d9bbb551c13d45c7eb643e93a9b4`, and its three contracts, `Before`'s field being `is` since (cl-albo1/1688). Nothing of the build is in it. cl-rv1/733 and 736 were read whole before this was written, a poll showing them so, and nothing here is from either.

**Where it stands, 2026-12-27:** all 38 are built, on the head the halves met at, `dbaac68179c2048f89469096966c7739e4eba6fd`. cl-rp1's review (742) asked for six more, and those are in the next section but one.

- **V1 to V14, V16 to V18 and V30 to V33** are in `packages/store-tests/tests/integration/read-then-write/`, tried over a stand-in of the two calls, not over the real ones. V30 to V33's faults were planted in today's combined store.
- **V19, V20 and V22 to V25** are in `packages/store-json/tests/unit/pagesAfter/`, tried on today's code, which has none of Design 13a: nine of their cases fail there, for want of it, and their faults are still to be planted, on the real build.
- **V29:** a migration killed after each of its file operations is `migrated.test.ts` there. Its next write is of another page, so only a file saying `every` puts the first right; both its cases fail on today's code, for want of 13a. It holds `rewriteJson` to leaving that file, not its caller. That a copy ends with its pages is IMPORT-R9e, a scenario with no new step, which fails where a copy leaves them out; that an import does was IMPORT-05's already.
- **V21, and V15 and V27 by real dalbos at once,** are in `packages/dalbo/tests/integration/pairs/`, `atOnce.test.ts` and `movesAtOnce.test.ts`: eight cases. They pass on today's code, as they should after. Seven fail where the lock is given to whoever asks. The eighth, an import while five add slices, passes there: it catches an import whose pages aren't written, and not the lock.
- **V15's meetings** are in `packages/dalbo/tests/unit/commands/starting/metAtLock.test.ts`: two moves, two starts, two messages, two labels and two set-ups, the second run whole each time the first asks for the lock. They pass on today's code. With what's decided put before the lock, the first four fail; a set-up looks under the lock already, so its case only guards that.
- **V34 and V35** are in `pollsAtOnce.test.ts` beside it, the same way: three polls at once, and messages sent while polls run.
- **V36 and V38** are scenarios, POLL-20 to POLL-23 in `poll.feature`, on the three stores together: there another dalbo writing to SQLite keeps a poll from marking and not from reading. No step is new. On today's code POLL-20, 22 and 23 fail, for want of Designs 9 and 10, and POLL-21 passes, as it should after.
- **V28** is a scenario, CHECK-24 in `records-checkpoint.feature`, with no new step. It passes on today's code, whose checkpoint renders every page first, and fails where it stages before that.
- **V37** is `packages/dalbo/tests/unit/sliks/poll/lookStart.test.ts`, for `poll`, `sliks receipts` and `slices --changed`. On today's code six of its nine fail, a row told twice; with Design 7's rule patched in, all pass, and its two likely mistakes are each caught. That a look waits for a write under way is held by the two calls' own cases, not here.
- **V26** is cl-rv1's, in `packages/store-json/tests/unit/pages/pagesLeft.test.ts`: the pages' lock asked for with the store's in hand, by a hold of its own and by one it was given. I wrote none beside it: with the lock's own look taken out, it fails.
- **V21 doesn't count how often a page is written.** "Are worked out once for ten that wrote while another had the pages' lock", in the build's own unit tests, does.

**V20 says less than its row:** where the second write ends before its pages are written, a page may be behind for a moment, and then a file in `pages-to-write/` says so. So it holds that no page is behind with nothing saying so, and that every one is right after the next write.

## What cl-rp1's review added

Each by its number in msg 742, on the joined head.

1. **A look that lets the lock go before it reads.** V1 and V11 are run with each beginning, so another dalbo writes while a look that waited is reading.
2. **A poll's marks, met by a step.** In `metAtLock.test.ts`: a poll met by a `sliks tx`, and by another poll, each time it asks for the lock. A message is marked where that poll showed it, once, and else the next poll shows it. The clock there moves on at each look, or two marks would be one row.
3. **A row's time, where it had to wait.** Another dalbo writes while the first waits for the lock, and the first's row has the later time.
4. **`sliks receipts` and `slices --changed` wait too:** REC-05 and CHG-04, each refused `STORE_LOCKED` while another has the folder. No step is new.
5. **A store brought up to date between the reading and the lock** is refused, and nothing is written: `stopped.test.ts` in `packages/store-tests`.
6. **A write stopped half appended, looked at with no lock,** at each place and with each beginning: both its rows or neither. Its two rows are of two slices, so of two logs; in one log, no stop leaves half of it.
7. **A run on its way from the pending file** has no row. V11 holds that what comes first is read before the rows; that the pending runs are what the three looks read first was read in the code (`poll.ts`, `receiptsCli.ts`, `changedCli.ts`), and no test holds it.
8. **V23 is tried with each lock,** the pages' and the store's.
9. **The words are read:** that the write was kept, and not to run it again; and that every page is said before the first is written.
10. **V16 and V17 for Evolu by itself** are the build's, in `store-evolu/tests/unit/readings.test.ts`: a row gone gives the kind whole, and one written to at every look is read under the lock, once.

**And from msg 744, #1: a stopped write met by a command that names several kinds.** Another's write is stopped at each of its file operations, between a command's reading and its lock; the command names three kinds, and then writes. Each row is in its log once. It fails on `dbaac681`, where three kinds asked for at once each replayed the journal: seven lines for three rows. No case of mine had named more than one kind where it decides.

**And V29's caller:** the build leaves `every` in the migration's rewriter, so `migrated.test.ts` goes through that.

## The tests already in the area, read

- **Leveraged as they are:**
  - `facts/shared-test/shared-store/`, `factStoreContract.ts`, `holding.ts` and `writes.ts`: a write all or none, a body holding others off, a list beside a write. They hold the lock beneath the two calls.
  - `store-json/tests/unit/jsonStoreRead.test.ts`: a torn line, a journal replayed as a store opens, the lock refused past its wait.
  - `store-json/tests/unit/pages/pagesShared.test.ts`: a render's turns, and a write between two. They go on holding, with one lock more.
  - `features/store-held.feature`: the locks as a person meets them; that a read isn't refused while the folder's lock is held is Design 2's, for the commands that only read.
  - `features/usage.feature`: which lock a write took, by store.
- **Extended:**
  - `features/records-checkpoint.feature`: what was left to be paged is in the commit (V28).
  - `facts/shared-test/shared-store/otherProcess.ts`: `forked`, the one place another dalbo is started, is shared with this slice's own.
- **Replaced, by the builder:** in `pagesWritten.test.ts` and `jsonStoreStops.test.ts`, the pages named stale before the facts; in `storeParity.test.ts`, P7 inside `exclusive`. The hand-off names each, and what has its place; V19 to V21 are what I'd look for.
- **Read, and nothing of this slice in them:** `jsonStoreBroken`, `jsonStoreHeld` and `jsonPages`' integration tests, `lockTold`, `parityLooks`.

## What's new, and where it's tested

| What the design adds or changes                       | Covered already, by           | Where it's best tested, and why                                                                       |
| ----------------------------------------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------- |
| Read with no lock, decide again under it (2, 4, 5)    | none                          | integration, in `store-tests`: it's a promise of every kind of store, met by a second process         |
| One moment's rows, all kinds together (2, 3)          | none; the lock hid it         | the same; a reader beside a writer                                                                    |
| A row undone since it was read (3, `Since`)           | none                          | the same, by each store's own way to undo                                                             |
| A stopped write's journal replayed first (4)          | at an open, not under a hold  | unit-like, over the JSON store's in-memory files, stopped at each operation                           |
| A row's time under the lock (6)                       | none                          | the first                                                                                             |
| A look that waits, and what it tells (7)              | none; it's a hole today       | the wait in the first; what's told, once, in the next look and in no other: scenarios                 |
| `poll` marks what it showed, and no more (8)          | none                          | the real command, met at a step                                                                       |
| Shown, and then refused (9)                           | none                          | a scenario: its words, 2, and the next poll                                                           |
| Nothing to write, no lock (10)                        | none                          | the first, and a scenario for `poll --check`                                                          |
| The combined store's second look (11)                 | its first look, `storeParity` | integration, `dalbo/tests/integration/pairs`: a store given to it can be stopped between two steps    |
| Pages after the hold, under a lock of their own (13a) | pages under the hold          | over in-memory files, where each step can be stopped or failed; then the real binary, for how it ends |
| Ten at once on a full store (15)                      | none, on a handful of rows    | STRESS-06, the builder's                                                                              |

## Holes in the existing tests

None found that this slice doesn't close. One is worth its line: nothing today tries two whole commands meeting between one's reading and its write, for any command, since the lock was thought to be all of it. V15 does, for each that writes.

## The checks

Each names its section and the fault it's to catch. **Where** is `S` for `packages/store-tests`, `J` for the JSON store over in-memory files, `P` for `packages/dalbo`'s integration tests, `F` for a scenario.

### The two calls, on each kind of store by itself and on the four kept together

Built: `packages/store-tests/tests/integration/read-then-write/`. The other side is always another process, met at a step and never after a time.

| No  | What's shown                                                                        | Section | The fault                                      | Where |
| --- | ----------------------------------------------------------------------------------- | ------- | ---------------------------------------------- | ----- |
| V1  | A row another wrote once it had read is what it decides by                          | 2, 4    | decided by the first reading                   | S     |
| V2  | So is one with an old date, as an import's                                          | 4       | what's new asked by time                       | S     |
| V3  | Twenty numbers, two dalbos at once, none twice                                      | 2       | no lock                                        | S     |
| V4  | Another's write is held off while it decides, and let in after                      | 2       | no lock                                        | S     |
| V5  | A row's time is taken once it has the lock                                          | 6       | the time taken before                          | S     |
| V6  | What it wrote is given back, and is there                                           | 5       | nothing kept, or none told                     | S     |
| V7  | One that only reads is done while another holds                                     | 2       | a read that waits                              | S     |
| V8  | So is one that finds nothing to write                                               | 10      | the lock taken all the same                    | S     |
| V9  | One that tells what's new waits for the write, has it, and past its wait is refused | 7       | no wait                                        | S     |
| V10 | A write of two kinds is read both or neither, over fifty writes beside a reader     | 2, 3    | each kind read at a moment of its own          | S     |
| V11 | What has to come first is read before the rows                                      | 2       | the rows first                                 | S     |
| V12 | Deciding on nothing keeps nothing, and says none was written, not nought            | 5       | `written: 0`                                   | S     |
| V13 | Deciding that throws keeps nothing, and the next has the store                      | 5       | the lock not let go                            | S     |
| V14 | A write the store refuses partway keeps none of it, and the next has the store      | 5       | half a write kept                              | S     |
| V16 | A row read, then undone, with none come since: it isn't decided by                  | 3       | `whole` taken for `added`                      | S     |
| V17 | A write at every reading: it's read under the lock, and nothing is missed           | 3       | settled by the third reading, whatever it says | S     |

A kind a command didn't name doesn't compile: a case of types, with V11.

### A stopped write, and the pages

| No  | What's shown                                                                                                                                                                                         | Section | The fault                                                   | Where |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ----------------------------------------------------------- | ----- |
| V18 | A write stopped after each of its file operations: the next one, by a dalbo that was open already, decides by all of it or by none, and its number is given once                                     | 4       | the journal not replayed under the hold                     | J     |
| V19 | After each such stop, one more write leaves every page as the rows make it, and nothing in `pages-to-write/`                                                                                         | 13a     | the file written after the facts; one never taken away      | J     |
| V20 | Two writes touching one page, met at each step of the second part: the page is as both make it                                                                                                       | 13a     | the logs read before the pages' lock                        | J     |
| V21 | Ten writes at once: every page right, no page written more than a few times, each command ended after its own was there                                                                              | 13a     | each works out its own                                      | J     |
| V22 | A write undone while another waits to page it is on no page                                                                                                                                          | 13a     | the logs read with a write under way                        | J     |
| V23 | Once the facts are kept, each thing that can fail, either lock past the wait, the store moved on, the logs not read: the write ends as it would have, one line, its file there, and the next does it | 13a     | the command refused                                         | J     |
| V24 | A page that can't be worked out, and one that can't be written: named, and every other one written                                                                                                   | 13a     | the first stops the rest                                    | J     |
| V25 | A left file half written, one of another shape, and a `.part`: every page rendered for the first two, said before it begins, the file gone; the `.part` taken away                                   | 13a     | passed over; left for good                                  | J     |
| V26 | The pages' lock asked for with the store's in hand is thrown                                                                                                                                         | 13a     | the two waiting for each other                              | J     |
| V27 | Writes beside `pages render`, `records checkpoint` and `facts import`: all end, and every page is right after                                                                                        | 13a     | the locks in another order                                  | P     |
| V28 | A checkpoint begun between a write's facts and its pages has both in its commit                                                                                                                      | 13a     | staged before what was left is written                      | F     |
| V29 | `facts copy` and `facts import` end with their pages there; a migration killed after its rows has them after the next write                                                                          | 13a     | a write under a given hold, never paged; ids from before it | P     |

### The combined store alone

| No  | What's shown                                                                                          | Section | The fault                               | Where |
| --- | ----------------------------------------------------------------------------------------------------- | ------- | --------------------------------------- | ----- |
| V30 | A look between the JSON store's write and Evolu's refusal of it: no gap said, and the row isn't shown | 11      | an undone write said as a gap, or shown | P     |
| V31 | A gap that's there, a failed commit's, is said, at the first look or after                            | 11      | taken for an undone write               | P     |
| V32 | A row that comes in the store that lacked it, under another author, is still a gap                    | 11      | matched by id alone                     | P     |
| V33 | Under the lock, SQLite and the JSON store differ: `STORE_PARITY`, nothing written                     | 11      | one store asked                         | P     |

### The commands

| No  | What's shown                                                                                                                                                                                                                 | Section | The fault                          | Where |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ---------------------------------- | ----- |
| V15 | Two of each that writes, the second whole between the first's reading and its write: two `slice set`, the first's move not allowed any more; two labels the same; two `slice start`; two `init`; two `sliks tx`, two numbers | 2       | decided by the first reading       | P     |
| V34 | A message sent once a poll has read: not shown, not marked, and in the next poll                                                                                                                                             | 8       | every unseen message marked        | P     |
| V35 | Two polls by one agent at once: each message marked once                                                                                                                                                                     | 8       | marked twice                       | P     |
| V36 | A poll that has shown and can't have the lock: the words of Design 9, 2, none marked; the next shows them again, and tells its receipts from the poll before                                                                 | 9       | ends 0; the run kept as done       | F     |
| V37 | A label being written as a poll begins is told by that one, or the next, and by one alone; one at a look's own start, to the millisecond, by the next                                                                        | 7       | told twice, or never               | P     |
| V38 | `poll --check` and a poll with nothing new take no lock to write, by `usage --locks`                                                                                                                                         | 10      | the lock held for its whole length | F     |

## Acceptance criteria

| Done when                                             | Shown by                                     |
| ----------------------------------------------------- | -------------------------------------------- |
| `poll` reads and prints without the lock              | V7 to V9, V38                                |
| One that arrives in between isn't marked, nor in part | V10, V34, V35                                |
| Sending and labelling hold it only while they write   | V1, V3, V4, V15; how long, by STRESS-06      |
| Ten at once, 20 tries, under 8 s in sum               | STRESS-06, the builder's; read and run by me |
| A command that wrote ends with its pages written      | V19 to V29                                   |
| What the lock was for still holds                     | V3, V5, V15, V18                             |
| Nothing a poll tells is lost between two              | V9, V36, V37                                 |
| A real gap is said, a write undone never              | V16, V30 to V33                              |
| A kind that's forgotten doesn't compile               | the case of types                            |
| The docs, in the same commits                         | read in the review, not by a test            |

## Unit coverage, and the kinds past it

The implementation brings each package's unit tests to 100% of what it adds and changes. Past them:

- **Integration:** V1 to V17, V27, V29 to V35 and V37.
- **Property:** none of its own. The orders two commands can meet in are few, and each is met by a step; V18 to V20 go through every one.
- **e2e:** none. No objective takes several of these commands that a scenario here doesn't have.
- **Things at once, and kills:** V3, V10, V21, V27 and V35 are of two or more at once, each naming what every side said where it fails. V18 to V20 and V29 stop at each operation, never after a time.
- **Conformance, browser, repo, misbehaviour:** none; the calls add no Node to the core, which the lint's fences hold.

## By hand, once

- `usage --locks` and `poll` from start to end, before and after, on a copy of the shared store, as the plan's Timings has it: the builder's.
- STRESS-06 on the joined head, by me, once. **It failed,** below.

## Holes my own faults found

Each fault was planted in the real build, and three weren't caught by what I had. Each has a case now.

- **V14, half a write kept.** SQLite's own transaction undoes whatever a hold wrote, and the other stores were refused by a folder that takes nothing at all, so no half was ever there. The new case, in `stopped.test.ts` in `packages/store-tests`, is on the JSON store by itself, with one of the write's two logs refused.
- **V17, a look that doesn't settle.** What a command decides by is asked for again under its lock, which hid a reading that hadn't settled. A look has no lock of its own, so the new case, beside that one, is a look with a write landing after each of its readings. It landed before each at first, and then the reading always had it.
- **V20, the logs read before the pages' lock.** Two writes met at every step end right all the same: whoever reads after another's facts takes that one's file away with its own, and the other then finds it gone. So only the order shows it, and `leftToPage.test.ts` in `packages/store-json` holds it.

## What it changes that it didn't say

Read on the joined head: each line that prints or refuses, before and after, and each command that writes, whole. Two things a person could notice that the plan doesn't say. Neither is a fault.

- **A command that's refused by the rows is refused at once.** `label` with a word that isn't a label, or `slice set` of a slice that isn't there, had to have the lock first, and could be refused `STORE_LOCKED` in place of its own reason. Now it never asks for it.
- **`slice start` can be refused `ONTO_INVALID` in new words,** "starts on … now, and it was … as this start began", with "run it again", where the branch it starts on changed while it ran.

The rest is as the plan says: Design 9's words, the two looks that can be refused `STORE_LOCKED`, the page's words that it was kept, and the line before every page is rendered.

## The faults planted on the real build

One at a time, by script, each put back after; the right code first. Each of these is caught.

- **Before the two mends,** at `dbaac681` with my checks: V1 to V8, V10 to V12, V15, V16, V18, V19 (left after the facts), V26, V29 and V34 to V38.
- **On them,** at `bc832b17` with my checks: V9, V14, V17, V19 (never taken away), V20, V22 to V25, V30, V31 and V33, and the mends' own.
- **On the joined code after,** `2b656476` with my checks: V13, V21, V27, V28 and V32.
- **Two are held by a unit test and not by what I'd named for them.** V21, each works out its own: `leftToPage.test.ts`, where a write finds its own file gone; ten at once end right either way, only slower. V28, staged before what was left is written: `pagesLeft.test.ts`, the builder's. CHECK-24 passes with that fault, since a checkpoint renders every page before it stages, and so does the case of checkpoints made while slices are added, since a write seldom lands between the two.
- **The mends' own:** a hold's reading kept once it has ended, not as it's begun; a look that waits at the first store's lock and not the folder's; one that waits at nothing; one that waits by the lock to write. The first is caught by cl-rp1/744#1's row, the second by the builder's unit test in `shortReads.test.ts`, the third by V9, the last by POLL-20, POLL-22 and POLL-23.

## What "done" means

- Every check above built, and passing on the head the halves meet at.
- **Each fault planted on the real build,** one at a time. V1 to V14's nine were caught over the stand-in, on SQLite and the JSON store by themselves, which shows the cases can fail and no more than that.
- Nothing regressed: `pnpm check` there; the whole check at the candidate.
- My sign-off of the build, and cl-rp1's review of both halves.

## STRESS-06, one try over

At `876f7d29`, 20 tries on each: on SQLite none failed; on the three stores one did, its holds 9,030 ms in sum where 8,000 is the most. Nobody was refused and no message was lost. The same seed again came to 3.3 s, and 13 more tries, of this build and of `42025c72` turn about, to between 2.2 s and 6.7 s. **Not explained:** neither build was always the slower, and a small write timed beside the last of them took a steady 5 ms. It's open in [the suspected flakes](https://github.com/devalbo/dalbo-mono-repo/blob/records/docs/dalbo/system-of-record/suspected-flakes.md), its output saved there. `main` before this slice refused somebody in 3 tries of 3 (the plan, step 1).

## Going back, tried once

A throwaway store on all three, begun by `main`'s dalbo at `0cd5b774`, used by this one, one of its sends killed after its row and before its page, then handed back.

- **By reverting the merge alone, no:** each author who had written with this dalbo has every write refused after, `STORE_WRITE_FAILED: measureName: pages-lock-waited isn't on the repo's measures`. Their last timing waits to be kept, by a name the older one doesn't know, and running it again doesn't help.
- **By reverting it and keeping one line, yes:** `OWN_MEASURE` in `packages/facts/src/kinds/brands.ts`, with `pages` beside `folder` and `sqlite`. Then `pages render` once. Every message was told and listed, every page right, and this dalbo went on from there again. The same with the send killed between two stores, after the `facts copy` dalbo asks for.
