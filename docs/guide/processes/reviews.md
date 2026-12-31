# Reviews

How a plan, a design or a change is reviewed, by kind of work ([processes](README.md)), by hand
until `dalbo review` and the review facts (slice-003b; `mergeReviewAsked`, formats.md 19). Moved here from
the reviewers' briefs' "How a review goes" on 2026-12-12, its steps unchanged, the sniff test added;
the briefs keep what each reviewer is asked and the rules that bind them
(`docs/dalbo/review-briefs.md` on `main`).

Two weights (devalbo, 2026-12-12: "so a sniff check is a "light review" step"):

- **A light review, the sniff test:** one pass against the smells seen so far; no rounds, nothing
  approved, so anyone may run it, the writer too ("not the author validates the author" is about
  approving). Its findings are fixed or kept with why.
- **A full review:** a fresh reader alone, answered, once more, the maintainer's answer; it approves
  or asks changes, never by the writer.

**Every review is done in the light of the [software principles](../software-principles.md)** (devalbo, 2026-12-21: "rp1 should be the clanker most familiar and fanatic about the devalbo software principles, since all reviews should be done in the light of them"): a finding
names the principle it rests on; cl-rp1 keeps the page and holds every review to it.

## Before it's asked

**A block that runs checks in a worktree installs first** (`pnpm install --offline`, its output to a log), so every
reviewer runs the same thing (devalbo, 2026-12-16, at the interview on the unanswered items, slice-017's retro
proposal 4: "Everywhere"; slice-022a's and 022b's starts failed for want of it, and cl-ops1's blocks did it already).

1. **The writer's sniff test, a light review** (devalbo, 2026-12-12: "all of these smells should be used as inputs
   when reviewing designs/plans, etc", then: "sniff test"). Whoever wrote the design, plan or change
   reads it against every smell seen so far ([smell](../concepts.md#smell-and-its-types), each type,
   and the daily's part 8), brittleness smells first: what's sensitive to small things and fails
   silently. One it repeats is fixed, or kept with why, before it goes out. A plan also passes
   `slice start`'s reader first (`readPlan`), until plans are facts (item 68).
2. **Asked, by name.** The writer asks each reviewer in a message (`dalbo slik`,
   [messages](messages.md)), naming what, the branch and commit, and where to look hardest; the
   maintainer carries it. Later, a `mergeReviewAsked` fact for each (slice-003b).

3. **The concepts swept** (devalbo, 2026-12-12: "as due diligence, once could argue every concept
   should be reviewed for every slice on pickup or review"). At a slice's start and at its full
   review, its writer and reviewers read the concept store's grouped concepts and the slice's own
   notes (`slices/<slice>/notes.md` on `records`, pointers kept for its pickup) for what bears on
   it. Every concept, not only those pointed to: a pointer says one is near, never that the rest
   aren't. A sweep that finds one says so in the plan's interview or the review's points, and
   records the association where it'll be read next ([P41](../practices.md)): the pointers are the
   sweep's work kept, so the next one costs less.

## The review

**Each file the change edits that's in `naked-types.approved.json` has no naked type left, and its row is off;** one that hasn't is sent back. No check holds it: the review does.

**A type is borrowed only from where its value comes from,** as Node's `AddressInfo["port"]` for a port. One that's `number` or `string` by another name, as `ReadonlySet<unknown>["size"]` for a count, passes `naked-types` and is sent back (devalbo, 2026-12-24: "Send them back").

**The plan's list of tests is read line by line, and the test for each line is found** (devalbo, 2026-12-31T05:40:34.092Z: "yes", cl-rp1's ask 63, 2). A line with none is a finding.

**A "can't happen" that rests on what another program does is tried, and not agreed to by reading** (slice-057o's retro, cl-rp1/1105).

**The change is held to the areas its plan names.** One outside them isn't refused: the plan's "What went differently" says it, and why.

**A finding can be understood by itself, and says where it goes** (devalbo, 2026-12-24: "a finding without being able to figure out what it's referring to is not very helpful"): what it's about, by file and line or by case; and what would mend it, in this slice; where devalbo has let it wait, their words and where it went. Never "yours to take or leave".

**A claim about every moon task is checked against moon's resolved tasks** (devalbo, 2026-12-20, slice-027's retro
proposal 2, cl-rv1's: "Take it"): `moon task <id> --json` for each, what moon will run, not the `moon.yml` files read
by eye; slice-027's "every task's inputs name `/pnpm-lock.yaml`" was read off the files.

**A reviewer runs as well as reads** (devalbo, 2026-12-20, slice-016a's retro proposal 3, widened: "a reviewer should run
new tests as part of review in addition to reading... they should feel OK proposing new tests for cases they feel might
not be handled, including developing and running them themself..."; then, to cl-vk7's wording, "wording approved"): it
tests as a human reviewer would, exploring with throwaway data, configurations and a copy of the store, and never re-runs
existing tests except to analyze one behaviour (devalbo, 2026-12-21, slice-012d's retro, cl-rp1's ask 13, 6: "the reviewer should feel free to do exploratory testing like a human reviewer might, including setting up throwaway data or configurations, but not re-run existing tests except to analyze specific behavior; the role of the candidate run is to handle the canned tests... but the reviewer can ADD test cases (which shoudl NOT require running already existing tests)"). Where it
thinks a case isn't handled, it writes the test and runs it, in its own worktree, never committed to the slice's branch.
The finding carries the test and what came back, and the builder takes it in, so `pnpm check` holds it from then on. A
case that turns out to be handled is said so, and its test may still be offered. It's for reviews of code, landing
reviews included; a plan or a design has nothing to run. It's the reviewer's half of
[a check seen to fail](building.md#1-built-and-the-checks-written-apart-and-at-once) (the same day): **a finding that asks
for a test gives the fault to try.**

0. **A check made weaker is a finding until its reason is given** (devalbo, 2026-12-16, slice-022c's retro proposal 3:
   "i 100% agree"): an assertion loosened, a case dropped, an exact match turned to a pattern, asked "why is this looser?"
   and held till it's answered, never passed as a nit (slice-022c's relay check, loosened to fit a line limit).
   **A finding's lookalikes are checked before the review goes** (devalbo, 2026-12-16, at the interview on the unanswered items, slice-017's retro proposal 3: "Take it"): the code
   built the same way for a parallel job (in slice-017, the folder-size list and the limits list, one duplicate-key bug
   in both) is read for the same fault, and said either way.
   **A reviewer's yes waits till the faults they've planted have finished running** (devalbo, 2026-12-26: "1 - a; 2 - a; 3 - a; 4 - a"; cl-rp1's ask 44, slice-044's retro). **Tests found missing on the way are sent together or one by one, as the reviewer decides:** [the decision guide](decision-guides/missing-tests.md).

   **What reading alone has settled is sent at once, and the yes once the runs are done** (cl-rp1/982: devalbo had to ask how slice-031i's review stood).

   **Of each lock that a command waits at, the review asks what may have changed while it waited.** slice-062f's fault of that kind was on `main` already, for all three stores (its retro, cl-rp1/1090).

   **Of each query that names a list, the review asks how long the list can be,** and a slice that rewrites rows is tried at the shared store's size (slice-062b's retro, cl-rp1/937: more than 32,766 rows in one rewrite were refused, and half of that fault was older than the slice).

1. **Alone.** Each reviewer writes its report without seeing the other's, as its brief says, with
   the sniff test, a light review inside the full one, among its points: a smell repeated or invited is a finding, named by its type.
2. **Answering.** The maintainer gives each the other's report. Each answers every point: agree,
   disagree with why, or a question back. New points may be raised.
3. **Once more,** on what's still disputed only. Then it stops: what's left goes to the maintainer
   with both sides stated.
4. **The maintainer answers** each finding: a fix (on the branch, before the merge), an amendment
   (agreed, into the plan), or a follow-up subslice.

The slice's builder puts it all into the plan's `## Review`, verbatim and dated: both reports, the
answers, the last round, and the maintainer's answer to each finding.

## After it

- **A smell a review found is recorded** as one, by type ([smell](../concepts.md#smell-and-its-types);
  `dalbo smell add`, item 62, by hand until then), so the next sniff test has it.
- **A fresh reader** (no soul, little context) may be asked for a design whole, as `formats.md` was
  on 2026-12-12; its reports kept word for word on `records`, beside the slice's reviews. **It walks
  the maintainer through the design,** a section at a time, asking where there's a choice, quoting
  the answers, and ends with the maintainer's verdict and a record the planner writes in (slice-003a1's
  design, 2026-12-12; slice-003a2's). **`dalbo review fresh <slice>`** (devalbo, 2026-12-12: "i feel
  like this "clean clanker review" should be a command/skill"; named "dalbo review fresh <slice>"),
  with a skill, `fresh-reader`: dalbo writes the brief from the slice (its plan, interview, reviews,
  sources, the last fresh read's record), the maintainer pastes it into a new session, and the
  record comes back to `slices/<slice>/reviews/design/by-fresh-reader.md`. By hand until then: the
  planner writes the brief, as for slice-003a2. **Another round goes to the same reader** (devalbo, 2026-12-13: "i think
  it's ok to use same reader for the 2nd pass, since you're addressing their comments, though a
  fresh reader has its benefits, too"): it knows what it asked, so it checks its changes went in as
  meant; a new fresh reader is for a design much rewritten, or a read wanted with no history.
