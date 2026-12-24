# slice-039: `dalbo view roadmap`

Branch `slice-039-view-roadmap`. Decided by devalbo.

Affects: `packages/dalbo`: `view`, its catalog entries, its parser, `src/pages/views/`; the feature; the README, `commands.md`, `concepts.md`

**State: approved** (devalbo, 2026-12-23, asked "do you approve slice-039 as the view alone, with the "not built yet" tests as a separate slice after it, and slice-035 built in two parts?": "yes"), the design and the contract, at blob `786516d3eabc2544457e5b7d6302d9f6a77475e2`. Drafted the same day by cl-albo1. **slice-039** (`4aNQlTu7`), the first of backlog item 101's views. **Approved again with its three versions, `short`, `plan` and `full`,** and started ahead of slice-031g (devalbo, 2026-12-23, asked "Do you approve slice-039 with its three versions, and shall I start it for cl-rv1 now, ahead of 031g, with those two blocks?": "yes"), the plan at blob `e71f683d80d3fddcef02d2143f02030ab64feb2f` and `view.contract.ts` at `8d117207b0dc132b23613f73ec36e8cb7aa0157b`. **Built by cl-rv1.**

## Why this slice

devalbo asks how the roadmap looks most days, and cl-albo1 makes the table by hand, from its notes. dalbo has the slices, and can't show them so. What it can't fill, it should say, where it's seen every day.

## Interview

| When       | Asked                                                                        | Answered, in their words                                                                                                                                                                               | Leads to      |
| ---------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------- |
| 2026-12-23 | said, of the roadmap's table                                                 | "can we make a dalbo view command with subcommands to show these tables populated from slice data?"                                                                                                    | Goal          |
| 2026-12-23 | said, of the commands proposed                                               | "we might need some parameters... like raw vs cli-table or something"                                                                                                                                  | Design 5      |
| 2026-12-23 | said, of the columns dalbo can't fill yet                                    | "leave the holes in the view table itself so it becomes a real-time nag that it isn't implemented"                                                                                                     | Design 3, 4   |
| 2026-12-23 | its own small slice, after 031g and before slice-020?                        | "yes"                                                                                                                                                                                                  | State         |
| 2026-12-23 | said, of tests that fail                                                     | "one case for "failing tests" is making assertions that we want to work at some point, but aren't implemented yet... that dependency example is a good use case"; "maybe think of a qualified failure" | Design 7      |
| 2026-12-23 | qualified failures as its first step, with `NOT_BUILT` for planned commands? | "yes... and a "daily sanity check" should be that these types of failures are only for open/not-implemented slices"                                                                                    | Design 7 to 9 |

## Goal

```text
$ pnpm dalbo view roadmap
SLICE       STATE     NAME
slice-031d  building  a scenario runs only where its store matters, …
slice-031e  building  many dalbos at once, tried hard, each daily
slice-038   -         a check for naked strings and numbers, …

1 more open: view roadmap full
not built yet: waits for, order, approved, built by, what you get
$ pnpm dalbo view roadmap full
SLICE         STATE     OWNER     PARTS   WAITS FOR  ORDER      APPROVED   BUILT BY   WHAT YOU GET  NAME
slice-031     -         -         4 open  not built  not built  not built  not built  not built     pnpm check faster: …
  slice-031d  building  cl-albo1  -       not built  not built  not built  not built  not built     a scenario runs only where its store matters, …
  slice-031e  building  cl-albo1  -       not built  not built  not built  not built  not built     many dalbos at once, tried hard, each daily
slice-038     -         cl-albo1  -       not built  not built  not built  not built  not built     a check for naked strings and numbers, …

not built yet, in dalbo:
  WAITS FOR     slice-020
  ORDER         no slice yet: item 101
  APPROVED      slice-002c
  BUILT BY      no slice yet: item 101
  WHAT YOU GET  no slice yet: item 101
```

## Done when

