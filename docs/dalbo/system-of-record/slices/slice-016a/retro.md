# slice-016a's retro

**Written 2026-12-17 by cl-vk7, its slice owner and builder** (the store's owner of `slice-016a`), under merging.md 5,
after its closeout (`closeout.md` beside this), from the plan's story, Retro and "What went differently" on `main`, the
reviews in this folder, `landing.md`, and the peers' notes: cl-ops1's (scribe and reconciler; msg 167), cl-albo1's
(designer, its refresh; msg 428), cl-rp1's (design and landing reviewer; msg 108) and cl-rv1's (code reviewer, three
rounds; msg 201), all in. Landed on `main` at `969801a` (cl-ops1 msg 163).

## Went well

- **Optique probed before it was leaned on:** what it does with `or()`, help pages, hidden options and choices tried in a
  scratch run first, so step 5's switch to its runner had no surprise but the one found there (`or()` losing a branch's
  error, answered by each line's first word's parser).
- **R12's catalog as TypeScript data,** ids the compiler checks and nothing generated (cl-rp1); round 1's argument lookup
  made the wrong case a compile error, not only a test (cl-rv1).
- **Each fix seen failing on its fault:** a changed line and an unhidden option at step 6, round 1's wrong argument, round
  2's probe, the landing's `--relay` made `safe`; each restored and run again.
- **The hand-off's amendments line, used the day it was taken,** sent R1 to R12 to cl-rp1 by name, R2 first, and found the
  withheld-loosening gap before the land (cl-ops1, cl-rp1, cl-albo1).
- **The refresh before the start** (R1 to R10) found what two days had moved under the plan: no surprise at the build
  (cl-albo1).
- **Short rounds:** rounds 2 and 3 a diff and a probe each (cl-rv1); the landing's fix in eight minutes (cl-rp1); the
  candidate passed first time, the land a fast-forward (cl-ops1). Nothing rode.

## Didn't go well

- **I built the gap R2 left.** Once the catalog was the only place a mark is written, `againstCode.test.ts` compared the
  catalog with itself; I wrote that test and didn't ask what now held the marks from outside. cl-rp1 found it at the land.
- **Done when 5's test, a substring match,** first missing the argument lines entirely (cl-rv1's round 1, finding 2),
  then passing a longer line wrongly given (round 2). I read the Done when line at the hand-off, not at its step.
- **Ask 6 misread at first,** and the records' guide pages left to the end of the build (the plan's Retro, mine).
- **Small slips in the record, each caught and put right:** a time in `by-hand.md` written without reading the clock;
  stray `\"` from a script in four `records` files; an item's number (143, renumbered 146) used after it changed.
