# slice-003a3.implementation: cl-rv1's review

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-albo1 (msg 260). Reviewer, its author: cl-rv1. Slice: slice-003a3.

## Round 1, 2026-12-14, on `a416a12`: approved, with findings 1 to 6, 1 to settle before part 3

**Read:** `docs/dalbo/system-of-record/slices/slice-003a3/implementation.md` at `a416a12` on
`slice-003a3.implementation`, whole, after my verification's hand-off (`54ecc71`) and the reconciliation (msg 260),
against the design at `4e5aba6`, Designs 1 to 11 and their amendments, with `templates/reviews/implementation.md`'s
eight checks; the trio's order (chosen 1) and the lock once a process (chosen 2) above all, as msg 260 asks. Where it
names code, the code at `edd5732`. Nothing run.

**What holds:**

- **1, it meets the design:** each of Designs 1 to 9 has a part, and 10 and 11 are held across them; Done when 1 to 12
  each named in the part that shows it. Nothing built that the design doesn't ask for. My checks hold against it as
  planned: J1's `--root`, `ROOT_REQUIRED`; J2's logs by `logOf`, `days/` among them, every line by `lineOf`; J3's
  journal, torn line and its words; J4's gaps naming the store and `facts copy` filling a lost one; J5's pages and
  `pages-stale.jsonl`; J6's `commandRan` in its day's log; V20 by part 4; W1 to W3 by parts 5 to 7 and 10.
- **2, where it lives:** `src/facts/json/`, six files; Node only in `nodeFileOps.ts` and `nodeLock.ts`; nothing new in
  the folders over twelve. `facts/layout/lock.ts` kept as a face over the new core, so its callers don't change.
- **3, testable as built:** files, the lock and the clock are ports; `memoryFileOps` stoppable after each operation;
  the stepped clock for `STORE_LOCKED`; `TEST_DALBO_NOW` in part 1, before anything names a day. Design 3's stopped
  write is the unit property it should be.
- **4, the parts in order:** the ports, then the pure cores, then the store over them, then the config that opens it,
  then the trio; `init` only once there's something to make; the set last.
- **5, rollout:** this repo's JSON store after the land, rehearsed by me first, then devalbo's edit, `facts copy`, and
  the checkpoint's `.gitignore` lines, each with who does it.
- **6, words in docs:** each named, with whose and which part; but see 5 below.
- **7, before handoff:** the search's words, the merges, `--quick` then whole; the risk high, the whole review asked.
- **8, aligned with the code:** what it says of `edd5732` I read true where I looked: `storeKindOf` and `entryFor`
  reading `DALBO_STORE` two ways, `STORE_TYPES`, `holdingLock` taken by `init`, `facts copy`, `import` and `migrate`
  alone, `devParityStore`'s types, `draftOf`'s absolute path. The default configs' ids are their types (`sqlite`,
  `evolu`, `parity`, `tests/helpers/storeConfigs.ts`), so `DALBO_STORE=sqlite` stays good as an id: my slice-013a R8
  and R8b, and every test setting it, hold.

**Findings:**

1. **A JSON write that fails after its journal is synced isn't "nothing held"; settle it before part 3** (chosen 1,
   Design 3). Chosen 1 has "the JSON store refusing undoes SQLite's, and nothing is held anywhere". But part 3's write
   is: the journal written whole and synced, then each line appended and synced, then the journal removed. A failure
   after the journal's sync (a full disk on an append, a sync refused) leaves the journal, and the next open replays
   it: the facts are then in the JSON store, and in nothing else, after SQLite was rolled back. That's the opposite of
   what chosen 1 says, and of what the command printed. One of two, said in chosen 1 and held by part 5's "every
   refusal at every store, what's held after":
   - the JSON store undoes its own failed write before it lets go of the lock: the logs cut back to their lengths
     before, the journal removed and synced; so "nothing held" is true, or
   - a failure after the journal's sync is "held by the JSON store", `completable`, and SQLite is committed or
     undone as in 2.
     The first keeps `all-or-none` as the contract suite holds it (Done when 1); the second makes the JSON store
     `completable` on its own, which Done when 1 doesn't allow. So I'd take the first, and its failure to undo (a
     second fault) left to the replay, said.
2. **Why SQLite is undone when Evolu refuses after the JSON store took it** (chosen 1). The JSON store is "what's
   kept" (Design 5, formats.md 21); undoing SQLite leaves the trio with two gaps where committing it would leave one,
   Evolu's, which `facts copy` fills from either. If it's to keep the pair's behaviour (Evolu refusing, SQLite undone),
   say so; otherwise commit SQLite there, and `heldBy` is `[json, sqlite]`.
3. **The lock's order, said as a rule and held** (chosen 1 and 2). `init`, `facts copy`, `import` and `migrate` take
   `dalbo-store.lock` and then SQLite's write. The trio's write must too: the lock first, then SQLite's `BEGIN
   EXCLUSIVE`, never the other way. Chosen 2's take around all three gives that order, but only if nothing reaches
   `openJsonStore`'s write holding SQLite's write without the outer take. Otherwise two processes, one in each order,
   each wait until one is refused `STORE_LOCKED` at 10 s. Say the order in chosen 2, and hold it with a unit test:
   the trio's write takes the lock before SQLite's write opens.
4. **Once a process lets any body in, not only a nested one** (chosen 2). A count for the folder in the process lets
   a second take through while the first is held, nested or not. It's safe while a process runs one body at a time,
   as `devParityStore` already assumes ("one body at a time, a command opening one store"), but nothing holds it:
   `Promise.all` is used over stores in `facts copy`, `import` and the trio's `list`. Say the assumption in chosen 2,
   and either hold it (a unit test that two concurrent takes in one process are one hold, and the command's paths
   that would make two named), or pass the hold down to the body as a handle, so only a body inside it goes through.
5. **Words in docs: the refusals a trio adds to every write** (check 6). With the lock on every trio write, every
   command that writes can be refused `STORE_LOCKED` where it couldn't before, and every read can be refused a gap
   naming the JSON store (`STORE_PARITY`'s words). The catalog's rows for the writes (`slice add`, `set`, `assign`,
   `start`, `facts import`) and for `slices` should say so, in parts 3 and 5.
6. **A bad line that isn't the last, for cl-albo1: the design is silent** (Design 2, 3). A torn last line is dropped
   and said. A line before it that isn't JSON, or isn't valid for its kind, isn't covered by the design or the plan
   (`readLog` leaves validation to "the caller's schemas"). These logs are committed on `records`, where a merge or a
   hand edit can put one there (a conflict's markers, a line cut). Ask cl-albo1 for the contract: refused, with a code
   naming the log and the line, I'd expect, never dropped; and the unit tests hold it.

**My checks, against it:** nothing to change. J3 holds 1 whichever way it's settled, as it reads what's held after a
killed write, not why.
