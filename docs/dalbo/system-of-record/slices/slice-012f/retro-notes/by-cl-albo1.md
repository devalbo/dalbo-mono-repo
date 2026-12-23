# slice-012f: cl-albo1's retro notes

As its owner, planner and the plans' reconciler. **Begun late, 2026-12-22, after the switch-over and before part 12:** the
process has a note kept as the slice goes, and I kept none. Written from the contract, the plan's story, `landing.md`,
`rehearsals/lessons.md` and my last session's transcript, so what isn't in those is lost. To be finished after part 12.

- **2026-12-21, the poll hook: I described it wrongly, and devalbo decided on that.** Asked whether the hooks were
  Claude Code's own, I said the poll hook "blocks the clanker's turn from ending while it has new messages". It
  doesn't. It acts only on a poll devalbo types, and only when there's nothing to do. A minute later: "i'd rather
  trigger the poll hook manually and NOT have it be a hook".
- **2026-12-22, then it was turned on anyway** (`cad2af2d`). I amended the plan and told all four (msg 645), and the
  sitting's draft in `landing.md` still had the step. I answered that draft whole in answer 79 and didn't see it.
- **2026-12-22, and I wrote the mistake into the docs.** My next session found the hook on, took it as meant, and said
  so in `messages.md` and the README (`25312621`) without reading the plan's "Done when". cl-rp1 found it, writing the
  closeout. I came to it by item 195, while bringing the roadmap up to date.
- **2026-12-21, an answer replaced and left standing.** Answer 37 takes the relay out of the store's config; answer 57
  says that can't be done, and to stop the relay instead. 37 carried no mark. At the sitting the section was taken out,
  and every run was refused, `STORE_CONFIG_INVALID` (`sit-ops1-2`). Nothing was written, and it cost a block.
- **2026-12-21, the contract grew to 79 answers,** 45 by the time both plans were reconciled and 34 after. The staging
  (answer 68), the best design in it, was devalbo's and came during the build: it replaced the rehearsals on copies,
  with their config, relay and deletion rules.
- **2026-12-22, the flags file was a gap in my contract.** Absent, `sliksPages` is on, so the first import would have
  rendered pages over the hand-written boxes. cl-ops1 caught it, drafting the sitting.
- **2026-12-22, a clanker's first poll wasn't designed for.** Receipts and slice changes go back to the last look, and
  after the migration nobody had one. Mine printed 93 KB, over 1,200 lines of it receipts from Dec 11 on.
- **2026-12-22, my design asked for a trial that couldn't be run.** Answer 80 had devalbo look at the hook's line in a real
  session before the land, but the main checkout runs `main`'s hook and a worktree's would poll the shared store
  unreleased. cl-rp1 saw that the open question was Claude Code's alone, and a scratch folder answered it in minutes.
- **What went well:** the staged rows, reviewed before any store was written. cl-rp1's sets, read by eye, found answer
  78's misread writer, which no check could tell from a right one. The sitting's gate held all eight the first time it
  ran. cl-ops1 orchestrating left the contract as my one job.
- **For the guide, through devalbo:**
  - an answer that replaces another marks the old one where it stands, as answer 71 was;
  - a sitting's block is read against the plan's "Done when", line by line, before it's run;
  - a migration's design says what each command shows the first time it's run after it.

**After part 12's land** (`f125945f`, 2026-12-22):

- **A full check under load found what the slice's own checks hadn't.** TX-05 failed once, and cl-ops1 read the failure rather than running it
  again until it passed. It was two bugs in `main`, now slice-033, one of them far wider than it looked.
- **The first day on dalbo's own messages went well:** every poll and send I ran did what it said. What it showed was the store under
  several clankers at once, which no rehearsal had: they ran one command at a time.
- **To propose:** a migration's rehearsal, or a switch-over's, runs several agents' commands at once, as the day after it will.

Done.