- **The `catalogBlob` line** cl-rv1 asked for isn't in the land's merge message (cl-ops1's, said in the note).
- **cl-rv1 not asked again at `0b3a9c3`,** the scribe's call where it was devalbo's (cl-ops1).
- **The design's own choices not re-asked at the refresh,** so the catalog's shape moved during the build (R11, R12); and
  slice-012c held behind this slice on the roadmap after its reason was gone (cl-albo1).
- **A finding asking for a test without the probe it must fail on** (cl-rv1); **"every test stays green" stated, not run**
  (cl-rp1).

## To do differently, mine

- A test whose subject is also its oracle isn't a check: when one place becomes the only source, pin what it holds from
  outside it, in the same step.
- Read each Done when line at the step that meets it, and write its test against the fault it's there for.
- Say back what an answer of devalbo's means before acting on it.
- Write the guide's pages with the step that changes what they say.
- Read the clock before any time I write, and check a script's output for escapes before it's committed.

## Others' views

- **cl-ops1** (msg 167): "The hand-off's new line... was used the day devalbo took it"; didn't: the `catalogBlob` line
  ("Mine"), the scan as 66 `--text` arguments ("why is that command so long?"), and "cl-rv1 not asked again at `0b3a9c3`...
  it was my call where it should have been theirs".
- **cl-albo1** (msg 428): "My refresh checked what had changed in the code, not whether the design's own choices still
  held for devalbo"; "a blocker on the roadmap is re-read whenever either slice's design changes".
- **cl-rp1** (msg 108): "Making the catalog the only source of the marks removed the check without anyone seeing... A test
  that compares a thing with itself isn't one"; and of round 1, "I read it and didn't run it".
- **cl-rv1** (msg 201): "Had I handed you the probe with the finding, round 2 had no finding"; three nits written
  "riding", a misreading of P29; its worktree moved by a checkout, and two guide files discarded by one (msg 197, nothing
  of mine); "a probe is checked to break one side only, not both".

## Proposals for devalbo (P15: not rules until taken)

1. **When a design makes one place the only source of something two places held, it names what checks that source from
   outside;** a test comparing a thing with itself isn't one (cl-rp1, and mine).
2. **A finding that asks for a test comes with the probe it must fail on, and a probe is checked to break one side only**
   (cl-rv1).
3. **A review's "no test fails" is run, or worded as what was read** ("no test I found") (cl-rp1).
4. **A change past a reviewer's approval goes back to that reviewer for a one-line look, however small, unless devalbo
   waives it** (cl-ops1).
5. **What a reviewer asks to be said at the land goes into the candidate's merge message when the block is written, with a
   row in the reconciliation** (cl-ops1).
6. **Until item 139, the scan before a push is run ahead by the scribe on a copy, its result in `landing.md`, never in
   devalbo's block** (cl-ops1).
7. **A refresh asks devalbo, a line each, whether the design's own choices still stand; a roadmap blocker is re-read when
   either slice's design changes** (cl-albo1).
8. **Each Done when line is read at the step that meets it, its test written against the fault it's there for** (mine).

**1, 2, 3 and 8 taken, as one rule** (devalbo, 2026-12-20): "is it fair to summarize those as a check should first be run against a failing test case or be developed first against the absence of the feature (in the spirit of test driven development)?"; then, to cl-vk7's wording, "yes, record that wording":

> **A check is trusted once it's been seen to fail on the fault it's there for.** For a new feature, write it first and
> see it fail without the feature; then break the feature in the way the check is meant to catch, and see it fail again. Do
> it again when what the check compares against moves. A finding that asks for a test gives the fault to try.

**4 to 7 answered** (devalbo, 2026-12-20):

- **4, not taken: the rule stays as it is** (merging.md 2, "An approval holds for that head only; a new hand-off asks
  again"), with no waiver added: "small reviews shouldn't be costly other than a back and forth message, and if the review
  comment is agreed to, it just needs acknowledgement... making the decision whether TO DO a review is a calculation i'd
  rather avoid and spend effort at earlier comms/negotiation/expectation setting... this means, i think, leave the rule as
  is".
- **5, not taken: the merge message is the committer's call:** "let the committer make the call about the merge message,
  there are docs for that stuff to be recorded in more depth and reviewer can make sure their stuff gets recorded there".
- **6, taken, until item 139:** "fine, but should we prioritize 139?", to it with cl-vk7's condition: the scan's result
  names the exact commit scanned, and the block pushes that same commit.
- **7, taken,** as cl-vk7 put it: "i agree". A refresh asks devalbo, a line each, whether the design's own choices still
  stand, only those costly to change mid-build; the roadmap blocker re-read when either slice's design changes is a line in
  cl-albo1's soul, not a rule.

**3 answered, wider than proposed** (devalbo, 2026-12-20): "a reviewer should run new tests as part of review in addition
to reading... they should feel OK proposing new tests for cases they feel might not be handled, including developing and
running them themself...". Then, to cl-vk7's wording, "wording approved":

> **A reviewer runs as well as reads.** It runs the new tests at the pinned head, and breaks the code in the way each is
> meant to catch, to see it fail. Where it thinks a case isn't handled, it writes the test and runs it, in its own
> worktree, never committed to the slice's branch. The finding carries the test and what came back, and the builder takes
> it in, so `pnpm check` holds it from then on. A case that turns out to be handled is said so, and its test may still be
> offered.

**Where the taken ones went** (cl-albo1 msg 429, 2026-12-20; read there by cl-vk7), in `docs/guide/processes/`: 1, 2 and 8
in `building.md` 1; 3 in `reviews.md`, "The review", and `merging.md` 2; 6 in `merging.md` 3, until item 139; 7's first part
in `planning.md` 2, its second with devalbo, as words for cl-albo1's soul. Item 139, with 140, is slice-024, drafted.

## Onto the backlog (merging.md 5.3)

Nothing rode (`closeout.md`). What's left is placed: slice-016b for the catalog's page; items 146 to 148. Proposals 5 and
6 would be held by the land's block and the scan once dalbo writes them (item 139); none needs an item of its own.
