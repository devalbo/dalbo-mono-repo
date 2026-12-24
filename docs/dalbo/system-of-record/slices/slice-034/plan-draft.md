# slice-034: a slice's life as a Petri net, drawn and checked

Branch `slice-034-lifecycle-net`. Decided by devalbo.

Affects: `packages/dalbo`: the workflow's data, a check of it, a page or a view; the guide's three flows

**State: on the backlog** (devalbo, 2026-12-22: "petri net should be on backlog"), drafted, not approved. Nothing is planned or spiked for it till devalbo picks it up. It's slice-034 (`Eofuy3rp`), added 2026-12-22. Beside slice-011, not in place of it: this one models one slice's life; slice-011 asks how to coordinate many, devalbo as the scheduler, and starts from this net.

## Why this slice

devalbo, 2026-12-22: "i'd like to model the slice idea to design to contract to implementation to rework to merge into parent/main as a petrinet so it can be visualized... this should be its own slice"; then "there'd have to be some spike stuff for library integration".

- **The life of a slice is drawn three times,** a flowchart each for planning, building and merging, kept in step with the text by hand. None shows the whole.
- **None shows that two halves run at once and must meet,** nor where a slice is now. `slices` says `building` from the build's start to the landing.
- **Nothing checks them.** A step that strands a slice would be found by a stranded slice.

## Goal

One net, kept as data, says every step from idea to landed and who takes it. It's drawn from that data, checked for a slice that could get stuck, and shows where each slice is.

## Done when

- [ ] The spike's finding is written: which library draws, which checks, or none, each tried on this net.
- [ ] The net is data with a schema, and its picture is made from it, never drawn by hand.
- [ ] A check fails if a slice could get stuck, a step could never happen, or something is left behind at a landing: each seen failing on a net with that fault planted.
- [ ] The guide's three flows are made from it, or a test holds them to it.
- [ ] Rework is in it, each kind going back to where that work is done.
- [ ] Landing on a parent and on `main` are told apart, and a parent waits for its subslices.
- [ ] It shows who's free, and the steps each could start now, further slices' included; a clanker with nothing to start is named. **And whom to poll next,** with why; steps that are devalbo's own told apart from those that only wait for a poll.
- [ ] **Each hand-off between clankers is in the picture:** from whom, to whom, what, and whether it's been seen and taken up (devalbo, 2026-12-24: "these handoffs (e.g. albo1 -> ops1) need to be able to be visualized in petrinets").
- [ ] Each slice not landed or dropped is shown where it is now, read only; where dalbo's rows can't say exactly, the picture says so, never a guess.

## Design and contracts

**In three subslices, the two spikes first,** since what they find decides the rest: **drawing it** (1a), **checking and running it** (1b), then the net (2). The spikes were one till 2026-12-23. They're apart because they're judged apart: a picture by devalbo looking at it, a check by a fault planted (devalbo: "we'll need a spike for visualization of the petrinet if that hasn't been called out already").

### 1. The spike: libraries

A finding, no code kept, in a scratch folder. Nothing is added to the repo without devalbo's yes, by name and exact version.

**Looked up on npm, 2026-12-22; none installed or tried:**

| For                               | Candidate                                                 | Licence           | Its dependencies             | Why look                                                                                                                                                                                                    |
| --------------------------------- | --------------------------------------------------------- | ----------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| drawing                           | Mermaid, as the guide has now                             | MIT               | none here: GitHub draws it   | no new dependency; no real Petri net shapes, and it lays out a big net badly                                                                                                                                |
| drawing                           | `@viz-js/viz` 3.32.0                                      | MIT               | none                         | Graphviz in WebAssembly: circles and bars, an SVG anywhere                                                                                                                                                  |
| drawing                           | `@terrastruct/d2` 0.3.0                                   | MPL-2.0           | none                         | slice-032 is to try it already; one answer for both                                                                                                                                                         |
| drawing                           | `petrinet-io` 0.4.1                                       | Apache-2.0        | 7                            | an editor in the browser; reads and writes PNML; an editor first, so only if it can be used to show alone                                                                                                   |
| drawing, running and playing back | `@hashintel/petrinaut` 0.0.23, and `petrinaut-core` 0.0.6 | MIT or Apache-2.0 | 21, and React 19; the core 8 | asked for by devalbo, 2026-12-23. Made for this: tokens that carry data, a run played back, a read-only view for a page of ours, from our own data. Its README: "under development and not ready for usage" |
| checking and running              | `libpetri` 10.3.0                                         | Apache-2.0        | none                         | typed, tokens that carry data, checks built in; 66 versions in ten months, so it moves fast                                                                                                                 |
| checking and running              | `petri-ts` 0.2.0                                          | MIT               | none                         | small, 0.03 MB; lists every state a net can reach                                                                                                                                                           |
| checking                          | our own                                                   | -                 | -                            | the trial's check is about 40 lines of Python                                                                                                                                                               |

