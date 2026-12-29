# slice-071: each clanker keeps what it has to do, and in what order, in dalbo

Owner: devalbo. Kept by: cl-albo1. State: its two musts are devalbo's, its shape is the design's (ask 263), 2026-12-29. slice-071 (`kwGq9_A4`), added that day by devalbo's "yes", 14:56:15.231Z, with no owner till it's designed.

## In devalbo's words

- 2026-12-29T14:42:23.318Z: "each clanker should have a single queue with items with different work types... i'd like review work items for other clankers to have higher priority than normal coding work... i guess there could be a queue per work type and the priority says which queues should be emptied first"
- The same: "will these queues be compatible with what we've been discussing about petrinets?"
- 2026-12-29T14:37:11.681Z: "i think clankers need to be able to maintain two things for themselves... a work queue and a priority queue... this should probably be a slice"
- 2026-12-28: "(each clanker should have its own internal queue ... we'd need to figure out how it gets organized/modified/updated)"

## Definition of done

1. **What can somebody do then that they can't now?** A clanker keeps what it has to do, and in what order, in dalbo, and asks it what's next. A new session picks up where the last one stopped. devalbo sees and changes anybody's.
2. **What it has to be, whatever its shape** (devalbo, 2026-12-29T14:54:50.842Z: "imperative"):
   - **It fits the Petri net:** what's in it comes from the steps the net says can be taken, and it never says a second time where a slice is.
   - **It changes by what other clankers ask:** a request adds to a clanker's queue, or moves what's there, with who asked and why, and goes once it's answered.
3. **How would we see that it's so?** A review asked of a clanker goes ahead of its ordinary coding. Each change says who made it and why. After a day's real work, each queue agrees with what its clanker did.
4. **What isn't part of it?** The design, build and candidates' queues (slices 046i and 046h). dalbo starting any work by itself: a poll is still the go-ahead.

**Left to the design, by devalbo's word:** one queue or several, the types of work, and their order.

## Agreed

The two in 2, and what's left to the design: devalbo, 2026-12-29T14:54:50.842Z, "i think the "best type" of queue or queues should be a design point and not be figured out right now... but maintaining petrinet compatibility and being able to change based on requests from other clankers is imperative". The rest is as cl-albo1 put it, shown to devalbo with the slice's `slice add`, and answered "yes", 2026-12-29T14:56:15.231Z.

## With the Petri net (slice-034)

By cl-albo1, by reading `slices/slice-034/`; none of it is tried. **They fit, if the queue is made from the net and never says a second time where a slice is:**

- **The net says what can be done now, and by which role.** A step that's ready and is a clanker's is a thing in its queue; taking the step takes it out.
- **A request is in the net already.** By [turns.md](../slice-034/turns.md), a message that asks is a token of its own, used up by its answer. So "changes by what other clankers ask" and "fits the net" are one thing, and not two to keep in step.
- **A thing a clanker adds for itself can be the same:** a request from it to itself. Then nothing in a queue is outside the net.
- **The type of work is the kind of step,** as review or build, so both use one list of words.
- **The net doesn't say which ready step goes first. The queue does,** and the order stays out of the net. Were it in the net's own rules, what the net can reach would hang on it, and each change of order would be a net to check again for a slice that gets stuck.
- **What the queue keeps is only what the net can't say:** an order somebody chose, and why. A block is the net's too where it's another row.
- **It needn't wait for the net to be built.** `turns.md` has the 28 steps and the act that takes each: the queue is filled from the same rows, by one function that the net then uses.

## Ideas for the design

**The shapes to weigh.** None is chosen, by devalbo's word:

| Shape                                                | For it                                              | Against it                                                       |
| ---------------------------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------- |
| one queue, in groups by type of work                 | one list to read; fits slice-067's rows as approved | an urgent build waits behind every review, unless it's put first |
| a queue a type, and an order among the queues        | each can be emptied by itself                       | several to look at; slice-067's rows need a change               |
| a work queue, and a priority queue that's done first | what jumped ahead is plain to see                   | each thing has to be put in one or the other                     |
| one queue, each thing with a priority of its own     | the least to keep                                   | priorities creep up, and why one is high isn't seen              |

