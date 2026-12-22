# The backlog, in clusters

Every numbered backlog item, 1 to 200, placed once by two things: its **theme**, what it would make better, and its **area**, the code it mainly touches. 169 are open;
31 are finished, or look so. By cl-albo1, 2026-12-22, for devalbo: "i think we should group some of these "nice to haves" into their own, bigger slices, maybe";
"create a doc of these clusterings"; "see if you can cluster all the backlog items in two dimensions, one where they fit a common "improvement theme" and
the other in terms of areas of code they touch". **Agreed 2026-12-22,** devalbo asked whether these groups and this order go in the [roadmap](roadmap.md): "use that doc".

This page groups the items and doesn't restate them: what each asks, in devalbo's words, is in [backlog-to-carry.md](backlog-to-carry.md) (95 to 200) and
`docs/requirements.md` on `main` (1 to 99). Each was placed from its title, and its text where the title didn't say; the area is a judgement, not
worked out from the code.

## The grid

How many open items sit where. **Down a column,** they answer one want. **Along a row,** they change the same code, so they're cheaper built together, and get in each
other's way built apart.

| Area                    | See where things stand | Right and safe | Faster | Less by hand | The process held | Cleaner code | Used anywhere | Find out first | All |
| ----------------------- | ---------------------- | -------------- | ------ | ------------ | ---------------- | ------------ | ------------- | -------------- | --- |
| Slice commands          | 14                     | 8              | 1      | 3            | 4                |              | 1             | 3              | 34  |
| Messages, asks, backlog | 11                     | 1              |        | 3            | 1                |              |               |                | 16  |
| Stores                  |                        | 17             | 1      |              |                  | 2            | 5             | 5              | 30  |
| Runs, blocks, secrets   | 1                      | 6              |        | 3            | 1                |              | 1             |                | 12  |
| Command catalog         |                        | 1              |        | 2            |                  | 1            | 2             |                | 6   |
| Pages and views         | 1                      |                |        | 2            | 1                |              | 4             | 2              | 10  |
| Setup, agents, config   |                        | 5              |        | 3            | 1                |              | 3             |                | 12  |
| Tests                   | 2                      | 7              | 7      |              |                  | 2            |               |                | 18  |
| Repo tooling            |                        |                | 1      |              | 3                | 12           |               | 1              | 17  |
| Docs and process        | 4                      |                |        | 4            | 2                | 1            | 3             |                | 14  |
| **All**                 | 33                     | 45             | 10     | 20           | 13               | 18           | 19            | 11             | 169 |

## What it shows

- **The slice commands are the busiest code, with 34 items,** and most of them are two wants that belong together: seeing where slices stand (14), and their states and
  refusals being right (8). A list of what's unfinished is no use while its states are wrong.
- **The stores come next, with 30,** 17 of them about being right and safe. slice-033 is in this code now and may settle some (54, 77, 136).
- **Cleaner code is nearly all repo tooling** (12 of 18), and slice-023 has the middle of it already.
- **Faster is mostly tests** (7 of 10), and tests have as many items about being right (7): one area, two wants, one slice.
- **Two themes are spread thin:** "used anywhere" and "less by hand" touch most areas a little, so they're better taken along with a slice in each area than made slices of their own.

## The slices this suggests

Each a parent slice, with one interview and one design, and small subslices that land on their own: the design's cost paid once, and no landing large.