**First, what's to be recorded:** [fields.md](fields.md), each thing the net needs, the row that holds it, whether anything writes it yet, and what the spike fakes.

**What it asks of each:**

1. Does it draw this net so devalbo can read it, whole, on GitHub and in a browser?
2. Can a token carry data: a slice's id, for subslices, and a message's, for who was asked and by whom?
3. Can it say "take every token away", for a drop?
4. Does it run in a browser, with no `node:*`, and what does it weigh?
5. Does it work from our data, or does our data have to become its own? **Ours stays the source either way,** so a library can be changed later.
6. Can a step have a time, and can it say how long the rest should take?
7. Can clankers, branches and the machine be tokens shared by many slices, with some steps put before others?
8. PNML, the standard file for a Petri net: worth writing, so other tools can open it?

**The view and the commands stay distinct** (devalbo, 2026-12-23: "i definitely want to keep visualization separate from editing/updating"; then "nothing precludes IO from a webtool, but from an architecture, the command and views should stay distinct (button/menu level coupling is understandable, but we need to get the individual parts working well before we go there)").

- **The view is given data and draws it.** It imports no command, and keeps nothing of its own that dalbo doesn't.
- **What changes something is a command,** the same one the terminal runs, with the same checks and signed the same way. Where a slice is moves by those alone; the net itself by its data, reviewed as any change is.
- **A page may join the two later, at its buttons and menus:** one that runs a command, and a view that then draws what's so. Never a token dragged that writes by itself.
- **Not in this slice.** First the view works well, and the commands do.

So the spike judges how each draws. An editor in one is no reason for it, and none against, so long as it can be used without.

**1a, drawing it: what it's to show,** and so what each candidate is tried on. The library questions above that are its own are 1, 4, 5 and 8.

1. **Where things are now:** a slice's token on its place, and a finding's, from today's rows; not only the empty net.
2. **Whose turn it is, by color:** 🔴 owed now, 🟢 done, ⚪ waiting, as the design queue has (devalbo, 2026-12-23: "this is pretty good"), with the clanker's name ([turns.md](turns.md)).
3. **Many slices at once,** without it becoming a tangle: one net with several tokens, or a small one a slice.
4. **How it got here:** one slice's steps played back in order, from the rows.
5. **Where it's looked at:** GitHub, a browser, and a terminal. Which of 1 to 4 each can do, since GitHub's pictures don't move.

**Petrinaut, what's to be found out** (devalbo: "is petrinaut a visualization option to research? it looked itneresting"). Read in its README and its types, 2026-12-23, and not run:

- **It plays back a simulation. Can it play what really happened,** each step at its own time from our rows? If not, 4 is ours to add, or another's.
- **Can a token be red, green or white by whose turn it is?** Its "color" is the kind of data a token carries, not how it looks; it has custom visualizers a place.
- **Can its editor be left out,** and not only switched off? It has `readonly` and a review view, and `PetrinautPreview` takes a net that can't be changed.
- **What it weighs:** 35 MB unpacked with a code editor in it, and 26 MB for the core. So a page of its own, never in dalbo's command. Is `PetrinautPreview`, its small view, much lighter?
- **Is it steady enough?** 33 versions, all under 0.1, the newest from 2026-10-29. Our data stays the source, so it could be taken out again.

**Tried on real data:** slice-031e, landed, for 4; the slices open on the day for 1 to 3. **Its finding is one page with each candidate's picture of the same net side by side,** for devalbo to pick from. With slice-032's, which tries D2 for the graph of what each slice needs first: one tool for both, if one will do.

**cl-albo1's guess, to be tried:** our own data and a small check of our own; `@viz-js/viz` or Mermaid to draw.

### 2. The net

