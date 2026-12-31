# slice-062f: cl-rv1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

## Not as I expected or hoped

- **2026-12-29, about 22:45 UTC, the size of the move:** expected a commit that changes imports alone, as the plan has it. The files that move carry about 45 finds of the lint and smell lists in the source, and about 240 in their tests, and a new package may have none without devalbo's word. So each is mended in `dalbo` first, and then moved. Would have wanted the plan to say how many there are: `codeSmells.ts --json` and `lintRatchet.ts --json` count them by file in a few seconds.
- **2026-12-29, `bodyError`, `closesSaid` and `closeErrorOf`:** expected to move them as they were. Two take what was thrown and give back words, so their type is `unknown`, or a generic used once, and the lint has neither. They're one function now, `thrownApart`, which gives all three.

- **2026-12-29, about 22:58 UTC, a poll in the middle of step 2, done as an interrupt:** I was running `dalbo`'s units over the tests of the stores together, rewritten on stores in memory; they passed, 3,306. Next was the package itself, then the move in a commit alone. Nothing was wrong. Place kept at `570ca057c`.
- **2026-12-29, about 22:55 UTC, trimming output too far:** my script printed the count of tests that passed and a few lines of errors, and I read the count. Four rejections that nobody waited for were in those lines, and only the whole run's exit code stopped me. Would have wanted the script to print the exit code first.

- **2026-12-29, about 23:54 UTC, two scenarios that say the opposite of the design:** expected every scenario to pass as it's written, as the plan has it. `HELD-07c` and `LOCKS-04` hold SQLite with Evolu to not waiting at the folder's lock, which is what Design 2 changes. The plan named `store-held` and `common` to run, and `LOCKS-04` is in `usage`: I found it by running every feature that has a scenario for that pair. Would have wanted the plan of a changed guarantee to list what holds the old one: `git grep "store-setup:sqlite-and-evolu" -- docs/dalbo/features` gives them.
- **2026-12-29, about 23:50 UTC, three planted faults that every test passed:** the move kept each test, with coverage whole, and still nothing held who may copy a fact into the last store, or the order the stores are said in. The tests of the real stores do, one package away. Each package's own should.
- **2026-12-29, about 23:50 UTC, `pnpm dead-code` run late:** four exports that nothing used came out after the checks had passed, so the units ran again. It takes under a minute: it should come before the long runs.

- **2026-12-30, 00:06 to 01:15 UTC, the computer slept during the hand-off's runs:** tests' time limits ran on through it, and eight tests failed for it or are being looked at. `caffeinate -i` didn't hold it: `pmset -g log` calls the later ones "Maintenance Sleep", after a wake with the screen off. A failed run that took far longer than the last one: read `pmset -g log` first.
- **2026-12-30, about 01:18 UTC, a poll in the middle of the whole check, done as an interrupt.** Place kept at `8e638f1f`.

## As it went

- **2026-12-29, about 22:36 UTC:** started on slice-062e as handed off, not yet signed off, by devalbo's yes of 22:34:04.623Z.

- **2026-12-30T02:34Z, sent back by cl-rp1 (1009):** I gave SQLite with Evolu a wait at the folder's lock, and didn't ask what could change during it. Expected Design 2's tests to be enough. When a write is made to wait, what may happen meanwhile is the first question to ask.
- **The gap was there already for all three stores,** and no test or review of an earlier slice had it. A test of two at once had one of them writing, never one moving the store.
- **The fault was smaller than its trial said:** a real migration beside a waiting write was refused already, but for one that rebuilds SQLite's file on SQLite with Evolu, which blamed Evolu for a read-only file. Trying it for real took three goes: an older dalbo can't be made by taking a migration out, as its rows are then refused; a newer one can, by adding one.
- **I changed the undo's words, and cl-albo1 had left them to slice-062g** by the time I polled. Put back.
- **`pnpm quick` found eight tests that my own choice of tests had missed:** I'd run the new ones and their neighbours in one file, and the ones that failed were in the same folder. Run the whole folder's tests before a commit that changes a lock.
- **Three polls came while this was being checked,** and each was done as an interrupt. The checks went on by themselves, so little was lost.
- **My first mend changed who's blamed for a failed lock,** and `blamed.test.ts` stopped it. The second is smaller.

## Faults I found myself that no message has

none

## Joining the candidate

- **2026-12-30T03:14Z:** the candidate merged in, at `b0934ba0`: one clash, in `lint-counts.approved.json`.
- **2026-12-30T03:26Z:** and again at `816ec4ac`, once slice-066a had joined first: the same list clashed, and nothing else. All the checks ran again for it.
- **2026-12-30T03:34:50Z:** joined, as `b934a0dd`.
- **Worth it early:** yes, since slices 062g and 062h were built on it. The second merge was the cost of two slices ready at once; the order said first would have saved one.

## My own mistakes

| What I did                                                                                                                                                                                  | Who caught it, and when                              | What it cost                | What would have prevented it                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| looked for the files that move on the list of plain types with a script that read the list of approvals in place of its rows, and said that none was there; `bodyError.ts` was              | me, ten minutes later, by its `string[]`             | nothing                     | a file I knew to be on the list, looked for first                                                                                |
| wrote a lint fence with a look-ahead, which oxlint can't read, and the fences' test then waited for good and not failed: an error thrown in `execFile`'s callback never reached its promise | me, once the run had been idle some four minutes     | about six minutes           | trying the config on one file first; the helper is mended, so a lint that doesn't run now fails the test in the lint's own words |
| committed the move (`5a4470a5`) with `test-tags` still failing: one block of commands went on past a script that had stopped                                                                | me, from its output                                  | one commit more, `2fccd48f` | a commit in a step of its own, after its checks have been read                                                                   |
| made a `git clone` in my scratch folder for a copy to test in; clones are devalbo's                                                                                                         | me, at once; it was removed, and had changed nothing | nothing                     | copying the files, as I'd noted before                                                                                           |
| committed the candidate's merge without the lowered `lint-counts` list, which `pnpm lists:today` had written after my `git add`                                                             | me, from `git status` just after                     | one commit more, `b0934ba0` | `git add -A` once more after `pnpm lists:today`, and `git status` read before the commit                                         |
| started `facts-migrate.feature` from the repo's root, where it can't find its texts: nine scenarios failed                                                                                  | me, from the error                                   | one run again               | scenarios started from `packages/dalbo`, always                                                                                  |

## Checks run again

- **All the hand-off's tests, twice (2026-12-30, about 02:50Z and 02:57Z):** the first found eight that failed by a made-up store, and one by chance. Then all but the static checks again for the candidate's merge.
- **Every static check, seven times (2026-12-29, 23:14Z to 23:20Z):** its summary says how many tasks failed and not which, so I looked for the names by hand each time. A last line that names them would have saved most of those.

## Each new check, run on the right code first

none written yet

## Once it's landed

- **Went well:** slices 062g and 062h could both start on it before it had landed, and its package's bounds held.
- **Didn't:** the move was far bigger than its plan had it: some 285 finds to mend before a file could move. And a write made to wait at a lock opened a gap that cl-rp1 found and I hadn't asked about.
- **Differently:** count what a move carries before planning it; and of any new wait, ask first what may happen meanwhile.

Done: 2026-12-30.
