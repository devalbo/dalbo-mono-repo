# The backlog, in clusters

Every numbered backlog item, 1 to 250, placed once by two things: its **theme**, what it would make better, and its **area**, the code it mainly touches. 209 are open;
41 are closed (2026-12-23). By cl-albo1, 2026-12-22, for devalbo: "i think we should group some of these "nice to haves" into their own, bigger slices, maybe";
"create a doc of these clusterings"; "see if you can cluster all the backlog items in two dimensions, one where they fit a common "improvement theme" and
the other in terms of areas of code they touch". **Agreed 2026-12-22,** devalbo asked whether these groups and this order go in the [roadmap](roadmap.md): "use that doc".

This page groups the items and doesn't restate them: what each asks, in devalbo's words, is in [backlog-to-carry.md](backlog-to-carry.md) (95 to 250) and
`docs/requirements.md` on `main` (1 to 99). Each was placed from its title, and its text where the title didn't say; the area is a judgement, not
worked out from the code.

## The grid

How many open items sit where. **Down a column,** they answer one want. **Along a row,** they change the same code, so they're cheaper built together, and get in each
other's way built apart.

| Area                    | See where things stand | Right and safe | Faster | Less by hand | The process held | Cleaner code | Used anywhere | Find out first | All |
| ----------------------- | ---------------------- | -------------- | ------ | ------------ | ---------------- | ------------ | ------------- | -------------- | --- |
| Slice commands          | 16                     | 9              | 1      | 6            | 6                |              | 1             | 4              | 43  |
| Messages, asks, backlog | 16                     | 3              |        | 3            | 2                |              |               |                | 24  |
| Stores                  |                        | 19             | 2      |              |                  | 3            | 5             | 6              | 35  |
| Runs, blocks, secrets   | 4                      | 7              |        | 3            | 1                |              | 1             |                | 16  |
| Command catalog         |                        | 1              |        | 2            |                  | 1            | 3             |                | 7   |
| Pages and views         | 1                      |                | 1      | 2            | 1                | 1            | 4             | 2              | 12  |
| Setup, agents, config   |                        | 5              |        | 3            | 1                |              | 4             |                | 13  |
| Tests                   | 4                      | 5              | 7      |              |                  | 3            | 1             |                | 20  |
| Repo tooling            |                        | 1              | 2      |              | 8                | 12           |               | 1              | 24  |
| Docs and process        | 4                      |                |        | 4            | 3                | 1            | 3             |                | 15  |
| **All**                 | 45                     | 50             | 13     | 23           | 22               | 21           | 22            | 13             | 209 |

## What it shows

- **The slice commands are the busiest code, with 37 items:** seeing where slices stand (14), and their states and refusals being right (9). slice-002c takes a good part of both, since it works out where a slice is.
- **The stores come next, with 33,** 19 of them about being right and safe. slices 033, 036 and 031a closed five since this page was made, and found four more by reading (204, 205, 206, 214).
- **Tests have 21,** and most have a slice: slice-031's parts.
- **Cleaner code is nearly all repo tooling** (12 of 19), and slice-023 has the middle of it already.
- **Two themes are spread thin:** "used anywhere" and "less by hand" touch most areas a little, so they're better taken along with a slice in each area than made slices of their own.

## The slices this suggests

Each a parent slice, with one interview and one design, and small subslices that land on their own: the design's cost paid once, and no landing large. **Landed since this page was made:** slice-033 and slice-036, the stores' bugs; and slice-031a. The order of what's already designed is the [roadmap](roadmap.md)'s.

