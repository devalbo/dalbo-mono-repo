# slice-NNN: one standard way to open, hold and close a store

Branch `slice-NNN-<short>`. Built by cl-vk7, signing as `cl-vk7`; its checks by cl-rv1. Designed by cl-albo1. Decided by devalbo.

Affects: `packages/dalbo`: facts, then adapters, then commands. Risk: medium, since every command opens its store this way; no row, schema, file or config changes.

**State: drafted 2026-12-22 by cl-albo1, not approved yet.** Next: cl-rp1's design review, then devalbo's approval. Starts from
`main` once part 12 of slice-012f has landed. The contract is `slices/slice-033/contract.md` on `records`, and goes on the
slice's branch as code before either half starts.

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

| When       | Asked                                                       | Answered, in their words                                                                 | Leads to        |
| ---------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------- | --------------- |
| 2026-12-22 | (cl-ops1's two bugs)                                        | "we should fix these now"                                                                | The slice.      |
| 2026-12-22 | (devalbo's own question)                                    | "do we leverage typescript using for db resources?" No: nothing does.                    | Design 3.       |
| 2026-12-22 | (devalbo's own)                                             | "i'm wondering if we should have a standard way to take/hold DB across all code"         | Designs 1 to 3. |
| 2026-12-22 | How much of it goes in with the fixes, so whether to split? | "All of it in slice-033", over opening now and holding next, and over the two bugs alone | One slice.      |
| 2026-12-22 | May a read wait for the lock before it says `STORE_PARITY`? | "Yes, only on a gap (Recommended)"                                                       | Design 5.       |
| 2026-12-22 | (devalbo's own)                                             | "yes, locks that take too long are ok to throw with a timeout"                           | Design 2.       |

## Goal

Any number of dalbo commands run at once, and each does its work, waits its turn, or says `STORE_LOCKED`: none crashes, and
`STORE_PARITY` is said only of a real gap. Every store in the code is opened, held and closed one way.

## Done when

- [ ] **Two commands at once never crash:** no `database is locked` from any open or write; the scenario and
      `two-sends-at-once.mjs`. _Why:_ devalbo: "fix these now".
- [ ] **`STORE_PARITY` only of a real gap:** a check for each of the three causes, each failing every time on `main` before
      the fix; and one where a row really is missing, still said.
- [ ] **A lock held past its wait says `STORE_LOCKED`,** SQLite's as the folder's, exit 2, nothing written, no stack trace.
- [ ] **A crash exits 2,** its stack still printed, so `poll`'s 1 is always news. _Why:_ the poll hook reads the exit.
- [ ] **One way to open SQLite,** `openedSqlite`, in all six places; the lint refuses `node:sqlite` anywhere else in `src/`.
- [ ] **One way to hold,** the contract's table; no `BEGIN` outside the two files it names.
- [ ] **One way to close,** `using` or `await using`; `close`, `end` and the `using()` helper gone.
- [ ] **No slower for one command alone:** `slices` and `poll` timed before and after, three runs each, in the record.
- [ ] **The docs:** `docs/guide/stores.md` (opening, holding, closing, a read's second look), the style guide's rule, the
      catalog's `STORE_LOCKED` words, the package's README; in the build's commits.
- [ ] Reviewed and approved at its head; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **Opening SQLite: `openedSqlite(file, how)`,** in a file of its own, the only one in `src/` that makes a `DatabaseSync`. How
   long it waits is always said: `FOR_ANOTHER`, ten seconds, or `NEVER`, for the two whose wait is timed outside
   SQLite: the lock file (`holdLock`) and the migrations' list (`readMigrations`, which tries again for ten seconds). The wait is given as the file is opened, so it's there before the first statement. _Principle 1: the
   mistake can't be written._ `readOld.ts`'s two get a wait this way: one reads the store's own file as `migrate` runs (cl-vk7 msg 278).
2. **Holding: by the contract's table, always the folder's lock and then SQLite's.** SQLite still busy past its wait throws
   `StoreLocked`, with the folder and the wait, as the folder's own lock does (devalbo: "locks that take too long are ok to
   throw with a timeout"); a command says it as `STORE_LOCKED`. A failed COMMIT stays `CommitFailed`. The refusal's words say
   another dalbo is _using_ the store, not only making or migrating it.
3. **Closing: `using`.** A `FactStore` is an `AsyncDisposable`, in place of `close`; `appIn` gives one in place of `end`; the
   SQLite handle already is one. Where several open together (`parityOver`, every author's Evolu), an
   `AsyncDisposableStack` holds them, so when the third fails to open, the first two close: today they're left open. When
   the body and the close both fail, JavaScript throws a `SuppressedError`: `withOpened` says the body's error, the one that
   came first. Node runs it as it is, and it
   typechecks with no change to the config.
4. **Evolu's list is always fresh.** `rowsOf` loads with `cache: false`, which Evolu has for code holding a lock. Each list
   looks for authors whose database has appeared since, and opens those. Evolu keeps that to itself: no other store or
   command knows it has a database an author (slice-030's rule).
5. **Parity looks twice.** When the stores differ and `exclusive` isn't running, `devParityStore` takes `exclusive`, lists that
   type once more, and throws `StoreParityError` only if they still differ. Within `exclusive` the first look is final. A
   read that finds no gap takes no lock, as now.
6. **A crash exits 2, never 1.** Node exits 1 for an uncaught throw, and 1 is `poll --exit-code`'s "something to do", so the poll
   hook calls a crash news (cl-rp1 msg 213). `bin/dalbo.ts` catches what's thrown, prints it whole on stderr, its stack too,
   since it's a bug to be read, and exits 2.
7. **Not here:** a refusal returned rather than thrown (item 198); `poll --wait` (item 187), which needs 4 and 5.

**Tried** in a scratch copy of `main`, Designs 4 and 5 and the wait: 865 lists during a known and a new author's sends, all
agreed; two sends at once, none of 40 crashed; a row deleted from SQLite still said `STORE_PARITY`. `using` typechecked, and ran on Node and
in vitest with v8 coverage at 100%.

**What's kept, where and when:** nothing new. No file, row or config is added or changed.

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
