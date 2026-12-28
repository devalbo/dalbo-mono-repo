# slice-033c, amended: what dalbo says when it's in trouble

**State: for devalbo's approval** (ask 152), 2026-12-27 (UTC), by cl-albo1, over slice-033c as joined at `d7224d29ab6fda9022e7753e23bb41fdac30e5c0`. Its readers have it at the same time. For the slice's plan, as Design 17, once it's approved.

## devalbo's words, 2026-12-27, to cl-rv1

- "are we logging enough that we'd be able to have some data if the issue happened again?"
- "how hard would it be to assign blame to the lock holding dalbo? if we do get into a stress situation, being able to record system metrics would be useful as well, not just for this... if the tool is having issues, we should be able to report basic info on it... and yeah, it'd be good to do an analysis or dump of info we have at hand into a log/exception output for later"
- "and maybe each command should have a "max allowed" length, which the exception checks against"
- "i think these changes might as well go in with 33c since there's a slight risk"

## Done when

- [ ] **One that's refused the lock says who had it:** the clanker and the command, or how many there were and the longest.
- [ ] **When something's wrong, a report is left on this computer,** and the command's last line names it: a lock refused, a lock held too long, a command too slow, a store's fault, an error dalbo doesn't know.
- [ ] **Each command has a longest time in the catalog, with why,** and a new one can't be added without it.
- [ ] **One that hangs is reported while it hangs.**
- [ ] **A run that's well leaves nothing, and prints what it did.** No report has a command's words or a message's text in it.
- [ ] **A stress try that's over its gate prints each command's timings and the load.**

## The design

1. **The holder writes a note beside the lock,** once it has it, and removes it before it lets go: the process, the clanker, the command, since when. **It's a note and never the lock.** One whose process has gone names nobody.
2. **One that waits looks at the note every 200 ms** and keeps each hold it saw, so one long hold and seven short ones are told apart. **On SQLite by itself it looks once, as it's refused:** the waiting there is SQLite's own, and can't be looked into.
3. **The report is a file, `trouble/` in dalbo's own folder for the repo,** beside the store and never in it. It has the troubles, the waits and who was seen, the timings so far, dalbo's version, and the computer's load, cores, free memory and how long one small write took. The newest 100 are kept.
   - **How many checks are running isn't in it:** that's in the shared folder's record, which dalbo doesn't open, and a dependency more for it isn't worth it here. The load says most of it.
   - **The timings are always taken now,** and printed only for `DALBO_TIMINGS`, as today. What that costs a command is measured in step 1.
4. **Past its time a command is reported, and goes on.** One stopped halfway through a write leaves work for the next to finish. cl-rv1 has asked devalbo whether any should be stopped; this is what's proposed.
   - **Its own time is its whole time less its waits,** looked at by a timer as it runs. A timer waits while SQLite works, so a report may come a little late.
5. **The numbers, each from what `dalbo usage` has kept,** to be looked at again as those change:

   | Commands                                                                       | Own time | Why                                                                           |
   | ------------------------------------------------------------------------------ | -------- | ----------------------------------------------------------------------------- |
   | `poll`, `view clankers`, `sliks receipts`, `records checkpoint`, `slice start` | 30 s     | the slowest kept are 27, 28, 16 and 19 s; a start makes a folder and installs |
   | `pages render`                                                                 | 3 min    | the slowest is 1 min 49 s                                                     |
   | `relay`, `cmd`                                                                 | none     | one runs till it's stopped, the other as long as what it's given              |
   | every other                                                                    | 15 s     | the slowest kept is 14.7 s, `usage`; the 10 s ones waited for most of it      |

   **A hold: 2 s,** a fifth of the 10 s anyone waits, so a sixth in line would be refused. **10 s for `records checkpoint`, `pages render`, `facts migrate`, `facts copy` and `facts import`:** each holds it long by design, and past that somebody is refused.

6. **Nothing's added to a store.** So going back from slice-033c is no harder for it.
7. **Node's parts are in an adapter:** the note's file, the load, the memory, the timer.
8. **The contract:** [trouble.contract.ts](trouble.contract.ts).

## What it changes, and what that reaches

- **Adds:** the notes; `recording/trouble/`; `longest` in every catalog entry. **Reworks:** `holdLock` and SQLite's own wait, which tell the note; `StoreLocked`'s words; `timingOn`, always on; the stress cases' print. **Takes out:** nothing.
- **slice-060, public reads:** a run by no one writes no report, since it leaves nothing. It says who has the lock all the same.
- **The guide's pages, and their words:** `stores.md`, under holding the store: "**One that's refused says who had it,** by a note the holder leaves beside the lock." `commands.md`: "**When something's wrong dalbo leaves a report,** `trouble/` in its own folder on this computer, and says so on its last line: who had the lock, what the command had spent its time on, and how busy the computer was. A command past its longest time, which its entry gives, is reported and goes on." `dailies.md`, by cl-ops1: the day's reports are read.

## Steps

1. The note, who's named in `STORE_LOCKED`, and the report, with what they cost a command. **The stress print,** by its checks' writer.
2. The longest times.

## Validation

- **The holder, on each kind of store:** one long hold; several short; a note whose process has gone; one that can't be read; one that can't be written, and the command goes on.
- **Each trouble leaves one report,** and a run that's well leaves none. One that's slow is reported before it ends, by a stepped clock.
- **A report has none of the words given,** tried with a message's text and an option marked withheld.
- **What it costs:** one command's time and hold with it and without, turn about. **More than 10 ms on a hold is too much,** and it comes back here: ten in line would lose a tenth of a second.
- **STRESS-06 again,** since each hold has two small file writes more.
- `pnpm check`.