| Order     | Slice                                                                      | From the grid                                        | Items                                                                                                                                                                        | Needs first                                |
| --------- | -------------------------------------------------------------------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| now       | **Checks: sounder, then faster** (slice-031; 031b being built)             | tests: _faster_ and _right and safe_                 | in its parts: 184, 159, 164, 211; to place in one or leave: 118, 135, 190, 66, 169, 147, 128, 133, 168, 142, 215, 222, 225                                                   | 031b alone, then 031f                      |
| next      | **Approvals, hand-offs and findings** (slices 035, 002c, 003b, then 003c)  | slice commands and messages: _the process held_      | 208, 224, 176, 113, 226; and 209 once 035's entries are in                                                                                                                   | cl-vk7's feedback, then devalbo's approval |
| then      | **Slices: right, then easy to see** (new)                                  | slice commands: _see_ and _right and safe_           | the states slice-002c leaves: 130, 178, 180, 196, 191, 81, 57, 172; then what's unfinished: 156, 44, 104, 127, 41, 192, 173; then what each waits for: 36, 105, 117, 22, 101 | slice-002c, to see what it leaves          |
| to be set | **Code rules** (slice-023, approved)                                       | repo tooling: _cleaner_                              | 131; then 199, 197, 198; beside them 1, 89, 90, 91, 116, 134, 137, 138                                                                                                       | a quiet repo for 197 and 199               |
| to be set | **The backlog in dalbo** (slice-037, for 6 and the lists of 53, 60 and 62) | messages, asks, backlog: _see_                       | 63, 6, 53, 109, 60, 114, 62, 58, 223                                                                                                                                         | nothing: the finished items are closed     |
| to be set | **Blocks devalbo runs** (new)                                              | runs and blocks: _less by hand_ and _right and safe_ | 107, 119, 141, 212, 163, 48, 106, 94, 71                                                                                                                                     | nothing                                    |
| to be set | **Stores: clear when they fail, and recoverable** (new)                    | stores: _right and safe_                             | found by reading: 204, 205, 206, 214; the refusals: 129, 175, 136, 92, 12; then recovery: 14, 78, 5, 52, 181                                                                 | nothing; 206 is devalbo's to choose        |
| gaps      | **Who's who** (new)                                                        | setup, agents: _right and safe_                      | 115, 148, 183, 64, 80                                                                                                                                                        | nothing                                    |
| gaps      | **Polling, small ones**                                                    | messages, stores                                     | 187 (`dalbo monitor`), 220, 227                                                                                                                                              | nothing                                    |

What isn't in a row is a piece of dalbo with a slice of its own already (the pages, slice-026; the net, slice-034), a spike, or waits for a reason to build it.

## By theme

An item's area is where most of its work is; "also" names another it touches.

### See where things stand

**What gets better:** what's unfinished, waiting or asked, without reading a file kept by hand.

- **Slice commands:** `status` from the facts (22; also messages, asks, backlog), a slice's goal and definition of done (34), what a slice needs first (36), a slice renamed (41), one slice at a glance (44), named views (101; also messages, asks, backlog), printed for a clanker or a person, a setting (243), why a slice can't start (slice-020) (105), the critical path (117), a slice's title (127), every unfinished slice, `--open` (156), one slice covering another (173), a note set on its own (191), a slice's kind (192), a slice that lands in parts (196)
- **Messages, asks, backlog:** what changed in the slices an agent has a part in (231), a want that isn't a slice yet (6), skeins, what's left of `slik` (25), `status` names its store (8; also stores), observations (slice-006) (33), nits (53), names and concepts in waiting (58), a wish for a command (60; also command catalog), smells recorded (62), each person's and agent's asks (63), questions waiting on anyone (109), the people on a team (114; also setup, agents, config), what was owed before the migration (152), whom to poll next (209), a reminder with a date (223), kinds of message we keep writing by hand (242)
- **Runs, blocks, secrets:** `dalbo log` (4), `usage --repo` and `--by-hand` (61), `dalbo cmds` (71), a block's pass or fail in colour (163)
- **Pages and views:** a link to every noun (27)
- **Tests:** the tests listed by kind (79), a check's progress (190; also repo tooling), a file of each full run, read across (215), one report over every check (225)
- **Docs and process:** daily maintenance, what's watched (17), a guide page a command (19), the BBN notes (slice-004) (29), the kinds of doc tracked (151)

### Right and safe

**What gets better:** a true answer, a refusal that names the fix, nothing lost or leaked.

