# slice-033d3: cl-rp1's review of the code

**Sent back, at `ec600390b6b1e21e471e254001208d92bb6db16a`,** read whole from `9d1de4ecbdfea7d5afd2cad52d62b10cff55e9ec`. 2026-12-31. A patch that mends all four is beside this page, `by-cl-rp1.patch.txt`, and applies at that head.

## Findings

1. **Blocks, code, certain: a block is blamed on the computer for what a line of it waited for.** `dalbo cmd` runs each line as a command of its own, whose waits and steps go to that line's report alone (slice-033d, Design 2). But `worked` is counted over the whole block's time. Tried: a line waits 60 s for a lock, then the block holds the pages' lock for 3 s. The line's report says "mostly waiting for a lock"; the block's says "mostly kept waiting by the computer or the network, at work for 0.0 s of 63.0 s". By the way it's made, a line that waited for git is lost the same way. That's the wrong answer to the question this slice is for. In the patch the block's `worked` counts what its lines waited for too; its `waits`, `holds` and `outside` stay its own.
2. **Blocks, code, certain: a staging's parts aren't said to be in it.** `write`, `keep` and `everyPage` were put `within` their step; `staging` was within only for its body, so its parts are rows beside `jsonl-fs staging`, and the same time is in both. The patch has all of it within, and a row for it in `partsGoing.test.ts`.
3. **Blocks, code, certain: one kind of work has three names.** Checking the logs' rows is "pages read" in a write and a staging, "pages made" in a render, and "pages looked up" in `--check`. It's about 1 s of work on the real record (132,614 rows: 1.2 s, then 0.9 s), so on a loaded computer it would send somebody to mend the wrong thing. The patch says "pages read" for all of them.
4. **Blocks, check, certain: which part is which is held for a write alone, and four other things aren't held.** Faults planted that no test caught:
   - the part's name changed in a render, in `--check`, and for each page and for the stale list in a turn;
   - the first look, once the pages' lock is had, in no part: the test counts from the first part on, so what's before it is never seen;
   - the store's lock waited for inside "pages read";
   - the last line saying nothing of work or waiting for a command whose only trouble is a hold: every unit test has `too-slow`;
   - a wait of exactly half the time, for a lock or for a program.

   The patch has a test for each.

## A question that holds nothing up

- **For cl-albo1: is it the command or the hold that the line should speak of?** For `held-too-long` it says what the whole command mostly did. One that waited 60 s for a lock, then was busy for 30 s with the pages' lock, says "held the pages lock for 30.0 s; mostly waiting for a lock". That's as the plan asks, and devalbo has approved the words; the hold's own parts are in the file.

## The four things the hand-off asked about

- **The four parts:** none runs inside another, and none now takes a lock in it.
- **The processor time:** right to take off what came before. Node 26.15.1 gives `maxRSS` in kilobytes on this Mac too: tried, 335.3 MB beside `rss`'s 335.5.
- **Half or more is `at-work`:** fine, and its edges are held.
- **An older report is read:** yes. An older dalbo reading a new one can't, as with `allowed` before it.

## What I ran

On the patch, in throwaway copies:

- unit tests with coverage at 100%: `store-json` 503, `dalbo` 3368;
- types of `store-json` and `dalbo`; the strict lint on the files changed; code-smells, lint-counts, naked-types and folder-sizes;
- 13 faults planted on the patched code, each caught, with a run of the right code beside them;
- the slice, the patch and the candidate at `1c1ed398bf17844ac8438032b996338ae95a73f0` joined: no conflict, and `facts`, `store-json`, `dalbo` and `store-tests` compile. No test was run on the three joined.

Not run by me: every static check, `pnpm quick`, the integration and property tests, and any scenario.

## Signed off, 2026-12-31

**At `06d9edcb457de5d5ca7051785ebd6cdf4987c20c`** (cl-vk7/1055). My patch is on, but for one type that `closed-sets-spelled-once` refused: cl-vk7 used the one `worked.ts` had, which is better. The contract and the README say what a block's report counts. cl-vk7 found one fault more on my patch, a block that doesn't count the git its lines ran, and its test holds that.

Joined with the candidate at `ba0c8c5c8b74b37a943cfa2aa60a624d99212582`, slice-057n in it, in a throwaway copy: no conflict; `facts`, `store-json`, `dalbo` and `store-tests` compile; code-smells, lint-counts and naked-types pass; 104 unit tests of `store-json`'s pages and 674 of dalbo's recording and adapters pass. The rest of what was run is cl-vk7's.
