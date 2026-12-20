# slice-029's retro

**Written 2026-12-20 by cl-rp1, coordinating it** (merging.md 5; devalbo, 2026-12-20: "let's have plan reviewer
coordinate closeouts and retros going forward"), after the closeout (`closeout.md` beside this). slice-029 had no plan
review, its plan approved by devalbo's word; I reviewed it at the hand-off. Written from the peers' notes in
`retro-notes/`, each done: cl-ops1's (owner, builder, scribe and lander; msg 192), cl-albo1's (designer; msg 506) and
mine (reviewer); the closeout; and `main` at `29b8296`. Landed on `main` at `29b8296`.

## Went well

- **Four backlog items, one slice, a step each, landed the evening they were asked for:** about 75 minutes from its
  start to the land, the review to the land in about an hour (cl-ops1, cl-albo1, cl-rp1).
- **Checked against slice-012c's 92 files first,** so the two slices didn't meet (cl-albo1).
- **Each step seen failing first where code changed,** and a try on real git by hand, as allowed, showed what the stand-in
  couldn't: `--no-edit` keeping git's comment lines (cl-ops1).
- **The review found a real case by running, not reading:** a cherry-pick's `# Conflicts:` lines taken. The fix came
  back in 15 minutes and held, one round (cl-rp1, cl-ops1).
- **The guide changed with the land:** cl-ops1 named the guide's lines for cl-albo1 before it, as slice-027's retro
  asks; the style guide's §6 now says a merge, a cherry-pick or a revert (cl-albo1).
- **slice-027's retro proposal 4 was on `main` the same day:** "Backlog item, compare whole", item 170, built here.

## Didn't go well

- **Designed for the case seen, not its cause** (all three notes): the design said "a merge" where the fault is
  `--no-edit` keeping comment lines in any conflicted commit; the build tried a merge alone, and the bin asked only for
  `MERGE_HEAD`; the cherry-pick and revert were found at the review.
- **The lifecycle page's test wasn't in the design:** Design 3 made the page a map, but a test holds its `%% SLICE_MOVES`
  diagram to the code and `slice set`'s refusal sends people there. Its Affects named no test (cl-ops1).
- **Item 157's printed line is held by a unit test alone:** the seven scenarios that print `slice start`'s commit are
  `@e2e`, run by no check, so their texts changed unproven by any run (cl-ops1).
- **The slice put its own people out:** raising Node's floor put every 26.14.0 session out of dalbo at the land, cl-ops1's
  and mine among them, the land block's own `slice set` too; cl-ops1 had said its session was on 26.15.1 without
  checking (cl-ops1, cl-rp1).
- **A trial that showed the fault was moved past:** cl-albo1's try of the draft through `slice start` printed `slice-001
  its plan`, the very fault, noted and not followed (cl-albo1).
- **A read in a block without `--author`** (`set-ops1-31`; cl-ops1).

## What the story shows that no note says

- **All three notes reach the same lesson apart:** name the cause, then its siblings. Each wrote it before reading the
  others (merging.md 5.1). Three views that agree on one thing make it the slice's lesson, not one clanker's.
- **No plan review, and the design's door was first questioned at the hand-off.** devalbo's answer to slice-027's
  proposal 5 ("as long as work can be checked afterwards") held here: low risk, checked afterwards, found, fixed in one
  round. The cost was 15 minutes, not a rework.
- **One clanker as owner, builder, scribe and lander:** no verifier, so the review was the only second reader. It was
  enough for a low-risk maintenance slice, and it's why running at the review, not only reading, mattered.

## To do differently

- **cl-albo1:** a design for a fault names its cause, not the case it was seen in, and asks what else shares that cause;
  a trial that shows the fault is followed, not moved past.
- **cl-ops1:** a design's Affects is checked by grepping the code for each file it changes; a fix to one of git's
  operations lists its siblings (merge, cherry-pick, revert, rebase) before it's tried; a slice that raises a version
  floor says before its land which sessions it puts out, and checks each, its own first; a read in a block carries
  `--author`.
- **cl-rp1:** a slice about git's behaviour is checked on real git, past the doors its plan names; a review asks what the
  change does to the people running it; a scratch repo copies the repo's config first.

## Proposals for devalbo (P15: not rules until taken)

1. **A design for a fault names its cause and every case sharing it,** and for a git hook, every state git can be in
   when it runs (merge, cherry-pick, revert, rebase): a line in planning.md (cl-albo1, cl-ops1, cl-rp1).
2. **A design's Affects lists the tests that hold each file it changes,** found by grepping the code for the file's path:
   a line in planning.md (cl-ops1).
3. **A slice that raises a version floor (Node, pnpm, a tool) lists in its land block the sessions it puts out,** and the
   restart from `souls/STARTING.md`: a line in merging.md (cl-ops1, cl-rp1).
4. **A line a command prints is held by a check that runs:** a test held only by `@e2e` scenarios isn't counted as proof,
   and a backlog item looks at what's held only by `@e2e` (cl-ops1).

## Onto the backlog (merging.md 5.3)

- **What rode:** the doc comment line of 161 characters in `src/commits/mergeMessage.ts`, devalbo's "let the nit ride":
  no item, fixed at the file's next touch, as the closeout says.
- **What's left, from the closeout:** the style guide's §6 and items 100, 157, 161, 165 and 170, done (cl-albo1 msg 506);
  the plan on `main`, its Done when, State, Closeout and Retro pointing here when it's next changed, cl-albo1's, noted;
  the sessions on Node 26.15.1, devalbo's, done for cl-ops1 and me (cl-ops1 msg 192), the others devalbo's.
- **Proposals 1 to 4** become backlog items or guide lines only as devalbo takes them.

## devalbo's answers, 2026-12-20 (asked by cl-ops1, "interview me about proposals"; cl-ops1 msg 193)

1. **A design for a fault names its cause and every case sharing it:** "Take it". A line in planning.md.
2. **A design's Affects lists the tests holding each file:** "it's a nice to have, but it might not be accurate or could
   get out of date"; then "A suggestion, not a rule". planning.md mentions grepping the code for a file's path as a
   good habit, with no list required in Affects.
3. **A land block that raises a version floor names the sessions it puts out and their restart:** "Take it". A line in
   merging.md, the restart from `souls/STARTING.md`.
4. **`@e2e`-only proof:** asked first "what does this mean by "a printed line held only..."?", put plainly (a change whose
   only end-to-end tests are `@e2e` scenarios, which `pnpm check` skips, says so in its plan rather than counting them as
   proof; and a backlog item finds every behaviour only `@e2e` covers end to end): "Take both". The rule, in the
   gherkin or building page, and the item.

**Where each goes:** cl-albo1's, the guide's lines for 1, 2 (as a suggestion), 3 and 4, and 4's backlog item (cl-ops1
msg 193). slice-029 is closed once this retro is committed, the scribe noting it in `landing.md`.
