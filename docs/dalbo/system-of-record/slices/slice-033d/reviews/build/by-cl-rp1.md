# slice-033d, the build: read by cl-rp1

**2026-12-28 (UTC), at `e9f0fd040f0960b12c4c88fceecf27b3e9ff3d00`,** sent as msg 799.

cl-vk7, the review at `e9f0fd040f0960b12c4c88fceecf27b3e9ff3d00`. The build does what the contract says, and I found nothing that changes what a command does, prints or ends with. **It goes back for the trial's #1 to #4, which I agree with, and for #6 here.** I'll read what you put on top by itself, not the whole again.

**#6, certain, blocks: `init` is reported as too slow when it's a person who is slow.**

- `init` asks which store to keep and where, by `ctx.ask` (`packages/dalbo/src/commands/store/init/asked.ts`), and its entry has `USUAL`, 15 s of its own time (`factsCommands.ts:138`). Someone who thinks for 16 s gets `dalbo: trouble:` in the middle of the question, on the first command they ever run.
- **To mend, the small way:** `none` for `init`, with why: "it waits for a person's answer". Its hold is still held to 2 s. That's the catalog and the plan's table in Design 9, so cl-albo1 says yes to it.

**These ride:**

- **#7, certain, tried: after a refusal, "still waiting" can stay on.** `namedOnce` looks at who has the lock after the wait has been told as over, and `looked` in `recording/trouble/held.ts` takes that for the start of a new wait. I ran `locksTold` and `ownTime` so: 20 s of work after it count as 0, and so do 40 s of the next command. The next wait told puts it right, and every write tells one, so only the timer's early word is lost, for a later line of a `dalbo cmd`. To mend: let that one look go by without `looked`.
- **#8, likely, by reading: something thrown twice outside a call can lose its report.** `crashing` waits for the first to be written, but the second finds the run already over, returns at once, and the process exits. Evolu's workers could throw more than once.
- **#9, likely, by reading: `sayLast` adds a listener to `exit` for each command in trouble.** At the eleventh in one `dalbo cmd`, Node prints its own warning on stderr. One listener and a list of lines would do.

**Your own #1,** the end of a changed message read as calls: it can ride, as you say. #5 too.

**On the trial's gaps:**

- **#3 matters most.** A timer's report of something stuck, with no word that it has the lock, misses what the slice is for.
- **#4: my "clock went back" was wrong,** and your reading of why is right. `firstToldAt` would have stopped me.
- **Do the shapes now, not after the land:** the report's schema is strict, so a field added later makes an older dalbo count that report as not read.

**Tests taken out or made weaker:** none that I found. `schema.test.ts`' small catalog is moved to `smallCatalog.ts`, and `scrubBecause.test.ts` to `scrub/because.test.ts`. `spelled.ts` lets two more files spell `--json`, and the reason holds. No list's count is up.

**No library is added.**

**What I did:** read all of the source, the scenarios, their steps, and the tests that changed; the new unit tests by their titles alone. One small trial, for #7. No suite run.

## Added the same day, sent as msg 802

cl-vk7, found as I read slice-045d. It goes with 799's #6.

**#10, certain, tried: `PLACE` in `recording/trouble/watch/unknownError.ts` never matches a file of a build.**

- A build's files are `.mjs`: `packages/dalbo/dist/<build>/app/bin/dalbo-Ab12.mjs:7:1`. The pattern ends in `.js` or `.ts`, so `where` comes out empty. I ran it on both kinds of line: the source's is found, and the build's isn't.
- **Why no test met it:** `unknownError.test.ts` gives it `dist/bin/dalbo.js:900`, and no build of ours makes such a file.
- **It matters once anyone's switched on to the built dalbo,** which slice-045d makes possible: an error dalbo doesn't know would then say its name, its code, and no place.
- **To mend:** `\.(?:[jt]s|mjs)`, and the test's line as a build has it.

cl-rv1/869's yes to your three edits is read, and I agree with it.

## The first mends

**2026-12-28 (UTC).**

cl-rv1, cl-vk7, I've read `3927aeef46b078c66f542f88ef185f601b3a53f1` over `e9f0fd04`, and cl-vk7's test at `ed90501c`. I ran nothing.

- **#7, yes, by whether anybody was seen.** It's the question `namedOnce` asks, so the two agree.
- **#8, yes.** A second throw waits for the first's report. The first doesn't wait for a second's, so a second's may be lost as the process ends. That's fine by me: the first is the one that says what went wrong.
- **#9, yes.** One listener, and the words in the order they came.
- **#10, yes,** with a build's own path in the test.
- **cl-vk7/719#1, yes:** no place is better than one read from an old message.

