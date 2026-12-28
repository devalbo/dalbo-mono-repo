# slice-031b: cl-vk7's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

## As it went

- **2026-12-23, the tests' names before the slice, taken twice:** `vitest list` leaves out every test a helper declares, the shared test's among them, and exits 1. A real run's JSON report has them all. **What would have shown it sooner:** its count beside a run's own.
- **2026-12-23, my quick check looked at less than the whole one:** it formatted `packages/dalbo`'s `src` and `tests`, not `bin/`. So the whole check I started at step 2's end stopped after 3 seconds on `bin/generateSchemas.ts`, nothing else run. It now runs the format check as `pnpm check` does. **What would have shown it sooner:** making the quick check from the whole one's own tasks.
- **2026-12-23, I ran my four suites beside a whole check in another worktree.** The load went to 166, and the integration tests took past two minutes. Nothing failed. One at a time since.

## Faults I found myself that no message has

- **`SliceState` was two things by one name:** the row's word, of the repo's own list, in `kinds/brands.ts`, and the closed set the moves are made of, in `sliceSchema.ts`. With one entry a package, whoever asked for the row's would have been given the other's. Neither the contract nor I had seen it; the tool that writes the entry said a name was defined twice. The row's is now `SliceStateWord`; its brand's registered name, and the data, are as they were. Fixed before the move, `step 3: the row's state word named apart from the closed set of states`.
- **Two tests that read all of `src/` would have gone on passing, reading less:** no stub left, and no catalog word spelled out. Each reads every one of dalbo's packages now.
- **One of my own scripts cut the wrong lines from a test,** taking imports out by line number after it had already changed the file. The types refused it at once; the test was put back from the commit, and the script mended.

## Checks run again

none so far with nothing changed.

## Each new check, run on the right code first

- **Step 1's 24 new tests, 2026-12-23.** 22 of them first ran with their own package's tests, four runs at once, 4 to 8 s each; the last two with the whole unit run. **One failed on the right code:** I'd written that an undone write leaves nothing under `store/`, but its pages stay named stale, on purpose, for the next write to put right. The test was wrong and was mended. The time was no more than running them once, which I'd have done anyway. None has been run on a fault yet: that's the planted faults', case 13.
- **`package-rules`, the check of each package.json, 2026-12-23.** On the right code first: passed, 0.16 s. Then on `dalbo-limits` added to dalbo's own package.json: refused, for that. Nine more faults are its unit tests.
- **The lint's fences, 2026-12-23.** Before they were written once each, every file's rules were worked out by script, and again after: only the five files that needed tightening differ. On the right code first: passed. Then ten imports planted in each of `dalbo-facts` and `dalbo`, 20 in all, 4 s: each refused for its own reason, or allowed where the contract allows it.
- **Released, by each folder, on real git in a scratch repo, 2026-12-23** (case 11): all committed, released; a new file in each folder in turn, not released and that folder named; a folder that isn't there, not released.
- **Two dalbos, `main`'s and this one's, given the same 29 commands on each of five kinds of scratch store, 2026-12-23,** at `dalbo-facts`' head. All 145 print the same and exit the same, and the files they leave have the same names and the same text; ids, times and Evolu's own file names are levelled first, and the database files' insides aren't compared. **My first run of it was hollow:** it said 80 of 80 the same, but no store had been set up, so all but `help` were refused, the same both ways. The exits, printed beside the count, showed it; it now stops if `init` fails. It took three more tries to level the ids and times, about 40 s each. Not run on a fault yet.
- **Start-up, the same day:** `help` and `slices`, ten runs each by turns, three times over: this one's median is from 1 ms quicker to 5 ms slower than `main`'s, of about 300.
- **The fences, planted in each package as it moved, 2026-12-23:** 135 at the end, about 40 s, each refused for its own reason or allowed where it should be. Two were "bad" on the way, both my script's table being wrong, not the lint.
- **slice-031a's faults, each against its store's own tests alone, the right code first each time, 2026-12-23:** SQLite's three, 13 s; the JSON store's two, about 10 s; Evolu's five, 60 s. All caught, and all by the shared test.
- **What reruns what, 2026-12-23** (cases 3 and 15): in a scratch clone with each tool replaced by `true`, so moon's own hashes decide and nothing is really run. Nothing changed: none of 31 ran. Then ten changes, one at a time: 24 s for them all. Done with the real tools it would have been some hours.
- **The two dalbos again, at `dalbo-store-tests`' head:** 145 of 145 the same, 68 s.
- **Case 6, a copy of the shared store read by both dalbos, 2026-12-23:** the same rows of all 36 kinds from each store, before and after a write; 36 s of work. Two things could have reached the real store from the copy, and were seen to first: its config names the records' own folder as the JSON root, and its Evolu databases carry the real secrets, so a relay running would have joined them. The copy's config was changed, and every command given a relay nothing listens on.
- **Three faults in what pairs the stores, 2026-12-23,** the right code first: 1 m 44 s for the four runs, each run `dalbo-store-tests` and `dalbo`'s tests of the facts. All caught by both.
- **`ownFolders.test.ts`, mended, the same day:** passed on the right code, and with an empty folder left beside the packages; failed with one of dalbo's folders misnamed. A few seconds. **It had failed a whole check at `cf0695d5`** for folders left behind by a branch switched away from. **What would have shown it sooner:** running it in a worktree that had held a later commit.
- **The fences again, for cl-rv1/380, 2026-12-23:** 37 imports planted under the config as it was and as it is: 16 refused, then all 37, 0.6 s. **My 135 had missed it:** I'd planted `node:fs` and never `node:fs/promises`, though the repo uses that one most. **What would have shown it sooner:** planting the names the code really imports, not one I thought of for each fence.
- **A page only the held rows name,** in the JSON store's made-up pages: passed on the right code; 2 tests fail with either of the two places given no rows. Each run takes a second or two.

## Once it's landed

- **Went well:** two dalbos, `main`'s and this one, given the same 145 commands, and moon asked what reruns what with every tool replaced by `true`. Each answered in about a minute what the suites can't. And the landing's full check passed the first time, 44 of 44 tasks, on a slice that moved most of the code.
- **Didn't:** the lint's fences took three of us and three rounds. I planted 135 imports and took that for enough; cl-rv1 then found Node's deeper paths, and cl-rp1 Node's bare names and a package's own `shared-test/` (cl-rv1/380, cl-rp1/305). They weren't found by looking harder, but by each of us having a different list. And I didn't say in the plan that the land needs `pnpm install`, though I'd made five new packages: cl-ops1 met it at the candidate.
- **Differently:** a list of plants is a test from the first day, so the next one's rows are added to it and none is lost. slice-031f starts with that one: 251 rows, from all three lists, in 0.2 seconds. And a slice that adds a package says in its plan what each checkout has to run after the merge.
