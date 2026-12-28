# slice-045d: this repo runs the dalbo it built

Branch `slice-045d-built-here`. Decided by devalbo.

Affects: `packages/dalbo`: `bin/build.ts`, a bin more, `src/workspace/shipped/`, its `package.json`; the root's `package.json`; `.claude/settings.json`; `.gitignore`; the README, `AGENTS.md`, `.claude/commands/dalbo.md`

**State: for its readers,** 2026-12-27 (UTC), by cl-albo1, up to date with `main` at `4e351943c0e19d820ce97aafb1d255c15ad92a75`. Its definition of done is agreed by devalbo. Not added to dalbo yet: its id is as expected, and is put right if it's another. A subslice of slice-045.

## Why this slice

devalbo, 2026-12-27: "we should update our landing to publish to that dist directory and use that for this repo now... what will that take?" slice-045b builds dalbo, and nobody runs what it builds. So a build that doesn't run isn't noticed, and there is one: since slice-031b, `packages/dalbo/dist/` can't find Evolu's libraries. bfg is to install this same build.

## Interview

- devalbo, 2026-12-24: "i think i'd also like the clanker /dalbo command to leverage the built/under test version of dalbo when we get that packaged up/available".
- devalbo, 2026-12-27, to the definition of done, and to this being designed next: "yes".

## Goal

What everyone here runs day to day is the dalbo that last landed, built.

## Done when

- [ ] **In the main checkout, `pnpm dalbo`, `/dalbo` and the poll hook run the build.**
- [ ] **`pnpm dalbo --version` there names the commit that last landed.**
- [ ] **A landing makes it,** after `main` has moved: installed, built, tried, and only then used. One that doesn't run isn't used, and the one before stays.
- [ ] **Nobody's command fails while it's changed over,** one that's running nor one that starts.
- [ ] **The one before is put back with one command.**
- [ ] **A slice's worktree runs its own source,** though something was built there.
- [ ] **A build that needs a library dalbo doesn't name isn't used,** and says which.
- [ ] The docs in the same commits: the README, `AGENTS.md`, `.claude/commands/dalbo.md`; on `records`, `merging.md`.

## Design and contracts

### The subslices

One slice, whole: a builder, and a reviewer who isn't the builder.

### The design

1. **`dist` is a link to a build, and not a folder that's emptied.** Each build is made in a folder of its own, `packages/dalbo/builds/<commit>-<content>/`, and `dist` is made to lead to it in one step, a new link renamed over the old. Today `pnpm dalbo:build` empties `dist/` first, so whoever ran dalbo in that moment would be refused by Node.
   - **A command that's running keeps its own:** Node takes a file's real path, so it goes on in the folder it began in. Three builds are kept for that, and to go back to.
   - **A `dist/` that's a real folder,** as `pnpm dalbo:build` made it until now, is removed the first time; it was emptied each time anyway.
   - **A folder that's named still gets a build,** as today, and nothing's put in use: slice-045b's tests do that, and slice-002e may.
2. **It's tried before it's used:** `--version`, `help`, `init --store trio` and `slices`, in a throwaway folder, by `TEST_DALBO_STORE_DIR`. So all three stores are made and read, and every library is loaded. Tried by hand on today's, its libraries linked: 0.4 s for the last two.
3. **In the main checkout only what landed is used:** a build that's `not-on-main` or `uncommitted` isn't put in use there. In a worktree any is, and nothing runs it but by its path.
4. **Who runs what is chosen by a small bin, `bin/here.ts`,** which looks at two things and asks git nothing: whether the repo's `.git` is a folder, as in the main checkout, or a file, as in a worktree; and whether `dist` leads anywhere. Then it loads the bin that's meant, in the same process.
   - **`pnpm dalbo` is `node packages/dalbo/bin/here.ts dalbo`,** and the poll hook's line in `.claude/settings.json` is the same with `pollHook`.
   - **With no build in the main checkout, as in a new clone, it runs the source,** and says so in one line on stderr. The hook says nothing: its output is Claude Code's.
   - **Not in `bin/dalbo.ts` itself:** the tests run that by its path, and in the main checkout they'd test the build and not the source.
   - **`node packages/dalbo/bin/dalbo.ts` is the source, always,** for a build that's gone wrong.
