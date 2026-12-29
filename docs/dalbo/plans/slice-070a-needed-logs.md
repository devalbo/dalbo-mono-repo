# slice-070a: a read of the JSON store reads only the logs it needs

Branch `slice-070a-needed-logs`. Decided by devalbo.

Affects: `packages/store-json`; three scenarios; the guide's concepts page

**State: approved with its contract, devalbo, 2026-12-29T13:54:19.823Z: "yes" (ask 257).** The second draft, by cl-albo1, 2026-12-29 (UTC), with its builder's five finds in it (cl-vk7/870). Read against `main` at `a3ebef87`, with its contract. slice-070a, `Xdgb_iCY`, a part of slice-070, whose [page](../slice-070/spike.md), by cl-vk7, it's from. What done means is agreed: devalbo, 2026-12-29T13:46:02.948Z, "yes", to this part alone going now, and to a damaged line stopping only the commands that need its log (cl-vk7's ask 20). Before slices 062e, 062f and 049. The spike's other three parts come after slice-049's breaking apart.

## Why this slice

The JSON store reads and checks all 46 MB of its logs whenever it's asked for a kind. `dalbo slices` asks four times, for rows that are all in the slices' logs, 0.25 MB. It takes 1.05 s, and some 65 ms more each day.

## Interview

- devalbo, 2026-12-29T13:23:09.636Z, to cl-ops1: "can we create a spike to investigate the dalbo slices performance issue - that should be addressed immediately?"
- devalbo, 2026-12-29T13:43:07.097Z, of the whole fix: "this should all be done as a slice right after the breaking apart that will happen in slice 49 - it should be a good test case to show the benefits of that refactor". Asked whether this one part may go now, since it's in the JSON store alone: 13:46:02.948Z, "yes".

## Goal

`dalbo slices` answers in about half a second, today and in a month.

## Done when

- [x] **`dalbo slices` takes 0.6 s at most, the middle one of seven,** on the shared store and a quiet computer, and no longer with ten times the messages. Half a second was agreed for the whole fix; this part alone took 495 to 524 ms, and the last 60 ms are in the parts put off (870#2). _Shown by:_ Timings, below: 531 ms on a copy of the shared store, and 449 ms with ten times the days' rows, the JSON store alone.
- [x] **A line that can't be read stops each command that needs its log, and no other.** Every write still finds it, wherever it is. _Shown by:_ `tests/unit/reading/unreadable.test.ts` in `packages/store-json`, each folder in turn; TROUBLE-20 to 22.
- [x] **A row in the wrong folder is found at the next write,** and refused as such a line is. _Shown by:_ the same tests, a row of another folder's in each.
- [x] **Every command prints what it printed before,** on a store with nothing wrong in it. _Shown by:_ 25 reading commands run before and after on a copy of the shared store, their output and exit compared: the same, but a minute that passed in `status`.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

Contract: [logsNeeded.contract.ts](logsNeeded.contract.ts).

1. **Each kind has one folder, and one function says which.** By a slice's rows having `sliceId`, eleven kinds are in `slices/`; three in `runs/`, five in `candidates/`, one in `agents/`, and sixteen in `days/`. `logOf` asks it as a row is written, and a read asks it for its kinds. **Counted on the shared store, 2026-12-29:** 103,258 rows, and none in another folder.
2. **What reads only its folders:** `list`, `readTogether` and `everyRowOf` of an open store. **`readTogether` does under the lock too,** where a write has landed at each of its looks, a stopped write's journal finished first: else a bad line it doesn't need would refuse it now and then, when others write (870#1). `readTogether` gives all its kinds' folders at each look, so its rows are still of one moment. `readTogetherOver`, in `dalbo-facts`, isn't changed: it's made for each call, with that call's kinds.
3. **What still reads every log:** a write; `addedSince`, a command's second look before it writes; the pages; and `everyRow`, for `facts copy` and an export. **`looksIn` is told which reading to use,** since `everyRow` and an open store both list by it, and an export would otherwise stop reading every log with nothing said (870#5). A journal's replay reads every log's ids unchecked, as today.
4. **In a folder it reads, every line is checked, of whatever kind,** as today. So a line is never passed over in a log that was read.
5. **A row in the wrong folder is a line that can't be read,** whichever way its log is read, as each line is checked (`checkedIn`), so the pages have it too (870#3). The reason names the very log, and what to do: `a sliceAdded belongs in store/slices/slice-070/slice.log.jsonl: move it there`, since what that refusal says next, to put the line back from git, isn't what it needs (870#4). It's needed because of 2: with only some folders read, a row in another would be missed with nothing said, where a store is the JSON store alone. A day's row in another day's log is let be, since no read goes by the day. **A later change that gives a kind another folder has to move its old rows,** in its migration, or every write is refused.
6. **What was read once is kept, by either reading** (slice-036). A log read for a kind isn't checked again by the write that follows, and one that's gone is forgotten by the next reading of its folder.
7. **What's seen to differ, on a damaged store alone:** `slices` answers where a day's log has a bad line, and doesn't say so. And a torn last line, which each command says and drops today, is said by those that read its log.
8. **The folder has 12 entries, its limit,** so `eachOnce.ts` goes in the new `reading/`.

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** the contract's folder and reading; three scenarios. **Reworks:** `logOf`, `readingAll`, `looksIn` and `readingsIn`. **Takes out:** nothing.
- **Only `packages/store-json/src` changes, and the scenarios.** No other package's code, no row, no migration, no dependency. A file that has to change outside them is told to cl-albo1 first.
- **Crosses:** slice-062d, in no file: its scenarios ask the store through its interface, and hold for both.
- **The guide's pages, and their words:** `docs/guide/concepts.md`, where a line that isn't a fact "refuses every read": "refuses every read that needs its log, and every write, `STORE_UNREADABLE`, never dropped". `packages/store-json`'s README, if it says which logs are read.

## Implementation steps

1. The one function, and `logOf` over it.
2. The two readings, and who uses which: `looksIn` given its reading, `everyRow` the whole one. `readingAll` keeps its name and form, as two of `dalbo`'s test files call it.
3. The row in the wrong folder; the scenarios; the docs.

## Validation

- **Every kind has its folder:** a test goes through all 36, writes one of each, and finds it where the function says. One added later with an optional `sliceId` fails it.
- **What's read, by the paths asked of the file operations in memory:** each of `list`, `readTogether` and `everyRowOf` opens its kinds' folders and nothing else; a write, a hold, the pages and `everyRow` open every one.
- **The same answers:** for each kind, over a store with all of them, what the two readings give is the same.
- **A bad line, and a row in the wrong folder,** in each folder in turn: a read of another folder's kinds passes, a read of its own refuses, and a write of any kind refuses with nothing written.
- **Settled under the lock:** a write at each of `readTogether`'s looks, and a bad line in another folder: it answers. With the bad line in its own, it refuses.
- **Two at once:** one dalbo writes a slice and a message together, again and again, while another reads both kinds together: it never sees one without the other. And a write killed once its journal is there: a read of either kind alone finds its row.
- **Scenarios,** in `trouble.feature`, on the JSON store alone and on all three: with "half a row" in a day's log, `slices` lists the slices; `owed` is refused, naming the log and line; and `slice add` is refused, and adds nothing.
- **Done by hand, on a copy of the shared store:** `slices` seven times before and after, turn about; then with the day logs copied nine times more under other days, by a script that gives each row a new id. What each command of the catalog that only reads prints, before and after, is the same.
- `pnpm check`.

## Timings

`slices` and `inbox --unread`, the middle one of seven, before and after. `inbox` isn't asked to be faster here, and may be no slower.

## Verification record

| Step   | Commit                                                                                           | Verified by                                                                                                                              | Came back |
| ------ | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| 1 to 3 | `6a7b533a8849ee15c6c21b5258ca8b75dacbf2aa`, mended to `a7ae77eff06c7bdaf806c158707507b7a29afdb1` | cl-vk7: `packages/store-json`'s unit tests; 16 faults planted, 15 caught, the other changing nothing (no folder's name begins another's) |           |

**Timings,** 2026-12-29, `main` at `a3ebef87` and this branch turn about, on a copy of the shared store (43 MB of days), the output the same each time:

| Command                                             | Before   | After    |                  |
| --------------------------------------------------- | -------- | -------- | ---------------- |
| `slices`, middle of seven                           | 1,111 ms | 531 ms   | load 16, falling |
| `inbox --unread`, middle of seven                   | 1,882 ms | 1,517 ms | load 12          |
| `slices`, the JSON store alone, middle of three     | 1,073 ms | 466 ms   | load 19          |
| the same, with nine more of each day's log (433 MB) | 6,865 ms | 449 ms   | load 18          |

## What went differently from the plan, and why

- **Two more of `dalbo`'s test files changed,** where the plan has `packages/store-json/src` and the scenarios: `judgedChoice.test.ts` broke the agents' log and expected `slices` to refuse, so it breaks a slice's now; and `logSpoiledSteps.ts` has the new scenarios' steps.
- **`readingAll` moved** to `src/reading/logsRead.ts`, its name and form kept and still the package's: `jsonRead.ts` was over its lines.
- **A kind can't leave its slice out by its type already:** `FactSchema` refuses an optional field. The test says it all the same.
- **A secret after a long dash,** in commits of its own (`e4c7bc28b099c252d4ef9a4d6f84d8e503bbdf1e`, `a51d313a1d196bd9b3dc64dbb97e75621084f908`, `4b79a59d4d69f758e48a243e57c41e69d0adef5f`): backlog item 394. It's handed off by itself at the last of them, by cl-ops1/1361, and is no part of this plan.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-29 (UTC):** cl-vk7's spike; what done means agreed; this draft.
- **2026-12-29, the second draft:** cl-vk7's five. The first is `reviews/design/plan-first.md`.
- **Approved,** with its contract and the 0.6 s: devalbo, 2026-12-29T13:54:19.823Z: "yes".
- **Built,** 2026-12-29, by cl-vk7, by devalbo's go of 2026-12-29T14:05:47.376Z: "yes".
- **Next:** its review, by cl-rv1 or cl-rp1, as cl-ops1 says.
