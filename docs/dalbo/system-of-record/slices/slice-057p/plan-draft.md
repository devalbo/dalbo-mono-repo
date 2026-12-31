# slice-057p: the lint's finds in store-sqlite, brands, store-evolu and limits are cleared

Branch `slice-057p-lint-finds-four-packages`. Decided by devalbo.

Affects: `packages/store-sqlite`, `packages/brands`, `packages/store-evolu` and `packages/limits`, their source and tests; `packages/codemods`, one command more; the test files of every package that command changes; `lint-counts.approved.json`

**State: approved by devalbo,** 2026-12-31T03:42:44.136Z, "yes, except for why not give builder chance to clean up the throws on their own?"; the throws are the builder's since then. By cl-albo1, 2026-12-31 (UTC). slice-057p, `iRf4KAGx`, a subslice of slice-057. Counted on slice-057o's branch at `fbf24691055fa7bf8ac630dd78c8ff870fa5f651`. For the next candidate: it starts once slice-057o is on `main`.

**Design 6 and its box, the names that nothing uses, were added and approved after it:** devalbo, 2026-12-31T14:42:20.545Z, "yes" (ask 346). The plan as first approved is [here](reviews/approved/plan.2026-12-31.md).

## Why this slice

At 0, a package can't quietly gain a find. After slices 057n and 057o, these four are the next smallest.

## Interview

- devalbo, 2026-12-31T03:32:01.708Z, "yes", to cl-ops1: "Should I ask cl-albo1 to plan a slice for the next candidate that takes those four packages to 0, starting with that rule?"
- devalbo, 2026-12-31T03:26:17.503Z, "1 - no", to cl-ops1: "Can the six throws in `version-control-git` stay for now, with a slice of their own later?"
- devalbo, 2026-12-30T22:04Z: "do you need to plan all these fixes or should you let the implementer make some of the decisions?"
- devalbo, 2026-12-31T03:42:44.136Z, of the ten throws this plan had staying: "yes, except for why not give builder chance to clean up the throws on their own?"

## Goal

These four packages have nothing the lint's design rules flag, and no package's test goes round its own entry.

## Done when

- [ ] **`boundaries/entry-exported-in-tests` is at none in every package,** its nine rows gone and the rule named in `atNone.ts`, so a new one is an error.
- [ ] **`lint-counts.approved.json` has no other row for the four,** or one that devalbo has said may stay, with their words and why.
- [ ] Each one that went is really gone: none is hidden by a comment that isn't true, a file moved to where a rule doesn't look, or a rule that lets more by without devalbo's word.
- [ ] **A store's write that fails is undone as surely as before,** in each store by itself and in the three together, and whoever asked can't miss that it failed.
- [ ] **Of what the daily of 2026-12-31 found that nothing uses, the seven names of Design 6 are gone,** and nothing anybody runs has changed.
- [ ] What the packages do is as it was: every test there was is there and passes, but where the hand-off says why one changed. No count of any other list has risen.

## Design and contracts

### The subslices

This is one.

### What it rests on

Nothing outside our own code.

### The design

What's found, without the four of `require-hook`, which go in slice-057o:

| The rule                     | `store-sqlite` | `brands` | `store-evolu` | `limits` | Who decides how     |
| ---------------------------- | -------------- | -------- | ------------- | -------- | ------------------- |
| `entry-exported-in-tests`    | 18             | 19       | 35            | 29       | Design 1, a command |
| `no-throw`                   | 6              | 7        | 5             | 4        | Designs 2 and 3     |
| Everything else, eight rules | 6              | 7        | 0             | 10       | the builder         |

1. **One command clears the first rule, in all nine packages it's found in, 483 finds.** A test that imports by file a name its package's entry publishes gets it by the package's name: `#src/brand.ts` becomes `dalbo-brands`.
   - **Why all nine and not four:** it's the same command, and slices 057b to 057m each left this rule to be done over the whole repo at once. Done for four, the other five wait for a second run and a second round of conflicts.
   - It's a codemod, `packages/codemods`', beside the ones there, and asks the rule itself what an entry publishes, so the two can't disagree. Its commit has nothing in it done by hand.
   - **To be tried first, on one package:** a test that swaps a module for a fake by its file, `vi.mock`, may stop catching it; and a test now loads the whole entry, where it loaded one file. What can't be changed is listed, and is a question for devalbo.