| Order | Slice                                                   | From the grid                                        | Items                                                                                                                                                            | Needs first                                          |
| ----- | ------------------------------------------------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| now   | slice-033, the two store bugs                           | stores                                               | started                                                                                                                                                          |                                                      |
| 1     | **Checks: faster, then sounder** (slice-031, widened)   | tests: _faster_ and _right and safe_                 | first 184, 159, 164, 123, 118, 135, 190, 66, 169; then 177, 171, 147, 122, 128, 132, 133, 88, 168, 142                                                           | a quiet machine to measure on                        |
| 2     | **Slices: right, then easy to see** (new)               | slice commands: _see_ and _right and safe_           | first the states: 130, 178, 180, 196, 191, 81, 57, 172; then what's unfinished: 156, 44, 104, 127, 41, 192, 173; then what each waits for: 36, 105, 117, 22, 101 | nothing; devalbo's answer on 196 (cl-albo1's ask 23) |
| 3     | **Code rules** (slice-023, approved)                    | repo tooling: _cleaner_                              | 131; then 199, 197, 198; beside them 1, 89, 90, 91, 116, 134, 137, 138                                                                                           | a quiet repo for 197 and 199                         |
| 4     | **The backlog in dalbo** (new)                          | messages, asks, backlog: _see_                       | 63, 6, 53, 109, 60, 114, 62, 58                                                                                                                                  | the finished items closed                            |
| 5     | **Blocks devalbo runs** (new)                           | runs and blocks: _less by hand_ and _right and safe_ | 107, 119, 141, 163, 48, 106, 94                                                                                                                                  | slice-033, for 106                                   |
| 6     | **Stores: clear when they fail, and recoverable** (new) | stores: _right and safe_                             | the refusals: 129, 175, 77, 54, 136, 92, 12; then recovery: 14, 78, 5, 52, 181                                                                                   | slice-033                                            |
| gaps  | **Who's who** (new)                                     | setup, agents: _right and safe_                      | 115, 148, 183, 64, 80                                                                                                                                            | nothing                                              |
| gaps  | `poll --wait`, alone                                    | messages: _less by hand_                             | 187                                                                                                                                                              | slice-033                                            |

What isn't in a row is a piece of dalbo with a slice of its own already (approvals and reviews, slice-002c and slice-003; the pages, slice-026), a spike, or waits for a reason to build it.

## By theme

An item's area is where most of its work is; "also" names another it touches.

### See where things stand

**What gets better:** what's unfinished, waiting or asked, without reading a file kept by hand.

- **Slice commands:** `status` from the facts (22; also messages, asks, backlog), a slice's goal and definition of done (34), what a slice needs first (36), a slice renamed (41), one slice at a glance (44), named views (101; also messages, asks, backlog), why a slice can't start (slice-020) (105), the critical path (117), a slice's title (127), every unfinished slice, `--open` (156), one slice covering another (173), a note set on its own (191), a slice's kind (192), a slice that lands in parts (196)
- **Messages, asks, backlog:** a want that isn't a slice yet (6), `status` names its store (8; also stores), observations (slice-006) (33), nits (53), names and concepts in waiting (58), a wish for a command (60; also command catalog), smells recorded (62), each person's and agent's asks (63), questions waiting on anyone (109), the people on a team (114; also setup, agents, config), what was owed before the migration (152)
- **Runs, blocks, secrets:** a block's pass or fail in colour (163)
- **Pages and views:** a link to every noun (27)
- **Tests:** the tests listed by kind (79), a check's progress (190; also repo tooling)
- **Docs and process:** daily maintenance, what's watched (17), a guide page a command (19), the BBN notes (slice-004) (29), the kinds of doc tracked (151)

### Right and safe

**What gets better:** a true answer, a refusal that names the fix, nothing lost or leaked.

- **Slice commands:** a merged branch deleted early (57), an interim landing isn't a landing (81), `PLAN_INVALID` names its line (126), the state advised after a merge (130), an assign that changes nothing (172), `slice set`'s advice after a merge (178), a branch name cut at an apostrophe (179), `building` at a start (180)
- **Messages, asks, backlog:** `nobody` with another addressee (189)
- **Stores:** a store restart (5), Node's SQLite warning (12), store snapshots (14), the facts kept in git (15), slices recovered from git (16; also slice commands), public and private (30), several stores shown equal (43), what's kept, and how long (52), a store that can't be written (54), a read-only store refused (77), a backup put back (78), ids from one factory (83; also slice commands), slice-003a2c's riders (92; also command catalog), `STORE_MISSING` names the store (129), `init`'s words when locked (136), `slices` from Evolu alone (175; also slice commands), Evolu opened by its path (181)
- **Runs, blocks, secrets:** command replay (11), slice-013a's riders (94), a secret from a file or stdin (111; also command catalog), a block stops when it fails (141), a home folder kept as `~` (145), the scan at a checkpoint (slice-025) (155)
- **Command catalog:** which options take a secret (112; also runs, blocks, secrets)
- **Setup, agents, config:** the session's clanker and the author (64), git never asked under test (99), an unknown agent refused (115), agents' names in the config (148), no agent signs as another (183)
- **Tests:** V9's flake (88), property tests in the dailies (122), temp folders cleaned (132), the rebuild's stops halt (133), known use cases as scenarios (147), what only `@e2e` holds (171), `@fails` names its reason (177)

### Faster

**What gets better:** less waiting on checks and commands.

- **Slice commands:** `slices` under load (104)
- **Stores:** many operations, one opening (106)
- **Tests:** each check's times kept (118), test files run together (123), `:memory:` SQLite in tests (128), timings files by path (135), a quick check (159; also repo tooling), scenarios by store set (164), shorter scenarios (slice-031) (184)
- **Repo tooling:** a candidate's checks by what it touches (66; also tests)

### Less by hand

**What gets better:** a step devalbo or a clanker does today, done by dalbo.

- **Slice commands:** several slices added at once (18), plans written where they live (40), a parent that only groups others (84)
- **Messages, asks, backlog:** what to gather before a round (110), `poll --wait` (187), a message's draft (193)
- **Runs, blocks, secrets:** git writes printed to run (48), blocks given through dalbo (107), one name for each kind of block (119; also command catalog)
- **Command catalog:** unbuilt commands counted (35), completion (51)
- **Pages and views:** stories from the facts (24; also slice commands), plans as facts (68; also slice commands)
- **Setup, agents, config:** the review process as skills (69), a fresh reader's review (75), a clanker's start command (80)
- **Docs and process:** the lifecycle drawn from its file (39; also slice commands), `dalbo daily` (45), the daily's sessions part (slice-018) (103), the dailies' moves from the facts (143)

### The process held

**What gets better:** reviews, approvals and hand-offs checked, not only asked for.

- **Slice commands:** the process audited (23), branch kinds (26), warnings on `slice set` (55), a design changed after approval (176; also messages, asks, backlog)
- **Messages, asks, backlog:** a hand-off received (113)
- **Runs, blocks, secrets:** a read of the other half flagged (167)
- **Pages and views:** an approval as a link (200; also slice commands)
- **Setup, agents, config:** code regions recorded (21)
- **Repo tooling:** `dalbo all`, the checks' verdict (7), a commit subject's kind (slice-009) (38), a merge with no body (153)
- **Docs and process:** reviewers drawn by lot (50), readers judging what they read (72)

### Cleaner code

**What gets better:** the design rules held, and what breaks them fixed.

- **Stores:** two fields to brand (137), `init.ts` split (138)
- **Command catalog:** commands that answer the same question (182)
- **Tests:** the seeded loop once (142), an `Examples` table each (168)
- **Repo tooling:** approved-list checks (slice-010) (1), bfg's codemods (2), formatting by content type (70), what nothing reaches (89), `v8 ignore` refused (90), `vitest` named where it runs (91), strings with no most (116), bfg's checks (slice-023) (131), the `mkdtemp` lint (134), layout fixed in bulk (197), every design rule a gate (198), `#src` imports (199)
- **Docs and process:** "subslice", never "part" (20)

### Used anywhere

**What gets better:** other repos, browsers, other views.

- **Slice commands:** no `node:*` in the core (86; also stores)
- **Stores:** versions, not migrations (32), the record's home (67; also docs and process), commands through the ports (74), a plain folder, no repo (96; also setup, agents, config), several repos (97; also setup, agents, config)
- **Runs, blocks, secrets:** the repo interface, levels of trust (93; also slice commands)
- **Command catalog:** a stub for each unbuilt command (82), a repo's own commands (146; also setup, agents, config)
- **Pages and views:** a web frontend (28), a VS Code plugin (slice-021) (108), templates by project (149; also setup, agents, config), routes of one router (slice-026) (158; also command catalog)
- **Setup, agents, config:** `dalbo init`, whole (42), dalbo published (144), one config (185)
- **Docs and process:** a changelog and tags (73; also repo tooling), an `llms.txt` (85), the principles shipped (188; also setup, agents, config)

### Find out first

**What gets better:** a question to answer before anything is built.

- **Slice commands:** other trackers (slice-007) (47), Petri nets (slice-011) (65), other version control (slice-028) (162)
- **Stores:** linked data (slice-005) (31), a Datalog export (37), substores (95), a rules layer for views (102), content collections (150)
- **Pages and views:** Backstage (154), D2 for graphs (slice-032) (186)
- **Repo tooling:** full checks in turns (169)

## By area

| Area                    | The code                                                             | Its items, by theme                                                                                                                                                                                                                                                                                                                        |
| ----------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Slice commands          | `src/commands/slice*`, `src/cli/`                                    | _see where things stand:_ 22, 34, 36, 41, 44, 101, 105, 117, 127, 156, 173, 191, 192, 196; _right and safe:_ 57, 81, 126, 130, 172, 178, 179, 180; _faster:_ 104; _less by hand:_ 18, 40, 84; _the process held:_ 23, 26, 55, 176; _used anywhere:_ 86; _find out first:_ 47, 65, 162; _also touched by:_ 16, 24, 39, 68, 83, 93, 175, 200 |
| Messages, asks, backlog | `src/sliks/`, `src/poll/`; asks and backlog items have no code yet   | _see where things stand:_ 6, 8, 33, 53, 58, 60, 62, 63, 109, 114, 152; _right and safe:_ 189; _less by hand:_ 110, 187, 193; _the process held:_ 113; _also touched by:_ 22, 101, 176                                                                                                                                                      |
| Stores                  | `src/facts/`, `src/adapters/`, `src/commands/store/`                 | _right and safe:_ 5, 12, 14, 15, 16, 30, 43, 52, 54, 77, 78, 83, 92, 129, 136, 175, 181; _faster:_ 106; _cleaner code:_ 137, 138; _used anywhere:_ 32, 67, 74, 96, 97; _find out first:_ 31, 37, 95, 102, 150; _also touched by:_ 8, 86                                                                                                    |
| Runs, blocks, secrets   | `src/recording/`, `src/commands/cmd/`, `src/secrets/`                | _see where things stand:_ 163; _right and safe:_ 11, 94, 111, 141, 145, 155; _less by hand:_ 48, 107, 119; _the process held:_ 167; _used anywhere:_ 93; _also touched by:_ 112                                                                                                                                                            |
| Command catalog         | `src/catalog/`, the words and help in `src/cli/`                     | _right and safe:_ 112; _less by hand:_ 35, 51; _cleaner code:_ 182; _used anywhere:_ 82, 146; _also touched by:_ 60, 92, 111, 119, 158                                                                                                                                                                                                     |
| Pages and views         | `src/pages/`; a web or editor view has no code yet                   | _see where things stand:_ 27; _less by hand:_ 24, 68; _the process held:_ 200; _used anywhere:_ 28, 108, 149, 158; _find out first:_ 154, 186                                                                                                                                                                                              |
| Setup, agents, config   | `init`, `src/workspace/`, `skills/`                                  | _right and safe:_ 64, 99, 115, 148, 183; _less by hand:_ 69, 75, 80; _the process held:_ 21; _used anywhere:_ 42, 144, 185; _also touched by:_ 96, 97, 114, 146, 149, 188                                                                                                                                                                  |
| Tests                   | `tests/`, `docs/dalbo/features/`, `packages/vitest-preset`           | _see where things stand:_ 79, 190; _right and safe:_ 88, 122, 132, 133, 147, 171, 177; _faster:_ 118, 123, 128, 135, 159, 164, 184; _cleaner code:_ 142, 168; _also touched by:_ 66                                                                                                                                                        |
| Repo tooling            | the root's config, hooks, `packages/limits`, `packages/brands`, lint | _faster:_ 66; _the process held:_ 7, 38, 153; _cleaner code:_ 1, 2, 70, 89, 90, 91, 116, 131, 134, 197, 198, 199; _find out first:_ 169; _also touched by:_ 73, 159, 190                                                                                                                                                                   |
| Docs and process        | `docs/`, on `main` and `records`                                     | _see where things stand:_ 17, 19, 29, 151; _less by hand:_ 39, 45, 103, 143; _the process held:_ 50, 72; _cleaner code:_ 20; _used anywhere:_ 73, 85, 188; _also touched by:_ 67                                                                                                                                                           |

## Finished, or it looks so

- **Closed in the backlog already:** 56, 87, 100, 139, 140, 157, 161, 165, 170, 195.
- **Look finished, not closed:** each is what a landed slice was for, or a command dalbo has now. They're not each checked against their own words; that's the first step of
  the tidy, and one that isn't whole comes back into the grid.

| Items              | By                              |
| ------------------ | ------------------------------- |
| 3                  | slice-002a2                     |
| 9                  | slice-008                       |
| 4, 61, 71          | slice-013a: `usage`, `cmd`      |
| 10, 46, 49         | slice-016a: the command catalog |
| 13, 25, 59         | slice-012: `sliks tx`, `poll`   |
| 76                 | slice-029, as 100 and 157       |
| 98, 160, 166       | slice-012c                      |
| 120, 121, 124, 125 | slice-022 and slice-024         |
| 174                | slice-030                       |
| 194                | slice-012f                      |

## Not placed

The backlog's wants with no number, in `docs/requirements.md` under "Found while drawing subslices", "Bringing back what slice-001 left in the archive", "From the archive's
store" and "Suggested, not decided". Each is placed, or given a number, in the tidy.
