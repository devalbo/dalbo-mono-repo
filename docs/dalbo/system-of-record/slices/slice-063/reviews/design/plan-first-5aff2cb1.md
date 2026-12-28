# slice-063: a check holds each part of dalbo to the packages it may use

Branch `slice-063-part-rules`. Decided by devalbo.

Affects: `packages/limits`, `packages/lint` (the checkers' list), `packages/vitest-preset` (the checks' list), `moon.yml`, `part-rules.approved.json`

**State: the first version, for its readers,** 2026-12-28 (UTC), by cl-albo1, read against `main` at `80977d22688749a30b45a6351312e2780a10a053`. slice-063, `fOW77tkM`. Built after slice-062. Its branch is cut when its build starts.

## Why this slice

`dalbo-facts` says what a store is, and nothing holds `dalbo` to it. 51 of its files import a store's own package, commands and pages among them, and any of them could open the store's file. The look at the version does, round the interface, and slice-062's fault came of it. `package-rules` can't help: it holds a package to its row, and `dalbo` is one package that has to list all three stores.

## Interview

- devalbo, 2026-12-28: "should we add a store contracts package so that business logic can't touch the stores directly?"; "how does bfg monorepo enforce package separations? anything we can leverage?"; then "let's do the version check fix for the immediate issue, then the enforced package separation as another check to enforce... we can do it as things stand now, then update it as we split into smaller packages"; and "yes" to what done means.
- **From bfg:** a table, and a check that reads nothing else. Its layers are for 81 packages, and hold between packages alone, so here a row is a folder.

## Goal

A new way round the stores' interface can't come in unseen, and those there are only go.

## Done when

- [ ] **One table says which packages each part of `dalbo` may use,** a part being a folder till it's a package.
- [ ] **A new import against it fails `pnpm check`,** and says what to use instead.
- [ ] **The files that go against it today are listed, and the list only gets shorter.**
- [ ] **A part that becomes a package keeps its row,** and the check goes on.

## Design and contracts

### The subslices

This is one. A builder, another for its tests, and a reviewer.

### The design

Contract: `parts.contract.ts`, beside this.

1. **A check of its own, `part-rules`,** in `packages/limits`, run by `check`, `check:all` and `quick`. As `naked-types` is built: a small lint finds, and a pure function judges.
2. **The table is `PART_TABLE`.** The stores' packages are for `adapters` alone, where the stores are put together. **Each folder of source has a row,** and one with none fails, so a new folder is a decision. A row with no folder fails too.
3. **Every import counts:** a type's, a re-export's, `import()`'s, `import("…").T`'s, and a package's deeper entry. A type is let by nowhere: a command that names `SqliteFile` knows which store it has. An `import()` of a name that's worked out can't be read, so it's refused.
4. **The list is by file and package,** 47 files and 59 pairs today; the other 4 of the 51 are in `adapters`. A listed file that takes a second store's package fails, and so does a row that's no longer so, till it's taken out.
   - **`--today` takes out what's gone,** and never adds. `main` is merged first, then it's run.
   - **A file that's split or moved takes its row with it,** the pairs in all no more than before. The check can't tell that from a new one, so it says it's not listed, and the reviewer looks at the list's diff. slices 055e to 055i split files now, so whichever lands second runs it again.
5. **It's `dalbo` alone, to start.** The other ten are held by `package-rules`, being small.
6. **When a part becomes a package,** its row's folder changes to the package's, and `package-rules` holds its `package.json` as well. The row goes only when the two would say the same.
7. **What it doesn't hold:** a command that takes from `adapters` what `adapters` passes on, nor one part's use of another, as a page's of a command. Both are for slice-049, which has the parts' own order to settle.

### What it changes, and what that reaches

- **Adds:** the check, its table, its list; its row in `CHECK_LIST`, in `CHECKERS` and in `moon.yml`; `dev-checks.json` written again.
- **Reworks:** nothing. **Takes out:** nothing.
- **Crosses:** slices 055e to 055i (4). slice-062 changes `migrations.ts`, which is listed, and no import of it.
- **After it:** backlog item 349: the four that open the file moved into the stores' packages, the version's look among them, then the list emptied a folder at a time.
- **The guide's pages, and their words:** the style guide gains "a part of `dalbo` uses the packages its row in `PART_TABLE` has; a store is reached by `dalbo-facts`' interface". AGENTS.md, by cl-ops1 at the landing: "**A part of dalbo uses only the packages its row allows** (slice-063): `part-rules` fails on an import of a store's package outside `adapters`, but for the files `part-rules.approved.json` lists, which only go."

## Implementation steps

1. Its tests, and the contract.
2. The check, its list made from the day's `main`; devalbo approves the list as it's made, by its counts.
3. The lists it joins, and the README's row.

## Validation

- **Each way to import,** planted in a command, one a row: refused by name, with what to use instead. The same in `adapters`: let by.
- **The list:** a file not in it; one that takes another store's package; a row that's gone; `--today`, which takes out and never adds.
- **The table:** a folder with no row; a row with no folder.
- **The real repo passes,** and fails with one row taken out of the list.
- `pnpm check`.

## Timings

`naked-types` lints every package's files; this lints `dalbo`'s 277. Said at the hand-off beside it, and no limit is set.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28:** asked for and added by devalbo.
- **Next:** its readers; devalbo's approval.
