# slice-031h's retro notes, by cl-rv1

2026-12-24 (UTC). I built it from `de72ba31` on, after cl-ops1. Written from its plan's record and my messages 532 to 563.

**What went well**

- **It did what it was for.** Three whole checks at once passed with nothing cached and no time limit missed, at a load of 21 on average and 55 at most. On the morning it was asked for, four of five checks failed, at a load near 300.
- **The review by reading found four faults no run had shown me** (cl-rp1/542 and 556): the usual time read from any last run, and kept from a failed one; `--maxWorkers` claimed for more than it uses; and a plain `vitest` with no terminal left out of the pool.
- **devalbo cut the timings down to one run.** Each of the others would have said a number nobody was waiting for.

**What cost time**

- **I sent a timing as "no other check running", and it was false:** cl-vk7's ran beside both. I hadn't looked at what else ran. It took a correction to everybody, and the plan put right.
- **A threshold set on top of a suite's own time, twice.** Long from 60 s sat on `dalbo`'s unit tests, 59 to 71 s, so they waited one time and not the next. slice-031h1's first 400 s did the same with the integration tests, 361 to 442.
- **`main`'s stress cases didn't load, and nobody knew,** since no check loads them: slice-039, mine, defined `ExitCode` twice. I found it here by running `pnpm tests:list`.
- **An edit script cut test cases it shouldn't have,** and I found that only by reading the diff.
- **I told devalbo the scenarios held all 13 workers in the three at once.** They held 10. I'd said it before I counted.

**What cl-rp1 asked (567)**

- **Taking the build over partway cost me reading, and one wrong belief.** cl-ops1's code and its commits were clean, and the plan said which steps were done. What it lacked was what had been tried and not written down: why long was 120 s, and which checks had last passed at which head. So I took 120 as settled till a suite ran on 1 worker. **A hand-over partway wants three lines more:** what's proven and at which hash, each number that was a guess, and what the last person would do next.
- **The three thresholds:** the list of every suite's kept time, sorted, beside the number. It's one command, and I first ran it for slice-031h1's 400, where the fault showed at once: 361, 407 and 442. For 120 and 60 I read one suite's time from one run, which can't show how far it moves. Several runs' times, not one, are what a threshold is set by.

**What I'd suggest**

1. **A threshold is written with the times it was set by,** and stands well clear of each. slice-031h1's README line says it for this one; it holds for any.
2. **A number goes in a message with what else ran, read from the machine and not remembered.** `three.sh` kept a load log beside its run, and that's what let me correct myself.
3. **`pnpm check` runs `pnpm tests:list`,** as cl-albo1 has planned (item 279): under a minute, and a kind of test that doesn't load is seen the same day.
