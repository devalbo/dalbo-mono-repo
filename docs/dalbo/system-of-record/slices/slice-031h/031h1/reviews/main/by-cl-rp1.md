# slice-031h1, the heaviest suites leave room for the rest: cl-rp1's cases

**Written again 2026-12-24, before the build,** on slice-031h2's record, from the plan at blob `fdf939414dad07219976bd09e1bb44cbbd1a1fed` and the contract at `04af8660d7955723328a57ddb5c6584f2f969151`, with no code read. The first list was from the third version (my msg 569). The list is mine, and the tests are the builder's. Nothing was run.

Each is one thing promised, and what a test sees where it's lost. **M** and **P** are as in [slice-031h2's list](../../../031h2/reviews/main/by-cl-rp1.md), whose cases all run again with this rule in. The limit is 13 and 4 are kept, where nothing else is said. **They stand for the fifth version,** plan `dba4b046774e9cc30ca6a66aee241a584c4298df` and contract `5eea039b2a2c0ecf7ac8653620bb25880e0f7248`, which settles 12, 13, 19, 20 and 23 as they're written (cl-albo1 msg 1475).

## What the heaviest have between them

1. **M** Two start together: 9 between them, and never 10, at any step.
2. **M** The second waits with fewer than 4 of the 9 free, and starts when the first ends.
3. **M** A middling suite starts at once, on 4, while the heaviest have 9.
4. A limit of 8 gives the heaviest 4, of 6 gives 4, of 4 gives 4, and of 2 gives 2.
5. `keptFromHeaviest` at 0: they may have all 13. Left out, or with no settings file: 4 are kept.
6. **M** One of the heaviest is killed: with the next change its workers count for nobody, and the heaviest that waits starts.
7. **M** The computer was restarted, and the record still has a heaviest suite that never ended, with no process: it's ended as `gone`, and the 9 are free.
8. 199 s isn't one of them, and 200 s is. `heaviestFromSeconds` at 300 moves both.
9. One with no time kept is long, waits for 4, and isn't one of them. `stress` with no time kept is. One left open to watch isn't, whatever its time.

## Usual times

10. **P** A time kept by one worktree is read by another that has never run the suite.
11. **M** Two workspaces with a package of the same name and kind have two rows. The same package's `unit` and `scenarios` have two.
12. **M** A run that failed, a run of part of a suite, and one cut short each leave the row as it was. A whole run that passed replaces it.
13. **P** Two whole runs of one suite end at the same moment: one row, either's. With the record busy, the suite still passes.
14. The same files give the same moon hash, whatever is in `~/.dalbo/machine/`.
15. **P** A dalbo of format 1 and this one share the record: the older one's changes leave `usual_times` as it was, and between them they're never over 13.

## In the queue

16. **M** The heaviest have 9, and one more of them waits. A short suite that asks after it starts at once, on as many as 4.
17. **M** One of the heaviest has 6, and another waits with a least of 4. A middling suite that asks after gets 4, and not 7: the 3 the heaviest may still have are left.
18. **M** The heaviest have 9 and one run is left open: a middling suite starts on 3. With two open, on 2. With four open it waits, since none is free.
19. **M** The cut doesn't end patience: 5 free, most 13, least 4, 30 s. It waits to the 30th second.
20. **M** With `keptFromHeaviest` at 0, and with a limit of 4: a long suite's least stays 4.
21. **M** A typed 10 for one of the heaviest is refused, and says 4 are kept and by which setting. A typed 9 isn't. A typed 10 for a middling suite isn't either, and it never starts on fewer.
22. **M** `stress` asks while a candidate's scenarios have 9: it waits, and the 4 stay free.
23. **M** A worktree without this slice has its scenarios on 11. The heaviest may then have none more, and not fewer than none: one of them waits, a short one starts on 2, and nobody is refused.
24. **M** The heaviest of two projects are held to 9 together. One whose own limit is 6 may have its heaviest on all 6.

## Made-up orders

25. slice-031h2's, kills among them, with the heaviest in: after every step they have 9 at the most, where every dalbo has this rule. Nobody is passed over for good.
26. **Four faults put into the decision, one at a time, each caught:** the heaviest not summed; one ahead counted against workers it can't have; the cut left out; and the heaviest known by the asker's setting and not the computer's.
