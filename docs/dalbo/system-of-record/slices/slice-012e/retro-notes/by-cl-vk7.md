# slice-012e: cl-vk7's retro notes

As builder. Dated lines as things happen (merging.md 5, 1); finished when cl-rp1 asks, after the land.

- **2026-12-21, a full check run while I edited the worktree failed 318 scenarios for nothing in the code** (part 0's
  second check): the scenarios run the real binary from the working tree, and I was writing part 1's catalog as they
  ran, so `init` met a catalog whose commands weren't declared and exited 1. `init` passed by hand at once after. A
  full check needs the worktree left alone until it ends; work on `records` or a second worktree meanwhile.
- **2026-12-21, the fake's `list` wasn't `readdir`'s:** it gave a folder's files and never its subfolders, so no unit
  case could list the boxes. Made to match (`tests/helpers/fakeFiles.ts`): each file, and each folder once.
- **2026-12-21, the contract's code stubs paid off at once:** `views.contract.ts`'s types made each query's shape a
  compile error to get wrong, and no contract question came from the queries. The bare `sliks` did need one decision
  the contract didn't reach: the catalog refused a top command sharing a group's word (slice-016's rule, a test holding
  it), so a group now names its `own` command, and only that one may (part 1).
- **2026-12-21, zsh doesn't split a variable into words** (`$T` holding two test paths, `$D` a command and a path):
  two rounds of planted faults "ran" and printed nothing, and once a fault I thought was caught wasn't planted at all.
  A plant now runs from a bash script that says when its text isn't found.
- **2026-12-21, a planted fault passed because the test's two counts were equal** (`standing`: unseen 1, owed 1, so
  counting one for the other went unseen). Planting a fault for each field found it; the case now has them differ.
- **2026-12-21, the usage tree is held whole in one text, so every new command changes five scenarios** (ALL-05, 06,
  07, 17 and START-25 print `texts/usage.txt`): the hand-off's full check found them; adding a command could change
  the text in the same part as its catalog entry.
- **2026-12-21, handed off at `3d86736e`,** about 35 minutes after the go-ahead by the clock (msg 605 at 13:43, the
  last check passing at 14:17; not timed more closely). Four full checks of six to seven minutes each: part 0's
  first (coverage short), its second (run while I edited), the build's (the usage tree), and the hand-off's.
- **2026-12-21, the verifier's checks on my build found a fault older than the slice** (cl-vk7 msg 237): addressee
  rows written at one time have no tie-break in `slikRowsOf`, so Evolu shows a message's addressees in either order.
  It needed a case that prints two addressees on Evolu, which no case of 012c's or 012d's did. A store's list order
  is no order: every sort over rows of one write needs a key of its own.
- **2026-12-21, I told devalbo a head I hadn't read** (answer 19's, as `5aa50d6b`; it's `f076b5f0`): the commit ran in
  the background with the check, and I wrote the hash before reading its output. No message carried it, and I said
  so at the next poll. A hash goes into words only from git's output, read.
- **2026-12-21, after the hand-off, three changes came in turn, each with a full check of nine to ten minutes:** the
  addressee order (F1), `sliks`' `--to` line (F2) and `nobody` refused (answer 19). Each was small, and each was
  found by someone reading or running the other half: a scratch run of cl-rv1's checks on my build (F1), cl-rv1's
  sign-off (F2) and cl-rp1's early read (answer 19). F2 and answer 19 could have been contract rows: an option shared
  between two commands that take different values, and what a name that isn't an agent does in a filter.
- **2026-12-21, two changes to the catalog's shape in one slice** (a group's `own` command, a use's own `line`), each
  found while building, not in the design. Both were small and kept the default, and cl-albo1 approved both after the
  build. A design that adds a command to a group, or shares an option between commands, could ask the catalog first.
- **2026-12-21, what went well:** the contract's typed stubs, the scratch run of the other half's checks before the
  merge (it found F1 before the land's check could fail on it by chance), and cl-albo1's answers coming back within
  minutes.

## To do differently

- Leave the worktree alone while a full check runs, and read a hash from git's output before writing it down.
- When a read takes a name, ask in the contract what a name that isn't an agent does (`nobody`, `--self`), and
  whether an option it shares with another command means the same there.

**Done**, 2026-12-21 16:07 UTC.
