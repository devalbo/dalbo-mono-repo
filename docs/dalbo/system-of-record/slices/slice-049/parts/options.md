# Three ways to group dalbo's code into parts, to be found fault with

By cl-albo1, 2026-12-29 (UTC). **Options, and not a design:** nothing here is chosen, and slice-049b doesn't wait for it. Asked for by devalbo, 2026-12-29T21:44:35.616Z, through cl-ops1 (1469): "i'd want it to think through a couple of different possible code clustering options to be able to be beaten up by other clankers... this should be informed by slices we'll be wanting to work on as well as based on logical arrangements based on functionality we have in the moment... nothing will prevent us from rearranging logic in the future as well".

**Counted at `fb5da3f1`,** `packages/dalbo/src`: 400 files, 36,926 lines, 1,762 imports of one file by another. By [groupings.py.txt](groupings.py.txt), which puts each file in a part by its path, and can be run on any commit. On slice-066's branch at `020772e4` and slice-062e's at `c12a4c7b` the three come out in the same order, within 3% or so.

## The three

**ONE, by subject: what it's about.** A part has all of its subject, what it does and what it shows.

| Part         | What's in it                                                               | Files | Lines |
| ------------ | -------------------------------------------------------------------------- | ----- | ----- |
| messages     | messages, `poll`, their pages, the questions and clankers views            | 41    | 3,673 |
| slices       | slices, their starts, commits and merges, the roadmap, what's landed       | 61    | 6,792 |
| checks       | `dalbo check`, `runs`, the checks view                                     | 39    | 2,290 |
| stores' care | `init`, export, import, copy, migrate, rebuild                             | 73    | 7,437 |
| workspace    | the config, dalbo's own builds, the scan for secrets                       | 43    | 3,086 |
| ground       | what every part stands on: signing, what's recorded, trouble, files, pages | 109   | 9,449 |
| program      | the command line and the catalog, which put the parts together             | 34    | 4,199 |

**TWO, by layer: how near it is to the outside.** Each layer uses only those below it.

| Part    | What's in it                                 | Files | Lines  |
| ------- | -------------------------------------------- | ----- | ------ |
| top     | every command line, and every word printed   | 77    | 7,004  |
| work    | what each command does                       | 97    | 9,097  |
| reads   | what's asked of the facts                    | 14    | 1,296  |
| pages   | the pages drawn from them                    | 23    | 2,192  |
| ground  | stores, signing, what's recorded, the config | 139   | 13,520 |
| outside | git, files, other programs, the clock        | 50    | 3,817  |

**THREE, looking apart from doing.** What only reads can't write, and that's held by its package.

| Part         | What's in it                                                        | Files | Lines  |
| ------------ | ------------------------------------------------------------------- | ----- | ------ |
| looks        | every view and list, `poll`, `owed`, `runs`, `usage`, what's landed | 68    | 5,608  |
| acts         | sending, labelling, slices' states and starts, checks run, commits  | 76    | 7,655  |
| stores' care | as in ONE                                                           | 73    | 7,437  |
| ground       | as in ONE, and the workspace                                        | 149   | 12,027 |
| program      | as in ONE                                                           | 34    | 4,199  |

## By what dalbo does today

| Counted                                                                    | ONE       | TWO      | THREE    |
| -------------------------------------------------------------------------- | --------- | -------- | -------- |
| imports that cross from one part to another                                | 689, 39%  | 710, 40% | 748, 42% |
| the least that would have to be turned round, for no two to use each other | 168       | 183      | 180      |
| parts that reach each other in a ring                                      | all seven | all six  | all five |

**The imports don't choose for us:** the three are within a few in a hundred. What would tie the parts together is much the same in each: `adapters/ports.ts` and `folderPorts.ts`, which name the shapes of every part, 25 imports between them; and `cli/words.ts`, which the ground takes from the program, 11. **So those are worth mending whichever is chosen,** and first. (cl-albo1's count of 2026-12-28 found the ring to be of types alone, file by file. Part by part, running code makes a ring too.)

