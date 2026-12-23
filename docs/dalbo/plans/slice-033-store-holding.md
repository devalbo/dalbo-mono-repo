# slice-033: one standard way to open, hold and close a store

Branch `slice-033-store-holding`. Built by cl-vk7, signing as `cl-vk7`; its checks by cl-rv1. Designed by cl-albo1. Decided by devalbo.

Affects: `packages/dalbo`: facts, then adapters, then commands. Risk: medium, since every command opens its store this way; no row, schema, file or config changes.

**State: approved** by cl-rp1 (msg 225, its 12 written in) and devalbo, 2026-12-22: "yes, approve slice-033 with the two looks". Both halves' plans approved the same day. **Built, reconciled, and signed off by cl-rv1 at `219a76ae`** (msg 337); its landing, with slice-033a and 033b, awaited.
from `main` at `f125945f`; the contract put on its branch as code; then cl-vk7 and cl-rv1 plan their halves, apart.

## Why this slice

Two dalbo commands at once can fail when nothing is wrong (cl-ops1 msgs 236 and 237, found at slice-012f's check; devalbo:
"we should fix these now"). Three causes, each shown on throwaway stores with `main`'s code at `cad2af2d`:

1. **`database is locked`, a crash.** `connectedTo` (`src/facts/sqliteStore.ts`:153) asks for WAL before it sets the wait, so
   that statement doesn't wait. Two sends started at once: 9 of 40 crashed.
2. **`STORE_PARITY` where there's no gap,** far wider than an author's first write, as first thought:
   - **Evolu answers from its cache.** `loadQuery` gives a query's earlier rows unless told `cache: false`. A store that has
     listed a type, then lists it again after another process wrote, misses the new row for as long as it's open, even under
     the lock.
   - **An author's first write** makes a database that a store already open doesn't know of.
   - **A list reads one store after another,** with no lock, so a write landing between them looks like a gap.
   - One open store listing while a known author sent 8 messages: 214 lists agreed, 1,548 said `STORE_PARITY`.
3. **A lock held past ten seconds is a stack trace,** when it's SQLite's. The folder's own lock already says `STORE_LOCKED`.

Behind them, there's no one way to do it: SQLite is opened in six places, three with no wait said (one of them retried
for ten seconds by its caller), one with its wait set too late, one right, one never waiting on purpose; a lock is held three ways; and about 30 places close by hand.

## Interview

