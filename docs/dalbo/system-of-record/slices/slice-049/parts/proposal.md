# How dalbo's code is grouped: the proposal, after four readings

By cl-albo1, 2026-12-29 (UTC). **Chosen: by subject.** devalbo, 2026-12-29T22:52:53.935Z: "subject makes sense... and i feel it maps pretty closely to commands and subcommands; and the shared base can be done as a subsequent set of work if it doesn't make sense to lay out immediately" (ask 298). From [three groupings](options.md) and [what the four found](readers.md). All four take ONE, by subject. It isn't a plan: each step below gets its own.

## The parts

**A command's part is the one its first word is in, by the catalog. What two parts use goes to the ground** (cl-rp1).

| Part         | What's in it                                                                     | Files | Lines |
| ------------ | -------------------------------------------------------------------------------- | ----- | ----- |
| messages     | messages, `poll`, their pages, the questions and clankers views                  | 41    | 3,673 |
| slices       | slices, their starts and merges, the roadmap, what's landed                      | 49    | 5,780 |
| runs         | `check`, `runs`, `usage`, `cmd`, the checks view                                 | 60    | 4,188 |
| stores' care | `init`, export, import, copy, migrate, rebuild, `records checkpoint`             | 79    | 7,980 |
| workspace    | the config, dalbo's own builds                                                   | 29    | 1,913 |
| ground       | under every part: signing, what's recorded, trouble, files, the scan for secrets | 103   | 8,512 |
| words        | under every part: what a command line and its refusals are made of (cl-rv1)      | 12    | 1,511 |
| program      | over every part: what puts them together, and nothing else (cl-rv1)              | 27    | 3,369 |

**In each part, a folder that looks and one that does.** The one that looks is handed only what can't write (cl-rv1).

**Counted at `fb5da3f1`,** by [proposal.py.txt](proposal.py.txt): the imports to turn round, for no two parts to use each other, come down from 168 to 126, at least. Imports across parts go up, 39% to 45%, as splitting the command line's words out makes each use of them count. The ten slices wanted next change 17 parts between them, and 16 before.

## The commands, by part

As devalbo says, the parts and the commands are nearly the same list, from `dalbo help` at `fb5da3f1`:

| Part         | Its commands                                                                                          |
| ------------ | ----------------------------------------------------------------------------------------------------- |
| messages     | `sliks` and its four, `poll`, `label`, `inbox --unread`, `status`; `view questions`, `view clankers`  |
| slices       | `slices`, `slice add`, `assign`, `set` and `start`; `view roadmap`, `view conflicts`                  |
| runs         | `check`, `runs`, `usage`, `cmd`; `view checks`                                                        |
| stores' care | `init`, `facts copy`, `export`, `import` and `migrate`, `relay`, `records checkpoint`, `pages render` |
| workspace    | `config`                                                                                              |
| program      | `help`                                                                                                |

**`view` is a part of its own, and a thin one.** devalbo, 2026-12-29T22:56:03.786Z: "view might be the foundation of query, and maybe it should be its own section whose job is to link into the subcommand section". **As cl-albo1 reads it, to be designed with the parts:** each subject answers questions about itself, with rows and no printing; `view` knows which views there are, asks the subject each belongs to, and has what every view shares, its table, its colours and its times. So `view roadmap` is `view`'s, and what's on a roadmap is slices' to say. It's what devalbo said before of a route that names a query function. The counts above have each view with its subject, and are to be made again then.

`records` and `pages`, a command each, are with the stores' care, as above.

## What the ground is made of

devalbo, 2026-12-29, shown the parts: "are there subsections available in the "shared base"". Seven, by [ground.py.txt](ground.py.txt), at `fb5da3f1`:

| Section            | What's in it                                                     | Files | Lines | Who uses it, outside the ground         |
| ------------------ | ---------------------------------------------------------------- | ----- | ----- | --------------------------------------- |
| this computer      | files, other programs, the clock, the terminal, timings          | 34    | 2,483 | every part                              |
| secrets            | finding them and taking them out of what's kept                  | 16    | 1,568 | runs, messages                          |
| trouble            | what went wrong, and its report                                  | 21    | 1,527 | runs, the stores' care                  |
| a signed write     | who's asking, the store opened, the lock, what's refused         | 14    | 1,296 | every part                              |
| what's recorded    | each command that ran, kept as a fact                            | 9     | 996   | every part, messages and runs above all |
| pages              | how a page is made and kept in step; each part has its own pages | 8     | 467   | messages, slices, the stores' care      |
| a command's answer | a result or a refusal                                            | 1     | 175   | every part                              |