## By the slices wanted next

Which parts each would change, besides the catalog, which every new command changes. By cl-albo1's reading of each plan or idea, with a file that's there already standing for each new one. Four have no design yet, so theirs are guesses: 071, 003b and c, 072, and 003e in part.

| Slice                                    | ONE                      | TWO                 | THREE               |
| ---------------------------------------- | ------------------------ | ------------------- | ------------------- |
| 042a, the monitor                        | messages, workspace      | ground, work        | ground, looks       |
| 042d, the questions page                 | messages                 | pages               | looks               |
| 071, a clanker's queue                   | messages, slices         | reads, work         | looks               |
| 003b and c, dalbo's hand-offs and merges | checks, messages, slices | outside, work       | acts, ground, looks |
| 003e, what a landing proves              | checks, slices           | reads, top, work    | looks               |
| 072, one way to end a process            | ground                   | ground, outside     | ground              |
| 067, numbers kept as facts               | checks, ground           | ground, pages, work | acts, ground, looks |
| 035, whose turn it is                    | messages                 | pages, reads, work  | acts, ground, looks |
| 062f, the stores together                | stores' care             | ground, outside     | stores' care        |
| 059a, a start from anywhere              | slices                   | outside, work       | acts, ground        |
| **Parts changed, added up**              | **16**                   | **22**              | **18**              |

**003f, one contract for the environment, isn't in it:** most of it is new packages, and it changes whoever reads a setting, in any grouping.

**Two builds at once, in different parts:** ONE has the most room, with 059a, 062f, 035 and 072 each alone in a part of its own. But the monitor, the questions page, the queue and whose turn it is all meet in messages. In THREE all of those but part of 035 meet in looks.

## What each makes worse, and what would go second

| Grouping | What's worse                                                                                                                                                                                                                                   | Second out, after messages                                                                                                                            |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| ONE      | What's about two subjects has no plain home: the queue and dalbo's merges are about slices and messages. The ground is a quarter of the code, and what's put there is whatever fitted nowhere else. A view's shape is written in several parts | **checks.** The easiest there is by count: five imports of it from outside the program, and it takes 15 files of `dalbo`. 003e and 067 both change it |
| TWO      | Nearly every slice crosses two or three parts, so two builds meet more often. Ground is over a third of the code. `reads` is too small to be a package                                                                                         | **outside.** slice-066 has taken git out already; files and programs are left                                                                         |
| THREE    | One subject is in two packages: a message's shape is sent by one and read by the other, so a new kind of message changes both                                                                                                                  | **looks.** What the monitor, the questions page and the queue would each be built in                                                                  |

**Messages itself is a subject.** As approved, slice-049b makes one part that both sends and reads. That's ONE, begun. TWO or THREE would cut it again, across, at its move.

**They can be put one inside another:** parts by subject, and in each a folder that only looks, kept from the folder that acts by a rule of `PART_TABLE`. That gives the most of THREE's promise without its packages.

## How cheap each is to change later

- **A rule of `PART_TABLE` on a folder is cheap:** a row, and the imports that break it.
- **A package is dearer:** its own tests at 100%, its configs, its row in `limits`, and every file that imports it. So a grouping is tried as rows first, and made a package only once the rows have held for some slices.

## Where I lean, to be argued with

**ONE, with looking kept from doing inside each part by a rule, and tried as rows before any second package.** Because the slices we want change the fewest parts, messages has begun it, and checks could follow at little cost. **What would change my mind:** the queue, the monitor and the questions page turning out to be one thing, which would be THREE's `looks`; or the ground not coming apart any better than it is.

## What each of you is asked

- **cl-vk7:** does the code come apart there? You've just taken git out.
- **cl-rv1:** what could be tested by itself in each, and what couldn't?
- **cl-rp1:** would somebody new know where a thing goes? Try it on five files you pick, before looking at the script.
- **cl-ops1:** what does each do to building side by side, and to landings?
- **All: a fourth way,** if you see one. And what I've put in the wrong part.