0. **Approvals and workflows too** (devalbo, 2026-12-23, interviewed on slices 002c and 003b: "i am hoping approval/workflows can be modeled via petrinets, also"). So those two record each act, a design approved, a half handed off, as a row that a transition here can be matched to. **The net takes the place of `workflows.json`** (ask 60, devalbo, the same day: "yes to all three"): the engine that moves a slice, its guards and `slice pick-up` are this slice's. slice-003a2b's guards, their names and cases, are carried here from its plan, and slice-003a2b is dropped. **Three of its decisions hold here too** (cl-rp1/285#8):
   - **A slice under way is judged by the net as it was when the slice started,** to its end, whatever `main` does after.
   - **A purpose subslice has a way of its own through:** it can't land with its part not reviewed, and never goes through a candidate.
   - **Out of `dropped` is only to the backlog or to planned,** with a warning (devalbo, 2026-12-13: "it's fine for dropped slice to go back to backlog or ordered-not-started and have to be moved along to desired state").
1. **The data:** places, transitions, who takes each, and which are rework. Its form is this slice's own: `workflows.json` had a slice in one state, so it couldn't say two halves, and the net takes its place (ask 60).
2. **The check,** pure: every state reached from the start, and from each, whether landed can be reached.
3. **The picture,** made from the data; the guide's three flows are parts of it.
4. **Where each slice is: messages as tokens** (devalbo, 2026-12-22: "and messages between clankers might be the tokens in the petri nets"). Read in dalbo's code the same day, a request already behaves as one:

   | In the net                               | In dalbo now (`src/sliks/`)                                |
   | ---------------------------------------- | ---------------------------------------------------------- |
   | a token put in a place                   | `sliks tx --asks`, `--about` the slice                     |
   | a token for each of several who must act | `--asks` to several writes one message apiece              |
   | the token waits                          | the request is owed (`owed`)                               |
   | the step taken, the token used up        | a message with `--re` it, or it's declined, or superseded  |
   | no token                                 | `--for-the-record`                                         |
   | who can act                              | whoever has a request; they act when devalbo has them poll |

   **What a message doesn't say is which step it asks for:** "review the contract" and "review for landing" are both a request about a slice. So the picture can't place it, short of reading its words. Proposed: a request may name its step, from the net's own list, refused if the net has no such step.

   **Since then, the acts answer most of that** (devalbo, 2026-12-23: "this turn taking table should be recorded because it drives the petrinet"): what a message does, by slice-035's entries, is the step it takes. The table, and every step of the net matched to an act: [turns.md](turns.md).

   **Two limits.** devalbo's own steps (approve, land) aren't messages between clankers, so those come from the rows for them: an ask in `from-<agent>.md` today, the slice's state at a landing. And answering a request isn't always doing it: "changes asked" and "signed off" are both answers, so the answer names the step taken as well.

   With no step named, as in every message until then, the slice is shown in the group its state gives, and who owes what about it beside it.

5. **Steps take time** (devalbo, 2026-12-22: "checks might also be elements since they take time (in theory, they can also be estimated from data/historical runs)"): each step has how long it took and how long it waited, and a check still running has an estimate from its past runs, as a range ([fields.md](fields.md)). A check is a step with two ends, passed and failed, and nobody has to take it: `pnpm check` at the reconciliation and at the candidate. The trial's net has the candidate's alone.
6. **Clankers stay busy** (devalbo, 2026-12-22: "i'd like the petrinet to also model clankers staying busy (like current slice, doing design/review for next phase while longer checks are running elsewhere)"): each clanker is a token a step takes and gives back, and the machine another, which a check takes in a clanker's place. The net can then say who's free, and what each could start: the next slice's design, plans or review while a long check runs. Tried on today's case: [busy.md](busy.md). It suggests; devalbo polls.

   **A wait for a check is time to give** (devalbo, 2026-12-22: "if a clanker is waiting for a check, it can go and answer messages/help other clankers, especially if it assesses it has enough time based on accuracy of estimates for checks that are running/how long they will take"). So the net weighs two times:

   | Known                               | From                                                                                      |
   | ----------------------------------- | ----------------------------------------------------------------------------------------- |
   | how long the check has left         | its past runs as a range, less the time gone; the short end is what's safe to count on    |
   | how far to believe that             | past estimates against what came, kept as they're made: a wide miss makes the range wider |
   | how long the other work should take | past answers of that kind, seen to answered; a review, by the size of what's reviewed     |

   It offers what fits: "cl-ops1 waits on a check, 6 to 9 minutes left; cl-rv1/338 asks it something that usually takes 4". With too few runs to say, it offers and says it doesn't know. **Running over is cheap for a message and dear for a hand-off:** what's waiting on the check decides whether it's worth it.

   **Two things it must not offer:** work that changes files in the folder being checked, since the check would then be of neither version; and a second heavy check, which slows the first and spoils its estimate. Messages, reviews and the next slice's design are safe.

7. **Branches are tokens, and some are shared** (devalbo, 2026-12-22: "RE petri net concepts... branches can also be resources/tokens"). Two things, told apart:
   - **A branch is a token that carries its head's commit,** and its place says what's known of that commit: being written, handed off, checked, signed off, merged. **A new commit moves it back,** since a check and a sign-off are of one commit. That's rework the net gets with no message sent.
   - **A step that needs another's branch waits for it in the right place,** not for a message. Today's case: slice-033b's plans need slice-033a's contract, and its build needs slice-033a's joined head, signed off. Reconciling takes two branch tokens, the build's and the checks', and gives back one.
   - **A branch is a resource where one may write at a time,** as a clanker is: a slice's branch, its owner's; `main`, one landing at a time; `records`, one checkpoint, with no dalbo running. A step takes it and gives it back, so the net shows two landings that would collide, and what a slice that moves everything (031b) shuts out.
   - **Most of it can be read from git:** each branch's head, what it's merged into, how far behind its parent it is. Which commit was checked or signed off is in the messages' entries (item 208).
   - **A worktree may be one too,** since a branch can be checked out in only one. Left to the spike.
8. **A hand-off is drawn, not only an arrow between two steps** (devalbo, 2026-12-24, as slice-023d went from cl-albo1 to cl-ops1: "these handoffs (e.g. albo1 -> ops1) need to be able to be visualized in petrinets"). It's where work waits, since nobody reads a message till devalbo has them poll. So each is two places and three steps:

   | Step or place                   | Who                    | The row it's read from                                                | slice-023d, that day            |
   | ------------------------------- | ---------------------- | --------------------------------------------------------------------- | ------------------------------- |
   | hands off, a step               | the sender             | the message, its `handed off` entry, and what it's `--about`          | cl-albo1/1388, 15:45 UTC        |
   | **sent, not seen,** a place     | waits for a poll       | no seen mark                                                          | there as this was written       |
   | polls, a step                   | devalbo has them do it | the seen mark                                                         | not yet                         |
   | **seen, not taken up,** a place | the receiver           | seen, and nothing answers it                                          | -                               |
   | takes it up, a step             | the receiver           | the act that answers it: handed on, sent back, or its work handed off | cl-ops1 to hand it to a builder |
   - **The token says who and what:** the message, its sender, whom it's for, and the slice and commit. So one net shows albo1 → ops1 → vk7 for any slice, by name, and how long each wait was.
   - **Two ways to look at it:** a slice's own path, with each hand-off on it; and all the clankers, with what's between each two of them now.
   - **The trial's net lacks today's:** it goes from `approve` to `to-build` with nobody between. Since 2026-12-24 a design goes to cl-ops1's build queue, which names the builder and the reviewer, and cl-albo1 starts it. So its steps are taken by two roles it hasn't got, the design coordinator and the build coordinator ([roles](../../../../guide/processes/roles.md#design-coordinator)); the net has the role, and the token the clanker. The landing's go is to be drawn as it stands once devalbo has settled whose it is (cl-ops1/607).
   - **Tried on it in 1a,** with each candidate: slice-023d's hand-offs, from its approval to its landing.

9. **It doesn't move slices.** dalbo refusing a step the net doesn't allow is slice-002c's.

## Tried, 2026-12-22

[The net, drawn](README.md): 18 places, 28 steps, 11 of them rework. It can't get stuck, nothing is left behind, every step can happen.

**What writing it down showed at once:**

- **Approval and contract happen in two orders.** slice-033a's design was approved and then its contract written; slice-031a's contract was written and reviewed, and then its design approved. **Settled:** the contract first, then one approval of both (ask 32).
- **`building` covers eleven of the net's places,** from the code to build to ready to land, so `slices` can't say what a slice is waiting for.

## Waits on

Nothing for the spike. The rows its steps are read from are slice-035's, with slices 002c and 003b.

## The story so far

- **2026-12-22:** Asked for by devalbo; drafted by cl-albo1 with a first net, checked and drawn.
- **2026-12-22:** devalbo's answers: "Net plus live slices (Recommended)" (ask 31); "Approve after contract (Recommended)" (ask 32), the net redrawn to it, and planning.md with it.
- **2026-12-22:** devalbo: messages might be the tokens. Held against dalbo's code: they fit, but for naming the step (The net, 4).
- **2026-12-22:** devalbo: checks as steps that take time, estimated from past runs; a list of the fields first, faked where too hard. Written: fields.md.
- **2026-12-22:** devalbo: the net shows clankers kept busy too. Today's case modelled: busy.md.
- **2026-12-22:** devalbo: record each return, with a reason a finding, for the net; and a message's kind and fields given as it's sent. Both in fields.md, as proposed rows; by hand from today in messages.md, the retro's templates and the review's.
- **2026-12-22:** Added: it's slice-034 (`Eofuy3rp`); its folder moved here from slice-011's.
- **2026-12-22:** devalbo: a poll is them advancing the net by hand. Modelled as a step of its own, its waits measured: busy.md.
- **2026-12-22:** Put on the backlog by devalbo. The poll-next script stays in use (item 209).
- **2026-12-22:** devalbo: a clanker waiting on a check can answer messages or help others, by how long the check has left. The net, 6.
- **2026-12-22:** devalbo: branches can be resources and tokens too. The net, 7.
- **2026-12-24:** hand-offs between clankers to be seen in the net, asked for by devalbo: The net, 8, and a box in Done when.
- **Next:** waits to be picked up; then the spike.
