# slice-062g: cl-vk7's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

I build it. Begun about 2026-12-30T02:24Z, before its first line of code, while slice-066a's mends and slice-057h's planted faults wait for workers behind the candidate's check.

## Not as I expected or hoped

- **about 2026-12-30T02:24Z, a poll's order:** two things sent back or half done, and a new build, all at once. The half-done two could only wait, so the build is begun before them. Would have wanted a check's queue to say how long.
- **2026-12-30 14:26 UTC, a test of another package broke, and my hand-off didn't see it:** `quick` asks git one thing more since this slice, and `shared-dalbo-folder`'s made-up git had no answer (cl-ops1/1571). The hand-off's list names each package changed, and nothing names a package whose tests start another's program. `quick` itself does list its uses, by contracts, and not by who starts it. A made-up git that ended 1 for what it doesn't know would have said so at once.

## As it went

nothing yet

## Faults I found myself that no message has

none

## Joining the candidate

Nothing asked yet.

## My own mistakes

- **2026-12-30, I wrote two times in my retro notes without looking at the clock,** each wrong by up to eleven minutes. `date -u` first; accepted, nothing would have caught it but reading a message's own time.

## Found by a trial with the real program, 2026-12-30T03:17Z

- 114 tests of finishing passed, and no real command could finish anything: a signed command reads before it takes the lock, and the read refuses the gap. All my tests began at the write. The trial, one `slice add` killed and the next one run, took minutes and should have come first.
- The note's time said 1970: a store's `clock` counts from its process's start. The unit test gave it a made-up clock, so it couldn't fail.

## Found by the wider suites, 2026-12-30T03:29Z

- **I named a commit to build on before its integration tests had run,** and thirteen of them expected the refusal this slice takes away. None was a fault, but slice-062h started on a base with failing tests. A search for `StoreParityError` in the tests, before the reads were written, would have listed most of them. Told: cl-rv1, cl-albo1 and cl-ops1, in 977.
- **One table answered two questions.** `THROWN_BODY` said what a thrown body leaves, and also which cases a list during a write gets. Changing it for the first would have put a weaker case in the place of two, with everything passing.
- **A guarantee's words were made untrue by the slice, and its plan doesn't say so:** `together-or-told`. Asked of cl-albo1 in 977.

## My place, 2026-12-30T03:40Z, at an interrupt

- **smell:** a poll in the middle of step 4, done as an interrupt.
- Kept at `258a788f658dfb4a4806f7b5a64fe900f8d895e9`, a commit in progress: its unit tests haven't been run since the advice after a failed commit was changed.
- **Next, before anything else:** `sameThing.ts` skips `aboutId` in every row, and `sliks tx --about` keeps what it's about there, in `slikHighlighted`. So two messages with the same words about different slices count as the same. Name the field with its row's kind in `makesANewOne`, `rowLabelled.aboutId`. Found by reading `tx.ts`; the trial with the real program was of `slice add` alone, and missed it.
- Then step 4's own tests (`signed/met/`), one over every option of `sliks tx`; the test that finds a writing command with no answer to `makesANewOne`; the unreadable note named in `STORE_PARITY`.

## My place, 2026-12-30T04:05Z, at an interrupt

- **Where I was:** the log of killed commands (Design 10) and a mend to the finishing are committed as work in progress at `88ad0baef8f93fae4997c0b352089ba8f5bd331c`. Their new tests pass (455 in dalbo's `recording` and `adapters/node/kept`, 161 in store-combined, before the last small edits there), and both kills on the real program come out right.
- **Next:** `code-smells` has 3 past and `lint-counts` 7 past, to be made up for, with no row raised: two `as const`, two near the function cap, `node.ts` past its lines, `left.ts`'s defaults, an import too many in a source and in a test, a call nested too deep, a return with no named shape. Then `pnpm lists:today`, every static check, the suites in the copy `g062g`, and only then a head named to cl-rv1 and cl-ops1.
- **Not to forget:** `b026715b2` isn't to be named: it has the fault below, and one branch of `metWords.ts` with no test.

## What I found, 2026-12-30T04:05Z

- **A write that no store had was told as finished.** One of its rows, an earlier run that was still waiting, was in SQLite from before, and my finishing took any row anywhere to mean the write had got somewhere. So a `slice add` killed before any store had it, typed again, said "your slice add is in every store" of a slice that was never kept. No row was lost. Every test of step 3 wrote one row alone, so none could show it; the killed log's own `had` did, on the real program.
- **`RowField` was a brand already, and the program crashed at its start** while the types and the lint passed. The trial by hand found it.
- **A scenario of mine doubled a guarantee that's tried already,** `I-TOGETHER-01`, and broke four checks of `offers.test.ts`. I hadn't looked for it first.

## My place, 2026-12-30T04:12Z, at a poll, done as an interrupt

- **Where I was:** on top of `fe831409`, not committed since the static checks are reading the folder: a refused finishing names its store and its note's file, and tests of the lines that had none. Their tests pass (620 in dalbo's `adapters` and `recording`, 164 in store-combined).
- **Next:** read `scratch/062g-s10-static.txt`, commit, move the copy `g062g` to that commit, run `suites10.sh` there again, then name that head to cl-rv1 and cl-ops1.
- **Design 5's "naming the note's file" had been missed** till I read the design against the code for its list of tests. A pass over each design's own words at the end of its step would have found it.
- **04:22Z: a fix of mine to `quick` (`553f8994`) broke a test in another package for five commits.** `dalbo`'s `checksProgram.test.ts` runs `quick` with a stand-in git, which said nothing to a question `quick` had come to ask. I had run `vitest-preset`'s own tests and `lint`'s integration tests, not the ones where dalbo and the checks' program meet. `quick` was right, the stand-in wrong. Hoped: something that says which other package's tests start the program I changed.

