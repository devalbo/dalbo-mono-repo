# slice-033c: the store's lock is held only while writing

Branch `slice-033c-short-holds`. Decided by devalbo.

Affects: `packages/facts` (the store's interface); `packages/store-sqlite`, `store-json`, `store-evolu`; `packages/dalbo`, every command that writes; the stress cases

**State: approved by devalbo, 2026-12-27, 13a and `Since` with it:** "ok for 33c... we can always improve/rethink if it becomes necessary after observations". Changed at its gate that day by cl-albo1, up to date with `main` at `770e7a53360ba1466b822067ab7e3a05f0c10c31`. **The gate passed that day:** 1.3 to 1.5 s in sum on a busy computer, where it was 9.2 (cl-rv1/730). What devalbo approved first that day ("yes"; the plan at blob `f40c92ac055f817812c53c55c472f189ab10c649`) stands but for Design 13, 13a and what follows from them: step 1 found ten writes holding the store for 9.2 s, and most of it is the pages (cl-rv1/727). `shortHolds.contract.ts` and `combinedStore.contract.ts` are as approved but for what `AddedSince` gives (cl-rv1/731#2); `pagesAfter.contract.ts` is new. Its id is `5ZzLQZGg`, a subslice of slice-033.

## Why this slice

devalbo, 2026-12-26: "i've been getting messages that dalbo calls are blocked/locked... i believe there's a lock that can be managed better, because we had a conversation a while ago... is that true". It is. One command at a time has the store, and any other gives up after 10 s. slice-033 made that wait safe, and slice-033a wrote down how long each is. What a command does while it holds it was left: items 220, 281 and 311.

**By `dalbo usage --locks`:** a poll holds it 5.2 s at the median today, 22.2 s the longest, of 142; the median was 2.6 s on 2026-12-24. 12 commands were refused `STORE_LOCKED` today, 39 since 2026-12-22.

**The stress cases didn't find it** (devalbo asked). STRESS-03 is the right case, six authors who send, label and poll at once with nobody refused, on a store with a handful of rows. The shared one has 57,263.

## Interview

- devalbo, 2026-12-26, to the four points below, and to this going ahead of slice-003a4: "yes".
- devalbo, as it was designed: "did any of our stress tests identify this lock/timeout issue?"

## Goal

A command keeps the others waiting only for as long as it writes.

## Done when

The first four are devalbo's, agreed 2026-12-26.

- [x] **`poll` reads and prints without the lock,** and takes it only to mark messages as seen. With none to mark, or with `--check`, it holds nobody up: it waits for a write under way to end, and that's all (Design 7, for devalbo to agree).
      _Shown by:_ V7 to V9, V38, and POLL-20, 22 and 23, each where another dalbo holds the store.
- [x] **A message that arrives in between is never marked as seen by mistake,** and none is shown in part.
      _Shown by:_ V10, V34 and V35, met at each time a poll asks for the lock.
- [x] **Sending and labelling messages hold the lock only while they write.**
      _Shown by:_ V1, V3, V4 and V15; how long they hold it, by STRESS-06.
- [ ] **Five polls and five writes started together on a busy computer all succeed,** on a store as full as the shared one is, in each of 20 tries; and each try's holds, all of them, add up to under 8 s. (STRESS-06, 20 tries on SQLite and 20 on the three stores.)
      _Not met, and it goes to `main` so by devalbo's word (2026-12-27: "yes, and put a link to the suspected flakes there"):_ on SQLite 20 of 20; on the three stores 19 of 20, one try's holds coming to 9,030 ms. All succeeded in every try. It isn't explained yet, and is open in [the suspected flakes](https://github.com/devalbo/dalbo-mono-repo/blob/records/docs/dalbo/system-of-record/suspected-flakes.md).
- [x] **A command that wrote ends with its pages written,** as now; and with every command ended, no page is older than the rows, however they met. Where the pages couldn't be had within the wait, it says so, and the next write does them.
      _Shown by:_ V19 to V29, a write stopped or failed at each of its file operations.
- [x] **What the lock was for still holds:** no two messages of one author with a number, no two slices with an id, no label said twice, no move a slice's state doesn't allow, and rows' times in the order they were written, however two commands meet.
      _Shown by:_ V3, V5, V15 and V18, and the row for a journal replayed once a kind.
- [x] **Nothing a poll tells is lost between two polls:** a receipt or a slice's change written as one begins is in that one or the next, and in one alone, but after a poll that was refused once it had shown: the next tells its receipts again.
      _Shown by:_ V9, V36, V37, REC-05 and CHG-04.
- [x] **A real gap is always said, and a write undone never is.**
      _Shown by:_ V16 and V30 to V33.
- [x] **A kind of row a command forgot to name doesn't compile.**
      _Shown by:_ the case of types in `looking.test.ts`.
- [x] The docs in the same commits: on `records`, `stores.md` (holding, a read's second look) and the catalog's `poll` and `sliks rx`; the README.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

**It's one store's design.** devalbo, 2026-12-27: "the combined store is not a "normal" form of store". Normal use is SQLite, and possibly the JSON store ([stores](../../../../guide/stores.md), "What each store is for"). So Designs 1 to 10 are what any one store does; what only the combined one adds, to compare its stores, is Design 11, in a contract of its own, and no store and no command knows of it.

1. **Why it's held so long.** Every command that writes goes through `commands/signing.ts`, which takes the lock and then runs the whole of the command: it lists what it needs from three stores, decides, prints and writes. Timed on real labels, by `DALBO_TIMINGS=1` with a load of about 90:

   | Label         | Lock held | Writing, of that |
   | ------------- | --------- | ---------------- |
   | `cl-ops1/769` | 10,196 ms | 1,998 ms         |
   | `cl-rp1/660`  | 3,646 ms  | 492 ms           |
   | `cl-ops1/764` | 3,765 ms  | 570 ms           |

2. **Read, then hold.** What has to come before the rows is read, the boxes' files among it; then the kinds a command needs, with no lock. It works out what it can, and prints. Then it takes the lock, takes the time, reads what's been added since, **decides it all again by both,** writes, and lets go. Rows are only ever added, so what was read is still there, and what's new is a few rows.
   - **What's read is one moment's, all the kinds together** (devalbo, 2026-12-27: "are steps 1 and 3 in example done in a transaction so that what is marked read is in sync with the query?"). They're five lists today, each at a moment of its own, and the lock hid it. A message is several rows, written all or none; read without the lock, its text could be there and its `request` label not, so it would be shown as asking nothing, and marked.
   - **Not one transaction from the reading to the marks:** that's today's hold. They agree by id: only what was shown, and is still there, is marked, in one write, all or none.
3. **Each store reads at one moment in its own way,** keeping no writer out (devalbo, the same day: "this should work across each different store type"):
   - **SQLite:** one read transaction.
   - **The JSON store, and Evolu with every author's database here:** the rows, then, once that has ended, the ids alone. The same ids, and it's right: rows are only added, so that's what there was at the moment between. Where there are more, those rows are read and the ids once more; one that's gone, a write undone, is dropped, and the ids are read once more too. So the rows held are always those of the last ids (cl-vk7/601, cl-rp1/684). The JSON store looks for a journal between each two readings, and at neither end, since a write half appended has one.
   - **Not settled after three,** what's been added is read under the lock, by id, as in Design 4. So no store lists a whole kind under it, Evolu by itself among them.
   - **Not relied on:** Evolu runs queries asked for together in one transaction (8.30.0, by reading), but its docs don't promise it, and each author has a database apart. **Not covered:** a message from another computer that Evolu has synced in part; it's so today.
4. **What's new is asked by id:** the rows whose ids aren't among those read. Not by time, since an import brings old ones; nor by SQLite's row number, which a compacting may change. For 60,000 ids in SQLite it was 24 to 39 ms, on a made-up table (cl-vk7/588#6). The JSON store first replays a stopped write's journal, or its rows would be missed and a number given twice (cl-vk7/588#2, tried); a write reads those logs anyway, so they're read once in a hold, 63 to 235 ms with a line changed. Evolu's isn't timed: step 2 does.
5. **Two calls on the store's interface, and a command has no other:**
   - **`readThenWrite`** (devalbo, the same day: "ideally, we can add the query/mark read concept into a single method call in store interface"). The command says what to read, what to show, and what to write; the store does the reading, the lock and the write. `signing.ts`'s makers, which give their facts back already, fit it. **The store knows nothing of messages:** marking what was shown is what the poll gives it to write.
   - **`readOnly`,** with no way to write (devalbo: "maybe we need a second type of method/call"; "don't overload this one if it doesn't map well"). `poll --check`, `sliks receipts` and `slices --changed` take it here, since this slice changes them anyway. Every other read keeps its lists for now, item 324.
   - **A command names its kinds, and its rows have no others.** `signing.store`, by which a maker lists whatever it likes, becomes `signing.rows`, typed by the kinds named. So a slow read can't come back under the lock unseen.
6. **A row's time is taken under the lock, as now** (cl-rp1/666#1). Taken before it, a slow `slice set` would write an early time after a quick one's, say "set", and the state would stay the quick one's.
7. **A look that tells what's new by its time waits for a write under way before it reads:** `poll`, and `sliks receipts` and `slices --changed`, which have this hole today (cl-rp1/666#3). A label timed at :05 and stored at :07 was missed by a poll begun at :06, and the next told only from :06. The label's writer had the lock from before :05; so a poll that finds the lock free after it began reads every row timed before. It lets go at once.
   - **It tells what's timed from the last look's start up to its own, and no later** (cl-ops1/779#2): the last one's start is in, and its own is out, so a row timed at that very millisecond is told once (cl-rv1/710#1). Every row timed before its own start is there to be read; one timed while it reads is told by the next, and not by both. Both times are in the runs already.
   - **This is a word more than devalbo's first line has,** and it's asked of them with the approval: the poll takes the lock for an instant, and keeps nobody out.
   - **Not kept, a time of the newest row read:** it's exact only where every kind is read at one moment, and wants a place in the store. **Nor looking back a while:** how long is a guess, and lines are told twice.
8. **`poll` marks what it showed.** One that came in between wasn't shown, so isn't marked, and the next poll has it. One its own agent marked meanwhile, by a second poll, isn't marked twice. **It's the one thing decided by what was shown,** and not by the rows read again (cl-rp1/674#1). `sliks rx` the same.
9. **Shown, and then the lock can't be had:** the messages have been printed, and nothing is marked. It exits 2, `STORE_LOCKED`, and its words say so (cl-ops1/774#3, cl-rp1/666#4):

   ```text
   dalbo: STORE_LOCKED: another dalbo has been using the store at <folder> for 10 s
     the 3 messages above were shown and aren't marked seen: act on them, and don't poll again for them
     the next poll shows them again
   ```

   Its run is kept as refused, so the next poll's receipts are told from the poll before it.

10. **A command with nothing to write never takes the lock to write.** `poll --check` holds it for its whole length today, and marks nothing. **That's every poll devalbo types, twice over:** the hook runs one with `--check`, and then the clanker runs its own. **Its own run's rows are set aside after `before`,** and only where something's written (cl-rp1/666#9).
11. **What the combined store adds, `DevParityStore`'s alone** ([combinedStore.contract.ts](combinedStore.contract.ts)). It's what this repo's shared store is today, and it has the same two calls, so a command can't tell.
    - **It reads by its first store,** SQLite, else the JSON store, and compares the others with that. **A gap is looked at again by id alone, in every store,** each row with its author, judged by `gapsIn` as whole lists are: first with no lock, then for what's still a gap under it. Today that look lists the whole kind again from all three, under the lock.
    - **A row in no store any more was a write undone:** no gap, and it's taken out before anything's shown (cl-rv1/705, cl-vk7/588 and 598, cl-rp1/680). One the first store hasn't, and all the others have by then, isn't added: it's read under the lock with the rest of its write.
    - **Under the lock two of its stores are asked, and have to agree:** SQLite and the JSON store. One with a row the other hasn't is `STORE_PARITY`, nothing written. Evolu isn't asked where both are there, since a write reaches the JSON store before it.
    - **Two stores of the three are allowed by the config, and nobody runs them.** They pass the one test every store does, and have no case of their own but one, Evolu refusing a write that was read.
12. **A store that has moved on is refused, as now:** its version is looked at again under the lock, `StoreMovedOn`. **A store opened under a hold it was given,** as `init` does, reads and writes under that one.
13. **Ten holds one after another have to fit in 10 s, and that's their sum, not a median** (cl-ops1/774#1). **Step 1 timed them and stopped, as it was to** (cl-rv1/727): on a made-up store of 60,500 rows and 4,278 pages, 4.4 s in sum on a quiet computer and 9.2 s on a busy one, over the 8 s. The pages are four fifths of it: finding which are touched, 123 to 332 ms a hold, and working them out, 313 to 871. All the rest is 95 to 137.
    - **Who's next is by chance,** each waiter trying every 20 ms. It doesn't matter to ten: the lock is had for the ten holds and no longer, so nobody waits more than their sum.
    - **Design 13a: so the pages are written after the store is let go, under a lock of their own** ([pagesAfter.contract.ts](pagesAfter.contract.ts)). Only the JSON store has pages, so it's that store's alone; the combined one gets it by having one.
      - **Under the store's lock a write leaves its rows' ids** in a small file of its own, before the facts. **Its name is its own too, never made from its rows** (cl-rp1/704#10): a row kept again has the same id, and one write's file would be taken away for another's. Not the pages' names, as now: finding those is a quarter of a hold. A row of a kind that's on no page, as a run's is, leaves none.
      - **The file is written beside itself and renamed,** so one that's stopped never leaves half of one under its name. **One that still can't be read counts as `every`,** and goes with the rest once the pages are written: passed over, somebody's pages would be lost without a word, and left there, it would stop everybody's for good (cl-vk7/612#1).
      - **Then, with the store let go, it takes the pages' lock,** takes the store's for as long as it takes to read the logs' text (15 ms for today's 27 MB, timed by cl-albo1 at a load of 30), lets that go, and works out and writes every page anybody left. Its command ends after that, so whoever sent a message finds its page there, as now.
      - **An older page is never written last,** which cl-rv1 asked to be watched: one writes at a time, and reads the logs once it has the pages' lock, so after everyone who wrote before it.
      - **Ten at once don't work them out ten times:** the first does its own, the second the other nine's, and the rest find their file gone and end.
      - **A write that's undone is never on a page:** the logs are read under the store's lock, when no write is under way. That matters for a message's page, since a page with no row stops every agent's message commands.
      - **Once the facts are kept, nothing refuses the command** (cl-rp1/703#1): neither lock had within the wait, the store moved on, or a fault in reading or writing. Each is the same: its file stays, the command ends as it would have, 0, and one line on stderr says the next write does its pages. Refused there, somebody would send the message again.
      - **A page that can't be worked out or written is that page's trouble alone** (cl-vk7/612#2): it's named in `pages-stale.jsonl`, the others are written, and the files go. `left-for-the-next` is for what stops all of it: a lock, the store moved on, the logs not read.
      - **Every page to be rendered is said before it begins,** one line on stderr, since whoever writes next pays for it (cl-vk7/612#3).
      - **The pages' lock always comes first,** and one asked for with the store's in hand is thrown, by the lock itself, as a fault in the code: types can't hold it (cl-rp1/703#6). Every command's tests meet it.
      - **A write under a hold it was given leaves its file and writes no page** (cl-rp1/703#2): `facts copy`, `facts import` and `facts migrate` have the pages written once they've let the store go, as any write does. `init`'s one row, the repo's name, is on no page. **A migration that rewrites rows leaves `every` in place of ids, before it rewrites any,** so every page is rendered after it, and one that's killed has them rendered by the next write (cl-rp1/704#11): it can give rows new ids, and a file from before it would name none.
      - **`records checkpoint` writes what was left under both locks, and then stages** (cl-ops1/811#1, cl-rp1/703#3), as it does now with the stale pages, so no commit has a row without its page. It lets both go before it commits.
      - **`pages render` takes both for each turn and lets both go between** (cl-ops1/811#2, cl-rp1/703#5), as slice-033b has it with one: a write waits for a turn, never for the render. Each turn looks first whether the logs are the ones its pages were made from, so it writes no older page.
      - **The pages' lock has a name of its own,** `pages`, in the timings and in `usage --locks`, so the gate and STRESS-06 count the store's alone (cl-rp1/703#7).
      - **`store/pages-to-write/` is ignored by git,** like the journal: the line is in the system of record's `.gitignore`, by cl-albo1, before this lands.
      - **The gate stays, and is timed again before anything's built on it:** the same trial with the pages out, and with what a hold adds, `AddedSince` and the readings for the pages, which the first trial hadn't. All holds of the store in sum, under 8 s on the busy computer. **Passed,** 1.3 to 1.5 s in sum beside 14 and 28 processes that only count, and no command refused (cl-rv1/730).
      - **Not done here:** `pages render` keeps its turns.
14. **Not a longer wait.** It hides the hold, which grows with every message.
15. **A stress case on a full store, STRESS-06,** since that's what the cases there couldn't see. Five polls, each with a message to mark, and five writes, all together; each try's holds of the store are counted: ten that write, those that read for the pages, and five looks (cl-ops1/779#1). After each, every page is as `pages render --check` has it. **On SQLite by itself, the normal store, and on the three, which is where the trouble is.**
    - **In a run and a gate of its own, after the others** (cl-ops1/774#2): the gate has six places and is first come, first in, so a case of ten would wait for good, and all behind it. The others stay at six.
    - **On a busy computer:** beside it, a process a core that only counts. It ends with the case, and by itself if the case's process is gone.
    - **Its numbers are settings, in `stress.json`:** `fullStore: { "rows": 60000, "dalbosAtOnce": 10, "tries": 20 }`. In this repo they're those; cl-albo1 asks devalbo for them with the approval.
    - **What it adds to the daily** is measured in step 1 and said: by a guess, five to ten minutes.
16. **The contracts:** [shortHolds.contract.ts](shortHolds.contract.ts), one store's; [combinedStore.contract.ts](combinedStore.contract.ts), what the combined one adds; [pagesAfter.contract.ts](pagesAfter.contract.ts), the JSON store's pages.

### What it changes, and what that reaches

- **Adds:** `readThenWrite` and `readOnly` on `FactStore`, each store's `readTogether` and `AddedSince`, the wait for a write under way; the pages' lock and `store/pages-to-write/`; STRESS-06, its run, its gate and its settings. In the combined store alone, `RowsOf` and its second look.
- **Reworks:** `signing.ts`; each command that writes, to name its kinds: `poll`, `sliks rx`, `sliks tx`, `label`, `slice add`, `slice assign`, `slice set`, `slice start` and its purposes, `slice start --in`'s three writes, `cmd`, `init`; `sliks receipts` and `slices --changed`, which wait first; parity's second look; `boxesFirst.test.ts`, which takes in the three it leaves out. The commands' tests keep what they expect, and take rows in place of a store.
- **Reworks too:** `pagesWritten.ts`; `pages()` in the combined store's write, called once the lock is let go; `pages-stale.jsonl` keeps the pages that were refused, and those an older dalbo left.
- **Takes out, of the pages:** naming them stale before the facts, and finding which are touched there, in `pagesToWrite`; and the tests that hold it, in `pagesWritten.test.ts` and `jsonStoreStops.test.ts`, whose stops are met again with the new file.
- **Takes out:** `exclusive` from what a command is given; the stores keep it beneath, for `readThenWrite` and the second look. With it goes the part of `looks.ts` that knows whose body is running, since no list is made in one now.
- **Tests that go** (cl-rp1/666#5): the second of P7's two; the unit tests under "a list inside the command's own exclusive"; and what C13, C14 and C21 hold of it. What has their place: a list there doesn't compile. The builder names each at the hand-off, as `pnpm quick` lists them.
- **The guide's pages, and their words:**
  - `stores.md`, under holding the store: "**A command reads first, and holds the store only to write** (slice-033c). With no lock it reads the kinds it named, works out what it can, and prints. Then it takes the lock, reads what's been added since, decides again by both, writes, and lets go. So one that reads for seconds keeps nobody waiting."
  - `stores.md`, for "A read takes no lock", said of the combined store alone: "Where one store has a row and another hasn't, every store is asked again for those rows alone, first with no lock and then under it. A row no store has any more was a write undone, and is no gap."
  - `stores.md`, of the JSON store's pages: "**Written once the store is let go** (slice-033c), under a lock of their own, `dalbo-pages.lock`, by one dalbo at a time, for every write that's waiting. A command ends once its pages are there."
  - `commands.md`, `poll` and `sliks rx`: "refused `STORE_LOCKED` after its messages are printed where it can't have the store to mark them: they're to be acted on, and the next poll shows them again."
  - `commands.md`, `poll`, `sliks receipts` and `slices --changed`: "waits for a write under way to end, `STORE_LOCKED` past 10 seconds; tells what's timed from its last look's start up to its own."
- **At its landing:** `pnpm dalbo pages render` once, in the main checkout, since a command begun on the older dalbo writes its pages without the new lock.
- **Stay as they are, but for the pages' lock before the store's:** `records checkpoint`, `facts migrate` and `pages render`, which take the lock another way and not by `exclusive`; the first holds it while git stages, up to 5.7 s (cl-ops1/787#1, 811).
- **Reaches:** every other command. What each prints and refuses doesn't change, but for Design 9, and that `sliks receipts` and `slices --changed` can be refused `STORE_LOCKED`, since they wait now (cl-vk7/591#2).
- **Crosses:** none under way in these packages. slice-003a4 writes a run's rows through `signing.ts`, so it's after.
- **Not here:** the other reads taking `readOnly`, item 324. And making the reading itself faster, item 311: a poll takes about as long as it does, and blocks nobody. Before slice-046a's `--watch`.

## Implementation steps

1. **Done:** the gate, passed. The full store made up, and STRESS-06 on it: today's code refuses it in 3 tries of 3 on the three stores, and in none on SQLite by itself, where only its holds can show the change (cl-rv1/731). It's in the stress cases' own run, in a group that starts once the others have ended, so there's one report.
2. `readTogether` and `AddedSince` in each store by itself, the JSON store's journal first; Evolu's timed.
3. `readThenWrite` and `readOnly`, with the wait for a write under way; `signing.ts` over the first; `poll`, `sliks rx`, `sliks tx` and `label`. The case again: if one is still refused, stop and say.
4. The other commands; `exclusive` no longer given to one. `slice start` refused partway prints the plan's text, so that's kept outside the call, as `held.made` is today (cl-rv1/714).
5. The pages after the hold (Design 13a). It may come before step 3.
6. What the combined store adds.
7. The docs.

## Validation

- **At each place two commands can meet,** by steps and not by chance:
  - a row added between the read and the lock, for a number, an id, a label, and a poll's marks;
  - two `slice set` of one slice, the second's move not allowed from the first's state; and two, the slower begun first; two labels the same;
  - two `slice start` of one slice; two `init`; two polls by one agent;
  - a message written between any two kinds being read, at each place: shown whole or not at all, and marked only if shown. **It's one test, in `packages/store-tests`, run on each store by itself, which is what has to hold, and on the combined ones,** as every promise a store makes is; and one where a write lands at every reading, so it's read under the lock; one half appended through both readings, its journal there; and Evolu refusing after both, the message then neither shown nor marked;
  - a message sent between the boxes' files and the rows; a run on its way from the pending file;
  - a label being written as a poll begins: in that poll, or the next; and one timed at the poll's own start, to the millisecond: in the next alone;
  - an import of old rows; a migration.
- **A stopped write,** after each of its file operations: its journal is replayed before anything is decided. cl-vk7's trial, kept.
- **The combined store's second look:** a read between the JSON store's write and Evolu's refusal, cl-vk7's trial, kept; a row that comes in the lacking store under another author; a `neither` at the first look; a read that meets a journal; a gap a failed commit left, still said.
- **A poll that has shown and can't have the lock:** a scenario, its words, 2, and the next poll.
- **The pages:** two writes touching one page, met at each place, the page then as the later's rows make it; ten at once, made no more than a few times and not ten; one killed after its facts, after its pages' lock, and between a page and its file taken away, the next write doing them; a write undone with a page's reader waiting, on no page; **after the facts, each thing that can fail,** either lock held past the wait, the store moved on, the logs not read: its line and exit 0; a page that can't be worked out, and one that can't be written, each named and every other page written; a left file half written and one of another shape, every page then written and the file gone; one stopped before its rename, taken away; the pages' lock asked for with the store's in hand, thrown; a checkpoint begun between a write's facts and its pages, both in the commit; `facts copy` and `facts import`, their pages there at the end; a row undone and then copied, its page there; a migration over a file that was left, and one killed after its rows, each page right after the next write; a write between two turns of a render, both right at its end; `pages render`, `records checkpoint` and `facts import` beside writes, none waiting for the other for good; a page kept by hand, still named.
- **STRESS-06,** failing on `main` before the change, on the three stores.
- **A row read and then undone, with none come since:** `AddedSince` gives the kind whole, and the row isn't decided by; on each store by itself, and on the combined ones.
- **And its fault planted:** the listing put back under the lock.
- `pnpm check`; `pnpm check:all` and `pnpm stress` on its candidate.

## Timings

`usage --locks` for `poll`, `sliks tx` and `label`, and `poll` from start to end, before and after, on a copy of the shared store: ten runs of each, with a check running and without. A poll mustn't take longer than it does.

**With checks running,** on two copies of the shared store (devalbo, 2026-12-27: "ok to copy store for tests"), ten of each, `main` and this slice turn about, at a load of 39 to 118; medians in seconds, the longest in brackets:

|                  | Whole, `main` | Whole, this | Folder's lock held, `main` | Held, this | Pages' lock held, this |
| ---------------- | ------------- | ----------- | -------------------------- | ---------- | ---------------------- |
| `poll`, one new  | 15.0 (34.7)   | 10.2 (21.2) | 14.1 (32.2)                | 0.5 (1.0)  | 1.0                    |
| `poll`, none new | 13.5 (29.6)   | 6.9 (14.8)  | 12.7 (28.1)                | 0.0 (0.0)  | 0                      |
| `sliks tx`       | 3.1 (6.9)     | 3.2 (5.9)   | 2.2 (5.3)                  | 0.5 (0.8)  | 0.5                    |
| `label`          | 5.5 (9.5)     | 3.2 (7.5)   | 3.9 (7.5)                  | 0.4 (0.9)  | 0.5                    |

None failed. Before the three later changes, by the same trial, a poll was about as long as `main`'s, and a send and a label 0.8 s longer.

**With no check running,** the same, by this slice's `40df625f`, at a load of 38 falling to 34 over five minutes (18 over the last one), so quieter and not quiet; medians in seconds, the longest in brackets:

|                  | Whole, `main` | Whole, this | Folder's lock held, `main` | Held, this | Pages' lock held, this |
| ---------------- | ------------- | ----------- | -------------------------- | ---------- | ---------------------- |
| `poll`, one new  | 6.7 (15.3)    | 4.5 (6.1)   | 6.3 (14.4)                 | 0.3 (0.3)  | 0.6                    |
| `poll`, none new | 6.0 (13.4)    | 3.4 (8.3)   | 5.5 (12.1)                 | 0.0 (0.0)  | 0                      |
| `sliks tx`       | 1.8 (3.4)     | 1.4 (2.8)   | 1.4 (2.4)                  | 0.3 (0.3)  | 0.3                    |
| `label`          | 1.8 (3.4)     | 1.4 (1.9)   | 1.5 (2.6)                  | 0.3 (0.3)  | 0.3                    |

None failed.

## Verification record

| Step   | Commit      | Verified by | Came back                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------ | ----------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2 to 6 | `919cfbc5`  | cl-rv1      | each package's unit tests (their coverage not measured, though this row said it was till `c5cfe4f6`), the property tests, the pairs and `packages/store-tests` pass; dalbo's 284 integration tests pass; of its scenarios 837 pass and two fail, LOCKS-01 and LOCKS-03, whose words are changed since                                                                                                                                                                       |
| 5      | `8ca67675`  | cl-rv1      | `usage.feature` and `store-read-only.feature` pass, 33; thirteen faults planted, each noticed                                                                                                                                                                                                                                                                                                                                                                               |
| 1, 6   | `8ca67675`  | cl-rv1      | STRESS-06 on SQLite: 20 tries, none failed, the longest wait 554 ms and hold 263 ms. On the three stores all 20 failed: the case's own look at the pages named a relay, which `pages render` doesn't take                                                                                                                                                                                                                                                                   |
| 1, 6   | `42025c72`  | cl-rv1      | that mended, and nothing of dalbo's: STRESS-06 on the three stores, 20 tries, none failed, the longest wait 4,172 ms and hold 3,419 ms, at a load of 39 to 138                                                                                                                                                                                                                                                                                                              |
| 3      | `42025c72`  | cl-rv1      | the plan's fault, the listing put back under the lock: STRESS-06 on the three stores fails in 3 tries of 3, two polls refused `STORE_LOCKED` in each, and each try's holds 17,193 to 17,824 ms, where 8,000 is the most                                                                                                                                                                                                                                                     |
| all    | `c5cfe4f6`  | cl-rv1      | the whole `pnpm check`: static passes; of the tests, coverage fails in facts, the three stores' packages and dalbo, 97.3% to 99.9%, on lines this slice added; every test passes                                                                                                                                                                                                                                                                                            |
| all    | `08d9974a`  | cl-rv1      | tests for those lines, each of the five packages at 100% by `vitest run --coverage`                                                                                                                                                                                                                                                                                                                                                                                         |
| all    | `08d9974a`  | cl-rv1      | the whole `pnpm check` passes, 31 of 43 static tasks and 5 of 17 test tasks from the cache                                                                                                                                                                                                                                                                                                                                                                                  |
| all    | `5e3aad10`  | cl-rv1      | `main` merged in, with slice-055a: the static checks pass; the tests not run again                                                                                                                                                                                                                                                                                                                                                                                          |
| all    | `6cb09f77`  | cl-rv1      | the three later changes: cl-rp1/744#1's mend, cl-ops1/923's and the fields' kinds. Coverage 100% in facts, the three stores' packages and dalbo; 97 scenarios of poll, usage and read-only stores pass, POLL-20, 22 and 23 among them, and `packages/store-tests`' 330; static checks pass. Five of store-json's `pagesAfter/` fail, the checks' own to change (cl-ops1/914). The fault put back in the reading: seven tests fail, three rows' lines in the logs nine times |
| all    | this line's | cl-rv1      | `boxFilesRefusal` by a lookup: dalbo's 2,427 unit tests at 100% coverage, `poll.feature`'s 64 scenarios, the static checks                                                                                                                                                                                                                                                                                                                                                  |

## What went differently from the plan, and why

Of the contracts, agreed by cl-albo1 (1717):

- **A left file half written ends in `.writing`,** not `.part`, as every other half-written file of the store's does, so what git and a checkpoint pass over takes it in.
- **A write that owes no page of its own leaves no file, and doesn't write the pages others have left.** They're the next write's that owes one, or a render's.
- **A second start that meets the first at the lock is refused `SLICE_STARTED` there,** with no second look at the plan's file.

Of the plan:

- **The names of the pages' lock and of `pages-to-write/` are in `packages/facts`,** in `STORE_FILES` and `JSON_STORE_FILES`, beside the others, since the timings and the rows need the first.
- **`PagesOfRows` has a member more, `mayTouchFlagged`.** With the pages after the facts, a `config.json` gone bad was found once a message was kept, and it's to refuse the message. So a write of a row that may be on a page a setting turns off reads the settings first, as `main` did.
- **A fault of mine, found by the first whole run:** a write that had waited for the pages' lock kept that wait as a measure, whose name no list had, so it was refused, and each after it. `OWN_MEASURE` has the lock now.
- **The two tests of C21 are kept,** since what they hold is still so.
- **Not asked for, and in it:** `commands/store/` had come to its 12 files, so `migrating/` and `importing/` have what `migrate.ts` and `import.ts` did; `signed/checkedWrites.ts` is out of `signedCommand.ts`; `store-json/src/pages/storePages.ts` is out of `jsonStore.ts`.
- **`import/no-cycle` came to none,** and is an error now, in `atNone.ts`.

- **Every file on the plain types' list that this edits has none now,** and its row is off (devalbo, 2026-12-24).
- **A lock's port always says which lock it is** (`LockPort.of`): it was the folder's where it didn't say, and one that wrapped another lost its name.
- **A stress case says what was wrong with each try that failed,** and not with the first alone: of STRESS-06's 20 that failed, 19 went unprinted (cl-ops1/888).

- **A fault of mine, found by cl-rp1 once the halves were joined** (744#1): a hold's reading was remembered only when it had ended, and a command's kinds are all asked for at once, so each found the stopped write's journal and replayed it. Its rows could go into the logs two or three times, and every log was read once a kind. It's remembered as it's begun now, and forgotten if it fails; `stillCurrent` is asked once a hold. `tests/unit/reading/several.test.ts` stops another's write after each of 0 to 15 steps, and counts each row's lines.
- **A fault of mine, found by cl-ops1 at the joined head** (923; POLL-20, 22 and 23): a look waited for a write under way by the store's `exclusive`, which in the combined store is the folder's lock and then SQLite's to write. So a poll with nothing to mark took SQLite's too, and with SQLite held by another it showed nothing. Each store says how it's waited for now, `writeUnderWayEnds`, a third member of `Readings`: by the first lock its writes take, and no other. A look no longer writes the pages a stopped write left, either; the next write does.
- **Asked for on the way: what kind each field is, worked out once a kind of row,** and not for every row Evolu gives (cl-ops1/933 and 935; devalbo, 2026-12-27, asked whether to put it in this slice: "yes, and for albo1 as well"). It was 3.6 s of a poll's 11, by a profile, and every command that reads Evolu paid it. `fieldKindsOf` keeps what it worked out, by schema. The poll's own lookups, some 3.2 s, are a slice of their own.
- **A send looked every message file up by going through every message, with the store in its hand** (cl-vk7/671#1): `boxFilesRefusal`, as `main` has it too. It goes through them once now, by each writer's numbers. Two builds turn about on a copy of the shared store, seven sends each at a load of 75 to 120, medians: the part of the hold where nothing is read or written 119 ms before and 6 after, SQLite's lock 417 and 214, the folder's 495 and 304, the longest 2,500 and 881.
- **`slices --changed` and `sliks receipts` on a store that can only be read** (744#2) answer as they did, but where its folder has no `dalbo-store.lock`: then they fail, as the lock can't be made. It's in the command catalog.

**Scenarios whose words changed:** ALL-34a names the file it couldn't write, now in `pages-to-write/`; LOCKS-01 and LOCKS-03 name the pages' lock beside the folder's. The step that reads a timing takes `×2` after its name, since a write has the folder's lock twice.

**Tests taken out, each because no command can list, or take a hold, inside its own any more:**

- `looks.test.ts`: "a list inside the command's own exclusive: looks once…", and "throws for an exclusive asked for while a body runs (C13)".
- `pairs/storeParity.test.ts`: "P7: the same inside exclusive, after one look", over both sets of stores.

**Tests with others in their place:**

- "names the stale list, and when that can't be written either, says so": "is thrown where it can't be named stale either…".
- "aren't worked out ten times by ten at once": "are worked out once for ten that wrote while another had the pages' lock".
- `signing.test.ts`, nine: `signAndWrite` and `signAndWriteWith` are gone, and `writeSigned` and a command's `settle` are held to the same. "says which store failed" is a row of "are none of them kept when the %s store refuses the second".
- "a look at an exact time shows what's at that time (SINCE-03)": "what's timed as a look begins is told by the next, and by it alone", since a look reads with no lock now.

**The same tests by longer names,** as what they hold has the pages' lock in it: one each in `factsCopyTrio`, `flags`, `lockTiming` and `storeWhere`.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-26 (UTC):** asked for by devalbo; its definition of done agreed; added; drafted by cl-albo1, by reading the code and timing three real labels.
- **2026-12-27 (UTC), the second version:** all four sent the first back, the way in agreed. What blocked: nine holds near 10 s, and a gate that would wait for good (cl-ops1/774); a second look that said an undone write and lost a real gap (cl-rv1/705, cl-vk7/588); a stopped write's rows missed (cl-vk7/588); a row's time, the boxes' files, and receipts lost between two polls (cl-rp1/666). The first version is in [reviews/design/](reviews/design/).
- **2026-12-27 (UTC), agreed** by cl-vk7 (591, both trials right), cl-rp1 (674), cl-ops1 (779) and cl-rv1 (710); what rode is in.
- **2026-12-27 (UTC), devalbo asked** whether what's marked is in step with what's read. By id it is; but the kinds were read at five moments, and nobody had seen it. Design 2 has them at one; and by their word, in every kind of store.
- **2026-12-27 (UTC), agreed again** by cl-ops1 (787), cl-vk7 (598) and cl-rp1 (680, once its #1 was in, and it is).
- **2026-12-27 (UTC), a yes from cl-rv1** too (714). **Then told as one store's,** by devalbo's word, what the combined one adds kept apart (cl-rp1/681). With it Evolu by itself lists nothing whole under the lock, which had been left as known.
- **2026-12-27 (UTC), agreed so** by cl-vk7 (601) and cl-rp1 (684).
- **2026-12-27 (UTC), approved by devalbo:** "yes", with the word Design 7 adds to their first line, and STRESS-06's three numbers.
- **2026-12-27 (UTC):** started, and stopped at step 1 by its gate (cl-rv1/727). Design 13a drafted by cl-albo1. cl-ops1 said yes with a line (811); cl-rp1 sent it back for two (703): a sent message could still be refused, and two commands couldn't keep the locks' order. All of both is in. cl-rp1 said yes to that (704), and its two that rode are in: a file's name, and a migration's pages.
- **2026-12-27 (UTC):** the gate passed (cl-rv1/730), and Designs 2 to 10 are begun. cl-vk7 sent 13a back for a left file that can't be read (612); that and its other two are in. cl-rv1 found that `AddedSince` couldn't say a row was gone (731); it can now.
- **2026-12-27 (UTC), approved again:** all four said yes to the plan at blob `866336741219d9bbb551c13d45c7eb643e93a9b4`, then devalbo: "ok for 33c... we can always improve/rethink if it becomes necessary after observations". Only this and the State line have changed since that blob.
- **2026-12-27 (UTC):** built by cl-rv1. The boxes not ticked wait for cl-vk7's verification, which cl-rv1 hasn't read.
- **2026-12-27 (UTC):** verified by cl-vk7. STRESS-06 was over its 8 s once in 20 tries, at `876f7d29`; devalbo, asked whether it goes to `main` with that box open once going back had been tried: "yes, and put a link to the suspected flakes there, and point the potential flake back to the closed slice".
- **Next:** the two halves reconciled. After it lands, how long each hold is and who's refused is looked at, by `dalbo usage --locks`.
