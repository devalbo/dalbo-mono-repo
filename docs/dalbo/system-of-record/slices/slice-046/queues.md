# Every queue there is, for `dalbo view queue <type>`

By cl-albo1, 2026-12-26, for devalbo: "let's review all the queues we're familiar with and add a slice or subslice to contain the "view queue queuetype" command". For slice-046i, a subslice of [slice-046](plan-draft.md), added that day. **Its design isn't written yet:** this is what it starts from.

**A queue is work that waits for somebody's next act, in an order.** So each row says what waits, for whom, since when, and what it holds up.

**The order has no home in dalbo yet.** devalbo, 2026-12-26: "how do we store design queue order now?" By hand: it's the order of the rows in `roadmap.md`, and nothing says when a row was moved, or by whose word, but git and the words beside it. For slice-046i's design: a move is a row of its own, "this one before that one", with who asked and why, as slice-037 has it for the backlog, so one way of ordering serves the roadmap and every queue.

## The queues

| Type         | What waits in it                                                       | For whom                             | Where it's kept today                                       | What could fill it                                 |
| ------------ | ---------------------------------------------------------------------- | ------------------------------------ | ----------------------------------------------------------- | -------------------------------------------------- |
| `design`     | designs to be written, or approved                                     | cl-albo1, then devalbo               | the design queue in `roadmap.md`, by hand                   | rows, once slice-002c has approvals                |
| `review`     | designs, builds and landings to be read                                | a reader who isn't its writer        | messages' words, and the design queue's columns             | rows, once slice-035 says whose turn it is         |
| `build`      | slices approved and started, with who builds each and who's next       | cl-ops1 names them, then a builder   | cl-ops1's board; dalbo has `building` alone, waiting or not | in part now; who builds, once slice-003b has it    |
| `candidates` | every slice being built: how far along, and the likely order to land   | whoever has each one's next step     | cl-ops1's board, branches; `view candidates`, slice-046h    | in part now, from git; the rest, slice-003b        |
| `landing`    | candidates being checked or expected to land, and what landed recently | cl-ops1, then devalbo                | git and messages; to be `view landings`, slice-046g         | in part now, from git; the rest, slice-003c        |
| `closeout`   | slices landed whose closeout or retro isn't done                       | cl-rp1, then whoever owes notes      | the files in each slice's folder                            | now, from the files                                |
| `questions`  | what's asked and not answered                                          | devalbo mostly                       | `backlogs/`                                                 | now: `dalbo view questions`                        |
| `messages`   | messages sent and not seen                                             | each clanker, by devalbo's poll      | rows                                                        | now: `dalbo inbox --unread`, `dalbo view clankers` |
| `commands`   | commands somebody asked to have run                                    | cl-albo1 or cl-ops1, at devalbo's go | messages; `asked-and-run.md` has only those that were run   | nothing yet: a kind of ask, backlog item 63        |
| `cleanup`    | files with plain types, smells or lint finds to bring down, some a day | the day's builders                   | the approved lists on `main`                                | now, from the lists                                |
| `workers`    | test suites waiting for workers on this computer                       | nobody: they start by themselves     | the shared pool                                             | slice-031h2's record                               |

**`candidates` is its own type, not another word for `landing`** (devalbo, 2026-12-27: "candidates should be its own tpye"), after it was asked for three times and refused. **And `landing` is what's on its way in or just in** (devalbo, the same day: "landing should be for recently landed and candidate runs that are running/expected to land"). **`candidates` starts at the build, not at the sign-off** (devalbo, the same day: "everything being built is on its way to becoming a candidate, so candidates should show what's likely to land, how far along it is, and what the likely order to land is"). **The two overlap while a candidate runs** (devalbo, the same day: "there should be some overlap between candidates and landing while a candidate that has potential to land is running"): its slices are in both till it lands or can't.

**Still to be settled in slice-046i's design:**

- `build` has the same slices as `candidates`: whether it stays, for who builds each and who's next, or goes into `candidates`.
- What the likely order is worked out from, and the steps "how far along" is counted in.
- How recent "recently landed" is. The last day, as `log` has it, is the proposal.
- Where a candidate that failed its check is shown, since it isn't expected to land till it's retried.
- What landed waits for nobody, so `landing` shows more than a queue as defined above; and `view landings` (slice-046g) leaves what has landed to `log landings`. Either the two differ, and say so, or slice-046g follows.

### What `candidates` is for: choosing a build order

devalbo, 2026-12-27: "i am mostly trying to help the build organizer clanker be able to come up with suitable build orders if multiple slices are in flight" (ask 116). So it's cl-ops1's before anyone's, and mostly before a build starts: a conflict shows only once both branches are written. **A starting point, for cl-ops1 to correct before it's designed:**

