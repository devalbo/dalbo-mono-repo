# slice-NNN: a slice's life as a Petri net, drawn and checked

Branch `slice-NNN-lifecycle-net`. Decided by devalbo.

Affects: `packages/dalbo`: the workflow's data, a check of it, a page or a view; the guide's three flows

**State: drafted 2026-12-22, not approved yet.** Its id comes from `slice add`. Beside slice-011, not in place of it: this one models one slice's life; slice-011 asks how to coordinate many, devalbo as the scheduler, and starts from this net.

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
- [ ] It shows who's free, and the steps each could start now, further slices' included; a clanker with nothing to start is named.
- [ ] Each slice not landed or dropped is shown where it is now, read only; where dalbo's rows can't say exactly, the picture says so, never a guess.

## Design and contracts

**In two subslices, the spike first,** since what it finds decides the rest.

### 1. The spike: libraries

A finding, no code kept, in a scratch folder. Nothing is added to the repo without devalbo's yes, by name and exact version.

**Looked up on npm, 2026-12-22; none installed or tried:**

| For                                | Candidate                     | Licence    | Its dependencies           | Why look                                                                                    |
| ---------------------------------- | ----------------------------- | ---------- | -------------------------- | ------------------------------------------------------------------------------------------- |
| drawing                            | Mermaid, as the guide has now | MIT        | none here: GitHub draws it | no new dependency; no real Petri net shapes, and it lays out a big net badly                |
| drawing                            | `@viz-js/viz` 3.32.0          | MIT        | none                       | Graphviz in WebAssembly: circles and bars, an SVG anywhere                                  |
| drawing                            | `@terrastruct/d2` 0.3.0       | MPL-2.0    | none                       | slice-032 is to try it already; one answer for both                                         |
| drawing, and moving tokens by hand | `petrinet-io` 0.4.1           | Apache-2.0 | 7                          | an editor in the browser; reads and writes PNML                                             |
| checking and running               | `libpetri` 10.3.0             | Apache-2.0 | none                       | typed, tokens that carry data, checks built in; 66 versions in ten months, so it moves fast |
| checking and running               | `petri-ts` 0.2.0              | MIT        | none                       | small, 0.03 MB; lists every state a net can reach                                           |
| checking                           | our own                       | -          | -                          | the trial's check is about 40 lines of Python                                               |

**First, what's to be recorded:** [fields.md](fields.md), each thing the net needs, the row that holds it, whether anything writes it yet, and what the spike fakes.

**What it asks of each:**

1. Does it draw this net so devalbo can read it, whole, on GitHub and in a browser?
2. Can a token carry data: a slice's id, for subslices, and a message's, for who was asked and by whom?
3. Can it say "take every token away", for a drop?
4. Does it run in a browser, with no `node:*`, and what does it weigh?
5. Does it work from our data, or does our data have to become its own? **Ours stays the source either way,** so a library can be changed later.
6. Can a step have a time, and can it say how long the rest should take?
7. Can clankers and the machine be tokens shared by many slices, with some steps put before others?
8. PNML, the standard file for a Petri net: worth writing, so other tools can open it?

**cl-albo1's guess, to be tried:** our own data and a small check of our own; `@viz-js/viz` or Mermaid to draw.

### 2. The net

1. **The data:** places, transitions, who takes each, and which are rework. Its form is settled with `workflows.json`'s (slice-003a2b, parked, its plans agreed): that file has a slice's states and moves, one state a slice, so it can't say two halves. Either the net replaces it or the net is made from it: a question for the design, before slice-002c builds the engine that reads it.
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

   **Two limits.** devalbo's own steps (approve, land) aren't messages between clankers, so those come from the rows for them: an ask in `from-<agent>.md` today, the slice's state at a landing. And answering a request isn't always doing it: "changes asked" and "signed off" are both answers, so the answer names the step taken as well.

   With no step named, as in every message until then, the slice is shown in the group its state gives, and who owes what about it beside it.

5. **Steps take time** (devalbo, 2026-12-22: "checks might also be elements since they take time (in theory, they can also be estimated from data/historical runs)"): each step has how long it took and how long it waited, and a check still running has an estimate from its past runs, as a range ([fields.md](fields.md)). A check is a step with two ends, passed and failed, and nobody has to take it: `pnpm check` at the reconciliation and at the candidate. The trial's net has the candidate's alone.
6. **Clankers stay busy** (devalbo, 2026-12-22: "i'd like the petrinet to also model clankers staying busy (like current slice, doing design/review for next phase while longer checks are running elsewhere)"): each clanker is a token a step takes and gives back, and the machine another, which a check takes in a clanker's place. The net can then say who's free, and what each could start: the next slice's design, plans or review while a long check runs. Tried on today's case: [busy.md](busy.md). It suggests; devalbo polls.
7. **It doesn't move slices.** dalbo refusing a step the net doesn't allow is slice-002c's.

## Tried, 2026-12-22

[The net, drawn](README.md): 18 places, 28 steps, 11 of them rework. It can't get stuck, nothing is left behind, every step can happen.

**What writing it down showed at once:**

- **Approval and contract happen in two orders.** slice-033a's design was approved and then its contract written; slice-031a's contract was written and reviewed, and then its design approved. **Settled:** the contract first, then one approval of both (ask 32).
- **`building` covers eleven of the net's places,** from the code to build to ready to land, so `slices` can't say what a slice is waiting for.

## Waits on

Nothing for the spike. The net's form waits on devalbo's answer about `workflows.json`, asked once the spike is in.

## The story so far

- **2026-12-22:** Asked for by devalbo; drafted by cl-albo1 with a first net, checked and drawn.
- **2026-12-22:** devalbo's answers: "Net plus live slices (Recommended)" (ask 31); "Approve after contract (Recommended)" (ask 32), the net redrawn to it, and planning.md with it.
- **2026-12-22:** devalbo: messages might be the tokens. Held against dalbo's code: they fit, but for naming the step (The net, 4).
- **2026-12-22:** devalbo: checks as steps that take time, estimated from past runs; a list of the fields first, faked where too hard. Written: fields.md.
- **2026-12-22:** devalbo: the net shows clankers kept busy too. Today's case modelled: busy.md.
- **2026-12-22:** devalbo: record each return, with a reason a finding, for the net; and a message's kind and fields given as it's sent. Both in fields.md, as proposed rows; by hand from today in messages.md, the retro's templates and the review's.
- **Next:** its id, then the spike.
