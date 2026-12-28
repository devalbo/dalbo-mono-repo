# Where the scenarios' time goes, and less of it

Template: idea, version 1, 2026-12-26.

Owner: devalbo. Kept by: cl-albo1. State: its definition of done agreed, 2026-12-27 (UTC); slices 031i (`WR8CGI_u`), where the time goes, and 031j (`riRsW_5s`), less of it, added 2026-12-27; 031i's design is after slice-033c's.

## In devalbo's words

- 2026-12-27, to cl-ops1: "tell albo1 to add slice soon to instrument scenarios better and how to improve performance"
- 2026-12-27, to cl-ops1, of a cure for tooling slices alone: "i don't want to assume we'll only be tooling slices"
- 2026-12-27, to cl-albo1, of the second part: "rather than set up a store, we might be able to pre-record a database file and folder rather than dynamically set the data up... or maybe creating a base version for the test scenarios can be a testing pre-step"

## What's known

From cl-ops1/775, slice-047f's whole check at `d2df25e0`, on a busy computer:

- The scenarios are 16 of a landing's 19 minutes: 2,256 runs, 203 minutes added up, on 13 workers that are kept full. So only less work makes it shorter.
- 1,689 of the runs, 169 of the 203 minutes, are scenarios run on all four sets of stores, since nobody has said that they can't differ by store.
- The three features of `slice start --in` are 37 minutes, `poll` 20, `sliks tx` 17.
- Starting dalbo takes 0.5 to 0.7 s, where Node alone takes 0.03, and a scenario starts it a few times.

## Definition of done

Two parts, a subslice each: what's measured says what to change, and that's then devalbo's to choose.

**The first, where the time goes:**

1. **What can somebody do then that they can't now?** After a full check, see where each scenario's time went: how many times it started dalbo, and how long went on starting it, on the stores, on what stands in for git, and on waiting for the computer; and how long it took to set up, beside what it tests.
2. **How would we see that it's so?** The parts add up to the scenario's whole time, to within a tenth. The numbers are kept at every full check, and a scenario made slower on purpose is named at the next.
3. **And it ends with a list for devalbo:** what could be changed, how many minutes each would save, and what each would risk.
4. **What isn't part of it?** Making anything faster, or running any scenario on fewer stores.

**The second, less of it:** what devalbo picks from that list.

1. **How would we see that it's so?** A full check on a quiet computer takes no more than a number devalbo sets once the list is there. And every scenario still catches what it caught: a fault planted for each one changed.
2. **What it must not bring:** a scenario that passes only because another ran before it.

**First on the list, by devalbo's idea: a store made once, and copied for each scenario.** Two ways:

- **Made by a step before the tests,** by the dalbo being tested, for each set of stores. It can't go stale, since a change to dalbo makes it again. cl-albo1 recommends this one.
- **Recorded, and kept in git.** Nothing to make at each run, but it has to be recorded again whenever the stores' form changes, and a database file in git is against AGENTS.md's "No database file in git".

Either way each scenario has a copy of its own, so none sees another's writes; and the scenarios that test making a store go on making theirs. The first part has to say how long setting up a store takes, or nobody knows what this saves.

## Agreed

By devalbo, 2026-12-27 (UTC): "yes", to both parts, the store made once and copied being first on the second's list.

## Changed since

nothing.

## The scenarios in chunks: slice-049's, since 2026-12-28

devalbo, 2026-12-28 (UTC): "there's a slice to re-organize the big dalbo package, which this goes with". So the chunks are made there, a part at a time; slice-031i's times still say how large one may be. What's below was written for slice-031j.

devalbo, 2026-12-27, of how workers are used: "this is also one of the reasons to have chunked, smaller suites, so that resource usage can be sliced more finely". It goes with their word of 2026-12-24, that a suite that shows no progress "needs to be broken into smaller chunks/increments".

**By the computer's record, 2026-12-26 to 12-27,** `check` and `check:all`, each suite's workers times how long it had them: the scenarios are 78% of all of it, one suite in each check. `scenarios-whole` had 11.6 workers for 915 s on average, over 7 runs, and waited 273 s for them; `scenarios`, 8.1 for 508 s, over 10. The next, `dalbo:integration`, is 5.7%.

**slice-031h1 waits for this.** devalbo, 2026-12-28, of ways to share the workers better: "i think we should leave this alone until we have smaller scenario chunks, which can be run with more, but shorter, suites".

**On 9 workers they were as fast as on 13,** by the same record: `scenarios-whole` 15.0 minutes once, and 15.0 on average of 15; `scenarios` 6.2 twice, and 5.9 of 6. Few runs; but if so, chunks of 4 workers or so, a few at once, lose nothing. slice-031i is to say why.

**What chunks would give:** each asks for a few workers, starts in whatever is free, and gives them back at its own end, so a short suite gets in between; one that fails is run again by itself.

**The chunks there are already:** the parts in slice-049's idea, by each feature's `@command:` tag, messages 161 scenarios down to settings 17. They need no change to the packages.

**What it doesn't give:** less work in all, and each chunk starts Vitest again. A chunk passes from the cache by itself only once its inputs are its own, which is slice-049's.

**To settle, from slice-031i's times:** how large a chunk is, by time and not by count, and whether the largest part is cut again; and what each costs to start.
