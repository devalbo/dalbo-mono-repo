# slice-033d3: a trouble report says why

By cl-albo1, 2026-12-30 (UTC). `6fAxm4nN`, a part of slice-033d. Backlog item 444, its 1 to 4, and item 441's first. Added by devalbo, 2026-12-30T19:34:34.311Z: "yes". **What done means is agreed to start from** (ask 335), devalbo, 2026-12-30T19:38:31.902Z: "3 might require a fair amount of work and might need to be something passed in to command as a special type of logger... 4 seems like a script or set of commands that runs "when the error happens"...; other than that, seems like a decent starting definition of done". **Split in two by devalbo,** 2026-12-30T22:15:32.953Z, "yes, send part 1 to ops1": this slice's plan is `plan-draft.md`; what else was running and the swapping are slice-033d4, `../slice-033d4/idea.md`.

## What happened

A poll at 2026-12-30T19:28Z held the pages' lock for 75.6 s. Its report has how long, the load and one disk write; 74 s of the hold are in no step. So nobody can say whether dalbo was slow, or was kept waiting. `trouble/2026-12-30T19-28-58.114Z-27447.json`, till 2027-01-13, when a report is taken away for its age.

## What done would mean

- [ ] **A report says whether the command was at work or waiting:** the processor time it had, beside the time it took.
- [ ] **It says what memory the command used,** how often it waited for memory to be read back from disk, and whether the computer was swapping just then; or that one of these couldn't be had.
- [ ] **A long hold of the pages' lock says where it went:** read, looked up, made, written.
- [ ] **It names what else was running,** checks and test suites, by whose and which, as `dalbo view checks` does.
- [ ] **The line in the terminal says which it was,** at work or waiting, in a few plain words.
- [ ] **No command that isn't in trouble does more for it than read a clock or a counter.**

**Not in it:** the same numbers for ordinary commands (item 444, 5), and making anything faster (item 441).

## For the design

- **Where a hold's time went, by something handed in, as devalbo says.** By reading `main` at `11f02974`: a report's steps are timed from outside each store, around what it's asked, so what the JSON store does by itself, making pages, is in no step. That store is given `LockTiming` already, its clock and what times its locks (`packages/facts/src/basics/lockTiming.ts`). So a third thing handed in with those, `step(name, body)`, which the pages' code puts round its four parts. **It's a recorder of named times and not a logger:** no words, no levels, so nothing of a message can get into a report by it. In a test it's one that keeps nothing.
- **What else was running, asked when it happens, as devalbo says.** There's a timer that writes a first report while the command is still going, once it's past what it's allowed; that's when to ask. One that's over before then is asked of as it ends, when some of what slowed it may have gone: the report says which of the two it was.
  - **One list of questions, each asked by itself with a short wait of its own,** so another is one more line, and one that hangs or fails is said and stops nothing. To begin with: who has the shared workers, and the swap.
  - **By dalbo's own code where there is some, and not by a script:** the first is what `dalbo view checks` reads. A script somebody could set would be run as whoever runs dalbo, on a computer in trouble already; not here.
- `computerSchema` and `reportSchema`, in `packages/dalbo/src/recording/trouble/trouble.contract.ts`, are what change; a new field is optional there, as an older dalbo's reports lack it.
- `process.cpuUsage()` and `process.resourceUsage()`'s `maxRSS` and `majorPageFault` answer in Node 26.15.1 on this computer. Swapping needs another way, only as a report is made: how many pages went in and out between two looks (`vm_stat`), since how much is swapped has no fixed limit on macOS and stays high long after.
- **A report is asked for when the computer is at its worst,** so what it asks must not wait long, and one that can't answer is said.
- What a test that ran out of time needs, item 347, is the same: whether it's one piece of code is settled here.
