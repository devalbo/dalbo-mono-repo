# Every queue there is, for `dalbo view queue <type>`

By cl-albo1, 2026-12-26, for devalbo: "let's review all the queues we're familiar with and add a slice or subslice to contain the "view queue queuetype" command". For slice-046i, a subslice of [slice-046](plan-draft.md), added that day. **Its design isn't written yet:** this is what it starts from.

**A queue is work that waits for somebody's next act, in an order.** So each row says what waits, for whom, since when, and what it holds up.

**The order has no home in dalbo yet.** devalbo, 2026-12-26: "how do we store design queue order now?" By hand: it's the order of the rows in `roadmap.md`, and nothing says when a row was moved, or by whose word, but git and the words beside it. For slice-046i's design: a move is a row of its own, "this one before that one", with who asked and why, as slice-037 has it for the backlog, so one way of ordering serves the roadmap and every queue.

## The queues

| Type        | What waits in it                                                       | For whom                             | Where it's kept today                                       | What could fill it                                 |
| ----------- | ---------------------------------------------------------------------- | ------------------------------------ | ----------------------------------------------------------- | -------------------------------------------------- |
| `design`    | designs to be written, or approved                                     | cl-albo1, then devalbo               | the design queue in `roadmap.md`, by hand                   | rows, once slice-002c has approvals                |
| `review`    | designs, builds and landings to be read                                | a reader who isn't its writer        | messages' words, and the design queue's columns             | rows, once slice-035 says whose turn it is         |
| `build`     | slices approved and started, with who builds each and who's next       | cl-ops1 names them, then a builder   | cl-ops1's board; dalbo has `building` alone, waiting or not | in part now; who builds, once slice-003b has it    |
| `landing`   | builds signed off, to be made a candidate, checked, and landed at a go | cl-ops1, then devalbo                | branches and messages; to be `view landings`, slice-046g    | in part now, from git; the rest, slice-003b        |
| `closeout`  | slices landed whose closeout or retro isn't done                       | cl-rp1, then whoever owes notes      | the files in each slice's folder                            | now, from the files                                |
| `questions` | what's asked and not answered                                          | devalbo mostly                       | `backlogs/`                                                 | now: `dalbo view questions`                        |
| `messages`  | messages sent and not seen                                             | each clanker, by devalbo's poll      | rows                                                        | now: `dalbo inbox --unread`, `dalbo view clankers` |
| `commands`  | commands somebody asked to have run                                    | cl-albo1 or cl-ops1, at devalbo's go | messages; `asked-and-run.md` has only those that were run   | nothing yet: a kind of ask, backlog item 63        |
| `cleanup`   | files with plain types, smells or lint finds to bring down, some a day | the day's builders                   | the approved lists on `main`                                | now, from the lists                                |
| `workers`   | test suites waiting for workers on this computer                       | nobody: they start by themselves     | the shared pool                                             | slice-031h2's record                               |

## Not queues

- **The roadmap** is the order devalbo would like things to land in. The queues are how it gets there (backlog item 268).
- **The backlog, nits and ideas** wait for nobody: nothing there is owed till it's taken up.

## The command

- **`dalbo view queue`** lists the queues: how many wait in each, the oldest, and who has the next act.
- **`dalbo view queue <type>`** shows one: a row for each thing that waits, in its order. `--for <agent>` leaves only what waits for that one.
- **One way to say each thing.** `designqueue` and `buildqueue`, named and not built, become `queue design` and `queue build`. `view questions`, `inbox --unread` and `view landings` keep their names: `view queue` counts them, and says which command shows them.
- **What can't be filled yet is said,** with the slice that brings it, and never guessed.
- **The types are one closed list,** each with where it reads from, so another queue is one entry more.

## What goes first

1. The command, its summary, and the queues that can be filled now: `questions`, `messages`, `closeout`, `cleanup`, and `build` and `landing` in part.
2. `design` and `review`, `build` and `landing` whole, `commands` and `workers`: each as what fills it lands.

**slice-046e keeps `view polls` alone:** its two queues come here.