- **Slice commands:** a merged branch deleted early (57), an interim landing isn't a landing (81), `PLAN_INVALID` names its line (126), the state advised after a merge (130), an assign that changes nothing (172), `slice set`'s advice after a merge (178), a branch name cut at an apostrophe (179), `building` at a start (180), a merge into `main` not seen (slice-002c) (224)
- **Messages, asks, backlog:** `nobody` with another addressee (189), the poll hook on a busy machine (227), a draft a message names kept in git (230)
- **Stores:** a store restart (5), Node's SQLite warning (12), store snapshots (14), the facts kept in git (15), slices recovered from git (16; also slice commands), public and private (30), several stores shown equal (43), what's kept, and how long (52), a backup put back (78), ids from one factory (83; also slice commands), slice-003a2c's riders (92; also command catalog), `STORE_MISSING` names the store (129), `init`'s words when locked (136), `slices` from Evolu alone (175; also slice commands), Evolu opened by its path (181), a write into a store's old file at a migration (204), two writers of one Evolu database (205), a body that throws, the same in every store (206), the store judged again under the lock (214)
- **Runs, blocks, secrets:** command replay (11), slice-013a's riders (94), a secret from a file or stdin (111; also command catalog), a block stops when it fails (141), a home folder kept as `~` (145), the scan at a checkpoint (slice-025) (155), a block that stops when a condition isn't met (212)
- **Command catalog:** which options take a secret (112; also runs, blocks, secrets)
- **Setup, agents, config:** the session's clanker and the author (64), git never asked under test (99), an unknown agent refused (115), agents' names in the config (148), no agent signs as another (183)
- **Tests:** the rebuild's stops halt (133), known use cases as scenarios (147), a stopped test run leaves its dalbos running (222), a test of what's not built yet, run and seen to fail (236), a test reads only what its task names (244)

### Faster

**What gets better:** less waiting on checks and commands.

- **Slice commands:** `slices` under load (104)
- **Stores:** many operations, one opening (106), several polls at once, near the lock's limit (220)
- **Tests:** each check's times kept (118), `:memory:` SQLite in tests (128), timings files by path (135), a quick check (159; also repo tooling), scenarios by store set (164), shorter scenarios (slice-031) (184), what a small change after a hand-off runs (211)
- **Repo tooling:** a candidate's checks by what it touches (66; also tests), any level of check over any area (241)
- **Pages and views:** every page rendered beside a busy writer (217)

### Less by hand

**What gets better:** a step devalbo or a clanker does today, done by dalbo.

- **Slice commands:** several slices added at once (18), plans written where they live (40), a parent that only groups others (84), a land command that prints (slice-003c) (226)
- **Messages, asks, backlog:** what to gather before a round (110), `dalbo monitor` (187), a message's draft (193)
- **Runs, blocks, secrets:** git writes printed to run (48), blocks given through dalbo (107), one name for each kind of block (119; also command catalog)
- **Command catalog:** unbuilt commands counted (35), completion (51)
- **Pages and views:** stories from the facts (24; also slice commands), plans as facts (68; also slice commands)
- **Setup, agents, config:** the review process as skills (69), a fresh reader's review (75), a clanker's start command (80)
- **Docs and process:** the lifecycle drawn from its file (39; also slice commands), `dalbo daily` (45), the daily's sessions part (slice-018) (103), the dailies' moves from the facts (143)

### The process held

**What gets better:** reviews, approvals and hand-offs checked, not only asked for.

- **Slice commands:** the process audited (23), branch kinds (26), warnings on `slice set` (55), a design changed after approval (176; also messages, asks, backlog), a checklist in the store (233)
- **Messages, asks, backlog:** a hand-off received (113), messages in entries dalbo checks (slice-035) (208)
- **Runs, blocks, secrets:** a read of the other half flagged (167)
- **Pages and views:** an approval as a link (200; also slice commands)
- **Setup, agents, config:** code regions recorded (21)
- **Repo tooling:** `dalbo all`, the checks' verdict (7), a commit subject's kind (slice-009) (38), a merge with no body (153), each package's area and owner (232), naked strings and numbers refused (slice-038) (235), comments that switch a check off, listed (slice-040) (237), an approved list's row pointing at its approval (238), the contract check (240)
- **Docs and process:** reviewers drawn by lot (50), readers judging what they read (72)