**A start for the types, first to last:** an answer somebody waits for; a review of another's work; its own work sent back; its own building or designing; closeouts and retro notes; anything it added. The order is a workspace's to set, as its roles are (item 356).

**What another clanker's request may do.** A proposal: it always goes in, and in its type's place; the asker says what it holds up; it can be moved up by the asker with why, but never ahead of what devalbo put first. The queue's own clanker may move it back, with why, and the asker is told. The build coordinator orders builds, but in cl-rp1's queue, which devalbo keeps.

**What could go wrong:**

- **Reviews always first could starve the builds.** So each thing shows since when it has waited, and the day's trial looks at what waited longest.
- **Two clankers each wait for the other.** Seen by following who blocks whom; it's said to both, and to devalbo.
- **Two change one queue at once.** Rows are only added and the later wins, so neither is refused; but one's move could be lost unseen. The design has a test with two callers at once.
- **A thing moved to come after one that has gone** keeps its place, as slice-067's contract has it.
- **A review comes in during coding:** at once, or at the next commit. The commit is what cl-albo1 would choose, as nothing is left half done.

**Try the shapes on a real day before choosing.** Take 2026-12-29's messages and slices, work out by hand what each clanker's queue was at a few times in the day under each shape, and compare what it says is next with what was done. cl-albo1 at 14:31 is a good one: nine messages at once, slice-062d sent back, and slices 062e and 066 to be designed. It needs no code and no row.

**The commands.** The catalog has `tasks <agent>`, "an agent's own work, its queue", a wish of 2026-12-16 (devalbo: "i don't want to have agent specific backlog... maybe tasks"): that's the read, and its name is devalbo's already. `view queue --for <agent>` (slice-046i), `view clankers`, `poll` and `dalbo monitor` ask the same function, so none can say otherwise. What's missing is each change: add, move, block, take off.

## The order, on trial by hand

devalbo, 2026-12-29T21:17:39.107Z: "yes and link it to slice 71", to a principle, [finish before starting more](../../../../guide/principles.md#finish-before-starting-more-and-what-others-wait-on-before-your-own), and an order to try by hand till this slice is built: [what to pick up next](../../../../guide/processes/roles.md#what-to-pick-up-next), six kinds of work, first to last. It takes the place of "A start for the types" above. **It settles nothing here:** one queue or several, and their order, are still the design's. **The design starts from the retro notes that say where the order was wrong.** What a list can't do, and this has to: fit the Petri net, and change by what other clankers ask.

## One at a time

devalbo, 2026-12-29T20:46:35.949Z: "should "dalbo poll" command have an option to pop off items one by one, where the exit/response code tell it if the clanker should be involved in processing it? or maybe a new command family?" An idea, not agreed.

**cl-albo1 would make it part of these commands, and leave `poll` as it is.** A poll says what's new, and marks all it showed as seen. What to do next is another question, and it's more than messages: a slice to build, a retro note, work sent back.

- **Taking one and finishing it are two acts.** If taking it removed it, a session that stopped halfway would lose it. So it's taken, and stays the clanker's till it says it's done.
- **The exit code:** 0, nothing to act on; 1, here's one for you; 2, it couldn't tell. That's what `poll --exit-code` and every other command have. The first line says the same in words, since a clanker reads those, and a script or `dalbo monitor` reads the code.
- **A message sent for the record is never handed out as something to do.** It's shown with the next poll.
- **What was replaced or withdrawn is passed over,** and each one handed out says how many are behind it, and which of those are about the same slice: read one by one, a clanker could do what the next message takes back.
- **What it costs:** a turn for each thing, where a poll gives them all in one. To be weighed in the day's trial.

## What it touches

- **slice-067, before it's built:** its rows have one queue an agent, `agent`. Groups in one queue fit it; several queues don't. After it's built, a change is another migration.
- **slice-035:** that a message asks for a review, or sends work back, is a row only with it. Till then each is a request like any other. To settle: wait for it, or begin without the types.
- **slice-046i** shows queues and changes none, and **slice-034** draws the net; neither has these commands.
- **slice-020's `dalbo next`** is the next slice for anybody; this is what's next for one clanker.

## Changed since

2026-12-29, before it was agreed: one queue in groups, where it had been a work queue and a priority queue.

2026-12-29T14:54:50.842Z: its shape left to the design, and the two musts added.