| When       | Asked                                                                                                                                                                                                                       | Answered, in their words                                                                                                                                                | Leads to             |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| 2026-12-22 | (cl-ops1's two bugs)                                                                                                                                                                                                        | "we should fix these now"                                                                                                                                               | The slice.           |
| 2026-12-22 | (devalbo's own question)                                                                                                                                                                                                    | "do we leverage typescript using for db resources?" No: nothing does.                                                                                                   | Design 3.            |
| 2026-12-22 | (devalbo's own)                                                                                                                                                                                                             | "i'm wondering if we should have a standard way to take/hold DB across all code"                                                                                        | Designs 1 to 3.      |
| 2026-12-22 | How much of it goes in with the fixes, so whether to split?                                                                                                                                                                 | "All of it in slice-033", over opening now and holding next, and over the two bugs alone                                                                                | One slice.           |
| 2026-12-22 | May a read wait for the lock before it says `STORE_PARITY`?                                                                                                                                                                 | "Yes, only on a gap (Recommended)"                                                                                                                                      | Design 5.            |
| 2026-12-22 | (devalbo's own)                                                                                                                                                                                                             | "yes, locks that take too long are ok to throw with a timeout"                                                                                                          | Design 2.            |
| 2026-12-22 | A test-only setting for the lock's wait (cl-rv1's)?                                                                                                                                                                         | "make the timing configurable with a default method implementation of 10 seconds and use shorter version for real timing tests"; then "not default parameter, mind you" | Design 1.            |
| 2026-12-22 | Is the design approved? First asked back: "why does difference need to be looked at twice" (a read takes no lock, so it can meet a write halfway; one look always under the lock would have every read wait on every write) | "yes, approve slice-033 with the two looks"                                                                                                                             | Design 5; the State. |

## Goal

Any number of dalbo commands run at once, and each does its work, waits its turn, or says `STORE_LOCKED`: none crashes, and
`STORE_PARITY` is said only of a real gap. Every store in the code is opened, held and closed one way.

## Done when

- [x] **Two commands at once never crash:** no `database is locked` from any open or write; the scenario and
      `two-sends-at-once.mjs`. _Why:_ devalbo: "fix these now".
  - _Held by:_ HELD-01 and the scenarios beside it, each failing with its fault planted; `two-sends-at-once`, 96 pairs of 96 kept (cl-rv1's sign-off, H1, H3).
- [x] **`STORE_PARITY` only of a real gap:** a check for each of the three causes, each failing every time on `main` before
      the fix; and one where a row really is missing, still said.
  - _Held by:_ FRESH-01, 02a and 02b, the seams' P14, P16 and P17, and P-ORDER; ALL-14, a real gap still said.
- [x] **A lock held past its wait says `STORE_LOCKED`,** SQLite's as the folder's, exit 2, nothing written, no stack trace.
  - _Held by:_ HELD-02 and the ones after it. **Its words don't say "nothing written":** the contract takes care not to, since a command's earlier write may be in (cl-ops1 msg 248).
- [x] **A crash exits 2,** its stack still printed, so `poll`'s 1 is always news. _Why:_ the poll hook reads the exit.
  - _Held by:_ CRASH-01 and 02.
- [x] **One way to open SQLite,** `openedSqlite`, in all six places; the lint refuses `node:sqlite` anywhere else in `src/`.
  - _Held by:_ read at the sign-off, S1: one `new DatabaseSync`, in `sqliteFile.ts`; the lint refused one planted elsewhere.
- [x] **One way to hold,** the contract's table; no `BEGIN` outside the three files it names.
  - _Held by:_ read at the sign-off, S2. slice-033a adds a fourth place, `sqliteStore.ts`, a migration's wait timed just before it (its amendment 1).
- [x] **One way to close,** `using` or `await using`; `close`, `end` and the `using()` helper gone.
  - _Held by:_ read at the sign-off, S2: none left but SQLite's own disposer and a refused open's clean-up.
- [x] **No slower for one command alone:** `slices` and `poll` timed before and after, three runs each, in the record.
  - _Held by:_ **timed, and a little slower.** Medians of ten, `main`, this slice, with slice-033a (cl-rv1's H1 there): `slice add` 979, 991, 1,000 ms; `slices` 747, 741, 743; `poll --self --check` 4,057, 4,036, 4,082. On a smaller store, `sliks` some 12 to 16 ms slower and `poll` some 11 to 12 (cl-vk7 msg 299; cl-rv1's H2). Agreed by cl-albo1, the slice's owner, as not holding the landing (msg 769).
- [x] **The docs:** `docs/guide/stores.md` (opening, holding, closing, a read's second look), the style guide's rule, the
      catalog's `STORE_LOCKED` words, the package's README; in the build's commits.
  - _Held by:_ read against the build at the sign-off.
- [ ] Reviewed and approved at its head; `pnpm check` passes, coverage 100%.
  - _Open:_ cl-rp1's review for `main`. `pnpm check --force` passed at `2b168d3b`, 24 tasks, coverage's among them (cl-ops1 msg 260); after it, words alone.

## Design and contracts

1. **Opening SQLite: `openedSqlite(file, how)`,** in a file of its own, the only one in `src/` that makes a `DatabaseSync`. How
   long it waits is always given, and set as the file is opened, so it's there before the first statement. _Principle 1: the
   mistake can't be written._ `readOld.ts`'s two get a wait this way: one reads the store's own file as `migrate` runs (cl-vk7).
   **The wait is a `LockWait`, given and never a default parameter** (devalbo): `TEN_SECONDS` is the implementation dalbo runs with, one for the
   folder's lock and SQLite's alike, and a timing test gives a shorter one. `NEVER` is for the two whose wait is timed outside SQLite.
2. **Holding: by the contract's table, always the folder's lock and then SQLite's.** SQLite still busy past its wait throws
   `StoreLocked`, as the folder's own lock does (devalbo: "locks that take too long are ok to throw with a timeout"), and
   **`runRecorded` says it, once, for every command,** so its row is kept as `refused` (cl-rp1's 2 and 8), wherever it was met: the look, the open, a read, a write. A failed COMMIT stays
   `CommitFailed`. The refusal's words say another dalbo is _using_ the store.
3. **Closing: `using`.** A `FactStore` is an `AsyncDisposable`, in place of `close`; `appIn` gives one in place of `end`; the
   SQLite handle already is one. Where several open together (`parityOver`, every author's Evolu), an
   `AsyncDisposableStack` holds them, so when the third fails to open, the first two close: today they're left open. When
   the body and the close both fail, JavaScript throws a `SuppressedError`: the body's error is said, the one that
   came first, by one function wherever a refusal is told by its class, and the close's is printed after it (cl-rp1's 5). Node runs it as it is, and it
   typechecks with no change to the config.
4. **Evolu's list is always fresh.** `rowsOf` loads with `cache: false`, which Evolu has for code holding a lock. Each list
   looks for authors whose database has appeared since, and opens each once, however many lists find it. Evolu keeps that to itself: no other store or
   command knows it has a database an author (slice-030's rule).
   **An author's database appears in the folder whole, or not at all** (cl-vk7 msg 280; cl-rv1 and cl-rp1 ask the same): made apart, in a folder
   of its own under the Evolu store's, and linked into place, never over one that's there: whoever links second uses the file that's there. So no list finds one half made, and no reader makes
   tables in another author's file. Tried by cl-vk7 with the real driver (`checks/evolu-made-apart.mjs`): it works, three at once too, and
   clearing a live one's folder failed 13 of 40 starts, where leaving it failed none. Not yet with a whole command writing facts: the build's first step for this.
5. **Parity looks twice, one second look at a time.** When the stores differ, `devParityStore` takes `exclusive`, lists that type once more,
   and throws `StoreParityError` only if they still differ. The plain reads, `sliks`, `status`, `inbox --unread`, `sliks owed` and `sliks receipts`, list five types at once
   with no lock (`slikRowsIn`, `sliks/rx.ts`:23), so several may meet a gap together; `poll` and `sliks rx` list inside their own `exclusive`: **their second looks wait for each other, and a first look is final only when its list began inside the command's own
   `exclusive`** (found apart by cl-rp1, cl-rv1 and cl-vk7, each by trying it). A read that finds no gap takes no lock, as now.
6. **A crash exits 2, never 1.** Node exits 1 for an uncaught throw, and 1 is `poll --exit-code`'s "something to do", so the poll
   hook calls a crash news (cl-rp1 msg 213). `bin/dalbo.ts` catches what's thrown, prints it whole on stderr, its stack too,
   since it's a bug to be read, and exits 2.
7. **Amended 2026-12-22: a store of Evolu alone takes the folder's lock to write,** the lock the JSON store and the trio take already. devalbo, asked whether to leave two commands
   at once by one author on Evolu alone out of the promise: "no, we should add the lock and get this working clean/reliably for messaging". Evolu expects one owner of a database at a time; on Node its lock reaches one process only.
   It's not Evolu's own lock made wider, which would hold each author's database for a whole command, readers too, and two commands opening the same two in different orders would wait on each other for ever.
   Tried: 48 of 48 pairs kept both; without it, 10 of 24 had one refused.
8. **A read lists the boxes' files before the messages' rows** (added 2026-12-22, cl-albo1, from cl-vk7 msg 290). Rows first, a message sent in between is a file with no row, and `sliks` or `inbox --unread` is refused `BOX_NOT_IMPORTED`
   when nothing is wrong: 2 reads of 46. A file is written after its row is in the JSON store, so with the files first the row is there; one SQLite hasn't committed yet is a gap, which Design 5's second look waits for. No lock is added to a read.
9. **Not here:** a refusal returned rather than thrown (item 198); `poll --wait` (item 187), which needs 4 and 5;
   and on SQLite with Evolu, the pair, one author's Evolu written by a write and by `facts copy` or `DALBO_STORE=evolu` at once, since a pair's write takes SQLite's lock alone (item 205). The shared store is the trio, where the folder's lock covers both.

**Tried** in a scratch copy of `main`, Designs 4 and 5 and the wait: 865 lists during a known and a new author's sends, all
agreed; two sends at once, none of 40 crashed; a row deleted from SQLite still said `STORE_PARITY`. `using` typechecked, and ran on Node and
in vitest with v8 coverage at 100%.

**What's kept, where and when:** nothing new. The folder an author's database is made in, named for its process's id, is there for its making alone, about
40 ms; one whose process is no longer running is cleared by that author's next open, and a live one never. No row or config is added or changed.

## Implementation steps

The two bugs first, so each is fixed and checked before the wider change.

0. `main` merged in; `pnpm outdated -r` read; `evoluStore.ts` (275 lines) and `sqliteStore.ts` (296) split before they pass 300.
1. **Opening:** `openedSqlite`, its six callers, the lint rule. Bug 1 ends here.
2. **Fresh and twice:** Designs 4 and 5. Bug 2 ends here.
3. **Holding:** the table, `StoreLocked` from SQLite, the refusal's words; a crash's exit (Design 6).
4. **Closing:** `using` through facts, adapters and commands, `close` and `end` gone.
5. The docs; the timings; `pnpm check --force`; the hand-off.

## Validation

cl-rv1's, from the contract's cases, written apart. Each bug has a check that fails every time on `main`, without timing:
cl-ops1's `parity-first-write.mjs` is one; cl-vk7's `open-while-held.mjs` and `write-between-lists.mjs`, in
`slices/slice-033/checks/`, are two more, for the crash and the write between two lists. The two-at-once runs are
kept beside them, and named as chance. TX-05 on the trio passes without a rerun.

## Timings

`DALBO_TIMINGS=1` on `slices` and `poll`, before and after: each Evolu list now reads the folder and skips the cache.

## Verification record

| Check | Commit | Who ran it | Result |
| ----- | ------ | ---------- | ------ |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-22:** added by devalbo as slice-033 (`q4TH-NVj`) from cl-ops1's two bugs; drafted by cl-albo1 the same day. The
  second bug found wider than reported, from Evolu's cache; the scope widened by devalbo to one standard way.
- **2026-12-22:** cl-vk7 found the crash and the write between two lists by itself, before reading this plan, and proposed
  the same second look under the lock (msg 278). Its correction on `migrations.ts` taken in; cl-rp1's 16 made Design 6; what
  cl-rv1 asked for its checks (msg 313) is in the contract's "How a check gets there".
- **2026-12-22:** round 1 taken in whole: cl-rp1's seven (msg 215), cl-vk7's (msg 279), cl-rv1's T1 to T4 and three words (msg 314). All three found, apart,
  that Design 5 failed when several types were listed at once, which my 865 lists, one type at a time, couldn't show. slice-012f landed at
  `f125945f`, so the slice can start once approved.
- **2026-12-22:** cl-vk7's msg 280 and cl-rv1's msg 315, which crossed round 1's changes: an author's database whole or not at all, in place of the contract's
  answer 1; the reads that meet several gaps at once named, `poll` not among them.
- **2026-12-22:** cl-rp1's round 2 (msg 222), approved once 8 and 9 were written in: both are, with 10 and 11. Its verdict was on the blobs before an author's
  database was to appear whole or not at all (Design 4, msg 703).
- **2026-12-22:** cl-rp1's round 3 (msgs 223, 225), approved with Design 4's paragraph once 12 was in, and cl-vk7's trial (msg 281), which asks the same: a making folder is
  named for its process, and only one whose process is gone is cleared.
- **2026-12-22:** approved by devalbo, with the two looks.
- **2026-12-22:** Design 7 amended by devalbo, Evolu alone taking the folder's lock; then both halves' plans written apart, brought together (C1 to C19 in the
  contract) and approved each by the other: the implementation at `e9fa681c`, the verification at `8c0b0d94`. It lands once, slice-033a and slice-033b with it:
  "but we'll land 33 all at once" (devalbo).
- **2026-12-22:** Design 8 added at the build, from cl-vk7's trial of part 4 (C20).
- **2026-12-22:** built by cl-vk7, its checks by cl-rv1, apart; reconciled by cl-ops1, signed off by cl-rv1 at `219a76ae`. "Done when" ticked by cl-albo1.
- **Next:** cl-rp1's review for `main`, the candidate, the land.