### Cleaner code

**What gets better:** the design rules held, and what breaks them fixed.

- **Stores:** two fields to brand (137), `init.ts` split (138), contracts and internals packages apart (228)
- **Command catalog:** commands that answer the same question (182)
- **Tests:** the seeded loop once (142), an `Examples` table each (168), scenarios a newcomer could run by hand (216)
- **Pages and views:** `sliksPages`, the one feature flag, retired (239)
- **Repo tooling:** approved-list checks (slice-010) (1), bfg's codemods (2), formatting by content type (70), what nothing reaches (89), `v8 ignore` refused (90), `vitest` named where it runs (91), strings with no most (116), bfg's checks (slice-023) (131), the `mkdtemp` lint (134), layout fixed in bulk (197), every design rule a gate (198), `#src` imports (199)
- **Docs and process:** "subslice", never "part" (20)

### Used anywhere

**What gets better:** other repos, browsers, other views.

- **Slice commands:** no `node:*` in the core (86; also stores)
- **Stores:** versions, not migrations (32), the record's home (67; also docs and process), commands through the ports (74), a plain folder, no repo (96; also setup, agents, config), several repos (97; also setup, agents, config)
- **Runs, blocks, secrets:** the repo interface, levels of trust (93; also slice commands)
- **Command catalog:** a stub for each unbuilt command (82), a repo's own commands (146; also setup, agents, config), an MCP server in front (229; an idea)
- **Pages and views:** a web frontend, and operating dalbo from it (28; also stores, whose portability it tests), a VS Code plugin (slice-021) (108), templates by project (149; also setup, agents, config), routes of one router (slice-026) (158; also command catalog)
- **Setup, agents, config:** `dalbo init`, whole (42), dalbo published (144), one config (185), `init --store trio` presumes three stores (218)
- **Docs and process:** a changelog and tags (73; also repo tooling), an `llms.txt` (85), the principles shipped (188; also setup, agents, config)
- **Tests:** tags offered to quickpickle (213)

### Find out first

**What gets better:** a question to answer before anything is built.

- **Slice commands:** other trackers (slice-007) (47), Petri nets (slice-011) (65), other version control (slice-028) (162), a slice's life as a Petri net (slice-034) (207)
- **Stores:** linked data (slice-005) (31), a Datalog export (37), substores (95), a rules layer for views (102), content collections (150), the JSON store's files over a real VFS (234; a spike)
- **Pages and views:** Backstage (154), D2 for graphs (slice-032) (186)
- **Repo tooling:** full checks in turns (169)

## By area