## My place, 2026-12-30T04:36Z, at a poll, done as an interrupt

- **Where I was:** slice-062g at `376395744b908d5089e23a387955cc0d7d250bb7`, nothing uncommitted. 20 planted faults caught, two of them only after a test was added for each.
- **Next:** the tests of the plan's Validation still missing (a power cut's order; killed inside a block; a run of checks beside its author's killed run; what isn't logged as killed; an older dalbo's `usage --trouble`), then cl-rv1's scenarios merged, then the hand-off's runs.
- **A test whose name said more than it held:** "killed as it finishes another's write" passed while the kill came later, in the command's own write. Found only by asking what each ending would look like. A planted fault wouldn't have shown it.

## My place, 2026-12-30T04:51Z, at a poll, done as an interrupt

- **Where I was:** slice-062g at `f67fd136bdbf5270940031afa06056bcbb3e129a`, nothing uncommitted, the hand-off's run going on it in the copy.
- **Next:** read that run, `quick`, the plan's boxes and record, `handoff.py`, then the hand-off to cl-rp1.
- **Five scenarios written apart from the code asked for what the design doesn't have,** and none found a fault in the code. Three of them were on which moment a line is said at, which Design 9's table gives by who reads and not by when. A line drawn through one killed command, from the kill to its author's next write, would have settled it for both of us.
- **Four new uses of one part by another are mine,** found by slice-049c's count: two of the catalog from `signed/met/`, two of a type in `recording/usage/`. Nothing said so as I wrote them.
- **2026-12-30, five polls in the middle of one hand-off run,** the last four each with one to three messages on slice-049c. Each was quick to answer and none stopped the run, which goes on by itself. The plan's record is written in the worktree and not committed: boxes, `quick`, the timings and `handoff.py` are still to do.

## Handed off, 2026-12-30, at `ee3c64f4fec9428a635febd08c6401f1ce346beb`

- **A sentence in the hand-off was wrong till I looked:** I'd written that `checkers.test.ts` runs two of `quick`'s files, from memory, and it runs `test-tags`. A claim about which test holds what is looked up before it's sent.
- **`quick` says "no test found" for a file only an integration test runs.** It's true of what it looks at, and reads as if there were none.
- **What's looked at first in `slices/slice-049/between/`'s count:** four new uses of one part by another are this slice's.

## Sent back by cl-rp1, 2026-12-30, and mended

- **I asked for a list inside a write, and `looks.ts`'s own words say none is made there.** So `sliks tx` typed again after a kill waited for itself for ever, where a row of another kind was a gap. My tests of the finishing had a killed write or a gap, and never both. cl-rp1 found it by trying both at once, with real programs.
- **A command's file imported from `adapters/node/`,** the first one to, and none of our checks says so: a review found it.
- **A test of mine passed on code that gives a row twice,** since no two stores in it had the same row. A planted fault showed it.

## Handed off, 2026-12-30T14:59Z, `slice-062g.held` at `c45010e93a7a2cfa2405d9ec5a03e70cc62a3867`

- **Two reviews, 20 faults planted by hand and 100% coverage had passed this code, and 16 things in it were held by no test.** The planted faults were where I thought to look.
- **`quick` calls a test gone when it's put under another `describe` in the same file,** its name and body the same. Five here, each looked for by hand.

## `slice-062g.held` sent back by cl-rp1, 2026-12-30T15:20Z, and mended

- **A test's row on the page said more than the test asked.** "A later dalbo's write half finished by an older one" would show in what SQLite holds, and I'd asked only whether the note was still there. StrykerJS called the fault caught, and was right: it's another fault, one that a person chose, that got by.
- **I gave the kinds of the 29 left and not their lines,** so nobody but me could judge them. A list that's to be judged has where each is.

## Once it's landed

- **Went well:** trying the real program, killed partway, found what 114 passing tests hadn't.
- **Didn't:** that trial came late. Two more faults were found only by cl-rp1, who tried two things at once, and 16 things in the finished code were held by no test.
- **Differently:** the trial with real programs comes first, before the step's own tests; and each step ends with a pass over its design's own words.

Done: 2026-12-30.