| What cl-ops1 needs to know                                                | Where it is today                                                                |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| what each slice waits for                                                 | words in `roadmap.md` and the plans                                              |
| how far along each is, and whose act is next                              | cl-ops1's board, by hand                                                         |
| which slices will change the same code, so they aren't built side by side | each plan's `Affects` line, folders more often than files; nothing compares them |
| what a landing is likely to break in the others                           | nothing yet: backlog item 309                                                    |

**slice-046h, `view candidates`, is designed again with this,** without slice-048a, so there's one answer to what lands next.

## Not queues

- **The roadmap** is the order devalbo would like things to land in. The queues are how it gets there (backlog item 268).
- **The backlog, nits and ideas** wait for nobody: nothing there is owed till it's taken up.

## The command

- **`dalbo view queue`, alone, gives the slices by phase, on one screen** (devalbo, 2026-12-27, to cl-ops1: "yes, i'd like a view for that as well... i think we need a queue to show what's in each phase in terms of slices"; asked after "how can i see what designs have been handed off to ops1"). A phase a heading; a slice a line: its id, a few plain words, who has the next act and what it is. Each slice is in one phase alone: being designed; a design being read; waiting for devalbo's approval; approved, not started; being built; being checked and reviewed; ready to land; landed, its closeout open. The queues that aren't of slices, `questions`, `messages`, `commands`, `cleanup` and `workers`, are a count each at the end.
  - **A design to be read and a slice to be built are never one list:** `queue design` has the first, with who has read which version; `queue build` the second.
  - **What no fact says yet** (cl-ops1/854): whose yes a design still lacks, that devalbo has approved it, and that a check or a review is what a slice waits for. `building` is everything from the start to the landing. So its design begins with where those are kept: slices 002c, 035 and 003b, or less.
- **`dalbo view queue <type>`** shows one: a row for each thing that waits, in its order. `--for <agent>` leaves only what waits for that one.
- **One way to say each thing.** `designqueue` and `buildqueue`, named and not built, become `queue design` and `queue build`. `view questions`, `inbox --unread` and `view landings` keep their names: `view queue` counts them, and says which command shows them.
- **What can't be filled yet is said,** with the slice that brings it, and never guessed.
- **The types are one closed list,** each with where it reads from, so another queue is one entry more.

## What goes first

1. The command, its summary, and the queues that can be filled now: `questions`, `messages`, `closeout`, `cleanup`, and `build` and `landing` in part.
2. `design` and `review`, `build` and `landing` whole, `commands` and `workers`: each as what fills it lands.

**slice-046e keeps `view polls` alone:** its two queues come here.

## One clanker's queue

devalbo, 2026-12-28: "(each clanker should have its own internal queue ... we'd need to figure out how it gets organized/modified/updated)". It's these queues again, taken by who the next act is with, and not one more kept by hand. How it's ordered and who may change it: backlog item 354. `view clankers` (slice-046c) shows its first two, now and next.

**An idea of its own since 2026-12-29,** a clanker keeping and changing its queue: [slice-071](../slice-071/idea.md). `view queue --for <agent>` reads what that works out.

## The open candidate changes it

devalbo, 2026-12-29T14:26:23.029Z, to cl-ops1, of a candidate that opens early and is joined as slices are ready: "this change may also impact how the view queue candidates command works". It does, and this is what the design starts from (cl-ops1/1360), for slices 046i and 046h:

1. **`view queue candidates` begins with the open candidate, as a thing with its own state:** its branch and commit; what's in it, in order; what's expected; what it waits for before it closes. Below it, the slices that aren't in it yet.
2. **A slice is in one of seven places:** building; in review; signed off, and not joined; asked for a tweak; in the candidate; moved to the next, with why; landed. In the candidate, the build coordinator alone has a next step.
3. **`landing` begins at the candidate's close,** when its check starts. One that fails is in `candidates` again, as the next attempt. That settles where a failed one is shown.
4. **A column for what each is built on,** since taking one out stops what's on top of it.
5. **`view conflicts` tries the open candidate, and not `main` alone:** slice-047d merged into `main` cleanly, and clashed with slice-023l in four files. A change to a view that's built, so a small slice of its own: item 399.
6. **The open candidate is called `current`, and the one after it `next`:** devalbo, 2026-12-30T18:58:15.570Z, of `dalbo view candidate next`: "it should show candidate after this one (which i'll refer to as "current")". Both are in the catalog as named. **By cl-albo1's suggestion each is one part of `view candidates` shown by itself,** worked out once, so that the two can't say different things. For each slice, `next` needs whether its plan is approved, whether it's started, and what it waits for (cl-ops1/1638); the last is only in words in each plan, and no row has it: slice-020's.
7. **It reads slice-003c's rows, once something writes them.** Not `candidates.md`: a view that reads prose would hold cl-ops1 to a form for a few weeks, and then be written again. Till then it's made by hand, in this shape.