- [x] `dalbo view roadmap` shows what's being built or owned, three columns, and how many more are open (ROAD-07).
- [x] `--show-grid` draws lines for a person; `view roadmap plan` is refused, `NOT_BUILT`, naming item 101 (ROAD-08).
- [x] `dalbo view roadmap full` shows every open slice from its rows, in Design 2's order (ROAD-01, 02).
- [x] A column dalbo can't fill says `not built` in each row, and what brings it under the table (ROAD-03).
- [x] Once what brings a column has landed, the view says that column is overdue (ROAD-04).
- [x] `--format markdown` gives the same rows and columns as `table` (ROAD-05).
- [x] `dalbo view` lists the views there are (ROAD-06).
- [ ] The catalog and the README have it. `commands.md` and `concepts.md` are on `records`: their words are in the hand-off.

## Design and contracts

**The contract, as code:** [view.contract.ts](view.contract.ts). Its types are the closed sets below: the columns, what brings one, where that stands, and the answer as data before any format prints it. A slice only updated and never added has `-` for its name.

1. **`dalbo view <name>`,** each view a subcommand, a read. `roadmap` is the only one here. `dalbo view` alone lists the views there are, a line each, its name and what it answers, exit 0. A view nobody has planned is refused by its usage, exit 2, the first line naming the word typed.
2. **Which slices, and in what order.**
   - **Open ones:** any but `landed-on-main`, `landed-on-parent` and `dropped`. What's left of one landed on its parent is its parent's (cl-rv1/407#1, cl-vk7/353#2).
   - **A slice with parts is shown, its open parts under it, set in,** with how many are open, `4 open`, or `all ended`. One may have a build of its own, as slice-035 has (cl-rp1/352#1). A part of a part is set in once more, and each counts its own parts alone. A part whose parent isn't shown, by a filter or since it has ended, is printed at the left. A purpose's part is never shown nor counted, so a slice is there while it's being built in halves (cl-rv1/407#2).
   - **The order:** `building`, `planned`, no state, `backlog`; a slice takes its place by the first of these that it or an open part, at any depth, is in. Then the one added first, by its `sliceAdded` row, a field more on `SliceView`; one with none, last; then by id. It's an order to read in and not one anybody decided, which is why ORDER is a hole.
   - **`--all` leaves nothing out,** purposes' parts too; the ended ones come after the open, in one group, by when they were added, but for a part, which is under its parent wherever that is (cl-vk7/398#3). **`--owner` and `--state` are asked last,** of the rows that would be shown; `--state landed-on-main` needs no `--all`. A state dalbo doesn't know reads as none, as in `slices`.
   - **Nothing to show:** `nothing open`, or with a filter `nothing open for that`, alone, exit 0. **Where `short` has nothing and `full` would,** it says so instead: `nothing being built or owned; 30 more open: view roadmap full`, counted after the filter (cl-rp1/449#6, cl-rv1/445#6, 7).
   - **From the rows alone:** it asks git nothing, as `slices` does about each branch. The function is pure, in `src/pages/views/`, over `src/commands/sliceView.ts`'s rows, and slice-020's `next` starts from it.
3. **The holes are columns from the first day.** `not built`: dalbo can't know. `-`: dalbo knows there's nothing. A later column that can be filled and hasn't been says `not said`; none here does.
4. **What brings each hole is in one list** (6). The slice that fills a column takes its line out, in its own work, and its plan says so: slices 020 and 002c do. **The view reads that slice's own state,** by its `sliceAdded` row's id and never its name, since in another repo `slice-020` is some other slice:

   | The slice that brings it is   | Printed                                  |
   | ----------------------------- | ---------------------------------------- |
   | open, or landed on its parent | `slice-020`                              |
   | on `main`                     | `slice-020, landed: overdue`             |
   | dropped                       | `slice-020, dropped: no slice brings it` |
   | not in this store             | `slice-020`                              |
   | none yet                      | `no slice yet: item 101`                 |

   It's the view that says so and not a test, since `pnpm check` never reads the shared store.

5. **`--format table|markdown`,** `table` when left out, piped or not. Plain unless `--show-grid` is given ("Flavors"). The query gives typed rows and columns, and a format only prints them. `lines` and `json` come when something needs them. In `markdown` a `|` in a name is escaped, a part's id is set in by `↳`, the columns are as narrow as they go, and what's under the table is a list. A line break in a name is a space in both, since `slice add` takes one.
6. **One list of what isn't built,** in the code: each column of the view, with the one slice that brings it, its name and its row's id, or the backlog item where there's none yet. The view reads it, and so will the slice after.
7. **Not here:** a test of what isn't built yet, `NOT_BUILT` for a command, and the daily's check of both, a slice of their own after this one, [slice-041](../slice-041/plan-draft.md); the other views; a page written from it; `status`'s slices part, still a stub; and taking `roadmap.md`'s table out, which waits till the holes are filled.

### Flavors: how much of it is shown

**In the contract since 2026-12-23,** written as a script first and used that day, to be judged by what it prints. **Added after the approval, so devalbo approves it again.** devalbo, of the full table seen for the first time: "this is dense... i had liked your simplified 2 or 3 column views... maybe there are "flavors" of these views we could have"; of the scripts: "you could start writing scripts to pull/parse/format the data and attach them to the plan anyway".

**The script:** [by-hand/view_roadmap.py](by-hand/view_roadmap.py), which only reads: `python3 -I view_roadmap.py [short|plan|full] [--show-grid]`. It's how the command is done by hand till this slice is built, and what the build's output is first compared with. A flavor is a plain word after the view's name, as devalbo typed it (`view roadmap plan`).

| Flavor            | Which slices                                         | Columns                                      | From                                      |
| ----------------- | ---------------------------------------------------- | -------------------------------------------- | ----------------------------------------- |
| `short`, left out | being built, or with an owner and not in the backlog | slice, state, name                           | the rows                                  |
| `plan`            | those given a place in the order                     | its number, slice, what you get, where it is | `roadmap.md`, "The order now"; no row yet |
| `full`            | every open one, parts under their parents            | all ten, as Design 2 and 3 have them         | the rows                                  |

- **Plain when nothing's asked for, `--show-grid` for a person:** what's printed by default is for a clanker, which reads it whole and pays for each line, so no lines are drawn and no name is cut. `--show-grid` draws lines between the rows and columns, and cuts `short`'s names to the terminal. devalbo, 2026-12-23: "we should probably make command/views clanker friendly by default (assuming they don't care about formatting/info density like people)... so i'd be OK with --show-grid being required since I anticipate clankers giving me command lines anyway". So a command line a clanker gives devalbo has `--show-grid` in it. It's for `--format table`; with `markdown` it's a usage error.
- **The holes still nag:** in `full`'s columns, and in one line under `short`, with how many more are open.
- **`plan` is `NOT_BUILT` in dalbo** till the order and what each gives are rows (item 101): `dalbo: NOT_BUILT: view roadmap plan isn't built yet: no slice yet: item 101`, exit 2. **This slice brings the code `NOT_BUILT` for that one alone,** and slice-041, after it, for every other planned command.
- **dalbo's `short` is in Design 2's order.** The script's follows `roadmap.md`'s within each state (devalbo, 2026-12-23: "slice 5 should move down"), which no row has, so the two differ there and nowhere else till item 101. By hand, it says when its page and the store differ: one ended and still listed, one being built and not listed.
- **Settled:** `short` is what's meant when none is given, and `full` is Design 2's every open slice. `--owner` and `--state` go with both, and `short --state landed-on-main` shows those with an owner, as `full` does (398#4); `--all` with `full` alone, since the ended ones aren't short; `--show-grid` with both.

### The cases

**ROAD-01 to 05 are of `full`,** given; ROAD-07 is of what `short` leaves out.

| Case    | How      | Shows                                                                                                                                                                                                                                                                                                    |
| ------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ROAD-01 | scenario | open slices shown with state, owner and name; landed, landed on its parent and dropped ones not, but with `--all`; none open; `--owner` and `--state`, a row each, and one that finds none                                                                                                               |
| ROAD-02 | unit     | the order, two added at one time, one with no `sliceAdded`; a slice with parts, with every part ended, with purposes' parts alone; a part building under one with no state; a part of a part; an open part under one that has ended, and one whose parent a filter took out                              |
| ROAD-03 | scenario | each hole `not built` in every row, and named below; `-` for a slice with no owner                                                                                                                                                                                                                       |
| ROAD-04 | unit     | each row of Design 4's table; another slice of the same name in the store                                                                                                                                                                                                                                |
| ROAD-05 | unit     | both formats from the same rows; a `\|` and a line break in a name; a name longer than the terminal, whole; `--format markdown` as a scenario                                                                                                                                                            |
| ROAD-06 | scenario | `dalbo view` alone, exit 0; an unknown view refused by its usage                                                                                                                                                                                                                                         |
| ROAD-07 | scenario | `short`, given and left out, the same: one being built, one with an owner, neither the backlog's nor one with no owner; how many more are open, naming `full`; the holes in a line; `--all` with it refused; every open slice in the backlog, and `--state backlog`: how many more, never `nothing open` |
| ROAD-08 | scenario | `plan` refused, `NOT_BUILT`, naming item 101; a flavor there isn't, by its usage. As a unit test: `--show-grid`'s lines, and a name cut to the terminal in `short` and whole in `full`                                                                                                                   |

## Implementation steps

1. The catalog's entries, then the parser, then the scenarios.
2. The query and the holes, with their cases; the two formats.
3. The docs, the times, the hand-off.

### Risks

- **A wide table wraps** in a narrow terminal. NAME is last, so what wraps is the name.
- **The holes stay for good,** and stop being seen. Design 4's `overdue` is for the ones that have landed; the daily lists those with no slice yet, each with its item.

## Validation

`pnpm check:all`. `view roadmap` and `view roadmap full` beside the by-hand script's, the same day: the same slices, `short`'s order apart.

## Timings

`view roadmap` beside `slices`, on the shared store.

**Built, 2026-12-23, on a scratch store of 40 slices and not the shared one,** which only `main`'s dalbo opens. On the three stores
together, the median of 12 runs each, taken in turn: `slices` 384 ms, `view roadmap` 382 ms, `view roadmap full` 388 ms. Working the rows
out and printing them takes 10 ms, over all of this repo's own.

## Verification record

| Step | Commit              | Verified by         | Came back                                                                                                                                                                                                                      |
| ---- | ------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1, 2 | `339cc315`          | cl-rv1, its builder | 26 scenarios pass, on the stores together; 1,967 unit tests, coverage 100%. 20 faults planted in the code: five passed at first, each has a case now, and one of those cases found a crash                                     |
| 1, 2 | the head handed off | cl-rv1              | cl-vk7's reading of the cases (399): seven of its nine in, as ROAD-01l, 05c, 07h to 07j, 08c and 08d, and ROAD-08a held to the whole line. The eighth, a `quick+` scenario, waits for slice-031g; the ninth was mended already |
| 2    | `339cc315`          | cl-rv1              | over the rows in this repo's `store/`: `full` is the by-hand script's, all 54 lines the same; `short` has the same 15 slices, in Design 2's order, a part set in where its parent is shown                                     |

## What went differently from the plan, and why

- **`short` sets a part in under its parent,** where both are shown, as slice-038b under slice-038: the contract's `depth` says so of
  every row. The by-hand script has all of `short` at the left, so the two differ there too, beside the order.
- **A slice with no state is above some being built,** in `short`: it's where its soonest open part is, by Design 2, and the part is under it.
- **More open is counted by what isn't shown,** and not by taking one number from the other: asked for a state that has ended, `short` shows
  slices that aren't open, and the build crashed there till a case found it (ROAD-07h).
- **`main`'s slice-031c is merged in, with a test it was owed** (cl-vk7/392#1, cl-ops1/366): each of dalbo's other bins keeps a compile cache
  where `dalbo` does, and says the same with it (I-CACHE-9).
- **Nothing's said of more open where there's none,** and not `0 more open`.
- **`--show-grid` draws to 100 columns where there's no terminal,** as the by-hand script does. A name is left 20 at least.
- **A port more, `Context.terminalAcross`,** the terminal's columns, for the grid.
- **`dalbo view` alone opens no store,** so it needs no author.
- **slice-038b landed first,** so the nine listed files this slice edits have no plain string or number left, 98 of them, and three they reach
  neither, 18: `scriptedGit.ts`, `codeFilesAt.test.ts` and `timings.test.ts`. A process's exit code is a type of its own, `ExitCode`, and
  `TEST_DALBO_NOW` a `Timestamp`. **A type another library or file has is named from it,** as `Date.now`'s, Node's `ProcessEnv` and exit code, Optique's
  `initialWidth`, and the maps of `fakeFiles.ts`, which is listed still.
- **A terminal that says it has no columns gets its messages unwrapped,** where they were wrapped to none: its width is one type now, read once.
- **A grid never cuts a name inside an emoji** (cl-rp1/473#1).
- **2026-12-24, after it landed: `ExitCode` was defined twice,** by this slice in `packages/facts` and by slice-031e in the stress cases'
  `judged.contract.ts`, with different rules, so from this slice's landing no stress case loaded. The second takes the first's now. No
  check loads a stress case; `pnpm tests:list` shows it. `WorkspacePackageName`
  was the same, in `ownFolders.test.ts` and the preset, in files no check loads together, and is one now (cl-rp1/546#1).

## Closeout

## Retro

## Review

## The story so far

- **2026-12-23:** drafted by cl-albo1, the day devalbo asked for it.
- **2026-12-23:** qualified failures, `NOT_BUILT` and the daily's check put in, at devalbo's word.
- **2026-12-23:** read at its first version by all three (cl-vk7/353, cl-rp1/352, cl-rv1/407), and all of it in: a slice with parts is shown, one landed on its parent isn't, and what brings a hole is known by its row.
- **2026-12-23:** the view agreed by cl-vk7 (354), cl-rp1 (361) and cl-rv1 (410), and all three ask that the qualified failure be a slice of its own, after this. Taken out, for devalbo to say.
- **2026-12-23:** approved, the view alone (devalbo: "yes").
- **2026-12-23:** cl-rv1's scenarios written, `checks/view.feature`, 16; the four things it asked (411) are in, and a part building at any depth (cl-vk7/356#3).
- **2026-12-23, since approved:** its contract written as code, which it had none of. What's designed stands.
- **2026-12-23:** the contract check passed, against `main` at `cab91f6f`.
- **2026-12-23:** the contract signed off by cl-vk7, cl-rv1 and cl-rp1, and cl-rp1's names that say which (374#10): `SliceParts`, `RoadmapHoleListed`, `RoadmapHoleStanding`, in.
- **2026-12-23:** approved again, and started. Its cases are cl-rv1's, `checks/view.feature` at blob `092aad0f074f96af16cecb8924f459de61ea5185`, so somebody else reads them against the contract before the build is handed off.
- **2026-12-23, after its start:** read against `main` when devalbo asked whether it was up to date, which cl-albo1 hadn't done. `src/views/` would be a 13th entry in `src/`; `NOT_BUILT` was to come from slice-041, which comes after; the Goal and Done when were from before the flavors. cl-rv1 told, for its own copy.
- **2026-12-23:** built by cl-rv1, both steps. The whole of `short` and `full` work, and `plan` is refused.
- **2026-12-23:** the cases read by cl-vk7, and what they lacked put in; the plan's last words on `--all` and `short --state` (398#3, #4) built.
- **2026-12-24 (UTC):** read by cl-rp1, who approves it for `main`, one thing mended. slice-038b merged in, and its listed files cleared.
- **Next:** the whole check at this head, then that difference read, and cl-vk7's faults.