5. **Evolu's two libraries are named by dalbo's own `package.json`,** `@evolu/common` 8.30.0 and `@evolu/nodejs` 4.6.1, and `drizzle-orm` 1.0.0-rc.6 goes from its `devDependencies` to its `dependencies`. All three are here already, at those versions. They're what a build asks for when it's run, so whoever installs dalbo needs them (slice-002e). **devalbo approves them, and the reviewer.**
   - **The build refuses one that isn't named,** by the bundler's own list of what's outside. That's the fault there is today, and the test missed it by linking the libraries in itself.
   - **`packages/limits`' fence stays:** only `packages/store-evolu` imports `@evolu/*`. If `pnpm dead-code` lists the two as unused, they're said there as needed by the build, with why.
6. **The landing's step, by the build coordinator,** in the main checkout, after `main` has moved and before the push:

   ```sh
   pnpm install
   pnpm dalbo:build
   pnpm dalbo --version
   ```

   The last names the landed commit, or the landing says it isn't so. **It's done at every landing,** one that changed nothing of dalbo's too: it takes a second or two, and a build says its commit. A build that isn't used stops no landing: everyone goes on with the one before, and it's told to devalbo.
   - **Between `main` moving and the build, nobody's dalbo changes,** where today a command run then has the new source with the old libraries.
   - **Known:** `pnpm install` can still change a library under the build in use, for the second it takes.

7. **Going back is `pnpm dalbo:build --back`:** `dist` leads to the one built before, and it says which. Where the landing took the store to a newer format, the one before is refused by the store, as from a dalbo it doesn't know; then going back isn't the way, and the README says so.
8. **Not a gate of its own:** a `main` that moved with no build made is seen by `--version`, and in the landing. A look at every command would ask git each time.
9. **The contract:** [builtHere.contract.ts](builtHere.contract.ts).

### What it changes, and what that reaches

- **Adds:** `bin/here.ts`; `packages/dalbo/builds/`, ignored by git; `--back`; the trial and the refusals of a build.
- **Reworks:** `bin/build.ts`; the root's `dalbo` script; the hook's line, and its copy in `skills/dalbo-work/`, only if a test holds the two alike; the three docs that give `node …/bin/dalbo.ts slice start`, which become `pnpm dalbo`, but where they mean a worktree's folder.
- **Takes out:** the emptying of `dist/`. No test goes; `built.test.ts` keeps its cases, and its hand-made links come from dalbo's own `dependencies`.
- **The guide's pages, and their words:** `merging.md`, at the land: "**Then the build everyone runs** (slice-045d): in the main checkout, `pnpm install`, `pnpm dalbo:build`, `pnpm dalbo --version`, which names the commit that landed. A build that doesn't run isn't used, and the one before stays: say so to devalbo. `pnpm dalbo:build --back` puts the one before back."
- **Reaches:** everyone's `pnpm dalbo` from the main checkout. What it prints is the same.
- **Crosses:** slice-033c changes what commands do, and not how they're started; slice-047b, `bin/check.ts`. Neither is these files.
- **Not here:** dalbo in another repo, slice-002e; the scenarios on the build, slice-045c; the commit hook, which each worktree runs from its own source.

## Implementation steps

1. The libraries named, and the build refusing one that isn't.
2. A folder each build, the trial, the link, what's kept, `--back`.
3. `bin/here.ts`, the script and the hook.
4. The docs. The first build is made by the landing itself.

## Validation

- **On the real build,** in a scratch clone: it runs where it's written, with nothing linked by hand. Today's fails there, seen first.
- **Changed over under load:** commands started one after another while builds are put in use, none failing; and one that began before finishes after.
- **A build made not to run,** by a library taken off and by a file broken: not used, and the one before still leads.
- **`here.ts`:** the main checkout with a build, and with none; a worktree with one; a link to a folder that's gone.
- **The poll hook, by its line in the settings,** in each.
- **`--back`,** with one before and with none.
- `pnpm check`. **Tests never run real git:** a folder with a `.git` folder or a `.git` file is made by hand.

## Timings

What's known: a build 0.6 s; a start 0.22 s by the build and 0.33 s by the source, on a busy computer. Asked for: a landing's three lines, once.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** asked for by devalbo. A build tried in a scratch folder by cl-albo1: it doesn't run where it's written. The definition of done agreed, "yes", and this drafted.
- **Next:** its readers' yes; then devalbo's, with the three libraries.
