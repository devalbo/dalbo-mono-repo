# slice-070's finding: where the time of `dalbo slices` goes, and what would fix it

By cl-vk7, 2026-12-29. Asked for by devalbo, 2026-12-29T13:23:09.636Z: "can we create a spike to investigate the dalbo slices performance issue - that should be addressed immediately?" No code of this lands.

**The JSON store reads all 46 MB of its logs, four times, to find 0.25 MB of slices.** That's more than half of the command's time, and it grows with every message sent and every command run. Reading only the slices' own logs, with two smaller fixes in git, takes `dalbo slices` from 1.05 s to 0.44 s. The same cause makes `dalbo inbox` take 1.9 s and nearly 3 GB of memory.

## Where the time goes

One run, about 1.05 s, at `a3ebef87`:

| Part                                   |   Time | What it is                                                                                  |
| -------------------------------------- | -----: | ------------------------------------------------------------------------------------------- |
| Starting, before the first git program | 270 ms | Node and dalbo's code. `dalbo help` takes 300 ms in all. Not looked into: slice-031c did    |
| Finding which repo this is             |  50 ms | The same git question, `rev-list --max-parents=0 HEAD`, asked five times, one after another |
| Opening the stores                     |  35 ms | Nearly all Evolu's                                                                          |
| The four lists of slices' rows         | 640 ms | The JSON store's: about 450 for the first, then 50 to 80 for each of the other three        |
| What each open slice's branch holds    |  55 ms | 34 git programs for 7 slices, at most 7 at once, in up to five steps one after another      |

### The two questions cl-ops1 asked

1. **Is the first list's time the day logs being read, for a kind that isn't in them? Yes.** Whatever kind is asked for, the store reads and checks every line of every log. The four kinds `dalbo slices` needs are 959 rows of 103,088, all of them under `store/slices/`. The day logs are messages, labels, commands run and their measures.
2. **Is Evolu's first list work, or waiting? Waiting.** With Evolu alone it takes 25 ms, and beside the JSON store 449. The JSON store's checking keeps the one thread busy, so Evolu's answer isn't picked up till it's done. SQLite alone does the whole command in 0.42 s, and Evolu alone in 0.47 s.

**The 402 ms of git is a sum, not a wait.** Most of those programs run beside each other. What they hold the command up by is about 105 ms.

### It gets slower every day

The JSON store's four lists, the logs cut off at earlier days:

| Logs up to          |  Size | As it is | Reading the slices' logs alone |
| ------------------- | ----: | -------: | -----------------------------: |
| 2026-12-22          |  8 MB |   106 ms |                          22 ms |
| 2026-12-25          | 24 MB |   292 ms |                          21 ms |
| 2026-12-29, morning | 45 MB |   559 ms |                          22 ms |

That's about 12 ms for each MB. The logs have grown by about 5.5 MB a day since the 22nd, so each day adds about 65 ms. The daily's limit of 1 s, met by 0.91 this morning, won't be met for long.

### `dalbo inbox` has it worse

`dalbo inbox --unread` asks for eleven kinds at once, and the JSON store reads all its logs for each, all at the same time: **1.9 s, and 2.96 GB of memory at its peak.** `dalbo poll` asks in the same way, but wasn't measured.

## What would fix each part

Each was tried in a throwaway clone, on a copy of the store. Every one printed exactly what today's code prints.

| Fix                                                                  | `slices`, median | `inbox`, median |
| -------------------------------------------------------------------- | ---------------: | --------------: |
| Today                                                                |         1,048 ms |        1,906 ms |
| **A.** The JSON store read once for all the kinds a command asks for |           902 ms |        1,336 ms |
| **B.** Only the slices' own logs read, for slices' kinds             |           500 ms |       not tried |
| **C.** Which repo this is, asked once a command                      |         1,016 ms |       not alone |
| **D.** The branches looked up by fewer git programs                  |         1,032 ms |   doesn't apply |
| **A, C and D**                                                       |           851 ms | 1,273 ms (A, C) |
| **B, C and D**                                                       |       **439 ms** |       not tried |

With A, `inbox`'s memory goes from 2.96 GB to 0.77. With B, `slices`' goes from 0.96 GB to 0.23.

A fifth way was tried: every log read as text, but only the lines of the kinds asked for checked. It took 550 ms for `slices` and 1,335 for `inbox`, so it's no better than B for one or A for the other, and it has B's cost.

## What each would cost

- **A changes how the stores are asked.** The combined store asks each of the others for one kind at a time. It would ask for all of a command's kinds together, a question every store has to answer, so it belongs in the store interface. `dalbo slices` would ask that way too, in place of its four lists. It also makes the four of one moment, which they aren't today. No rule changes.
- **B changes a rule, so it's devalbo's to decide.** Today one bad line in any log refuses every read (slice-003a3, Design 3). With B, a bad line in a day log no longer stops `dalbo slices`. It would still stop every command that reads that log, and every write.
  - Tried: with a bad line put in a day log, today's code refuses with `STORE_UNREADABLE`, and B lists the slices.
  - Tried: with a slice's row moved into a day log, today's code reads it as if nothing were wrong. B refuses with `STORE_PARITY`, naming the row. With the JSON store alone, nothing would notice.
- **C is small:** the answer kept for as long as the command runs.
- **D is small,** and inside the git adapter: one `for-each-ref` in place of 14 `rev-parse`, and `rev-list --parents` in place of two. It saves about 20 ms, so it's the one to leave out if any is.

## What I'd do

**B, C and A, in that order, in one slice, with D if there's room.** B is what brings `dalbo slices` under half a second and stops it growing. A is what `inbox` needs. A changes the store interface, which slice-049 waits on, so it's better in before slice-049.

After that, starting up is the largest part of `dalbo slices`: about 270 of 440 ms.

**None of these stops `inbox` growing:** its kinds are in the day logs, so it has to read them. More than half of the logs' size is commands run and their measures, 24 of 46 MB, in the same files as the messages. `inbox` asks for neither. Kept in logs of their own, they needn't be read for it, by B's way of reading. That's a change to how the store's files are laid out. It wasn't tried.

## How it was measured, and what wasn't

- On a copy of the shared store, its JSON root changed to a copy too. Nothing real was written. The computer's load was 3 to 6, and no test suite was running.
- `slices`: 7 runs of each fix, 5 of A, C and D together. `inbox`: 4 of each. The fixes were run turn about, so a busy spell fell on all alike. "Today" came to 1,048 and 1,060 for `slices`, and 1,855 and 1,906 for `inbox`, in two rounds each.
- **Not measured:** the 2.0 to 2.8 s on a busy computer, and the first run's 1.46. By the daily's own figures, about 600 ms of that first run was outside what dalbo times, against about 200 in the later ones.
- The trial's code and scripts are in [`trial/`](trial/). The paths in them are my scratch folder's.