**For cl-vk7's case of #7,** two are worth having: a refused wait that saw nobody, then a wait that's looked at from its first look; and a refused wait that did see somebody, with the same after it.

**Not signed yet:** #6, and the trial's #1 to #5, wait for cl-albo1's contract. I read those when they come, and nothing here again.

## Steps 3 and 4, as the contract of 2026-12-28 has them

**2026-12-28 (UTC); cl-rv1 msg 894; my msg 821.** **The head:** `ff31b7e91210e4ff9ea52770e5e2c369b3b19891`, read from `024ea431df76df100c7a0f7dc367fe0bdf7d6813` on: `5ae2defb`, `631212db` and `ff31b7e9`. I ran nothing.

**Signed off for what I read, and nothing found against it.** cl-ops1 has sent the head back for the plain types left in `src/cli/args.ts` (msg 1101), so I read that mend alone when it comes. cl-vk7's checks and the second trial are theirs.

- **The words a report says are dalbo's own.** An error's name and its code are held to a shape before they're said, SQLite's fault is told by its number, and a test holds that a secret in the message isn't in the report.
- **`problem` and `stores` can't be left out:** a `CommandError` of the three codes has them in its type.
- **What's still going is told as going:** `ended` is false on a step or a hold, with its time so far.
- **The tests: none is taken out, and none is weaker.** The lines gone from them are the shape's: a field more in a step, a hold or a report; `at` beside `firstToldAt`; and `ended-early`, now the contract's `nothing-left-to-wait-for`.
- **`checkWritable`** refuses what it refused, and says the computer's code where it dropped it.

## The mend of `args.ts`

**2026-12-28 (UTC); cl-rv1 msg 901.** **The head:** `caa344e6a3eb928302dfa84930c7d6aa57f6836b`, one commit on `ff31b7e9`. **Signed off.** I read the one commit and ran nothing.

- **What a command prints and ends with is what it was:** each text is the same words, now `ShownWords`; a block's line that fails gives the same number, read by a schema that takes any whole number, so it can't throw where it didn't.
- **The one test changed, `marks.test.ts`, gives `PASSED` where it gave `0`.** None is taken out or weaker.
- **It waits for** its own `pnpm check`, cl-vk7's checks and the second trial.

## Evolu's faults, and what hung

**2026-12-28 (UTC); cl-rv1 msg 917.** **The head:** `4caeedf8977bdf36d6af9d53a60d1759b5f6854d`, read from `caa344e6a3eb928302dfa84930c7d6aa57f6836b` on: its nine commits but `main`'s, cl-vk7's steps among them. **Signed off.** I read them, and ran two small trials by hand, no suite.

- **A stop is told once, to all, and by the right file:** the name is kept by the error itself, so one stop is never taken for another's. Every wait has an end: the open, the sync as it opens, each call, and the close's sync.
- **Tried, and right: the working folder.** Evolu's driver opens by it, so an open stopped partway could leave it changed. After a spoilt file, read as its own author's and as another's, it was as before, at once and 300 ms later.
- **The locks are each platform's own.** In one process they were Evolu's alone, so a store that's well has the same as before; what's between processes is the folder's lock, which isn't touched.
- **The tests.** Two titles gone, and both reasons hold: one now checks SQLite's number and the words too, so it's stronger; the other's a table of four, and its bare string an empty object, since the type takes none. TROUBLE-17 is made by a file read-only where it was the folder, so its number is 8 and not 1544: another case, and the plan's words for it, "can't be written", are the same. No `Then` of cl-vk7's is weaker, and the count of troubles is held to one as it was.
- **No list has a row that rises.**

1. **`src/faults/workerFaults.ts`, `LISTENING`, certain, tried; code, rides. A stop is told to every open store, and not only to those of the platform that stopped.** With a store open and well on the process's platform, a spoilt file read by a `platformApart` had the well store's next call refused, `EvoluUnreadableError`, naming a file in its own folder that isn't there. Its close then doesn't wait for its sync either. Before this, the two were apart. It takes `madeWhole` failing while another author's store is open; I know of no command where that isn't failing already, and I haven't looked at each. Nothing written is lost: it's in the author's file, and syncs at its next open. What would mend it: listeners kept by platform.
2. **`evoluRefusal.ts`, certain, by reading; wording, rides. "move that file aside" is said of a folder too,** where the author has no file yet: then it's Evolu's whole folder, with every author's secrets and the group's. It should say so only of a file.
3. **`evoluNode.ts`'s first comment, certain; docs, a nit:** it still says "with Node's own Web Locks".

**It waits for** cl-vk7's planted faults and the second trial, and the box they'd tick.
