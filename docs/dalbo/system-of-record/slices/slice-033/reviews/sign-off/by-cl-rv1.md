# slice-033.reconciliation: cl-rv1's sign-off

Template: review, version 6, 2026-12-22T19:30Z; read by the sign-off guide, version 4, 2026-12-14T01:04Z.

Sender: cl-ops1 (msg 248). Reviewer, its author: cl-rv1, the verifier. Slice: slice-033, built in halves.

## Round 1, 2026-12-22, on 219a76ae6c8dec50c59e73ae666c366ca365e19d: approved, with findings

**Read:** the head, tree `4f27a1b1`, in my own worktree, detached there. cl-vk7's `925b2285`, my `6f3088e4`, the slice's `e7c87151` and `main`'s `f125945f` are all in it, and nothing of mine
is changed since my hand-off. Against my verification plan, the contract and the plan's "Done when". I read the new code that opens, holds, looks and makes; not every changed file.

**What holds:**

1. **Every check in the plan is built,** and none is weaker, but as its "What went differently" and amendments say.
2. **Each fails when what it checks breaks** (H3). Ten faults planted one at a time in throwaway copies of the head, the source put back after each:

   | The fault                                 | Caught by                     |
   | ----------------------------------------- | ----------------------------- |
   | SQLite's wait set after WAL, as on `main` | HELD-01, both sets            |
   | no wait at all                            | HELD-02, both sets            |
   | Evolu's lists from its cache              | FRESH-01, 02a, 02b, both sets |
   | the second look taking no turn            | P14, P16, P17, P-ORDER        |
   | the body's flag read as the list ends     | P16, P17, P-ORDER (seed 180)  |
   | a live maker's folder cleared             | FRESH-07, both sets           |
   | Evolu alone taking no lock                | HELD-07a                      |
   | Evolu taking the folder's lock in a pair  | HELD-07c                      |
   | a crash's exit 1                          | CRASH-01, 02                  |
   | a backup copying a making folder          | BACKUP-01                     |

   Evolu's lock in a pair took three tries: my first two broke `init`, before the check was reached, so they showed nothing. An eleventh fault wasn't caught by mine: finding 1.

3. **They pass at the head.** Mine, run here: `store-held.feature` 61 passed; the seams 54; P-ORDER and TX-05 3; `jsonStoreBroken` and `commandsRecorded` 19. **The whole is cl-ops1's run,** `pnpm check
   --force`, exit 0, 24 tasks, none from cache (msg 248): unit 2,034 and 1 expected fail, integration 103, property 77, seams 54, scenarios 1,676 and 1 expected fail. I didn't run it again.
4. **Nothing regressed:** `common.feature` and `facts-copy.feature`, with ALL-14 and COPY-09, and TX-05 and J7 are as on `main`, and pass. `jsonListsBack` and `steps.ts` changed only in how a store is opened and closed.
5. **No new coverage exclusion.** Coverage is held by cl-ops1's run. Two approved rows changed: a folder's count down from 21 to 17, and `evoluRelay.ts` at its new path, agreed by devalbo.
6. **e2e:** none for this slice.

**H1, many at once, nothing refused or lost.** By chance, so it shows little alone; on `main` these failed:

| Two sends at once                                              | Pairs | Both kept |
| -------------------------------------------------------------- | ----- | --------- |
| one author with a database: the trio                           | 24    | 24        |
| the same, Evolu alone                                          | 24    | 24        |
| the same, Evolu alone, a relay running                         | 24    | 24        |
| an author's first two commands: the trio                       | 24    | 24        |
| the same, Evolu alone                                          | 24    | 24        |
| two authors, the trio, 0 to 100 ms apart (`two-sends-at-once`) | 96    | 96        |

And five authors sending without a pause on one trio store: 250 messages, none refused.

**H2, timings,** the trio, 250 messages by five authors, `main` and the head in turn, ten runs each, the median: `slices` 403 ms and 398; `poll --self --check` 577 and 589; `sliks` 444 and 460. Each printed the
same on both. So `poll` and `sliks` are 12 and 16 ms slower, as cl-vk7 found (msg 299); cl-albo1 has said it doesn't hold the landing (msg 769).

**S1:** one `new DatabaseSync` in `src/`, in `sqliteFile.ts`; the lint refused a `node:sqlite` import planted elsewhere. **S2:** `BEGIN` in the three files named and nowhere else; no `close` of a store left but SQLite's own disposer
and a refused open's clean-up.

**The docs agree with what's built:** `stores.md`, `style-guide.md` and `commands.md` on `records`, and the package's README, but for its "nothing written", cl-ops1's (msg 248), which goes into slice-033a's build with `backup.ts`'s `making-` filter.
I agree with both, and that neither holds this. `commands.md`, `stores.md` and `style-guide.md` say "on its branch" till the land.

**Findings:**

1. **Not blocking, check.** HELD-05 is to show a store left by a killed dalbo and then held is `STORE_LOCKED`, never unreadable. With `isBusy` taking code 5 alone, not 261, it still passes: its state doesn't bring 261 about. Two unit tests
   do hold it, and fail with that fault, so nothing is unheld; the scenario shows less than my plan says. — open, mine

**Verdict on 219a76ae: approved, with findings.**

## Back and forth