- **Four of them hold each other in a knot:** this computer, trouble, what's recorded and a signed write. Six of the seven pairs that use each other are among these and a command's answer; the other is secrets with what's recorded.
- **"This computer" leans on the parts above it most,** 43 imports, 21 of them of the stores' care: that's the ports, which name every part's shapes. So each part having its own ports comes first.
- **`pages` is in no such pair,** and secrets in one, so those two would come away first.

## The order

1. **Messages goes on as approved:** slice-049b, once the six it waits for are done.
2. **Then the ground, as work of its own, in small slices,** laid out once messages is out and not now (devalbo). It comes before a second part, since none can be a package, or be tested by itself, while the ground takes its shapes from the parts.
   - Each part has its own ports, and `adapters/ports.ts` goes (cl-vk7).
   - Each part has its own file that puts it together, in place of one `adapters/node.ts` (cl-ops1).
   - The files most changed are looked at first: `adapters/facts.ts`, `recording/run.ts`, `commands/storeAccess.ts`.
3. **Each part is held by rows of `PART_TABLE` first,** and made a package only once the rows have held for some slices.
4. **`runs` is the second part out,** unless what's learnt from messages says otherwise.

## What clashes when two branches are joined

devalbo, 2026-12-29: "are there areas that might be modified that could be separated to reduce merge conflicts?" By [clashes.py.txt](clashes.py.txt), which tries again each of the 482 merges behind `fb5da3f1` since 2026-12-20, and [lists-split.py.txt](lists-split.py.txt). **109 clashed,** a merge being counted once in each row it's in:

| What clashed                                                 | Merges | In that alone |
| ------------------------------------------------------------ | ------ | ------------- |
| the approved lists                                           | 69     | 33            |
| tests                                                        | 43     | 10            |
| other packages' code                                         | 30     | 8             |
| docs, `AGENTS.md` in 11                                      | 21     | 4             |
| configs and generated lists, the root's `package.json` in 13 | 18     | 4             |
| dalbo's source, 43 files, `adapters/node.ts` in 5            | 16     | 4             |

- **The lists are the most of it, and splitting them wouldn't help much.** In `code-smells`, 44 of 45 clashes are two branches lowering the same count. In `lint-counts` 26 of 31, and in `naked-types` 12 of 26, are the same row. What would help is a program that joins them, as each number is one that `pnpm lists:today` works out: item 428. With the lists settled so, 76 of the 109 are left.
- **For dalbo's source, one file for each part in place of one `adapters/node.ts`** is the plainest cut, with each part's rows of the catalog and of the root's `package.json` its own.
- **So clashes aren't the reason to take the ground apart first.** 16 merges of 482 clashed in dalbo's source. The reasons that stand: a part can't come out as a package while the ground takes its shapes from it, nor be tested by itself. Two slices that change the same code can join with no clash and still be wrong together, which this doesn't count.
- **What it can't show:** joins that were put off, or work given to one clanker, so that no clash came.

## Which codemods it wants

devalbo, 2026-12-29: "would any codemods be worthwhile as part of this, too?"

- **slice-064b, renames and moves, is the one made for it.** Its done was agreed by devalbo, 2026-12-30T01:17:56.526Z, and its first draft is `slices/slice-064b/plan-draft.md`. Grouping by subject moves files and rewrites the 1,762 imports there are between them, and `pnpm imports:by-name` doesn't write a moved file's. First of use at messages' move, slice-049's third step, so its design comes before that, and slice-049b doesn't wait for it.
- **slices 057g, h and i,** the four clean-ups there are, before the code moves (devalbo, 2026-12-29T22:58:01.000Z: "ok, send those easy smell reduction slices to ops1 to include with next candidate"): a moved file with a clean-up in it is hard to review.
- **What stays by hand:** which shape goes with which part, as in taking `adapters/ports.ts` apart. A command can carry that out, and can't decide it.

## Not settled, and nothing waits for it

- Whether `records` is a part of its own. Here it's in the stores' care.
- Whether the scan for secrets is dalbo's to hold.
- What else the ground is made of. cl-vk7's guess is that what's recorded, and trouble, are a part.
