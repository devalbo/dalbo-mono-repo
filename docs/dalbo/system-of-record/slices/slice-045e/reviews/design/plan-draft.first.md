# slice-045e: everyone runs the built dalbo, and one that hasn't landed can't open the shared store

Branch `slice-045e-everyone-built`. Decided by devalbo.

Affects: `packages/dalbo`: `workspace/shipped/`, `commands/store/`, `bin/`; the repo's docs that say who runs what

**State: drafted 2026-12-28 (UTC), by cl-albo1, for its readers,** read against `main` at `824fe408`. Its definition of done is agreed. Its build waits for the trial's day, cl-ops1's, to end well.

## Why this slice

slice-045d landed with a switch, so that one could try the build before all. A switch that stays is two ways to run dalbo for good, and the source of a branch can still reach the shared store. devalbo, 2026-12-28: "we're going through contortions because we have dev artifacts that we're trying to keep in sync with our "prod" version of dalbo"; "how would we know that it's a dalbo that hasn't landed?".

## Interview

- devalbo, 2026-12-28, of cl-ops1 alone for a day, then everyone, then no switch: "yes"; of what done means: "yes".
- "do we keep older builds in case we need to go back?" Two before the one in use, and that stays (`BUILDS_KEPT`).

## Goal

One dalbo is run by all, the one that landed, and nobody's half-done change can reach what's shared.

## Done when

- [ ] **cl-ops1 has run the build for a day's work,** a landing's build among it, and wrote down whatever went wrong.
- [ ] **Its commands were no slower, and none was refused that shouldn't have been,** by `dalbo usage`.
- [ ] **Going back has been done once for real,** and forward again.
- [ ] **Everyone runs it:** each clanker, devalbo, and the poll hook, in every worktree.
- [ ] **The switch is gone from the code,** and going back to the build before stays.
- [ ] **A dalbo that hasn't landed can't open the shared store,** so nobody's half-done change reaches it.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder. The first four of what's done need no code: they're the trial, and `pnpm dalbo:use built`, by devalbo's word.

### The design

1. **The trial first, and the code after.** cl-ops1's list is read; what it shows is mended, here if it's small, and else before this. Then everyone is on for a day by the switch, so it can still be taken off, and only then is it taken out.
2. **With no switch, `pnpm dalbo` and the poll hook run the main checkout's build, always.** With no build in use, the main checkout's source, saying so and how to make one, as today for one who's on. With no main checkout, as in a clone alone, that folder's source, and nothing is said.
3. **What goes:** `built-for.json`, `BuiltFor`, `OnAfter`, `UseAsked`'s `built` and `source`, `switching.ts`, `flag.ts`. `pnpm dalbo:use` is left with the one thing it says, which build is in use and those before it. A `built-for.json` that's still there is never read.
4. **A dalbo that hasn't landed is refused the shared store at every open, a read's too,** `DALBO_UNRELEASED`. Today it's asked only where the store is older. A read isn't safe either: opening the JSON store replays a stopped write's journal, and Evolu's first read makes its tables.
   - **A build says it itself,** by `build.json`, settled as it was built. It costs one small file's read.
   - **A source is asked of git, as now.** It's the slower way, and only one with no build runs it.
   - **Asked before any store is opened,** where slice-062 looks at the config.
   - **What's refused is told the two ways on:** `pnpm dalbo`, the build; or `pnpm dalbo:dev`, this folder's own source on a store of its own.
5. **It stops a mistake, and not somebody who means to.** `build.json` can be edited, and nothing here minds.
6. **A store of one's own is as it was:** `DALBO_STORE_DIR` and `TEST_DALBO_STORE_DIR` are asked nothing, so tests, the end-to-end one and a migration tried on a copy go on.
7. **No page tells anyone to run dalbo by its source's path,** since that's a source, and refused from a branch. `AGENTS.md`, `/dalbo` and the README name none today; the guide's pages are looked through for one, `slice start`'s above all.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** where `DALBO_UNRELEASED` is asked, and its words; the launcher. **Takes out:** the switch, and its tests, each named at the hand-off.
- **Crosses:** slice-062, which changes the look at a store: after it. slice-002e1, whose installed dalbo is a build, and lands nothing here.
- **The guide's pages, and their words:** `commands.md`, "What every command that opens the stores may be refused": "A dalbo that hasn't landed is refused the shared store, `DALBO_UNRELEASED`, to read it as well. `pnpm dalbo:dev` runs a folder's own source on a store of its own." `merging.md`: the build, with "for whoever it's switched on for" taken out. `AGENTS.md`: "The main checkout is on `main`", and the table of commands.

## Implementation steps

1. `DALBO_UNRELEASED` at every open of the shared store.
2. The switch taken out, and every page that names it.

## Validation

- **A build from a commit that isn't on `main`, one with something not committed, and a source of each,** on a store set up as the shared one: a read and a write each refused, and no file of the store's changed.
- **One that landed:** opens it. One whose `build.json` is gone: refused, saying it can't tell.
- **The same four on a store of one's own:** each opens it.
- **No build in use, no main checkout, and a `built-for.json` left there:** each runs what Design 2 says.
- **`--back` twice, and once more:** the third says there's none.
- **What a poll and a send take,** before and after, side by side.
- `pnpm check`.

## Timings

`poll`, `sliks tx` and `view clankers`, a build against the source, from the trial's day and by `dalbo usage`.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** what done means agreed; cl-ops1's day began at 05:47; drafted.
- **Next:** its readers, and the trial's list.
