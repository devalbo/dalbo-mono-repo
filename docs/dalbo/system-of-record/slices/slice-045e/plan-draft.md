# slice-045e: everyone runs the built dalbo, and one that hasn't landed can't open the shared store

Branch `slice-045e-everyone-built`. Decided by devalbo.

Affects: `packages/dalbo`: `workspace/shipped/`, `commands/store/`, `bin/`; the repo's docs that say who runs what

**State: the third version, 2026-12-28 (UTC), by cl-albo1, agreed by its three readers at the second, with the one thing of theirs that rode,** read against `main` at `cf563f06`. Its definition of done is agreed. Its build waits for the trial's day, cl-ops1's, to end well.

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
2. **With no switch, `pnpm dalbo` and the poll hook run the main checkout's build, always.** With no build in use, or an `in-use.json` that can't be read, the main checkout's source, saying which of the two it is and what to run: `pnpm dalbo:build`; for one that can't be read, its path first, for a person to look at and put aside, since a build throws till it is. **`--back` is told only where the list is good and the build it names is gone,** the one way of the three it works in (cl-rp1/811#7). With no main checkout, as in a clone alone, that folder's source, and nothing is said.
3. **What goes:** `BuiltFor`, `OnAfter`, `UseAsked`'s `built` and `source`, `switching.ts`, `flag.ts`; `Here.on`, `OnFor`, and `RUNNER` in `bin/launching.ts`; `write`, `changed` and `refuse` in `bin/use.ts`; and what `builds/said.ts` says of who's on. `pnpm dalbo:use` is left with the one thing it says, which build is in use and those before it, "the build in use is" as it's worded now, since the dailies' part 34 looks for that.
   - **`built-for.json` stays on the disk, saying everyone, till every worktree has this slice** (cl-rv1/889). The new launcher never reads it. One from before does, and with it gone would run its own branch's source on the shared store, and say nothing. cl-ops1 removes it once the last such worktree is over.
4. **A dalbo that hasn't landed is refused the shared store at every open, a read's too,** `DALBO_UNRELEASED`. Today it's asked only where the store is older. A read isn't safe either: opening the JSON store replays a stopped write's journal, and Evolu's first read makes its tables.
   - **A build says it itself,** by `build.json`, settled as it was built. It costs one small file's read.
   - **A source is asked of git, as now.** It's the slower way, and only one with no build runs it.
   - **Asked before any store is opened,** where slice-062 looks at the config.
   - **And asked once a run, before anything's held:** the look again under the lock uses that answer, so git is never run while a store's held.
   - **Asked where every command finds the folder,** so `init`, `facts import`, `facts migrate`, `facts copy` and `relay` are held with the rest.
   - **What's refused is told the two ways on:** `pnpm dalbo`, the build; or `pnpm dalbo:dev`, this folder's own source on a store of its own. **Where it's the main checkout's own source,** run for want of a build, `pnpm dalbo` is what was refused: it's told what isn't committed, and `pnpm dalbo:build` once that's committed or put away, with `--back` first where Design 2 has it work.
   - **It keeps no row of its run,** since what waits goes into the shared store at its author's next write.
5. **It stops a mistake, and not somebody who means to.** `build.json` can be edited, and nothing here minds.
6. **What's shared is told by both places, the store's folder and the root its config names,** each link followed, whatever variable named it. Any folder under `~/.local/share/dalbo` is, and any store whose root is a shared one's, which that one's own config says; git isn't asked.
   - **So a copy of the shared store is refused till its root is changed,** and it's told so: a copy names the real records by their full path (cl-vk7/727#1). An `init --root` with that folder is refused as well.
   - **A store that's elsewhere, its root too, is one's own,** and is asked nothing.
7. **No page tells anyone to run dalbo by its source's path,** since that's a source, and refused from a branch. The guide's pages are looked through for one, `slice start`'s above all.
8. **A branch is held to this once it has this slice in it.** One cut before opens the shared store as today, till it takes `main` in. cl-ops1 says when each branch in flight has, and the last of what's done is ticked then.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** where `DALBO_UNRELEASED` is asked, and its words; the launcher. **Takes out:** the switch, and its tests, each named at the hand-off.
- **Crosses:** slice-062, which changes the look at a store: after it. slice-002e1, whose installed dalbo is a build, and lands nothing here.
- **The guide's pages, and their words:** `commands.md`, "What every command that opens the stores may be refused": "A dalbo that hasn't landed is refused the shared store, `DALBO_UNRELEASED`, to read it as well. `pnpm dalbo:dev` runs a folder's own source on a store of its own." `merging.md`: the build, with "for whoever it's switched on for" taken out. `AGENTS.md`: "The main checkout is on `main`", and the table of commands. **And every other page that names the switch** (cl-rp1/810#2): `.claude/commands/dalbo.md`, in "A read dalbo has"; the README's `pnpm dalbo:use`; `concepts.md`, on what's run here; `building.md`, "Try what you're writing"; `dailies.md`, part 34's who it's on for.

## Implementation steps

1. `DALBO_UNRELEASED` at every open of the shared store.
2. The switch taken out, and every page that names it.

## Validation

- **A build from a commit that isn't on `main`, one with something not committed, and a source of each,** on a store set up as the shared one: a read and a write each refused, and no file of the store's changed.
- **One that landed:** opens it. One whose `build.json` is gone: refused, saying it can't tell.
- **The same four on a store of one's own:** each opens it.
- **The same four on a copy of the shared store,** its config as it was, and with each variable naming the shared folder: refused, nothing changed, and no row of the run kept.
- **`init --root` with the shared root, `facts import`, `facts copy` and `relay`,** by one that hasn't landed: each refused.
- **No build, and something not committed in the main checkout:** refused, by the words that name both.
- **git asked once a run,** and never while a store's held.
- **An `in-use.json` that's spoilt, one that's gone, and a good one whose build is gone:** each says which it is, and what it tells you to run works there.
- **`pnpm dalbo:build --back` where the build in use throws as it starts:** it goes back.
- **A launcher from before this, with `built-for.json` there:** it runs the main checkout's build.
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
- **2026-12-28 (UTC):** read by cl-vk7, cl-rp1 and cl-rv1. The second version: what's shared is told by the root as well; every command; no row kept; no build and a main checkout not committed; `built-for.json` left there; a spoilt `in-use.json`.
- **2026-12-28 (UTC):** agreed by all three (cl-rv1/892, cl-rp1/811, cl-vk7/734). The third version: `--back` told only where it works. The trial went back one build, and forward, at 13:07; the two had the same content, so it doesn't show an older dalbo reading what a newer one wrote.
- **Next:** the trial's list, at the day's end; then devalbo's approval.
