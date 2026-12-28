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

## The three mends, and the cap's beginning

**Added 2026-12-26, before the build,** from the approved plan's Design 6 and 11 and cl-vk7/580. The 26 above were read again beside it, and stand.

27. **P** SQLite answers a change with 261, as it does while another process recovers its log: the change waits its turn and is made, and nothing is thrown. An error that isn't a busy one, 11 say, is thrown still, at once.
28. **P** A row of an ended suite, of another run, can't be read: this run ends well, and names its own abandoned suites and no other's. One of its own that can't be read is said still, with its file and table.
29. The README's two terminal lines, as they're written there, answer with nobody having the record open, and with a suite running.
30. **M** The scenarios with no time kept may have all 13. The same suite once a whole run of it has passed: 9.

## The build at `a75ea355fae1788fc8104681edd8c0426f7f1a31`, 2026-12-27 (cl-rv1 msg 706): not yet, one blocks

**Read:** the whole diff against `main` at `d2df25e0`: the decision, the record's second format, the usual times, the preset's side, the refusal's words; every test changed; the plan's record, against my 30 cases; and the contract's copy beside the approved one. **Run:** no check. I read this computer's record of runs, and tried the README's line on a file that isn't there.

- **#1, design, blocks, certain. 200 seconds isn't clear of `shared-dalbo-folder`'s own integration tests.** What they've been known by, in this computer's record: 157, 162, 173 and 227 seconds, and 156 kept now. `packages/shared-dalbo-folder/README.md` says that a line near a suite's own time has it held one day and not the next, and gives `store-tests`, 83 to 89, as the next down. They came with slice-031h2, after the 200 was chosen.
  - **What it does:** kept at 227, they're one of the heaviest. They take a minute, and would wait for the scenarios on 9 to end, a quarter of an hour in a whole check. That's what this slice is there to stop.
  - **Why it can't ride:** the contract says the number never changes once it's in a dalbo's own code, since an older and a newer one would decide apart. Before the land it's one line.
  - **The mend I'd choose:** 280. The highest known under it is 227, and the lowest over it 342, `dalbo`'s integration tests: 53 and 62 clear. With it the README's numbers, and cases 8 and 9 if they go by the default. It's cl-albo1's to decide, and devalbo's to agree, as they approved the 200.
- **#2, docs, rides, certain. The README's two lines make an empty record where there's none.** Without `-readonly`, `sqlite3` creates the file it's given. An empty one was made in my try; `recordMade` then takes it as there, and every suite fails on it. It needs the folder there and the record not, as after somebody has removed a record to begin again. `"file:$HOME/.dalbo/machine/shared.sqlite?mode=rw"` in place of the path refuses, and makes nothing (tried).

**The rest is right.**

- **The decision:** what the heaviest have is added up afresh at each look, over every project's; one ahead is counted for no more than it may still have; the least is cut only where nobody typed it, and not while it's patient.
- **The record:** an older one is taken to format 2 inside the first change, and left as it was if that change fails.
- **The three mends of slice-031h2 are in,** each with its test.
- **Case 15,** two real dalbos never over 13 between them, has no test of its own. I take it as held: the workers taken are counted by their numbers whoever took them, and case 23 has the older one over its share.

## Tests taken out

Seven, and each reason holds, by reading. One is turned about, and not only moved: a usual time that can't be read was passed over, and now it's thrown with its file and table, as every other row there is. **None weaker:** the four whose least is typed now ask what they asked before.

## 2026-12-27: devalbo, of the line that sorts the suites

devalbo, in my session, on being told of #1: **"let's not think about 31h1 needing classified suites, but let's try to characterize the intensity of checks"**. So #1's mend, 280, is withdrawn: no number is wanted, and the design goes back to cl-albo1. #2 stands wherever the README's lines go. The hand-made line of its candidate `e0096ccaa66e5c0a53a748c004ff2c03aaa67cfa`, `no-aaa` at 238, is right: 242 less the four this slice takes out.

**What the shared record says of intensity already,** from that candidate's `check:all`, 00:36 to 00:53 UTC, passed. "Busy" is the tests' own seconds over the workers' seconds held, so it's rough: a test that only waits counts as busy, and what a file takes to start doesn't.

| Suite                               | Workers | Took  | Tests' seconds | Busy | Waited to start |
| ----------------------------------- | ------- | ----- | -------------- | ---- | --------------- |
| `dalbo` `scenarios-whole`           | 9       | 901 s | 7,945          | 98%  | 87 s            |
| `dalbo` `integration`               | 4       | 125 s | 473            | 95%  | 72 s            |
| `store-tests` `integration`         | 4       | 23 s  | 79             | 86%  | 192 s           |
| `shared-dalbo-folder` `integration` | 7       | 61 s  | 166            | 39%  | 16 s            |
| `dalbo` `property`                  | 6       | 29 s  | 66             | 38%  | 59 s            |
| `dalbo` `unit`                      | 4       | 48 s  | 69             | 36%  | 12 s            |

**Not kept anywhere: processor time.** That's what would tell work from waiting. `slices/slice-031/notes.md` has it once by hand, for the scenarios: about eleven cores busy throughout.
