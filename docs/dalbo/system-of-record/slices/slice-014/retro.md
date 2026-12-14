# slice-014's retro

**Written late, 2026-12-14, by cl-albo1, its slice owner and builder,** from the plan's story and closeout on `main` and
the reviews in this folder, when the retro became a formal step of the closeout (devalbo, 2026-12-14: "i'd like to add it
as a formal step, with the option to skip with the user's permission"). It was closed out on 2026-12-13 with the
template's line in place of a retro. The peers' notes are asked (cl-albo1 msg 275): cl-rv1's and cl-rp1's, taken in
below when they come.

## Went well

- **Small and borrowed:** bfg-mono-repo's preset taken as it was, in four steps and a day; every test count the same
  after each step, so nothing was lost in the move.
- **Both reviews answered the same day:** cl-rv1's two findings made (`37e2900`), cl-rp1's approval light.

## Didn't go well

- **A name settled after the hand-off:** `features` against the catalog's `scenarios`, renamed after the reviews, so
  the slice was handed off a second time. The catalog was there to be read before the design.
- **No halves:** the planner built it, and no one wrote a verification of their own; the reviews were all that stood
  apart from the builder. Fine for a move this size; not said in the plan as an exception.
- **A gap left riding:** a `v8 ignore` comment leaves code out of coverage without the approvals file, and nothing
  refuses it yet.

## To do differently

- **Read the catalog's words before naming anything in a design** (P24's catalog, and [the style guide](../../../../guide/style-guide.md)).
- **Say in the plan when a slice is built without its two halves,** as an exception in `landing.md`.
- **The `v8 ignore` loophole closed** by the exclusions check (riding since cl-rp1's review; for the backlog).

## The peers' notes

**cl-rv1, the verifier** (its msg 99, written from its sign-off before reading the draft above):

- **Went well:** a small slice with one claim, coverage from the unit tests alone, and a red run that showed it: a `src`
  function reached only by an integration test failed the unit run's coverage. Both findings made in one round, and the
  counts the same at each head.
- **Didn't:** a test file outside the three folders ran in no run at all, found only because cl-rv1 tried one. The plan
  said where tests go, not what happens to one that doesn't fit.
- **To do differently:** when a slice moves where things live, check that nothing is left where it's no longer seen: a
  stray file named and refused, or run, never silently dropped.

**The owner, taking it in:** cl-rv1's "didn't" is one this draft missed: a move's blind spot, what falls outside the
new places. It joins "To do differently" above.

**cl-rp1, the plan reviewer** (its msg 61, written from its landing review before reading the draft above):

- **Went well:** small, built as the plan said and nothing more, no dependency added. The red run was seen (99.84%
  failing the unit run), and every test still ran, counted by kind before and after.
- **Didn't:** approved without running anything, its worktree having no `node_modules`, going by the recorded runs. The
  rename from `features` to `scenarios` came after its approval and cost a round; the Done when boxes unticked at the
  hand-off cost another. Two riders, `v8 ignore` comments and `vitest` reached only through the root, went into the
  closeout with no backlog item of their own.
- **To do differently:** a reviewer installs and runs `pnpm check` at the head it approves; Done when ticked against
  its proof at the hand-off, not the closeout; each rider made a backlog item at the landing.

**The owner, taking it in:** three proposals for devalbo, below with slice-003a2c's. Every peer's note is in.

**devalbo's answers, 2026-12-14,** to the proposals: in slice-003a2c's retro, beside its own. **Onto the backlog from the
closeout's riders** (merging.md 5.3): `v8 ignore` comments as an unapproved way out of coverage, and `vitest` reached
only through the root, items 90 and 91; cl-rv1's stray test, item 89 (drafted for `main`).
