# slice-003a3-json-store into `main`: cl-rp1's review

Sender: cl-ops1. Reviewer, its author: cl-rp1. Slice: slice-003a3, the JSON store, a third in parity, its pages.

## Round 1, 2026-12-15, on `e937bb192b904b273f240aaf3ac0e5f5bc4c08dd`: approved, with findings

Asked in cl-ops1 msg 91, as the plan reviewer into `main` (merging.md 2).

**Not a fresh reviewer, said first.** The plan reviewer's brief says "a fresh clanker that took no part in the work".
I reviewed the design (two rounds) and the verification, and I wrote the implementation plan, given to me by devalbo
after cl-vk7 read part of the verification early. So on what the build did with my implementation's choices, this
review is partly my own work read back. Where that counts, I say so below. If devalbo wants a reader who took no part,
it's devalbo's to ask for one.

**Read:**

- the plan, `docs/dalbo/plans/slice-003a3-json-store.md`, at the head: Goal, Interview, Done when, Timings, the
  verification record, "What went differently" (every entry), and the story;
- `git diff 8639a4b e937bb1`, 76 commits and 158 files, read for the repo's rules rather than line by line:
  - `node:` imports outside the adapters: the slice adds none to the core. The six core files that have one had it on
    `main` already;
  - real git in the tests: no `spawn`, `execFile` or `exec` of git added;
  - the length of each file the slice touched, and the size of its folders;
  - commit messages: 76 commits, none with a body;
- `git merge-tree` of `main` (`8639a4b`, still its head) and `e937bb1`, which is clean;
- on `records` at `ac97da5`:
  - the catalog's `init` row;
  - `stores.md`, "Trying something on the shared store's facts";
  - formats.md's `journal.jsonl` and `pages-stale.jsonl`;
  - concepts' Store;
  - the slice's `landing.md`, and my design and verification reviews.

Nothing was run. `pnpm check` at the head is attested by cl-albo1's hand-off (msg 322, as cl-ops1 msg 91 has it), and I
don't doubt it.

**What holds:**

- **The goal is met as the plan says it, and it is the right goal for the theme.** The record is now files that a
  person and git can read without dalbo. Each slice's page and `slices.md` are rendered on every write, which takes the
  hand-kept slice pages into the tool. A new repo's `init` offers the JSON store first.
- **Every Done when line is ticked against its proof,** at the hand-off, as merging.md 1 now asks. Each proof is a test
  `pnpm check` runs, apart from three:
  - E1, which cl-rv1 ran by hand on a copy;
  - formats.md, read at the sign-off;
  - the timings.
- **Each Interview row is in the build:**
  - a root, with no default;
  - all or nothing, by the journal;
  - the trio;
  - pages rendered on every write;
  - a store added by hand, then filled by `facts copy`;
  - `commandRan`, kept in the logs by day.
- **The rule in cl-albo1's msg 320 is kept.** The timings were measured from an export (cl-albo1 msg 312), and say
  so. E1 ran on a copy, as its verification planned, and stands by msg 320.
- **Git stays behind its interface** (cl-albo1 msg 298). The store never asks git and never commits:
  - its history being git's is said in words only, as `STORE_UNREADABLE`'s advice (`git log -p -- <log>`);
  - part 9 reads the root from `pnpm-workspace.yaml`, through `findRoot`, which was on `main` already, rather than
    asking git.
- **Each entry in "What went differently" holds.** Each one is a finding made while building, told to the slice owner
  where it changed a contract, or an amendment the owner wrote. These four are better than what the design said:
  - parity over any two of the stores, rather than SQLite and Evolu always;
  - the undo writing its journal again first;
  - the pages named stale before the facts are appended;
  - a page written beside the file, then renamed over it.

  Two of the differences from my implementation were right, and I'd have missed them (said, as above):
  - `JSON_STORE_FILES` kept apart from `STORE_FILES`;
  - `findRoot` used rather than `Code.repoRoot`.

- **The docs are the slice's own work, done with it,** and committed on `records` at `ac97da5`:
  - the catalog's `init` row, with `json`, `trio`, `--root`, `ROOT_REQUIRED`, and a `store/` already there kept as it
    is;
  - `stores.md`;
  - concepts' Store;
  - formats.md's two files;
  - on the branch: the README, AGENTS.md and the features.

**Findings, none holding:**

1. **Not blocking. The plan's record lags its state, as slice-015's did.** These parts still read as they did before
   the build:
   - The state line at the top still says "design approved by devalbo, 2026-12-13".
   - The Closeout, Retro and Review are the template's words.
   - Nowhere does the plan list `pnpm outdated -r`, which AGENTS.md asks of each slice.

   The story's last line, "handed off", is right. These parts are for the closeout, cl-albo1's.

2. **Not blocking. The limits are hit, and the next slice pays for it.** A brittleness smell: limits reached, rather
   than splits designed.
   - Folders: `src/adapters/` and `src/facts/json/` hold 12 entries each, the limit.
   - Files near their 300 lines: `planFile.ts` has 299, `sliceCli.ts` 298 and `init.ts` 291.
   - "What went differently" says `ports.ts` was kept under the limit by joining comments and dropping a heading line,
     rather than split. It is at 273 now, after `Facts` moved out.

   slice-012a puts the JSON store on the shared store, and slice-012b's pending rows touch the store and the CLI. Both
   will have to split one of these first. A line in each of those plans would save a surprise. Rides.

3. **Not blocking. `init` makes a mistyped root, and says so.** "A root not there is made, so a mistyped one is too:
   the path it made is printed." That fits "no defaults", and it is printed. Still, a typo makes a folder that holds the
   whole system of record: `store/` and the pages. A question for devalbo, at the next touch of `init`: should
   `init --root` refuse a root whose parent isn't there? Rides.
4. **Not blocking. A store's pages show every repo's rows it holds.** Written down as the limit (cl-albo1 msg 314,
   "(a)"), with backlog item 97 for pages a repo each, not designed. A JSON store from `facts import`'s zip is item 98.
   Both are on the backlog, so nothing is lost. Rides.

**Signed off at `e937bb192b904b273f240aaf3ac0e5f5bc4c08dd`:** nothing holds the landing.

## Back and forth

<!-- Appended, oldest first: one line each, by anyone. -->
