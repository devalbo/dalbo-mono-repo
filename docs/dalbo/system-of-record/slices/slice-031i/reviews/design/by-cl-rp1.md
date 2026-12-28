# slice-031i, the design, by cl-rp1

Read 2026-12-28 (UTC): the plan at `abe531e4a412d7663ccb593edf2c45824bc5e715`, its contracts at `673535e4f168a1b451532021f880049adc345b7c` and `4ad8bf82ca82ae1ca59d45b86213f6236dd6c5d6`, and `for-the-next-version.md` at `61003e14a6eb79859b5d426d4bf1b9b27d4a7c8b`. Asked of me: Design 7 and `SLOWER_BY`.

**Sent back for Design 7: #1 to #3.** The rest I'd sign: the parts that add up by how they're made, what's in no part said and not spread, and the list at the end.

**How I tried it.** By script, on the logs of seven whole `pnpm check`s of mine since 2026-12-27, each with the same 847 scenarios and their times. Between them the code of the scenarios' steps was cleaned, and `main` merged in, with nothing meant to be slower. Other clankers were working, as at any landing. 840 scenarios are in all seven. Not a `check:all`, whose 2,256 runs I have no times of.

1. **Design 7 and `SLOWER_BY`, certain, tried; design, blocks. On this computer it names scenarios that aren't slower.** Each run against each other, 42 ways: half as long again and a second more names 62 in the middle case, 162 at most, and none in 3 of the 42.
   - **Higher numbers don't mend it:** at three times and three seconds more, none in 20 of the 42, and still 41 at most.
   - **Nor does more history:** a run against the middle of the six others names 0 to 137.
   - The middle one of all does take out how busy the computer was on the whole, 0.67 to 1.50 here. What's left is that a scenario meets a busy moment and its neighbour doesn't.
2. **The same, certain, by arithmetic; design, blocks. A second put in one step isn't named, though Validation says it is.** Half as long again needs the scenario to take 2 s or less, and 575 of 847 take longer in the quietest of the seven. So the rule names the wrong ones, and misses the right ones.
3. **The same, certain, by reading; design, blocks. Code that makes every scenario slower is taken for a busy computer, and never told.** That's the likeliest thing to go wrong, and the dearest: starting dalbo is in every scenario. Validation asks for it, "every scenario twice as slow names none", which is right for a computer and wrong for the code.

   **One way for all three: name by what a busy computer moves least, and show the rest.**
   - **Named, a scenario at a time:** more starts of dalbo, as you have it, and **more time with a core,** `hadCoreMs`. The command says it already, but `stretchSchema` drops it. It needs no middle one of all, so what's slower everywhere shows too. Whether it's steady enough is likely and not known: two runs of one commit say, before any number is written.
   - **Shown, and naming nothing:** the time by the clock, by part and by feature, with the middle one of all said as what it is: "every scenario took 1.3 times as long as at the last: a busier computer, or slower code".
   - **What this misses:** time lost waiting, with no core: a longer pause, a lock. Locks have their own part and can be held to; a pause shows only in the two quiet runs.

4. **`slowerSchema`, certain; contract, rides. A scenario that's new, gone or renamed has nowhere to be said,** though Validation wants it said. The schema's examples refuse `is: "new"`.
5. **`scenarioTitleSchema`, certain; contract, rides. A title has its tags in it,** `(@command:status @slice:046c @test-id:STATUS-01 …)`, so one tag more makes an old scenario a new one, and nothing is compared. Go by its `@test-id`, its example's words and its set of stores; and by its title where it has no id, which 14 of 639 haven't.
6. **`more-starts`, question, rides.** A step that asks again till something is so starts dalbo as often as it takes. Are there any? If so, they're told as more starts on a busy day. The two runs will say.

## The second version

Read 2026-12-28 (UTC): the plan at `cd2ee34cdcab69313e5ad27cdbe2bbd4f21c1ced`, `scenarioTimes.contract.ts` at `4debb5d6e8f24b92f8870c7b1380b1ce16e5907b`. Asked of me: Design 7.

**Signed off, for Design 7.** #1 to #5 are mended, and #6 is given to the builder. Three more, and all ride.

**Tried: how steady time with a core is.** One loop, the same work each time, in Node, on this computer at a load of 51: 2,567 to 2,754 ms over eight runs, 7% between the least and the most. Kept to the four slower cores by `taskpolicy -b`: 3,412 to 3,560, some 1.3 times as long. So it moves far less than the clock, which went from 0.67 to 1.50 over whole checks; and it does move. One loop isn't a dalbo, so the runs still have to say.

7. **Designs 7 and 8, certain, by reading and the trial; design, rides. The number is set by two quiet runs, and a landing's is seldom quiet.** Validation has one of the two kept busy; Design 8 has both quiet. A number that names none between two quiet runs may name some on a busy day, when a dalbo is given a slower core. Set it by a busy run beside a quiet one, of the same commit.
8. **Design 7, certain, by reading; plan, rides. If time with a core isn't steady, "starts alone name a scenario, and the hand-off says so" leaves a "Done when" unmet:** a scenario made slower on purpose, by a second of work, wouldn't be named. That's devalbo's to agree to, before the hand-off, and not the hand-off's to say.
9. **`scenarioKnownBySchema`, certain, by reading; contract, rides. An example is known by its number,** so a row put in above it has each one below compared with another's times. By its words, as #5 had it, only the new one is new.