2. **All 22 throws are the builder's to clear, and how.** Twelve look simple:
   - **`limits`, 4:** all in `filedList.ts`, which refuses a list that's written wrong. It gives back what's wrong, and the two checks that ask it print that and end as they do today.
   - **`brands`, 7:** `words.ts` has four, where words aren't the ones expected, and the schema that reads them can refuse. A brand named wrongly, or defined twice, is a mistake in our own code: `can't happen` may be true of both. `notBuilt` throws on purpose, as a contract's stub: if no true form is found, it's a question for devalbo.
   - **`store-evolu`, 1:** `madeWhole.ts` throws on what it was given, and only its form is wrong.
3. **The other ten are the stores' own errors,** six in `store-sqlite` and four in `store-evolu`: `StoreListDiffersError`, `StoreUnwritableError`, `StoreWriteError`, `StoreLocked`, `CommitFailed`, `VersionOneRowsHeldError`, `RelaySyncSlowError`, `StoreUnreadableError`, and a row too big for Evolu. What to know before starting on them:
   - **A write is undone today because something was thrown:** SQLite's transaction rolls back on it, and the combined store undoes the JSON store's part. A failure given back has to undo it too.
   - **`store-combined` and dalbo tell what happened by the errors' classes,** so whoever reads one changes with it.
   - **One at a time, each a commit of its own,** the simplest first, so what's done can be kept if a later one isn't.
   - **Where one needs `store-interface`'s contract to mean something else, that's a question for devalbo,** by Design 4, with the way the builder would take. The work goes on with the rest. What's still there at the end is devalbo's to let stay, and goes to item 448.
4. **What isn't the builder's:** a find that stays, a rule or its options changed, and a contract that comes to mean something else. Each is a question for devalbo; they're written down while the work goes on, and go to cl-ops1 together.
5. **The hand-off says, for each rule, what was done and why it isn't hiding.**

6. **Seven names that nothing uses are taken out,** by the daily of 2026-12-31 (cl-ops1/1728), looked for on `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`:
   - **Four are given by their package's entry to nobody,** and stay in the file that uses them: `ReadAt` of `brands`, `EverHeldAsked` and `TreeAt` of `version-control`, and `MadeWhole` of `store-interface`. Only the entry's line goes.
   - **`RowFound`, a type in dalbo's `migrateKept.contract.ts`,** which only a comment in `migrateKept.ts` names. Its schema stays, and the comment names that.
   - **`leftOf` in dalbo's `stoppedBackup.ts`, and `goneOf`, which only it uses,** with the two tests of `leftOf`. slice-062h's `toHold.ts` works out what's left now. **Before the tests go, what they hold is looked for in `toHold.ts`' own:** a row that's written again isn't taken away, and a label that isn't `migrated` is still written. Where one isn't held there, it's moved and not taken out.
   - **Two stay:** `storeWordSchema`, which the lint's own rule uses, where `pnpm dead-code` can't see (item 315); and `saidTogether`, a helper of the tests.

### What it changes, and what that reaches

- **Adds:** one codemod. **Reworks:** the files the count names, and their callers; the import lines of tests in nine packages. **Takes out:** up to 21 rows: nine of the first rule, ten of the four packages' others, and the two stores' `no-throw`.
- **May reach,** by Design 3: `store-interface`, `store-combined` and dalbo's `commands/store/` and `commands/signed/`, where the stores' errors are read.
- **Crosses:** any branch that changes tests as this lands. The command is run on that branch too, before it merges `main`. slice-023m is in the next candidate as well.
- **The guide's pages, and their words:** `style-guide.md`, on imports: "A test imports what its package's entry publishes by the package's name, and what it doesn't by `#src/…`. `pnpm codemod entry-imports` writes them. (lint)". `packages/codemods/README.md` and `packages/lint/README.md`, in the build.

## Implementation steps

1. The codemod, tried on `brands`, and what that shows written down.
2. The codemod over the rest, a commit of its own.
3. The other finds, a package at a time.
4. The stores' ten throws, one at a time.
5. The rows out; `atNone.ts`; the docs.

## Validation

- `pnpm lists:today`, and the list read: no row for the four, but by devalbo's word.
- **The command run twice changes nothing the second time.** An import put back by hand fails the lint.
- **For each of the stores' throws that went, a write made to fail there, on that store and on the three together:** what's undone and what's kept is as it was before the change, Evolu's part with it, which can't be undone, and the command says so. The planted fault: the failure given back and not looked at.
- Tests by title, before and after: none gone, but the two of `leftOf` (Design 6).
- Where a test's way of saying something changed, a planted fault it fails on.
- The hand-off's checks, by the guide's merging 1, for all nine packages, since each one's tests change.
- **The reviewer reads each one that went for hiding,** and each `can't happen` for whether it's true.

## Timings

None asked.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-31 (UTC):** asked for by devalbo, through cl-ops1 (1702), added, and planned.
- **2026-12-31T03:42:44.136Z:** approved by devalbo, "yes, except for why not give builder chance to clean up the throws on their own?" The plan had ten of the stores' throws staying; they're the builder's now (Design 3). Given to cl-ops1's build queue.
- **2026-12-31 (UTC):** slice-057o is on `main`. Design 6 added, by cl-ops1/1728, and approved by devalbo, 14:42:20.545Z: "yes" (ask 346).
- **Next:** its build.