| Area                    | The code                                                             | Its items, by theme                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Slice commands          | `src/commands/slice*`, `src/cli/`                                    | _see where things stand:_ 22, 34, 36, 41, 44, 101, 105, 117, 127, 156, 173, 191, 192, 196, 243, 247; _right and safe:_ 57, 81, 126, 130, 172, 178, 179, 180, 224; _faster:_ 104; _less by hand:_ 18, 40, 84, 226, 248, 249; _the process held:_ 23, 26, 55, 176, 233, 250; _used anywhere:_ 86; _find out first:_ 47, 65, 162, 207; _also touched by:_ 16, 24, 39, 68, 83, 93, 175, 200 |
| Messages, asks, backlog | `src/sliks/`, `src/poll/`; asks and backlog items have no code yet   | _see where things stand:_ 6, 8, 25, 33, 53, 58, 60, 62, 63, 109, 114, 152, 209, 223, 231, 242; _right and safe:_ 189, 227, 230; _less by hand:_ 110, 187, 193; _the process held:_ 113, 208; _also touched by:_ 22, 101, 176                                                                                                                                                            |
| Stores                  | `src/facts/`, `src/adapters/`, `src/commands/store/`                 | _right and safe:_ 5, 12, 14, 15, 16, 30, 43, 52, 78, 83, 92, 129, 136, 175, 181, 204, 205, 206, 214; _faster:_ 106, 220; _cleaner code:_ 137, 138, 228; _used anywhere:_ 32, 67, 74, 96, 97; _find out first:_ 31, 37, 95, 102, 150, 234; _also touched by:_ 8, 86                                                                                                                      |
| Runs, blocks, secrets   | `src/recording/`, `src/commands/cmd/`, `src/secrets/`                | _see where things stand:_ 4, 61, 71, 163; _right and safe:_ 11, 94, 111, 141, 145, 155, 212; _less by hand:_ 48, 107, 119; _the process held:_ 167; _used anywhere:_ 93; _also touched by:_ 112                                                                                                                                                                                         |
| Command catalog         | `src/catalog/`, the words and help in `src/cli/`                     | _right and safe:_ 112; _less by hand:_ 35, 51; _cleaner code:_ 182; _used anywhere:_ 82, 146, 229; _also touched by:_ 60, 92, 111, 119, 158                                                                                                                                                                                                                                             |
| Pages and views         | `src/pages/`; a web or editor view has no code yet                   | _see where things stand:_ 27; _faster:_ 217; _less by hand:_ 24, 68; _the process held:_ 200; _cleaner code:_ 239; _used anywhere:_ 28, 108, 149, 158; _find out first:_ 154, 186                                                                                                                                                                                                       |
| Setup, agents, config   | `init`, `src/workspace/`, `skills/`                                  | _right and safe:_ 64, 99, 115, 148, 183; _less by hand:_ 69, 75, 80; _the process held:_ 21; _used anywhere:_ 42, 144, 185, 218; _also touched by:_ 96, 97, 114, 146, 149, 188                                                                                                                                                                                                          |
| Tests                   | `tests/`, `docs/dalbo/features/`, `packages/vitest-preset`           | _see where things stand:_ 79, 190, 215, 225; _right and safe:_ 133, 147, 222, 236, 244; _faster:_ 118, 128, 135, 159, 164, 184, 211; _cleaner code:_ 142, 168, 216; _used anywhere:_ 213; _also touched by:_ 66                                                                                                                                                                         |
| Repo tooling            | the root's config, hooks, `packages/limits`, `packages/brands`, lint | _right and safe:_ 245; _faster:_ 66, 241; _the process held:_ 7, 38, 153, 232, 235, 237, 238, 240; _cleaner code:_ 1, 2, 70, 89, 90, 91, 116, 131, 134, 197, 198, 199; _find out first:_ 169; _also touched by:_ 73, 159, 190                                                                                                                                                           |
| Docs and process        | `docs/`, on `main` and `records`                                     | _see where things stand:_ 17, 19, 29, 151; _less by hand:_ 39, 45, 103, 143; _the process held:_ 50, 72, 246; _cleaner code:_ 20; _used anywhere:_ 73, 85, 188; _also touched by:_ 67                                                                                                                                                                                                   |

## Closed

- **Before 2026-12-23:** 56, 87, 100, 139, 140, 157, 161, 165, 170, 195.
- **2026-12-23** (devalbo: "i'd like to close the items that look finished but aren't closed"), each read against its own words and the code first:

| Items                               | By                              |
| ----------------------------------- | ------------------------------- |
| 3                                   | slice-002a2                     |
| 9                                   | slice-008                       |
| 10, 46, 49                          | slice-016a: the command catalog |
| 54, 77, 88, 132, 171, 177, 210, 219 | slice-031a                      |
| 201                                 | slice-031e                      |
| 202, 203                            | slice-033                       |
| 221                                 | slice-036                       |
| 13, 59                              | slice-012: `sliks tx`, `poll`   |
| 76                                  | slice-029, as 100 and 157       |
| 98, 160, 166                        | slice-012c                      |
| 120, 121, 122, 123, 125             | slice-022                       |
| 124                                 | slice-022 and slice-024         |
| 174                                 | slice-030                       |
| 194                                 | slice-012f                      |

- **Looked finished, and weren't whole:** 4, 25, 61 and 71, back in the grid. What's left of each is at the end of [backlog-to-carry.md](backlog-to-carry.md).

## Not placed

The backlog's wants with no number, in `docs/requirements.md` under "Found while drawing subslices", "Bringing back what slice-001 left in the archive", "From the archive's
store" and "Suggested, not decided". Each is placed, or given a number, in the tidy.
