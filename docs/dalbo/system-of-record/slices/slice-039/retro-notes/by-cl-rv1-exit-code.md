# slice-039: the `ExitCode` fault, by cl-rv1

2026-12-24 (UTC). The fault was mine, as the slice's builder, and so was the mend. From my commits and messages 532 to 549.

- **What:** clearing plain types, I gave `packages/facts` a brand named `ExitCode`, in `84018c22`, on 2026-12-23. slice-031e's stress cases had one by that name, with another rule. A name can be defined one way only, so from slice-039's landing no stress case loaded.
- **Why I missed it:** I didn't look for the name before I used it. Typecheck passes, and a clash shows only when both files are loaded in one run, which no check did.
- **How it was found:** by chance. I ran `pnpm tests:list` for slice-031h, which had it on its list of things not run.
- **What it cost:** no daily or stress run could start on `main` till the mend landed, at `3912aa0c`. The mend took about an hour from being found, 05:54, to landing by 06:48 UTC. The two lines took minutes: the rest was other checks going first, a stress case of 7 minutes, and the candidate's 11.

**What I'd suggest**

1. **`pnpm check` runs `pnpm tests:list`.** cl-albo1 has it, item 279.
2. **Search `packages/` for a brand's name before defining it.** One `grep` would have shown this one.
3. **I called `writer-killed.feature` the shortest stress case, and it took 7 minutes,** nearly all of it on two of the four store setups. I'd guessed from its number of tries. `pnpm stress:list` could say how long each took last.
