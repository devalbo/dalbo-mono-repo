# What needs a migration, grouped

Owner: devalbo. Kept by: cl-albo1. State: what's in the first group is decided, 2026-12-28 (UTC); what done means is agreed, "yes"; slice-067, `JuhINqJQ`, added with no owner; to design. Backlog item 355. By a search of every open slice's folder and the backlog, and by reading those that would keep something new.

## In devalbo's words

- 2026-12-28, to cl-ops1: "anything that requires migrations, i'd rather hold those off and group them up".

## Why it's worth it

Each migration is a `facts migrate` of the shared store, with everybody moved to the new dalbo at once, and a dalbo without it refused from then on. One for several costs what one for one does.

## What has one

| Slice                                  | What it adds to the store                                                    | Design                                                               | What waits behind it                                          |
| -------------------------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------- |
| a run of the checks, kept in the store | eight fields on a run, and slice-003a4's log read in                         | the fields were approved 2026-12-28, in slice-003a4's fourth version | nothing: `dalbo runs` reads the log till then                 |
| slice-035, messages in fields          | eleven kinds of row, nine unused ones gone, and the old messages read in     | approved 2026-12-23; to be read again, the code has moved            | its own four parts; 002c, 003b and 003c, which write its rows |
| slice-058, a slice's parents           | a row for a parent added, and for one taken away                             | what done means is a draft                                           | slice-038d under slice-052                                    |
| item 353, a slice that's paused        | a row: who paused it, and what it waits for; quiet is worked out, never kept | not designed                                                         | the views that show it                                        |
| item 354, each clanker's queue         | a row for each place in it                                                   | not designed, slice-046i's                                           | `view clankers` saying what's next                            |
| slice-037, ideas                       | a row for what became of a note                                              | drafted                                                              | the backlog moved in                                          |
| slice-006, observations                | rows of its own; kinds are there from slice-003a2a, and may do               | being defined                                                        | nothing                                                       |
| slice-050, asks and skeins             | rows of its own, or slice-035's                                              | an idea                                                              | nothing                                                       |
| slice-034's list for the net           | the load and the cores as a run began                                        | a list                                                               | the petri net's estimates                                     |

None of the rest of the build queue has one (cl-ops1/1085). slice-020 has none: its rows are in every store.

## The group

Decided by devalbo, 2026-12-28, asked whether check runs, a slice's parents, paused slices and clankers' queues are the right first group: "yes".

1. **One slice adds the rows, and nothing else, with the one migration.** The commands that write them are slices of their own, before it or after, with no migration. It's how slice-003a2a did it.
2. **The first group is what only adds, and is small:** a run's eight fields, with the load and the cores as it began; a slice's parents; that one is paused, and for what; what devalbo or a clanker has said of a queue, since most of it is worked out. Nothing old is written again, so going back is easy.
3. **slice-035's stays by itself, the second,** with 037's, 050's and 006's in it if they need any. It reads thousands of old messages in and has its own switch, samples and way back, so whatever is grouped with it waits for all of that.
4. **After slice-062,** which finishes a `facts migrate` that was stopped partway.
5. **Its rows are designed while 062a, 033d and 062 are built,** so it isn't what anybody waits for.

## slice-003a4: a log now, rows later

devalbo, 2026-12-28, asked whether to cut it in two: "dalbo check could add its info to a log file and that could be salvaged/included in migration on a best effort basis".

- **slice-003a4 has no migration now.** Each run is lines in a log on this computer, and `dalbo runs` reads that. slice-047e follows it.
- **With the group:** a run's rows, each with the fields its lines have; the log read in, a line that can't be passed over and counted; and `dalbo runs` reading the store, so a run on another computer is there too.

## Definition of done, agreed by devalbo, 2026-12-28

- [ ] **The store can keep each of the five:** a run of the checks as slice-003a4's log has it, with the load and the cores as it began; a parent given to a slice, and one taken away; a slice paused, by whom and what for, and taken up again; a clanker's queue, what somebody has put in order; and who designs, builds, checks and reviews a slice (the fifth, added by devalbo the same day, "yes").
- [ ] **Everybody moves over once,** by one `facts migrate`, tried first on a copy of the shared store.
- [ ] **No row there today is changed,** and each is there after, by count and by id.
- [ ] **The log of runs is read in, as well as it can be:** what couldn't be is counted and said, and the log is kept.
- [ ] **A store can be put back as it was** from the backup, and that's been tried.
- [ ] **The commands that use the rows need no migration:** each row is read by whoever designs its command, before this is approved.

**What isn't part of it:** the commands and the views; slice-035's rows.

## To settle before it's built

**How many queues a clanker has.** The approved contract has one, `agent`. devalbo, 2026-12-29T14:54:50.842Z, left the shape to the design of the clankers' queues ([slice-071](../slice-071/idea.md)). So that shape is chosen first; if it's several, this contract is changed and approved again, and no second migration is needed.
