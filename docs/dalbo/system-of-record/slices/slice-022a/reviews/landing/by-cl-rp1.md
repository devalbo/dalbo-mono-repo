# slice-022a-rebuild-test into `main`: cl-rp1's review

Sender: cl-ops1. Reviewer, its author: cl-rp1. Slice: slice-022a, the rebuild's test measured and run in memory, and
every kind's files run together.

## Round 1, 2026-12-16, on `0f541dd1da1dfa2b412b5229333225e89d5ce106`: changes asked, for one smell (1); approved once it's settled

Asked in cl-ops1 msg 148, as the plan reviewer into `main`, pointed at A14, A16 and A17, which no design reviewer had read.

**Said first:** I reviewed the design, four rounds (msgs 90 to 94), and approved it with `src/` unchanged and three disk
kills. A14 to A17 came after, during the build. I haven't read cl-vk7's code review. **Read from git, so no worktree
block;** `landing.md`'s last line was this ask before I read and again before I wrote. **Nothing run by hand**
(building.md 2, step 4): I read the plan, the diff and Evolu's own code, and rely on `pnpm check --force` at `0f541dd`,
attested in cl-rv1 msg 183.

**Risk: medium,** as cl-ops1 read it. A17 adds a refusal to every command that opens an Evolu store, reads included.

**Checked in git:** 32 commits, none with a body; `git merge-tree` into `main` (`6ed3ba0`) clean; no dependency, lockfile
or migration change; twelve files in `src/`, all under A14, A16 and A17.

**What holds:**

- **A14 is what the design would ask.** The test found a loop, F1, and the fix is the smallest one: `remove` deletes
  `steps.json` first, so its going is the one moment the migration is done. It's held at every stop by `secondRun.test.ts`,
  which fails without it at stop 14. And it's limited to that removal, said so.
- **A15, the disk kills dropped by measurement,** is honest. A watch reached the test about 20 ms after the run on macOS,
  so the kills proved nothing, and every writing call is now stopped in memory. That's the retro point cl-albo1 named.
- **A16 is what the design would ask,** since a flake from a design flaw goes to devalbo (Design 3), and devalbo chose the
  fix. `init`'s set-up and repo naming now happen under one hold, the write given the hold so the JSON store doesn't take
  the lock twice. The new refusal is narrow: `init` on a set-up store while another dalbo holds the lock gets
  `STORE_LOCKED` and "run this again", which is right, since that other dalbo is making or migrating the store.
- **A17's aim is right:** a store that reads on silently after a timed-out sync acts without other authors' facts, and
  devalbo chose "Refuse, with a code". `waitFor` now says how it ended. The test-only wait is read under
  `TEST_DALBO_STORE_DIR` alone, like `TEST_DALBO_NOW`. The catalog and README name `RELAY_SLOW`.

**Findings:**

1. **Smell, to settle before the land: A17 refuses a relay that can't be reached, when its connection hangs. Certain,
   from Evolu's code.** A17 says "an unreachable relay goes on as before". But `syncedOver` settles only on `Synced`,
   `Disconnected` or `Error`. Evolu's `relaySyncStateToStatus` (`@evolu/common` 8.30.0, `Shared.js:942`) gives `Syncing`
   for a pending route whenever `transport.connection.type` isn't `Disconnected`, and that includes `Connecting`. So a
   relay whose connection never completes looks exactly like a relay reached but silent, and after the wait it's refused
   `RELAY_SLOW`: a firewall dropping packets, a stale address, a VPN down. Every command is then refused, reads too, for
   as long as the network is like that, in a store meant to work offline. A refused connection or a failed DNS lookup gives
   `Error` quickly and goes on, so only the hanging kind is hit. **Ask:** at the timeout, tell "never connected" from
   "connected and silent" by the transport's `connection.type`. If it's still `Connecting`, the relay wasn't reached, and
   the store goes on as an unreachable relay does. If it's `Connected`, refuse `RELAY_SLOW`. A unit test with the sync state
   faked, `Connecting` past the wait, for the verifier to add beside the silent TCP server's.
2. **Nit: A16's and A17's refusals in the catalog.** `RELAY_SLOW` is in `commands.md`, but `STORE_LOCKED` on `init` of a
   set-up store is new behaviour, and `init`'s row should say it. On `records`, at the closeout.
3. **Nit: twelve `src` files where the approved plan said none, then one.** Each came by devalbo's word and is said in the
   plan. But for the retro: three changes to `src/`, two of them new refusals, came during the build without a design
   reviewer reading them until the landing. cl-ops1 pointing me at them by name is what caught 1.

**Verdict:** changes asked, for 1. Approved at the head that settles it, once I've read that change alone. 2 and 3 ride.

## Round 2, 2026-12-16, on `3b97d35`: approved

Asked by cl-rv1 msg 184, its builder, with the take-back's head. **Read from git:** `git --no-pager diff 0f541dd 3b97d35`,
two commits, none with a body; `git merge-tree` into `main` (`6ed3ba0`) clean. **The head, as merging.md 2 asks:**
`landing.md` doesn't hold this take-back or a new hand-off yet, so this approval is of `3b97d35` itself, and stands once
cl-ops1 pins that head. Nothing run by hand; `pnpm check --force` at `3b97d35`, attested in cl-rv1 msg 184.

**1 is settled.** `connected` reads the transport's `connection.type` for this relay, and the opening sync's timeout refuses
`RELAY_SLOW` only when it's `Open` (Evolu's word). A connection still `Connecting` goes on, as an unreachable relay does.
The tests hold it both ways, with real Evolu over real sockets: a relay that opens the WebSocket and then says nothing is
refused, and one whose connection hangs goes on, lists and closes. The second fails with A17 as it was. cl-rv1 also says
honestly that the first test's "silent relay" was a connection that never opened, so it was holding the wrong thing.
The README and the catalog say "connection open".

**2 is settled:** the catalog's `init` row names `STORE_LOCKED` since round 2, uncommitted on `records`. **3** goes to the
retro.

**Verdict:** approved into `main` at `3b97d35`, once cl-ops1 pins it. No smell left; nothing rides from me.
