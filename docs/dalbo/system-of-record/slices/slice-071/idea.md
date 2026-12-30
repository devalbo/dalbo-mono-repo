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

## A kind of work switched off for a clanker, for a while

devalbo, 2026-12-30T16:14:54.253Z: "it would be good to be able to adjust a clanker priority queue dynamically, like remove/disable "avaialble for design review"". For the design.

- **What it is:** each clanker is open to some kinds of work, and any of them can be switched off and on again as things change, with who did it and why. The order of the kinds can be changed the same way. devalbo can for anybody.
- **What it isn't:** a role taken away. Its soul still says what it can do; this says what it's open to now.
- **What's in its queue already of that kind isn't lost:** it stays, shown as off, and whoever waits on it is told, so it can be asked of somebody else.
- **Whoever asks for that kind is told at once** who's open to it, and isn't left waiting. If nobody is, that's said too, and to devalbo.
- **It says till when,** as a landing or a slice, or till it's switched on again. One that's forgotten shows, in `view clankers` and in slice-071a's view, with since when.
- **What's missing:** slice-067's rows, read this day, move one thing or take it out of a queue. None is about a kind of work. **So this is settled before slice-067 is built,** or it's a migration more.
- **The first real case,** 2026-12-30T16:18:37.042Z: design reviews, for every clanker, "all of them until candidate lands". It's one switch for everybody and not one a clanker, and ends by itself at a landing. Kept by hand in the guide, and taken off by hand once the landing was told of, 2026-12-30T18:35Z, ten minutes after it was so: what ends by itself wouldn't have waited for a poll.
- **Till then, by hand:** devalbo tells the build coordinator and the design coordinator, who name somebody else.

## Slices in an order too, combined with the kinds of work

devalbo, 2026-12-30T16:39:50.808Z: "maybe clankers can also have a "slice priority" queue, combined with activity priorities... this way, slices can be prioritized/depriotized". **How the two combine, to start from, is agreed:** the kind of work wins, unless a slice is marked first; and the view below is how it's seen where that needs changing (devalbo, 2026-12-30T16:42:06.837Z: "yes", ask 328).

**A slice is in one of three places, and the kinds of work decide the rest.** The three are cl-albo1's proposal, as the rest of this part is.

| A slice is       | What that does                                                                           | Such as, on 2026-12-30                               |
| ---------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| **first**        | all its work goes before anything else, whatever kind it is                              | those the open candidate waits for: 062h, 040b, 049c |
| **in the order** | the kind of work decides; between two of one kind, the slice that's higher goes first    | 050a before 059a: two builds                         |
| **put off**      | none of its work is handed out, till what it waits for has come; it's still shown as off | 067, 003f, 031h5, "till 049 is going"                |

- **Why the kind goes before the slice's order, and not after:** otherwise nobody would review a lower slice while a higher one had code left to write, and it would wait, finished, for days.
- **"First" is for few.** If most slices are first, none is. How many are is shown, with since when.
- **One order for everybody,** set by devalbo and the coordinators, and a clanker's own only where somebody gives it one. Two orders for one slice, unexplained, would have a builder on it with no reviewer.
- **The roadmap isn't this:** it says what's wanted next, in five lines. This says which slice's work is picked up first today.
- **What stops others is seen:** a slice put off that another waits for says so as it's put off.
- **What slice-067 has for it already:** a place in an order may be a slice's, in a queue of any name, everybody's or one agent's. So the order needs no new row. **What it lacks is one row for both ideas:** something switched off, a kind of work or a slice, for everybody or for one, with why and till when. "First" may be a queue of its own by name, or that row's other value: the design's.

## The order shown, with how it was worked out

devalbo, 2026-12-30T16:41:17.114Z: "a way to visualize computed priority and how it's determined (e.g. inputs from different queues) would be a way to deal with this", of what happens where the order of slices and the order of kinds of work disagree. For the design. Made up:

```text
cl-rp1, what's next, and why

     WORK                       SLICE         KIND          WAITING  WHY IT'S HERE
  1  mend two finds             040b  first   sent back  3  21 min   its slice is first: before everything
  2  review the packages        069a  4th     review     2  40 min   reviews come before builds
  3  build                      057f  2nd     build      5  1 h      the highest slice of its kind
  4  build                      059a  6th     build      5  1 day    after 057f, a higher slice

  off  read a design            071   3rd     design review          off for everybody till candidate 7 lands: devalbo, 16:18
  off  build                    067   put off build                  put off till slice-049: devalbo

  2 is before 3 by its kind; by slice alone, 3 would be first
```

- **One function works out the order, and gives its reasons with it.** What hands out the next piece of work, this view, `poll` and `dalbo monitor` all ask it, so the reasons shown are the ones it was decided by, and not an account written after.
- **Where the two orders disagree, it says so,** and what would be first the other way. So the rule needn't be right the first day: it's seen where it's wrong, and changed.
- **Each input says who put it there, and when:** a slice's place, a kind switched off, a request that moved something.
- **For one clanker, or for one piece of work:** why is this fourth, and what would bring it up?
- **What if, before a change is made:** the same with a slice put first, or a kind switched off, saying whose next work would change. It writes nothing.
- **It can come first, before anything is stored:** the requests, the slices and their states are kept today, and an order can be given to it in a file. So it's how the shapes above are tried on a real day.

### The first piece, by itself: what done would mean

Agreed by devalbo, 2026-12-30T16:53:58.934Z: "yes" (ask 329). It's slice-071b, `aGmFji6x`: [its plan](../slice-071b/plan-draft.md).

1. **What can somebody do then that they can't now?** Ask what one clanker should do next, and see the order, and why each thing is where it is.
2. **How would we see that it's so?**
   - Each line says what put it there, with who and when where somebody chose it.
   - Where the kind of work and the slice's order disagree, it says so, and what would be first the other way.
   - With a slice put first, or a kind of work switched off, it shows whose next work would change, and writes nothing.
   - It's run on one real day's messages and slices, by the rule agreed and by the other, and what each says is next is put beside what was done. devalbo sees that before slice-067's rows are settled.
3. **What isn't part of it?** Keeping any of it in dalbo: the orders and what's off come from a file kept in git, till slice-067's rows. Handing out work, and any change to `poll`.
4. **What it can't tell yet:** that a message asks for a review, or sends work back, is no row till slice-035. Till then the asker says it in the message's `## Entries` line, and one that doesn't say is shown as not known.

## Its part, slice-071a

**One view of a clanker:** what it's on, what that's for, what it waits on and what's next, built after this, since "next" is this slice's queue. devalbo, 2026-12-30T15:49:24.200Z: "yes to adding that item". [Its idea](../slice-071a/idea.md).

## What it touches

- **slice-067, before it's built:** its rows have one queue an agent, `agent`. Groups in one queue fit it; several queues don't. After it's built, a change is another migration.
- **slice-035:** that a message asks for a review, or sends work back, is a row only with it. Till then each is a request like any other. To settle: wait for it, or begin without the types.
- **slice-046i** shows queues and changes none, and **slice-034** draws the net; neither has these commands.
- **slice-020's `dalbo next`** is the next slice for anybody; this is what's next for one clanker.

## Changed since

2026-12-29, before it was agreed: one queue in groups, where it had been a work queue and a priority queue.

2026-12-29T14:54:50.842Z: its shape left to the design, and the two musts added.
