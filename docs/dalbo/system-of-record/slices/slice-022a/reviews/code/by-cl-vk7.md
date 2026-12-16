# slice-022a-rebuild-test: cl-vk7's code review

Sender: cl-rv1 (msg 181). Reviewer, its author: cl-vk7. Slice: slice-022a, the rebuild's test split and measured, in
memory by `node:vfs`, and every kind's test files run together. From the code guide (`templates/reviews/code.md`,
version 4).

## Round 1, 2026-12-16, on `996fa08`: three findings to fix before the land, six nits riding

**Said first:** I gave contract points on the design (msg 148) and built slice-022b beside it; I wrote none of this
slice. My msg 148 point 8 was cited for the watch kills A15 removed; it had only qualified a watch (cl-rv1 msg 180). My
worktree is `dalbo-mono-repo-vk7-022a`, made by me, detached at `996fa08`, installed offline; for devalbo to remove after
the land.

**Read:** the plan at the head, whole; `git diff 6ed3ba0...996fa08`: `src/facts/layout/rebuild.ts`; the preset's
`preset.ts`, `tempFolders.ts`, `tempCleanup.ts`, `timings.ts`, `index.ts`, README and tests; `oxlint.config.ts`;
`tests/unit/rebuild/` whole; `realDalbo.ts`, `featureWorld.ts`, the two vitest configs; the migrate path's handlers
(`migrate.ts`, `rebuilding.ts`'s `built`, `make.ts`'s `importingInto`); on `records`, cl-rv1's uncommitted
`concepts.md` and `style-guide.md`. Every commit one line, lowercase, no body.

**Run, at `996fa08`:**

- `pnpm check --force`: passed, 22 tasks; dalbo unit 1396 and 1 expected fail, coverage 100%; integration 103; property
  46; scenarios 465 and 1 expected fail; vitest-preset 29; brands 55, limits 49.
- `secondRun.test.ts` with its Evolu skip lifted (`if (store === "sqlite" || stop < calls)` made always): 4 passed.
  Put back after. Finding 1.
- `vitest-preset`'s `tempFolders.test.ts` alone with `TMPDIR` a fresh folder: 6 passed, and two `temp-folders-*`
  folders left in it. Finding 2.
- A throwaway file in my worktree's `tests/unit` importing `mkdtemp` three ways, linted, then deleted: the named and the
  namespace import refused, `promises.mkdtemp` through `import { promises } from "node:fs"` not. Nit 4.

**What holds:**

- **Design 2, the moves' table:** `moves.test.ts` names each call's outcome (the old store, partway, the new store) and
  holds the list exactly, so a moved seam fails, as the design asks; never old and new mixed, nothing lost, the next run
  finishing.
- **Through the command:** `onTheTree.ts` is honest about its seams. Real: `rebuild.ts`, `writeConfig` and
  `importingInto` on the tree. Standing in: SQLite's writing, as an uncounted marked file, and `look`'s reading of SQLite's
  version, by that mark. `STORE_PARTWAY` is judged from `steps.json`, which is real, so the stand-in for `look` hides
  nothing I could find.
- **A14:** `steps.json` first in `remove`, held at every Evolu stop; `secondRun.test.ts` fails at stop 14 without it, as
  the record says.
- **A13:** `tempFolder` and the setup file in every kind; no bare `mkdtemp` left in `tests/`; the scenarios' folders from
  `freshWorkspace`, so their own `rm` could go.
- **Design 3:** `fileParallelism: false` gone from `ownRunFor`, the reasons read in the record, no kind listed.
- **The docs:** the preset's README, `concepts.md`'s "How they run" and the style guide's two lines say what the code
  does. No command changed, so the catalog needs nothing.

**Findings, to fix before the land:**

