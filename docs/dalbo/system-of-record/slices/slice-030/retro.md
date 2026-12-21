# slice-030's retro

**Written 2026-12-21 by cl-ops1** (merging.md 5): slice-030 was maintenance with no plan reviewer, so its builder writes
it (cl-rp1 msg 151: "The retro is yours to write"). Written from the two notes in `retro-notes/`, each done, cl-rp1's
(reviewer, rounds 1 and 2; written without reading mine) and mine (owner, builder, scribe, lander), and `landing.md`.
Landed on `main` at `197d35fc`. A maintenance slice: no closeout of its own, `landing.md` holding what one would.

## Went well

- **From finding to landed in an evening:** both items came from rehearsing slice-012c's land on a scratch copy of the
  shared store, not from a check (cl-rp1). Planned, built and landed in the evening of 2026-12-20, landed on 2026-12-21 at about 01:00 UTC; its start time not kept here.
- **The amended Design 2 was the better design** (both): Evolu's authors in Evolu's own open, three places made one;
  devalbo's "we shouldn't bleed concepts across stores" made it so.
- **The probe on a copy of the shared store told what the tests couldn't** (both): each store alone and parity, as
  several authors, byte for byte against `main`'s read. The tests showed the fix held; only the copy showed it held for
  the store in use.
- **Round 2 was the right size** (cl-rp1): one commit, two findings, read in minutes. devalbo's "fix the nit and write the
  miss down now" was cheap while the head was still its builder's.

## Didn't go well

- **The amendment built before a plan reviewer read it** (both): planning.md 1.3, the day after it was written, the third
  miss in two slices. It cost nothing here; the rule was in the guide but not in front of the builder at the moment of
  building. Item 176 (`dalbo handoff` flags it) and slice-012c's routing line answer it.
- **A scenario that passed everywhere before its fix** (cl-ops1): SLICES-15, since the scenarios' relay synced every
  author's database. It failed, for its reason, only once a `no relay runs` step was written.
- **Four tests pinned the behaviour item 175 reverses** (cl-ops1): P3, ALL-18, `facts copy`'s opens, a slice-012c case,
  found one `pnpm check` at a time.
- **The candidate took three runs** (cl-ops1): at load 64 tests timed out, and one left an `agent-a` Evolu database in
  `packages/dalbo`, which the next run's secrets scan stopped on. Item 181.

## What the story shows that no note says

- **The rehearsal is now where store faults are found.** slice-012c's landing reviewer rehearsed its land on a copy; this
  slice is what it found. merging.md now asks it of every store-format land (slice-012c's retro, 5).
- **Which tier holds a fix** (cl-rp1): leaving the other authors out of `openEveryEvolu` failed SLICES-15 in two sets and
  no unit test. Right for an adapter; worth knowing.

## To do differently

- An amendment, however small it looks, goes to a plan reviewer before a line of it is built, the session's go-ahead
  not counting as the read.
- A scenario written for a fix is run in each set before the fix and read to fail there, for its reason (slice-012c's
  lesson, Gherkin rule 14).

## Proposals for devalbo (P15: not rules until taken)

1. **A contract that reverses a behaviour names it,** and the tests asserting it are grepped for before the build:
   narrower than slice-029's proposal 2 (taken as a suggestion), as it's only for what a slice reverses (cl-ops1; from
   devalbo's question whether Gherkin at the contract phase cuts hand-off mismatches: it would have caught SLICES-15's
   relay and MIGRATE-14, not these four).

## Onto the backlog (merging.md 5.3)

- **Items from this slice:** 179, a branch's name not cut at an apostrophe; 180, `slice start` leaves the slice
  `building`; 181, Evolu's database opened by its path (cl-albo1 msgs 547 and 550).
- **What rode:** nothing; both findings were fixed in round 2.
- **Proposal 1** becomes a line only as devalbo takes it.

## devalbo's answer, 2026-12-21 01:07 UTC (asked by cl-ops1 at the poll)

1. **A contract that reverses a behaviour names it, the tests asserting it grepped for before the build:** "yes". A line
   in planning.md, cl-albo1's (cl-ops1 msg 204). slice-030 is closed once this retro is committed.
