# Merging: a branch from hand-off to landed

How a slice's branch reaches its parent's branch or `main`, by hand until `dalbo check`,
`dalbo handoff`, `dalbo review`, `dalbo candidate build` and `dalbo candidate land` (slice-003) do
it. Each step is the one a command will take, so the command replaces exactly it (devalbo,
2026-12-09, asked about merges until it's built: "By hand, the same steps"). Moved here from
`docs/dalbo/system-of-record/merging.md` on 2026-12-12, its steps unchanged, its names made kinds of
work ([processes](README.md)).

Who: the build coordinator runs the candidate, its check, the land, the state and the push, each at the user's go for the
commands shown (4); the reconciliation's merges are the reconciler's ([planning](planning.md#3-brought-together), [building](building.md#2-brought-together)); the scribe runs the checks, keeps the
record and writes the commands; the reconciler hands off to the scribe, or the builder where a slice
has no reconciliation. The scribe may make a fix that
unblocks a step, and says it's a smell if it does more ([P37](../practices.md)). **Every message
between clankers goes through the user** ([messages](messages.md)).

**The commands** that take these steps, and whose role each is: [commands](../commands.md#the-commands-by-process-and-role).

## Where it starts, and where it goes

- **In, from [building](building.md#4-merged-into-the-slices-branch):** a slice signed off and merged into its own
  branch, or one too small for a reconciliation, built (its Exceptions).
- **Back, to [building](building.md#3-signed-off):** a fix made here that changes what the slice or subslice does, signed off again
  before its new hand-off.
- **Out:** landed on its parent's branch or `main`, then closed out, its retro written (5).

## The flow

The steps below, drawn; each box names its step and, in parentheses,
who does it, or that [nobody's named](README.md#where-nobodys-named); a rounded end names another process or the end. Where
the two disagree, the one that's wrong is fixed in the same change.

```mermaid
flowchart TD
  ready(["From building: signed off, merged into the slice's branch"]) --> handoff["1. Handed off, the head pinned<br/>(reconciler to scribe)"]
  small(["From building: built, with no reconciliation"]) --> handoff1["1. Handed off, the head pinned<br/>(builder to scribe)"]
  handoff --> asked{"2. Reviews asked?<br/>(nobody named)"}
  handoff1 --> asked
  asked -->|"into main, or a big part"| review["2. Reviewed at the pinned head<br/>(reviewers)"]
  asked -->|"no, into a parent's branch"| candidate["3. Joins the open candidate as one commit, on a branch and in a worktree of its own<br/>(build coordinator)"]
  review --> reconciled["2. Hand-off and reviews read against each other<br/>(scribe)"]
  reconciled --> answered{"2. Findings answered<br/>(user)"}
  answered -->|"holds the landing: changes"| fix["Fixed on the slice's branch<br/>(builder, or the scribe only to unblock)"]
  answered -->|"approved, all of it mended"| candidate
  candidate -->|"a conflict"| fix
  opened(["3. The candidate opened, at the user's go"]) --> candidate
  opened --> page["3. Its landing page written as it's expected to land, and read<br/>(build coordinator, and a reader who built and reviewed nothing in it)"]
  page --> shown
  candidate --> check{"3. Closed: the candidate's check passes?<br/>(build coordinator)"}
  check -->|"no"| fix
  fix --> does{"3. Changes what the slice or subslice does?<br/>(nobody named)"}
  does -->|"yes"| again(["To building: signed off again, then back here"])
  does -->|"no: a new hand-off, a new head pinned"| asked
  again -->|"a new hand-off, a new head pinned"| asked
  check -->|"yes"| shown{"4. The land's commands shown: go?<br/>(user)"}
  shown -->|"main has moved"| candidate
  shown -->|"go"| land["4. Landed: fast-forward, dalbo built and tried, the slice's state set, pushed<br/>(build coordinator)"]
  land --> recorded["4. Recorded in landing.md<br/>(scribe)"]
  recorded --> notes["5. A retro note from each peer<br/>(builder, verifier, reviewers, reconciler, scribe, slice owner)"]
  notes --> retro{"5. Retro written, or skipped<br/>with the user's permission?<br/>(plan reviewer)"}
  retro -->|"written, or skipped and said"| closed(["Closed out"])
```

**Steps 3 and 4 closer up,** with what goes on at the same time, are in [the next section](#a-candidate-and-its-landing-page-side-by-side).

**The landing and the closeout as stages** ([a slice's stages](README.md#a-slices-stages)), 3 to 5. Steps 1 and 2 are the end of the [build](building.md)'s:

```mermaid
stateDiagram-v2
  direction LR
  [*] --> waiting: signed off, the landing's start
  waiting --> preparing: its turn in the order
  preparing --> back: a conflict, or its check failed
  preparing --> being_read: the page written, while the candidate is put together
  being_read --> preparing: sent back, with why
  being_read --> waiting_go: read, and the candidate's check passed
  waiting_go --> preparing: changes asked, or main has moved
  waiting_go --> landed: go, and it's pushed
  landed --> closing: the closeout's start
  closing --> [*]: the retro written, what was held for the landing put in
  state "waiting its turn to land" as waiting
  state "candidate made and checked" as preparing
  state "back to its build" as back
  state "landing page being read, the check run" as being_read
  state "waiting for the user's go" as waiting_go
  state "on main, or its parent's branch" as landed
  state "being closed out" as closing
```

## A candidate and its landing page, side by side

**The landing page is written, and read, while the candidate is being put together** (devalbo, 2026-12-29T17:51:37.576Z: "actually, the landing page, in theory, can be written (optimistically) while the candidate is being prepared, since what will land shouldn't be a surprise at that point"; and of this section, 17:52:04.063Z: "i feel like this process should be in the docs with diagrams and everything"). It used to be begun once the check had passed. On 2026-12-29 that was 13 minutes, from the check's end to the user's go, with everything else waiting.

**What goes on at once.** Three lines of work, which meet at the go. Only the thick arrows are waited for:

```mermaid
flowchart TD
  opened(["The candidate opened, with the slices expected in it<br/>(build coordinator, at the user's go)"])

  subgraph slices ["The slices"]
    build["Built, and handed off<br/>(builder)"] --> read["Reviewed<br/>(a reviewer who didn't build it)"]
    read -->|"sent back"| build
    read -->|"signed off"| fits{"Merges with the candidate?<br/>(build coordinator)"}
    fits -->|"no: mended on its own branch"| build
  end

  subgraph branch ["The candidate's branch"]
    joined["Joined as one commit, then the static checks and quick<br/>(build coordinator)"] --> all{"Is what somebody waits for in?"}
    all -->|"not yet"| joined
    all ==>|"yes: closed"| check["The one whole check, then the counts<br/>(build coordinator)"]
  end

  subgraph page ["The landing page"]
    written["Written as it's expected to land, its changelog lines too<br/>(build coordinator)"] --> pageread["Read<br/>(somebody who built and reviewed nothing in it)"]
    pageread -->|"changes"| written
    pageread --> filled["What's known now put in, and the reader told of what came out otherwise<br/>(build coordinator)"]
  end

  opened --> build
  opened --> written
  fits ==>|"yes"| joined
  joined -.->|"its commit, and who signed it off"| filled
  check -->|"failed: mended on the slice's branch"| build
  check ==>|"passed: its result"| filled
  filled ==> go{"The exact commands shown: go?<br/>(user)"}
  go ==>|"go"| landed(["Landed, built, recorded and pushed"])
```

**Who waits for whom,** from the opening to the push:

```mermaid
sequenceDiagram
  participant U as User
  participant C as Build coordinator
  participant B as Builders and reviewers
  participant R as The page's reader
  C->>U: the candidate's opening, its slices and its theme
  U->>C: go
  par the slices
    B->>B: built, reviewed, mended
    B->>C: each one signed off
    C->>C: joined, static checks, quick, a line in the log
  and the page
    C->>R: the page, as we expect it to land
    R->>C: read, or what to change
  end
  C->>C: closed, and the whole check run
  C->>C: the result, the commit and the tests gone put in
  opt something came out otherwise than the page said
    C->>R: what differs
    R->>C: read
  end
  C->>U: the exact commands
  U->>C: go
  C->>C: landed, installed, built, states set
  C->>C: the records pushed, then main
  C->>U: it's on main
  C->>C: the count of tests kept, conflicts looked for, the next candidate
```

**What the page has, and when each part is known:**

| Part of the page                                                               | Known                                           |
| ------------------------------------------------------------------------------ | ----------------------------------------------- |
| what each slice is, who built it, what people will notice, its changelog lines | from the opening, by its plan and its branch    |
| libraries, migrations, a store's shape, rows of approved lists                 | from its hand-off                               |
| the commands, and where each one stops                                         | from the opening, but for the commit            |
| who signed it off, and its commit on the candidate                             | as it joins                                     |
| the candidate's commit and tree                                                | as it closes                                    |
| the check's result, the counts, the tests gone                                 | once the check has passed                       |
| the user's words, and their time                                               | once they've said them, and never written ahead |

**The states a page goes through:**

```mermaid
stateDiagram-v2
  direction LR
  [*] --> expected: the candidate opened
  expected --> with_reader: every part that can be known written
  with_reader --> expected: changes asked
  with_reader --> agreed: read
  agreed --> with_reader: something came out otherwise
  agreed --> complete: the check passed, the blanks filled in
  complete --> shown: the exact commands shown to the user
  shown --> landed: go, and it's pushed
  shown --> expected: changes asked, or the candidate made again
  landed --> [*]
  state "written as it's expected to land" as expected
  state "with its reader" as with_reader
  state "read, and waiting for the check" as agreed
  state "nothing left blank" as complete
  state "waiting for the user's go" as shown
  state "on main" as landed
```

**What keeps an early page honest:**

- **It says at its top that it's written before it's so.** What isn't known is `NOT YET`, never a guess that reads as a fact.
- **It can't be run by mistake.** Its commit is a word that git refuses till the candidate has closed, and the user is shown the commands only once the check has passed. On 2026-12-27 the user ran a landing's three commands from a page before its check had ended: "oh, because command was there, i thought it was OK t orun".
- **What comes out otherwise is put right, and the reader told of it by name.** They read that part again, not the whole page. A slice taken out, or a row of an approved list going up, always counts as otherwise.
- **The reader built and reviewed nothing in the candidate.** Whoever that will be is known as it opens, so they're asked then.

## 1. Hand off (slice-003b: `dalbo handoff`)

**Before you hand off, look back over your retro notes** ([building](building.md#1-built-and-the-checks-written-apart-and-at-once) 1): a habit, and nothing checks it.

**A mend for the open candidate is handed off with the candidate merged in,** its checks run there. slice-031h7's tests didn't compile beside slice-057i, though git joined the two with no clash (its retro, cl-rp1/1105).

**By the reconciler** (devalbo, 2026-12-13: "yes, update handoff responsibility to reconciler, since
they have all the information to make decision about whether it's "done (enough)""; until then, the
builder). Once the slice is built, signed off and merged into its own branch
([building](building.md#4-merged-into-the-slices-branch)), it decides it's done enough to land
([P42](../practices.md)). Then it:

**A hand-off names its tree, and lists the probes run by hand** (devalbo, 2026-12-20, taking slice-024's retro proposals 1
and 2, cl-ops1's and cl-rv1's): the head and its tree (`git rev-parse <head>^{tree}`), so a reviewer sees "the same tree
as the attested run" at a glance and needn't run it again; and each case tried by hand with real git or a scratch repo,
by whom, listed in the verification record or the hand-off, so the next prober starts from it.

**A slice that changes the stores' form says its land at the hand-off, and the landing reviewer rehearses it** (devalbo,
2026-12-21, slice-012c's retro proposal 5: "Take it"): the scribe writes the migrations into `landing.md` at the
hand-off, each run with what it should print, and what `slices` reads after; the landing reviewer runs them, with the
head's dalbo, on a scratch copy of the shared store, deleted after, and says what each printed. slice-012c's rehearsal
found the head refusing the store `STORE_OLDER` as it should, and items 174 and 175.

**The scribe reads a head only at its hand-off, not ahead** (devalbo, 2026-12-20, slice-024's retro proposal 4, cl-ops1's
own): a branch still moving isn't read for the landing until its hand-off names it.

**Once a head is signed off, nobody adds to it: it's landed as it was signed** (devalbo, 2026-12-26: "1 - a; 2 - a; 3 - a; 4 - a"; cl-rp1's ask 42, slice-045b's
retro). What's found after goes in the next slice, or on a branch of its own. A fault that should stop the landing still stops it. `main` merged in
because the head no longer fits it is allowed, and what that decided by hand is read.

0. **Reads the slice's row in the store, and says it** (devalbo, 2026-12-15, taking slice-003a3's retro proposal 2: "that's
   what it's there for - feel free to use it!!!"): `pnpm dalbo slices`, the slice's state, its owner, each purpose
   subslice's owner. Whatever isn't so is put right first, its `slice set` or `slice assign` given to the user, and the
   hand-off says what the row reads. In slice-003a3 it would have caught the slice never `building`, `.implementation`
   still cl-rp1's, and the reconciliation naming the wrong owner, before the landing; `dalbo handoff` (slice-003b) is to
   check it.

   **A commit carried on the branch to land with it is named in the plan's story, when it's put there** (devalbo,
   2026-12-15, taking slice-012b's retro proposal 3: "if it makes telling something is out of sync easier, to trigger a
   followup/investigation, this is fine, since those arriving at the work learn that something might be out of date";
   after `1c76aeb` on slice-012b and `e2ab35e` on slice-017 each reached its landing unnamed): words for `main` that ride
   with a slice, say. Carrying isn't forbidden; a commit the plan doesn't name is what the hand-off reads as out of sync,
   and follows up.

   **And lists the design's amendments since its approval, and who has read each;** the landing ask names to each reader what
   changed since they read it (devalbo, 2026-12-16, at the interview on the unanswered items, slice-012a's retro proposal 5: "Take it"; with "an approval names the version it
   covers", planning.md 1.4).

1. Sees that the slice's branch is at the commit the verifier signed off, or a clean merge past it (devalbo,
   2026-12-13: "Check it at the hand-off"; by hand, then `dalbo handoff`'s to refuse), and **what a hand-off runs has passed at the head it hands off,** nothing uncommitted (below). **The one full check, `pnpm check:all`, is the reconciler's, on the candidate,** a slice with no halves too (devalbo, 2026-12-24: "we had been at a point where the reconciler would run the heavier checks, but maybe we're regressing?"; that it goes back is cl-rp1's reading, msg 492, told to devalbo); each half's hand-off before it has the quick run ([building](building.md) 1; devalbo, 2026-12-23, slice-031a's retro, cl-rp1's ask 25, 4: "All but joined"). **Every Done when line ticked against its proof here,** at the hand-off, not left
   for the closeout (devalbo, 2026-12-14, of the retros' proposal 2: "yes, but claims are hopefully automated (or included in some other check) that integrity remains in case of error introduced in subsequent work"): a line's proof is a test or check where it can be, so later work that
   breaks it fails `pnpm check`, not a reader.
   **What a hand-off runs** (devalbo, 2026-12-29: "if we're trying to combine slices for landing a candidate, do we need to do full checks on each slice, or can we do quick checks and wait for the landing check and save some full checks time?"; then, to this list, "yes, tell all four clankers"):

   - every static check;
   - `pnpm quick`;
   - `pnpm dead-code`, some 4 seconds: each name of the branch's that nothing uses, and that the last daily's list (`historic/dailies/<day>/2.txt`) hasn't, is taken out, or the hand-off says who will use it (cl-ops1/1339, after slices 046f1, 062b and 062c left 21);
   - every test of each package the slice changed, and the scenarios of each command it changed: in `dalbo`, its unit, property and integration tests, and the features of those commands, not every scenario; **and every test of a package whose tests start a program of one that's changed:** slice-062g changed `quick`, in `vitest-preset`, and broke a test of `shared-dalbo-folder`'s that starts it (cl-ops1/1579, 2026-12-30);
   - the faults its reviewer plants, as ever.

   **In what order, and what a join runs** (the retros of slices 062, 063, 046f1, 062b and 062c; cl-rp1/936):

   - **The hand-off's own tool is run before the long checks,** since what it finds changes the head. **So is whatever else may ask for a commit,** `pnpm dead-code` above all (cl-rp1, the retro of slices 062d and 041, 2026-12-29).
   - **`main` is merged in before the review is asked for, or after the sign-off, and never during the review** (the same retro).
   - **When a rule lands on `main` while a slice waits, that slice runs the rule over the two joined,** in a throwaway copy, before its hand-off; otherwise it's met only at the join.
   - **A join of two slices runs the tests of whatever reads a list or a table that either changed,** and not only those of the packages it changed.

   **What's run before the hand-off is agreed while the slice is designed, by each check's name** (devalbo, 2026-12-29T14:17:30.357Z: "what checks are done before handoff should have been negotiated during design or code reviews, and with the ability to refer to individual checks, maybe those checks should become part of the record there"). The plan's Validation names them, from the list above and by the names `dalbo check` lists, with any the slice needs besides or can do without, and why; whoever reads the plan agrees to them. A code review may add one, or take one out, with why, in its message. **The hand-off then has a `checked` line for each,** so what was agreed and what was run can be laid side by side. By hand till slice-068's checklist reads both (item 396). Plans approved before 2026-12-29 14:17 UTC use the list above.

   **One question says whether a whole `pnpm check` comes first: if this slice is broken, does anyone else lose work before the landing's check would find it?** Where so, it's run: where another slice is built on this one, or it changes what every scenario runs through. Slices joined to be built on have one between them, where they're joined, and not one each. The builder answers the question in the hand-off. The reviewer or the build coordinator may ask for the whole one, and says why.

   **What it risks:** a fault found at the landing holds up every slice in the candidate. If landings' checks start to fail more often, cl-ops1 tells devalbo, and each slice has a whole check again.

2. Sends, with the entries `handed off` and `checked` ([messages](messages.md#sending) 3), through the user, `<reconciler> → <scribe> @ <time> UTC [msg N]: handing off <branch>
   at <full head>; passed there: <what ran, each with its summary line>; <whether anyone else would lose work were it broken>; risk <low|medium|high>; <what it
   changes, the tests searched and run>; <what's left undone, and where it went>.`
   ([P14](../practices.md), what a hand-off says).
   **It names each test the branch took out, and why:** what it tested went too, or which test has it now. The reviewer reads that against the plan's Takes out and Reworks (devalbo,
   2026-12-26: "deleting a test is not a "normal operation" if we're adding code/features... but if we're deleting/refactoring, it could be part of the rework"): one the plan has is as expected. **One it hasn't is a surprise:** small, and with its reason, it's agreed or not there; with no reason it's sent back; more than small, it goes to the design's owner before the land, and is written in the retro as a design and review smell. A plan from before 2026-12-26 has no such lines, and is read by what its slice is for. `pnpm quick` names them on a branch, and `pnpm tests:kept` at the landing.

**A slice with no reconciliation,** one too small for multiple subslices ([building](building.md#exceptions)),
is still handed off to the scribe for its candidate, by its builder, the same way (devalbo, 2026-12-13:
"and for small slices, it should still be handed off to integrator for candidate merging"; the
integrator is the scribe, in this work). **Its plan may say instead that the reviewer's approval for `main` is that hand-off**
(devalbo, 2026-12-23, slice-036's retro, cl-rp1's ask 24, 2: "this is fine"); without that line, it's handed off as above. Either way the
scribe asks the owner, before the land, that nothing more is to go in.

The scribe adds a dated line to the slice's `landing.md`, on `records` (never on the slice's
branch, where it would move the head it pins): the branch, the full head, the check's summary, the
risk. That line is the hand-off. **The head is pinned:** a commit after it is a new hand-off. **A pinned head is
taken back before it moves** (devalbo, 2026-12-14, of the daily's finding 9, slice-013a's ticks committed while
`5676857` was handed off: "Yes, write it"): whoever handed it off says so in a message first, `taking back <branch> at
<head>: <why>`, then commits, checks, and hands off again; no one reads a head that's moving.

## 2. Review (slice-003b: `dalbo review`)

**Before you send a review, look back over your retro notes** ([building](building.md#1-built-and-the-checks-written-apart-and-at-once) 1): a habit, and nothing checks it.

The reviews the slice's process asks, each at the pinned head:

**Each request to land names the verifier's sign-off, and the commit it was given for** (devalbo, 2026-12-22, slice-012f's
retro proposal 6: "Take it (Recommended)"), so a head that moved after it shows at once.

**The plan reviewer starts reading once the reconciliation settles** (devalbo, 2026-12-21, after slice-012d's landing review was first asked at its hand-off: "i feel like we could have rp1 reviewing a little earlier, once we knew we were settling down on reconciliation fixes"; then "yes" to these words): when the verifier's first sign-off round
comes back with only small findings, the reconciler tells the plan reviewer the head it's at, and the plan reviewer
reads the slice there while the last fixes go in; at the hand-off it reviews only what changed since, naming both
heads. The plan reviewer alone: the scribe still reads a head only at its hand-off (1).

**Each review of the code covers the tests taken out or made weaker, and the reason for each** (devalbo, 2026-12-26: "part of review should cover the test removal/reasons"): it names each, agreed or not, or says none went. A reason is tried, not only read: the test said to have the job now fails when what it's for breaks. [The guide for it](../../dalbo/system-of-record/templates/reviews/code.md), 8.

**A line gone from `dev-checks.json` is asked about by name:** a package has lost a check (slice-038a).

**A reviewer runs the whole check again at the same head only where there's a doubt, and says which;** otherwise it reads the report (devalbo, 2026-12-23, slice-031d's retro, 3: "yeah, this seems pretty basic").

**A landing reviewer starts its probes from the hand-off's list, and tries only new cases, saying which** (devalbo,
2026-12-20, slice-024's retro proposal 3, cl-rp1's): a case the list holds isn't tried again by hand; a new one is named
in the review, and handed over to become a test (building.md 2, 4).

**`pnpm check:all --cached` is run once, by the reconciler, on the candidate, and what a hand-off runs (1) by whoever hands off, who attests it** (devalbo, 2026-12-14, of the retros' proposal 1: "in a high trust environment, this check really only needs to happen on one side, not both, so maybe a proof is enough (entity doing handoff should be able to attest this was done, maybe?)"): the hand-off's summary lines, at the full head, are the proof of what it ran (1), and `landing.md`'s of the full one. A reviewer reads it and needn't
run it again; it runs it where it doubts the proof, and says why. It has the slice's new tests in it: the candidate runs the canned tests; a reviewer explores,
and runs only the cases it writes ([reviews](reviews.md#the-review): "A reviewer runs as well as reads", devalbo,
2026-12-20). **A hand-off names its runs,** from `dalbo runs --commit <full hash>`; what `dalbo check` didn't run, as one
package's tests, is by the hand-off's words.

**Nobody holds off for another's check, or asks another to** (devalbo, 2026-12-24, told by cl-rp1, msg 492: "as for heavy runs, yeah, let's leave that alone for the time being and clankers have to accept they can't have perfectly clean runs and build in fault tolerance"). A run that fails on a time limit is run again, and the test that couldn't stand a busy machine is mended.

**There's no pause for a candidate's check any more** (slice-031h4, landed 2026-12-28): no suite has more than 9 of the 13 workers, and one that waits asks for fewer. Nobody looks for a file before starting a check. It's off for good (devalbo, 2026-12-29: "yes, and leave the pause off for good"), after three landings that were quicker than the one before.

**After a fix that touches only tests, what changed is run again, not everything** (devalbo, 2026-12-23, agreeing to cl-rv1's words; the line drawn by cl-rp1, msg 420): what a hand-off runs (1) at the new head, and the `pnpm check:all` passed at the head before it stands. The hand-off and `landing.md` name both heads.

- **Where the fix can reach a scenario** (a feature file outside `stress/`, a step file, `tests/helpers/`, the scenarios' config), `DALBO_TEST_RUN=whole pnpm moon run dalbo:scenarios-whole` is run too, as a hand-off leaves it out.
- **It's everything again** for a change in `src/`, `shared-test/` or `bin/`, a dependency, or a migration.
- **A fix to a file no task names** passes from the cache, so it's a doubt, and said (backlog item 244).

**Where two review one build, it's said beforehand that one reads it and the other plants faults** (devalbo, 2026-12-23, slice-031e's retro, 2: "this makes sense"). The hand-off names who does which.

**A long run, `pnpm daily` or `pnpm stress`, is made after the review and not before** (devalbo, 2026-12-23, slice-031e's retro, 3: "yes"): a review changes the cases it would run.

**A candidate's landing check may run stress cases too, where they're needed** (devalbo, 2026-12-30T20:22:58.473Z: "if necessary, a candidate landing run could run stress tests"). That's where a slice changes locks, or how several dalbos write at once, and something says the daily after it is too late. The build coordinator says which cases and why on the landing page, and runs those alone, after the whole check and not beside it. A slice's hand-off still waits for none.

**What a reviewer tries by hand, it asks for as a test,** and at the review for `main` one that's missing is sent back (devalbo, 2026-12-23, slice-031b's retro proposal 2: "ok"; [building](building.md) 2, 4).

- **Into `main`:** a plan reviewer and a verifier, from their briefs, in rounds the user
  passes between them. **A landing reviewer may be one who planned or built the slice** (devalbo, 2026-12-15,
  after cl-rp1, who wrote slice-003a3's implementation plan, said so first: "Landing reviews make sense as an
  implementer because they're reviewing the process to bring stuff into the main branch, which isn't a process they
  really control"): a landing review reads whether the slice is fit to merge now, not whether its design was right, so
  it's no less a review for being read by its maker. Saying so first, as cl-rp1 did, is still the form. **But the
  implementation plan's writer and the landing's reviewer are different clankers, where the user can** (devalbo,
  2026-12-15, taking slice-003a3's retro proposal 5, cl-rp1's: "i'm ok with 5 as it is"): a reviewer who wrote the plan
  reads its own choices back. Where no other is free, the maker reviews, saying so first.
- **Into a parent's branch:** none required; one asked where the part is big. A parent is reviewed
  whole once its subslices have landed ([P36](../practices.md)).
- **Archiving the records ([the records](records.md)):** none; the reviews are for a slice's work
  (devalbo, 2026-12-10, asked whether the reviewers read the records branch before it merges into
  `main`: "true... merging into main verbage is historically for code/slice work").

**A review reads what's intended** (devalbo, 2026-12-15, taking slice-012b's retro proposal 4 as cl-ops1 reframed it,
msg 115: "yes, that sounds good"; first, "part of reviewing is making sure you're reviewing what's intended (stuff getting
out of sync can be a real problem)"): every review asked names the full pinned head; the reviewer checks, before it
reads and again before it sends, that its worktree's `HEAD` is that commit and that `landing.md` has no newer hand-off
or take-back, and if either fails, stops and says so. Item 110's tool does both at once; `dalbo handoff` (slice-003b)
lets a review refuse a stale head; and the one who receives a hand-off acknowledges it, gathering what the reviews will
use (item 113).

The scribe asks each review, naming the full pinned head and what to read, with the reviewer's brief. **The reviewer
moves its own worktree** (devalbo, 2026-12-15, through cl-ops1's msg 137: "shouldn't rp1 ask me to move its head rather
than you assume to do it?"): a worktree is its clanker's own area, and only it knows what's there, uncommitted work, a
package to install, or that it reads from git instead. So the reviewer moves its own worktree itself, detached at the pinned
head (devalbo, 2026-12-20: "I move my own"), and runs, where the head changes `pnpm-lock.yaml` or adds a package,
`pnpm install --frozen-lockfile --offline --silent` after it ([P31](../practices.md)), or says it reads from git; the
scribe gives no block that moves another's worktree. Each review is written in
`slices/<slice>/reviews/<part>/by-<reviewer>.md` from `templates/reviews/review.md`, its verdict
naming the head: by the reviewer, or by the scribe copying the reviewer's message verbatim. An
approval holds for that head only; a new hand-off asks again, unless the reviewer says nothing it
read changed. Changes asked send the branch back to building. The scribe never judges a finding:
the user answers each, with a fix, an amendment or a follow-up. **A nit is fixed in the rework too:** the rework is its next touch ([P29](../practices.md)); an objection, a cost seen, goes
to the user. **But a smell isn't let in** (devalbo, 2026-12-15, of cl-vk7's finding on slice-017, a folder listed twice
loosening the ratchet: "that seems like a smell anyway... let's not let smells in"): a finding that is a
[smell](../concepts.md#smell-and-its-types), friction to come in what lands, is fixed before the land, as an amendment,
never a leftover; and a nit is fixed in the rework as well, its next touch, unless the user lets it be a leftover.

**A hole is weighed by what could go wrong if it's left, not by how much work it is to close** (devalbo, 2026-12-27, asks cl-albo1/101 and cl-rp1/30: "the "size" of the hole is the risk if it isn't handled... timing/slowness is less short-term risky vs something that is wrong"; the words below approved the same day: "yes"). A hole is something that says it's protected and isn't, or a check that passes where it should fail.

- **Something could be wrong, and nobody would see it:** the higher risk. Facts lost or damaged always hold the landing.
- **Something would only be slower:** the lower risk in the short term.
- **Any hole that lands, by devalbo's word,** is written where its users will read it, devalbo is told before the land, and it has a slice that links back to what was found (devalbo: "another slice with notes linking back to what had happened/notes so that a full design/analysis could occur"; and "same rule even if it's only speed").
- **Holes of one kind, however small each is,** are a sign that the pattern is wrong. They go to one slice that looks at the design, and aren't closed one by one (devalbo: "a redesign/analysis of a not so good pattern might be more of the answer than fixing the individual holes").

**No leftovers by default** (devalbo, 2026-12-28: "things should "not ride" by default; and moving a "thing that rides" to another slice is a kind of smell, because the process made it less desirable to fix immediately"). What a review, a check or a trial finds is mended in the slice it's found in, before the land, nits too, **and whoever's work it came from** (the same day: "if there are gaps detected while testing a slice, they should be cleaned up even if they aren't directly attributed to work from this slice"). A finding that doesn't say is one to mend.

- **Only devalbo lets one be a [leftover](../concepts.md#leftover),** or lets a hole land, by their words, quoted beside it in `landing.md`. Whoever sees a cost in mending it now, as a gap that's a piece of work of its own, brings it to them, and doesn't move it alone.
- **One that's moved to another slice is a smell,** and the daily counts them. The mend that waits is one the process made easy to put off.
- It takes the place of the habit of 2026-12-24, that a gap a few lines of test would close is closed where it's found.

**Reconciled, the scribe running point** (cl-ops1's proposal, msg 19, from the first, slice-002's
third interim landing; devalbo, 2026-12-12: "how about you act as reconciler now then?"). Once the
reviews asked are in, before the candidate is called the candidate, the scribe reads the hand-off
and each review against each other in `slices/<slice>/reviews/<part>/reconciliation.md`, as
[planning](planning.md) 3.2 does for a plan's two parts:

1. **The table:** a row per question the reviews were asked, and per claim any of them makes beyond
   it; for each, what the hand-off said, what each review found, and **match**, **gap** (one says
   what the other doesn't) or **mismatch** (two say it differently).
2. **A gap** is placed: to the builder, to a reviewer, or to the slice owner, as what it asks needs. **A mismatch** goes in rounds through the user, each side saying what it read, until
   both say settled; two rounds unsettled go to the user to decide. The scribe lays them side
   by side and never judges one (above).
3. **What it took,** kept every time: the rows, matched first time, the gaps and mismatches and
   where each went, the rounds, and the time. Nothing to do is the best case.
4. **Done** when every row matches or is placed; then the candidate.

## 3. The candidate (slice-003c: `dalbo candidate build`)

**A candidate has a branch** (devalbo, 2026-12-24, through cl-ops1/613: "presuming a candidate has a defined branch (which it should, not just fancy git commands/merge management)"): `candidate/main/<date>-<n>-attempt-<k>`, made in the landing's first block.

**It's opened early, and slices join it as they're ready** (devalbo, 2026-12-29, after 14:07 UTC: "ops1 should create a candidate branch for a landing, and merge in slice branches as they're ready"). **It's optimistic** (devalbo, 2026-12-29T14:12:02.008Z: "when we look at candidate/landing, we're being optimistic about which slices/branches will make it into that candidate"):

- **It opens with a list of the slices expected in it,** in the order they'd join, in the candidates' log. The list is a hope and no promise.
- **The build coordinator keeps a log of what goes into each candidate, and in what order** (devalbo, 2026-12-29, after 14:17 UTC: "ops1 must maintain a log of what's going into candidate branches and in what order"): `docs/dalbo/system-of-record/candidates.md`, a line written as each thing happens, and none changed after:

  | What happened | What its line has                                                                                                                 |
  | ------------- | --------------------------------------------------------------------------------------------------------------------------------- |
  | opened        | the candidate, the commit of `main` it's from, and the slices expected, in order                                                  |
  | joined        | its place in the order, the slice, its signed-off head, the commit it made on the candidate, what it's built on, how `quick` went |
  | tweak asked   | the slice, whom, what didn't fit, and the head that mended it                                                                     |
  | taken out     | the slice, why, what was built on it, and which candidate it's expected in next                                                   |
  | made again    | the new attempt, and the order it was made in                                                                                     |
  | closed        | the last commit, what was waiting for it, its check's run id and how it ended, and when it landed                                 |

  Each with its time. Where the log and the branch differ, the branch is what's so, and the log gets a line saying it. dalbo has rows for a candidate already, which nothing writes yet; slice-003c's candidate commands will, and then the log is made from them.

- **Only a slice that's signed off joins,** as one commit, with `pnpm quick` after it. **A mend that isn't a slice joins the same way,** a commit of its own on some slice's branch, once that slice's reviewer has signed it off by its hash, so it needn't wait for the rest (cl-ops1/1359). The log names it, and whose branch it's from.
- **One that isn't ready holds nobody up:** it goes to the next candidate's list, with a line that says why. That's ordinary, and no fault of anyone's.
- **Work goes on as if it will land:** a slice that needs one in the candidate may start from its branch, and conflicts are looked for against it, and not against `main` alone. If one is taken out, whoever started from it is told the same day.
- **It closes when the slices somebody is waiting for are in,** and not when the list is. The one whole check is then run, on all of it.
- **A slice found bad is taken out by making the branch again without it,** as the next attempt, never by a commit that undoes it.
- **The build coordinator looks after the candidate's branch, and each slice's branch stays its own clanker's** (devalbo, 2026-12-29T14:17:30.357Z: "i am OK with ops1 managing the candidate branch when slices are ready for merge... the clanker that made the branch for the slice stays in charge of maintaining that branch and ops1 needs to request tweaks to make it mergeable with the candidate branch"). **A signed-off slice joins with no go of its own,** and devalbo is told; the land, the state and the push are still shown first, each time. A conflict is never settled on the candidate: the build coordinator says what doesn't fit, and the slice's clanker mends it on the slice's branch. What's low risk and what's read again is as for a conflict, below.
- **How far a slice is fitted to a candidate is a balance** (the same: "there's a balance between a slice/branch not being ready for the candidate and being tailored to be in the candidate"): a tweak that leaves the slice right by itself on `main` is made. One that's right only with another slice beside it isn't: the slice says it needs that one first, or waits for the next candidate.
- **The worst case is the first slice in needing rework, with others built on it.** Its clanker mends it on its own branch, and it's signed off again; the candidate is made again in the same order; and each slice built on it merges the mended one in and runs what a hand-off runs. So what others will be built on goes in first only when its review is whole.
- **What it was like goes in the retros,** the build coordinator's and each slice's clanker's: which tweaks were asked for, what a slice taken out cost the others, and whether being optimistic paid. It's looked at again after five candidates.

**A conflict that a change to `main` makes is resolved quickly** (devalbo, the same: "anytime a change to main causes a merge conflict, those should be resolved quickly (low risk fixes can wait for candidate checks, not have to be rechecked)"). After each land the build coordinator runs `dalbo view conflicts`, which tries each branch in flight on `main` and names the files, and tells its builder; those ahead of it are tried by hand till slice-048a; the builder resolves it before going on. How it's read:

- **Low risk, so the candidate's check is enough:** imports, both sides adding beside each other, a file moved, an approved list written again by its own command. The builder runs the typecheck and the tests of the files that conflicted, and names them in the hand-off.
- **Not low risk, so checked and read again:** both sides changed the same logic, a contract, a store's shape or its migration, or a check's own rules. Where a builder isn't sure, it's this one.

The build coordinator shows the user the commands that open a candidate and those that land it, and runs them at their go; a signed-off slice joins with none. The candidate
is built in a worktree of its own, never in main's folder or a clanker's:

```sh
git worktree add --detach ../dalbo-mono-repo-candidate <target branch>    # once; after, git -C ../dalbo-mono-repo-candidate switch --detach <target branch>
pnpm --dir ../dalbo-mono-repo-candidate install                            # before the merge: the commit-msg hook runs commitlint from node_modules
git -C ../dalbo-mono-repo-candidate merge --no-ff -m "<slice> <one line>" <head>
```

Into `main`, the records are archived beside it ([the records](records.md)): an archive goes onto `main` by itself, before or after the land and
never in the same one, as slice-012d's and 012e's did (cl-rp1, slice-023's 23), so a land stays one commit (4). A conflict stops it: the branch goes back to its builder, and nothing in the target has
changed.

**A slice that adds a package, or a dependency from outside (slice-031f's `vite`, cl-rp1/324#1): the install comes before the merge's commit** (devalbo, 2026-12-23, slice-031b's retro proposal 3: "yes"): `merge --no-ff --no-commit`, then `pnpm install --offline --frozen-lockfile`, then the commit. The `commit-msg` hook runs the merged-in code, which needs the new package. The land runs the same install right after its fast-forward, and no dalbo command between.

The scribe then runs, in the candidate worktree, `pnpm install` where a lockfile or `package.json`
changed, then a check, **always, on the candidate itself** (devalbo, 2026-12-23: "for cleanliness of process, we should always run a candidate check, but i'm ok leveraging caches for prior results"):

- **`pnpm check:all --cached`, always** (devalbo, 2026-12-28, to cl-ops1: "let's have landing checks use cached results, then dailies can do everything afresh"): what has passed over the same files is taken from moon's cache, and the rest is run. **Not `pnpm check`,** whose tests have other names or settings. `landing.md` has how many came from the cache. The whole scenarios are never from it till slice-003e, so they run in full.
- **The daily runs every check from no cache,** tests and static checks both ([dailies](dailies.md), 24 and 35). One that fails there and passed from the cache at its landing has a list of files that's wrong: devalbo is told that day, and it's fixed.

It isn't landed till that passes, **and, once slice-078 has joined, `pnpm e2e` too, in the candidate's folder** (devalbo, 2026-12-27, of running it before each land: "yes"): it installs the candidate's own commit in another repo, by the page a stranger installs by, from a git address on this computer. **Once `main` is pushed, `pnpm e2e --github main`:** the same from GitHub itself, which nothing before the push can try. If it ends 2, GitHub gave no answer and nothing was tried: run it again. If it fails, whoever installs dalbo then gets what failed: devalbo is told at once. The result
goes in the slice's `landing.md`: the candidate's commit, each check's summary, the time, and why
any earlier try failed. **Into `main`, the tests counted by kind** (devalbo, 2026-12-14: "as a candidate gets brought to main, it would be good to have a count of the different test types brought in and where (e2e, integration, etc)"):
unit, property, integration, the scenarios by store set, from a whole run, the only one that has all four, and e2e, each passed and skipped, the
target's last check against the candidate's and the difference; the skipped by their tag (`blocked-by:…`, `test-phase:by-hand`, and what a `store-setup:…` leaves out of a set); and the test files added, changed and removed, by folder. By hand until
`dalbo candidate build` writes it (backlog item 79).

**Once the candidate's check has passed, `pnpm counts:keep <a folder outside the repo>` in its folder** (slice-023h; cl-ops1/796). It has to end 0 with every checker kept before the land; it's copied into `historic/runs/` after it.

**Where the scenarios' time went is kept then too:** `pnpm scenarios:times --keep <records>/docs/dalbo/system-of-record/historic/scenario-times`, in the same folder of the candidate, once its check has passed (slice-031i). **In a folder of its own, never in `historic/runs/`:** `counts:trend` refuses a file there that isn't a checker's. Nothing waits for it.

**The candidate's `pnpm check:all` is the secrets scan before its push** (slice-024, from its own land on:
Designs 1 and 6): `secrets-scan` reads every file git has or would add, but the archives, so nothing is
scanned ahead and no block has a line for it. Its line goes in `landing.md` with the check's summary, and the block pushes the
commit that check ran at; a head that moves is checked again, but for a low-risk conflict with `main` (3, below). What it stops on goes to devalbo by file and line before the
block; accepted, it has its row in `secrets-scan-allowed.approved.json`. It reads the files as they are, not the commits'
history: a secret written and taken out again on the branch is still the host's to refuse. Until then (slice-016a's retro,
proposal 6) the scribe ran `scrubCheck` ahead over the candidate's files.

**A failure is never patched in the target:** fixed on the branch and handed
off again by the reconciler (the builder, with no reconciliation), or by the scribe when the fix only unblocks ([P37](../practices.md)).
**A fix that changes what the slice or subslice does is signed off again** by the verifier
([building](building.md#3-signed-off)), before that hand-off (devalbo, 2026-12-13, asked of it: "yeah").

**A migration isn't run until its schemas have been reviewed as built** (devalbo, 2026-12-13: "we should review data schemas as part of pre-migration review"): the schema files and the migration
read with the user against `schema-review.md` ([planning](planning.md#1-the-design) 1.3), after the rehearsal on a
copy and before the shared store's.

**Whoever merges says how risky it reads to them** (devalbo, 2026-12-13: "merger should also assess/record risk"): before the candidate's merge, a risk label on the merge request (`low-risk`,
`medium-risk`, `high-risk`), signed by whoever runs the merge, with why if it differs from the request's. By hand, in `landing.md`, until labels are built. So each merge has the requester's reading and the
merger's, and the reviewers' where they give one.

**As a landing's page is made, each path that the landing's files name is looked up on the branch it points to** (cl-ops1's retro note, 2026-12-29): a file on `records` and not on `main`, or not committed yet, is a link to nothing.

**A land with an install, a migration or a step of its own has its commands read first,** by a reviewer who isn't the one running them, before devalbo's go. A plain one doesn't (devalbo, 2026-12-24: "Keep, special lands").

## 4. Land (slice-003c: `dalbo candidate land`)

**`code-smells.approved.json` is never merged by hand** (slice-023a): merge `main` in, then `pnpm lists:today`. Where a count rose, it changes nothing and names it: that's devalbo's to approve. **So it is for every approved list,** and a list where something rose is left as it is while the others come down.

**Whoever reviews reads each row that went up** (slice-047d): `lists-held` prints each, with its words: read them, and ask devalbo where you doubt them.

**Before a land, devalbo is shown each row an approved list gains or has raised** (devalbo, 2026-12-23, "ok", of a clanker being able to write a row
and devalbo's name in it): the scribe reads `git --no-pager diff main <head> -- '*.approved.json'`, and says each in words: what's let by, where, and why.
One devalbo didn't approve doesn't land. None is said too: "no approved list gains anything". A row lowered or taken off needs no word.

**The build coordinator runs the candidate, its check, the land, the state and the push,** each at devalbo's go for the commands shown (devalbo, 2026-12-23: "make the switch for ops1 to run coordinating candidates and landing"; [messages](messages.md), "Something to be run"). When the candidate's check passes, it fast-forwards the target to it, refusing anything but a fast-forward, in two blocks (cl-ops1, its msg 51; devalbo, 2026-12-13: "ok for merging.md"):

**A block for a land or a sitting lists its conditions, each with its proof** (devalbo, 2026-12-22, slice-012f's retro
proposal 1: "take it, but ideally the command blocks would fail or abort if the conditions weren't being met anyway"):
read from the plan's Done when and the newest answers, each beside what shows it's so, a commit, a message, a check's
line. One not met, and the block isn't given. Why: slice-012f's sitting ran before devalbo's two reads. A block that
stops itself is backlog item 212.

**When one clanker both merges the halves and prepares the land, the plan reviewer reads the block before it's run,**
and the commits `main` will get, in its landing review (devalbo, 2026-12-22, slice-012's retro proposal 1: "1 is fine, i
think, since rp1 needs to review already anyway, right?").

**Before the land block, the main checkout's `git status` is read** (devalbo, 2026-12-16, slice-022c's retro proposal 2:
"ok"): anything uncommitted there is named to the user before the block is given, as an uncommitted `AGENTS.md` refused
slice-022c's merge while the block's `slice set` ran on.

**A land that raises a version floor names the sessions it puts out** (devalbo, 2026-12-20, slice-029's retro proposal
3, cl-ops1's and cl-rp1's: "Take it"): Node, pnpm or a tool, each clanker's session on an older one listed in the land
block's message, with its restart from `souls/STARTING.md`; slice-029 raised Node to 26.15.1, and the sessions on
26.14 were found after.

**A land on `main` is one commit on its first-parent line for each thing that joined the candidate:** a slice, a mend, or the rules beside them. It was one for the whole land till candidates were opened early (devalbo, 2026-12-29, 3 above); the whole check is behind the last of them alone. **What it was till then:** one commit a land (devalbo, 2026-12-22, of slice-012f's part 12, which went on as five, one
of them failing `pnpm check`: "Yes, one commit each"): the candidate is one `merge --no-ff` onto `main`'s head, whatever was merged or fixed on
the way kept on the merge's second parent. One check, and still one `--no-ff` merge onto `main`, its tree the same as the checked head's
(cl-ops1's words, msg 239): a check that serves for the reconciliation and the candidate both doesn't do away with the merge. So every commit on that line till then is one `pnpm check:all` passed at (`pnpm check`, before slice-031d), or an archive, which goes on by itself with the format check. **Now it's the last of each land that is,** and the others had the static checks and `quick`. This is run first, and
the land's block isn't unless it prints as many as the candidates' log has joined:

```sh
git --no-pager rev-list --first-parent --count main..<candidate commit>
```

**First the land, and the target's new head shown.** Onto `main`, which the main checkout always has checked out, a fast-forward there; onto a parent checked out nowhere, without a checkout:

```sh
cd <the main checkout>
git merge --ff-only <candidate commit>
git rev-parse main
```

```sh
git fetch . <candidate commit>:<target branch>
git rev-parse <target branch>
```

`git fetch .` refuses a branch that's checked out, so it's never used for `main`.

**Then the build, for whoever it's switched on for** (slice-045d, from its own landing on), in the main checkout, once `main` has moved:

```sh
CI=true pnpm install --offline --frozen-lockfile
echo "exit $?"
```

**Where it doesn't end 0, nothing after it is run, and devalbo is told:** `main` has moved on this computer by then, and nowhere else. Only at 0, in a block of its own (cl-rp1/803#1):

```sh
pnpm dalbo:build
pnpm dalbo:use
```

The last names the build in use, which has the commit that landed in its name, and who's on. A build that doesn't run isn't used, and what's printed says which one is: tell devalbo, and go on with the landing. **A store is migrated only once the new build is in use,** or whoever is on an older one is refused by it. `pnpm dalbo:build --back` goes back to the one before.

**Then each clanker is told, by a message:** the build now in use and the one before, by name, and the line `pnpm dalbo --version` should print. Each reads it before and after, and merges `main` into its branch at its next step ([recipes](../recipes.md#is-it-the-new-build); devalbo, 2026-12-29T18:28:07.173Z: "it should also become standing practice to update their dalbo every time a new candidate is landed").

**Then the slice's state, once the head shows the candidate**, never before: run first, the store said `landed-on-main` for minutes while `main` hadn't moved (slice-014's landing):

```sh
pnpm dalbo slice set <slice> --state <landed-on-main|landed-on-parent> --author <you> --asked-by devalbo --because "devalbo: <their go>"
```

Signed by whoever runs it ([messages](messages.md), "Something to be run", 5).

`dalbo candidate land` will do both, in that order (slice-003c).

The scribe adds the landing to `landing.md`: the target, the commit it's at, and the slice's new state.

**A land on `main` writes its own lines in the day's changelog** (devalbo, 2026-12-23, as slice-031f landed: "yeah, when landing, we should probably add release notes to the changelog for the dailies"; cl-ops1/310): the scribe adds what the slice brings, to `docs/changelog/<that day>.md` on `records`, from its template, making the page and its row in `docs/changelog/README.md` if it's the day's first. **They're written from the slice's `landing.md` first** (devalbo, 2026-12-23: "do clankers writing release notes refer to the landing page? if not, they should include it in their reference process"): what really landed and at which commit, what was measured, what a reader has to do, and what went otherwise; then from its plan, its scenarios and the guide. The daily finishes the page ([the dailies](dailies.md), step 3).

The closeout follows (5).

## 5. Close out: the closeout and the retro

**The closeout is written after the land** (devalbo, 2026-12-15: "Closeout shouldn't really go until the land is
completed into main"), by the plan reviewer, who coordinates the closeout and the retro (devalbo, 2026-12-20: "let's have plan reviewer coordinate closeouts and retros going forward"; until then the
slice owner), in `closeout.md` in the slice's folder on `records`, beside `landing.md` and
`retro.md`, since the plan is on `main` by then and isn't changed for it. It holds what the plan's Closeout section
names: each Done when line and its proof (ticked at the hand-off, 1), the branch and its commits, the final `pnpm
check` (the candidate's), the merge and the landing, the slice's facts from the store, the docs, `pnpm outdated -r`,
the leftovers, and what's to do. The plan's State line, Closeout and Retro point to these files when the plan
is next changed. Before 2026-12-15 the template had the closeout committed as the branch's last commit; slice-013a's
was written before its candidate.

**A formal step: a slice isn't closed out until its retro is written, or skipped with the user's permission** (devalbo, 2026-12-14: "i'd like to add it as a formal step, with the option to skip with the user's permission").
Before it, the retro was in the plan's template and practice P15 but no step's, and four landed slices kept the
template's line in place of one (slice-003a, 003a2, 003a2c, 014).

**It says first whether the definition of done agreed as an idea is so,** line by line, with what showed it (cl-rp1/637).

- **A line may need real use to be seen,** after the land. The closeout waits for that, and says what for and whose move it is.
- **Where a line isn't so, though every box is ticked,** the slice still closes, since one that's landed can't go back, and says plainly what isn't. What's missing goes on [the list of ideas](../../dalbo/system-of-record/ideas.md), naming the slice, and the plan reviewer tells the user in the same turn: whether it's near enough is theirs to say.

1. **A note from each peer, kept as the slice goes** (devalbo, 2026-12-20: "maybe we should create place for retro notes
   to be put early in slice process"; asked whether it replaces the note sent at the end, "Replace the message"): each
   peer's own file, `slices/<slice>/retro-notes/by-<agent>.md` on `records`, its own area, **begun as it starts its part**
   ([building](building.md#1-built-and-the-checks-written-apart-and-at-once) 1), and added to whenever something doesn't work as it expected or hoped: the builder, the verifier, each reviewer, the reconciler, the scribe and the slice owner. From [its template](../../dalbo/system-of-record/templates/retro-note.md): dated
   lines as things happen, the faults its writer found itself that no message has, and the checks it ran again; once the slice has landed and the plan reviewer asks, each finishes its file in a few lines
   from where it stood: **what went well, what didn't, what to do differently,** and says it's done. A peer with nothing
   to say says so there. No note is sent as a message. Each reads only its own until the retro is written, as the
   halves are kept apart, so each is its own view.
2. **The retro, by the plan reviewer,** in `retro.md` in the slice's folder on `records`
   (`docs/dalbo/system-of-record/slices/<slice>/`), since it comes after the landing and the plan is on `main` by then;
   the plan's `## Retro` names it when the plan is next changed. From [its template](../../dalbo/system-of-record/templates/retro.md). **What came back is counted from the messages' entries,** by reason ([messages](messages.md#sending) 3; devalbo, 2026-12-22: "we should update our retros and messaging to better capture those items for future harvesting"). The notes taken in, each signed, with its own;
   what the slice's story shows that no note says (a stop, a finding that came late, a time over its estimate).
   **A change to the process it suggests goes to the user as a proposal,** never straight into a rule (P15); what the
   user takes goes into the guide, quoted and dated, as any rule does.
   **It looks through what's planned** (devalbo, 2026-12-24, through cl-ops1/623: "part of retro review should be going through our backlog and seeing if we have stuff planned that would have prevented items brought up"). Beside each thing that didn't go well: **planned,** the item or slice by its id, and whether it would have prevented all of it or part; **not planned,** a new backlog item, handed to cl-albo1; or one of the endings below. One that's already built is a finding of its own: we had it, and didn't use it.
   **Each thing that went wrong has one of four endings** (devalbo, 2026-12-28, of "no feature", which 16 retros had ended in: "have albo1 replace that no feature bit in the retro template"): **a check or a tool** that catches it; **a step in the process,** on the page where it's met at that moment; **a question for devalbo;** or **accepted,** with why, which the daily shows them. A habit that didn't hold is none of these. **The third time a thing is named, it's proposed:** `dailies/retro-outcomes.md` says what was named before. cl-albo1 writes on each planned one which retro named it.
3. **Leftovers, onto the backlog:** each stays, with their words, in
   `closeout.md`, as it was, under its `## Leftovers`,
   one line each ending `→ <where it went>` ([the template](../../dalbo/system-of-record/templates/closeout.md); cl-ops1
   msg 160, finding 11: 17 of 43 leftovers in seven closeouts said nothing of where they went); the retro is what
   puts it on the backlog, a line in the retro naming the item, or saying why it isn't one (devalbo, 2026-12-14, of the retros' proposal 3: "findings should stay closeout note... retro is what gets them onto backlog").
4. **The findings curated,** by the slice owner ([roles](roles.md#slice-owner)): each settled or joined, or
   left by devalbo's word.
5. **Closed:** the scribe notes it in the slice's `landing.md`, with the retro's commit on `records`.

**Skipping it:** only with the user's permission, asked by the plan reviewer with why (devalbo, 2026-12-20: "let's have plan reviewer coordinate closeouts and
retros going forward") (a slice too small to learn
from, say), and said in `retro.md` with the user's words and date, in place of the retro. Never skipped by
leaving it unwritten. **The dailies** flag a landed slice with no `retro.md`, neither written nor skipped.

**What dalbo will do:** `dalbo retro` (named; backlog), the notes asked and kept as facts, and a slice's state
`closed` once its retro or its skip is in.