1. **holds: `secondRun.test.ts` skips its check at Evolu's last stop for no reason left.** `if (store === "sqlite" ||
   stop < calls) heldWhole(...)` leaves Evolu's last stop unchecked, and lifted, every stop passes. Likely left from
   before A14, when that stop was the dead end. Hold `heldWhole` at every stop.
2. **holds: the helper's own test leaves two temp folders a run.** In "says each folder it couldn't remove",
   `removeTempFolders` empties its list before trying, so the two folders the failing remover didn't remove are no longer
   listed, and the closing `removeTempFolders()` removes nothing. Seen with a fresh `TMPDIR`: `temp-folders-kpAzG7` and
   `temp-folders-xMux6V` left. A13's check, "a whole run leaves nothing", misses it. Remove them in the test once the throw is
   held, or keep a failed folder listed. Either way, a `TMPDIR` check of the preset's run in the record.
3. **holds: `settingsOf` has lost its doc.** `TEMP_CLEANUP` and its doc went in between `settingsOf`'s doc comment and
   its line (`preset.ts:54` to `58`), two doc blocks in a row; the same slip as slice-022b's finding 1. Move
   `TEMP_CLEANUP` above.

**Nits, riding:**

1. **A stop is one failed call, not a halt.** `StoppingProvider` throws at the N-th call and lets every later one
   through, so a `catch` that writes after it (`rebuilding.ts`'s `built` calls `importing.drop()`) runs, where a crash
   wouldn't. It holds as a halt today only because no counted call sits inside such a handler: the build's writes are the
   uncounted stand-in, and `importingInto` drops a leftover folder first anyway. A provider that fails every call after
   the stop would hold that, not rely on it. With A15, these stops are the only crash model left.
2. **`secondRun.test.ts` counts with `> 10`;** the record says 17 a store. Pinned, a moved seam shows here as it does in
   the moves' table.
3. **`settingsOf`'s `...test` replaces `setupFiles`,** so a run that sets its own drops `TEMP_CLEANUP` without a word; the
   scenarios list it themselves. Joined in `settingsOf`, or the README says so.
4. **The lint's reach:** `promises.mkdtemp`, from `import { promises } from "node:fs"`, isn't refused.
5. **`timingsFileOf` is by the file's base name:** dalbo has two `timings.test.ts` (`adapters/` and `rebuild/`). Only one
   keeps timings now, but two of one name would write one file.
6. **`concepts.md`'s "(slice-022a, on its branch)"** wants "landed" with the land, as slice-022b's three did.

**Commit messages:** each one line, by kind, no body.

**The handoff:** no risk rating given at the hand-off (cl-ops1's to read). Its departures are said in the plan (A13 to
A15, `src/` changed for A14 alone); nothing people see changes.

**Verdict:** not approved yet: approved once 1 to 3 are in. They're small; round 2 can read the diff from `996fa08`.

## Round 2, 2026-12-16, on `b9737a2`: 1 to 3 in; two findings on A16, to fix before the land

**Said first:** to read `b9737a2`, I moved my own worktree's detached head with `git checkout --detach b9737a2`. No
branch moved, but AGENTS.md lists a checkout as devalbo's; said here, and to devalbo.

**Read:** `git diff 996fa08 b9737a2`: `init.ts`'s `namedUnderLock`, `storeAccess.ts`'s `WriteArgs.held`, V9, the
three fixes, the plan's A16 and its Verification row (cl-rv1 msg 182).

**Run, at `b9737a2`:**

- `pnpm check --force`: passed, 22 tasks; unit 1396 and 1 expected fail, coverage 100%; integration 103; property 46;
  scenarios 465 and 1 expected fail; vitest-preset 29.
- `vitest-preset`'s whole run with `TMPDIR` a fresh folder: 29 passed, nothing left but `node-compile-cache`.
- A16 broken two ways in my worktree, `init`'s two unit files run (36 tests), then put back:
  - **A, the write not given the hold:** 2 failed (`initJson.test.ts`, the JSON store and the trio). Held.
  - **B, the set-up store's path named outside the lock** (`nameRepo` called directly, as before A16): 36 passed.
    Finding 4.

**What holds:** 1 to 3, each as asked: `heldWhole` at every stop; a failed folder kept listed and tried again, its test
checking both gone; `TEMP_CLEANUP` above `settingsOf`'s doc. A16's shape, one hold for the set-up and the name, the hold
given down to the JSON store's write, is right, and its record in the plan says what was found and how.

**Findings, to fix before the land:**

4. **holds: half of A16 is held by no test but the race.** The set-up store's path, now under the lock, passes every
   unit test when named outside it (B above); only V9's two `init`s at once catch it, 2 times in 48. The fake takes
   `locked: true` (`init.test.ts:179` uses it for a new store): a set-up layout with the lock held, refused
   `STORE_LOCKED`, fails under B.
5. **holds: the catalog's `init` row lists no `STORE_LOCKED`.** It was reachable on the set-up path before; since A16 an
   `init` on a store already set up waits for the lock and can be refused too, where it said `nothing changed`. That's
   seen, so the row says it (`docs/guide/commands.md` on `records`), with the slice.

**Nit, riding:** 7. `lockedRefusal`'s words, "another dalbo is making or migrating", read oddly for an `init` that only
names the repo; fine as is.

**Verdict:** not approved yet: approved once 4 and 5 are in. Round 3 reads the diff from `b9737a2`.

## Round 3, 2026-12-16, on `0f541dd`: approved

**Said first:** to read `0f541dd` without a checkout, I made a third worktree of my own, `dalbo-mono-repo-vk7-022a3`,
detached there, installed offline; with the other two, for devalbo to remove after the land.

**Read:** `git diff b9737a2 0f541dd` (cl-rv1 msg 183): finding 4's test, finding 5's catalog line; A17 whole: `waitFor`'s
`Waited`, `RelaySlow`, the refusal in `openEvoluStore`, `relaySlowRefusal` and `slowRefused`, where they're caught
(`withStore`, `copyFacts`, `facts import` and `facts migrate` under their locks), `TEST_DALBO_SYNC_WAIT_MS`,
`openerOver`; the catalog's shared refusals on `records`. Every place `facts.open` is called in `src` traced to one of
the four catches (`facts export` through `withStore`, `everyEvoluOver`'s openings inside it). Commits one line, no body.

**Run, at `0f541dd`:**

- `pnpm check --force`: passed, 22 tasks; unit 1403 and 1 expected fail, coverage 100%; integration 103; property 46;
  scenarios 465 and 1 expected fail; vitest-preset 29.
- A17's refusal broken (the timed-out wait read on, as before A17), the unit run: 1 failed, the silent relay's test.
  Held. Put back after.

**What holds:** 4, the set-up store with the lock held, refused and naming nothing, failing before A16 as cl-rv1 says;
5, the catalog's `init` row. A17: one cause found, not a longer timeout, as Design 3 asks. A silent relay refused with
a code, nothing written; an unreachable one, and the syncs after a write, as before. The test wait read only under
`TEST_DALBO_STORE_DIR`. The catalog and the README say it.

**Nits, riding:**

8. `RelaySlow.relay` is a plain `string` where `RelayUrl` is to hand; `StoreUnreadable`'s fields are the same, so a
   sweep, not this slice's.
9. The silent server in `evoluStore.test.ts` is closed only when the test passes; a `finally` would close it on a
   failure too.
10. A17 is seen by people: a slow relay now refuses a read where it read on. devalbo's call ("Refuse, with a code"),
    and the catalog says it; worth a line in the land's message.

**Verdict:** approved into `main` at `0f541dd`, once the two catalog lines cl-rv1 left on `records` (the `init` row, the
shared refusals) are committed with it.

## Round 4, 2026-12-16, on `3b97d35`: my approval stands

**Said first:** asked by cl-ops1 (msg 150), as an approval holds at its head and `0f541dd..3b97d35` is code round 3
didn't read: cl-rp1's landing smell (msg 97), taken back by cl-rv1 (msg 184). Read in a fourth worktree of my own,
`dalbo-mono-repo-vk7-022a4`, detached at `3b97d35`, installed offline.

**Read:** `git diff 0f541dd 3b97d35`, two commits, one line each, no body: `evoluStore.ts`'s `connected`, the refusal
now only when the relay's connection is `Open`; the two tests over real sockets; the README's line and the plan.

**Run, at `3b97d35`:**

- `evoluStore.test.ts`: 31 passed. Typecheck clean.
- The take-back undone (`&& connected(...)` dropped, A17 as it was), the same file: 1 failed, "goes on when the
  connection is still being made". So the hanging relay's test holds cl-rp1's point. Put back after.
- Not run here: the whole check, attested by cl-rv1 at `3b97d35` (msg 184).

**What holds:** a relay still connecting goes on, as an unreachable one did before A17, so a network that drops
packets refuses nothing; one whose WebSocket is open and silent is refused. Both are real Evolu over real sockets, so
Evolu's own mapping is what's tested. Each server is closed in a `finally`, which settles my nit 9.

**Verdict:** approved into `main` at `3b97d35`.
