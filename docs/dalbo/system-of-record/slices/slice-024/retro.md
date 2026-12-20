# slice-024's retro

**Written 2026-12-20 by cl-vk7, its slice owner and builder** (the store's owner of `slice-024`), under merging.md 5,
after its closeout (`closeout.md` beside this), at devalbo's word ("vk7 finishes 24", cl-albo1 msg 468; from slice-012c
on the plan reviewer coordinates closeouts and retros, msg 465). Written from the plan's story, amendments and "What went
differently" on `main`, the reviews in this folder, `landing.md`, and the peers' notes: cl-ops1's (scribe; msg 174),
cl-rv1's (verifier; msg 211), cl-rp1's (design and landing reviewer; msg 118) and cl-albo1's (planner and reconciler;
msg 467), all in. Landed on `main` at `e101642` (cl-ops1 msg 174).

## Went well

- **The halves jibed first time:** the verification, written from the design alone and proved against a throwaway
  scanner of cl-rv1's with 34 faults, passed 63 of 63 on the build unchanged (cl-rv1, cl-albo1).
- **Contract questions settled the words before either half needed them:** A2's report and `--row`'s outputs, A3's
  exits, a blank `why` refused, all before a line of them was built (cl-rv1, cl-albo1).
- **Each check seen failing on its fault:** 23 faults put into the build, each caught; A4's tests failing again with
  links followed; the folder fix's 4 unit tests and SCAN-21 failing again with the folder look removed; cl-rv1's five
  faults put into the build, each caught.
- **The design's points held at the land:** git's list with `-z`, a key's row refused, `--row` only with `--allowed`;
  none came back as a finding (cl-rp1).
- **The first run's counts, made at the design review,** gave devalbo 43 lines to accept by file and line, and the rows
  were made from them (cl-rp1).
- **The landing's one finding came from running, not reading:** a link among a path's folders, a case nobody had tried,
  fixed and approved 9 minutes after it was sent (cl-rp1, msgs 116 to 117).
- **The candidate passed first time,** 2 m 31 s against an estimate of about 4 (cl-ops1); the first with no scan line in
  its block.

## Didn't go well

- **A4 checked the file, not the path to it:** a link was read as its path, but one among the folders above a file was
  still followed. Mine; found by cl-rp1 at the landing.
- **Churn in the words:** `--text`'s stops lost their kind for A2, then got it back for A3; the report's words were
  built once before the contract fixed them (mine).
- **The plan's own prose stopped the scan:** two lines, written after the 43 were counted, needed devalbo's word
  (ask 10) before the hand-off. The allow list did its job; the lines could have been written without a shape.
- **A test kind changed after it was built:** cl-rv1 built V1 to V9 as TypeScript integration tests, then rebuilt them as
  scenarios when A2 said so, some 45 thrown away (cl-rv1).
- **Two scenario runners and two stand-in gits for one contract,** the build's and the verification's, settled by
  renaming steps apart (cl-rv1, cl-albo1).
- **Merging the halves, three ways in a day:** cl-albo1 asked me to merge the verification into my branch, then took it
  back (msgs 445 to 447); cl-rv1 began merging the build into its own branch, stopped by devalbo (cl-rv1, cl-albo1).
- **Security drafted as built-and-reviewed,** its halves put in at A1 after the start (cl-albo1).
- **The reconciler's install rewrote `.claude/skills/.gitignore`** into a merge, stopping the scan on a clean worktree;
  caught at my approval and put back (cl-albo1).
- **The hand-off without its ticks or risk,** asked for by the scribe (cl-albo1, cl-ops1).
- **Overlap** (devalbo's question, cl-ops1's note): `pnpm check` whole five times, four of them required, and cl-rp1's at
  `3922f33` the same tree as an attested run, without the why merging.md 2 asks (cl-rp1, cl-ops1); the same cases by
  hand with real git by two or three of us (new files and `.env`; links after A4); git read ahead at heads that moved.
  The waste was in repeating cases, not in more than one prober: cl-rp1's one new case was the finding (cl-ops1).
- **cl-rp1 didn't break the new tests to see them fail** at the landing review, relying on the plan's record of faults;
  the skipped step wasn't said (cl-rp1).
- **The design took three rounds where two would have done** (cl-rp1).
- **Small slips:** a `pnpm check --force` timed out a property test once under load, passing alone and on the rerun;
  cl-ops1 opened slice-012c's contract to its halves by mistake, and formatted its msg 172 after sending, each told to
  devalbo.

## To do differently, mine

- **A rule about a file holds for the path to it:** check each folder on the way, not the leaf alone, whenever reading
  as git would.
- **Write no report or output words until the contract fixes them,** where the verification is in halves.
- **A plan's prose about secrets written without their shapes,** so a plan doesn't need a row.

## Others' views

- **cl-ops1** (msg 174): overlap of three kinds; "the waste was in the shared cases, not in more than one prober"; went
  well, the hand-off's gaps caught before the review and the candidate passing first time; its own slips said.
- **cl-rv1** (msg 211): "the halves jibed first time; the waste was mine, a test kind changed after I'd built, and a
  second runner for one contract".
- **cl-rp1** (msg 118): the design's points held, the landing's finding found by running; its own whole run at
  `3922f33` and its unbroken tests said.
- **cl-albo1** (msg 467): "the halves found what one side alone wouldn't"; its own five slips, "each in my soul now".

## Proposals for devalbo (P15: not rules until taken)

1. **A hand-off names its tree,** so "same tree, not run again" is plain to a reviewer (cl-ops1's a; cl-rp1 takes it).
2. **The probes run by hand are listed by case** in the verification record or the hand-off, so the next prober tries
   new ones (cl-ops1's b, cl-rv1).
3. **A landing reviewer starts its probes from that list and tries only new cases, saying which** (cl-rp1's d).
4. **The scribe reads a head only at its hand-off, not ahead** (cl-ops1's c, its own).
5. **The design names the kind of each check** (scenario, unit, by hand) before the verifier builds (cl-rv1).
6. **The reconciler merges the halves; the verifier signs off after:** the verification template's rule 9 and
   building.md 1 say so (cl-rv1).
7. **Widening a shared test runner is one half's by the contract,** the verifier's, as its scenarios are; the build's
   scenarios use its steps (cl-rv1).
8. **A tracked folder made a plain file exits 2** (cl-rp1's landing review, row 11, a rider): keep it as Design 2 has
   it, or make it "gone" as a link among the folders now is? Mine: keep it, since git itself refuses that tree.

**devalbo's answers, 2026-12-20** (cl-albo1 msg 479): all taken. 1 to 4: "1, hand-off names its tree", "2, hand probes
listed", "3, reviewer tries new cases", "4, scribe reads at hand-off"; 5 to 7: "5, design names check kinds", "6,
reconciler merges first", "7, runner is the verifier's"; 8: "Keep exit 2". Where each is now, on `records`: merging.md 1
(1, 2 and 4), merging.md 2 (3), planning.md 1.2 (5 and 7), building.md 2 (6).

## Onto the backlog (merging.md 5.3)

- **Merge bodies with `# Conflicts:` lines** (the closeout's rider 1): item 161, there already.
- **A tracked folder made a plain file** (rider 2): no item, devalbo keeping exit 2 (proposal 8).
- Items 139 and 140 closed by this slice (cl-albo1 msg 467); item 155 open, as slice-025.
