# slice-045d: this repo runs the dalbo it built

Branch `slice-045d-built-here`. Decided by devalbo.

Affects: `packages/dalbo`: `bin/build.ts`, a bin more, `src/workspace/shipped/`, its `package.json`; the root's `package.json`; `.claude/settings.json`; the README, `AGENTS.md`, `.claude/commands/dalbo.md`

**State: the second version, for its readers,** 2026-12-27 (UTC), by cl-albo1, up to date with `main` at `4e351943c0e19d820ce97aafb1d255c15ad92a75`. Its definition of done is agreed by devalbo. cl-ops1 said yes to the first (801); cl-rv1 (722) and cl-rp1 (696) sent it back, and what they found is in. cl-rp1 says yes to the three libraries. slice-045d, `Ipc-YSpY`, a subslice of slice-045.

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
- [ ] **A landing makes it,** after `main` has moved: installed, built, tried, and only then used. One that doesn't run isn't used, and everyone goes on with the one before, or with the source where an install has broken that one too.
- [ ] **Nobody's command fails while it's changed over,** one that's running nor one that starts.
- [ ] **The one before is put back with one command.**
- [ ] **A slice's worktree runs its own source,** though something was built there.
- [ ] **A build that needs a library dalbo doesn't name, or names at another version than it's tested with, isn't used,** and says which.
- [ ] The docs in the same commits: the README, `AGENTS.md`, `.claude/commands/dalbo.md`; on `records`, `merging.md`, `concepts.md` and `dailies.md`.

## Design and contracts

### The subslices

One slice, whole: a builder, and a reviewer who isn't the builder.

### The design

1. **`dist/` holds the builds, a folder each, and a small file says which is in use,** `dist/in-use.json` (cl-rp1/696, on cl-rv1/722#1). Today `pnpm dalbo:build` empties `dist/` first, so whoever ran dalbo in that moment would be refused by Node.
   - **A file and not a link:** the first version had `dist` as a link, renamed over. cl-rv1 tried it on this Mac: of 247,880 looks, 1,952 found nothing there. Of 163,540 reads of a file renamed over the same way, none failed.
   - **It's read once a command,** and the build is run by its own folder's path. So one that's running goes on in the build it began in.
   - **A build's name is its commit and when it was begun,** `4e351943c0e1-20261227T140501123Z`. It's known before it's built and never the same twice, so it's made where it stays, and a second at one commit is another (cl-rv1/722#3).
   - **The file has the last three put in use, in order.** A new one goes at the end, and every build that isn't among the three is removed then. One with no `build.json` is under way, or stopped: it goes once it's an hour old. One that fails its trial is removed by the build that made it.
   - **An old `dist/`,** as it's made until now, has its own four parts and `build.json` removed the first time, by name. Nothing else there is touched.
   - **A folder that's named still gets a build,** as today, and nothing's put in use: slice-045b's tests do that, and slice-002e1 will.
   - **Node's compile cache goes where the source's is,** `packages/dalbo/node_modules/.cache/dalbo`: a build looks up from itself for the first folder with a `package.json`, in place of counting three.
2. **It's tried before it's used, every bin of it** (cl-rv1/722#2): `--version`, which has to name this build; `help`; `init --store trio` and `slices`, so all three stores are made and read; the poll hook with `{}` on its stdin; `commitMsg` on a subject; and `scrubCheck` with nothing, which gives its usage. In a throwaway folder with its own `pnpm-workspace.yaml`, store and author, so nothing in the shell turns a good one away.
3. **In the main checkout only what landed is used:** a build that's `not-on-main` or `uncommitted` isn't put in use there. In a worktree any is, and nothing runs it but by its path.
4. **Who runs what is chosen by a small bin, `bin/here.ts`,** which asks git nothing: is the repo's `.git` a folder, as in the main checkout, or a file, as in a worktree; and what does `in-use.json` say. Then it loads the bin that's meant, in the same process, its own first word taken off, since that one reads its words from the third on.
   - **`pnpm dalbo` is `node packages/dalbo/bin/here.ts dalbo`,** and the poll hook's line in `.claude/settings.json` is the same with `pollHook`.
   - **With no build in the main checkout, as in a new clone, it runs the source,** and says so in one line on stderr. The hook says nothing: its output is Claude Code's.
   - **Not in `bin/dalbo.ts` itself:** the tests run that by its path, and in the main checkout they'd test the build and not the source. So `node packages/dalbo/bin/dalbo.ts` is the source, always.
5. **The three libraries are named by dalbo's own `package.json`:** `@evolu/common` 8.30.0 and `@evolu/nodejs` 4.6.1, new there, and `drizzle-orm` 1.0.0-rc.6, from its `devDependencies` to its `dependencies`. All are here already, at those versions. They're what a build asks for when it's run, so whoever installs dalbo needs them (slice-002e1). **cl-rp1, who doesn't build it, says yes; devalbo's is asked with the approval.**
   - **The build refuses one that isn't named,** by the bundler's own list of what's outside. That's the fault there is today, and the test missed it by linking the libraries in itself.
   - **And one named at another version than the package of ours that imports it** (cl-rp1/696#2), or what everyone runs wouldn't be what was tested.
   - **`packages/limits`' fence stays:** only `packages/store-evolu` imports `@evolu/*`. `pnpm dead-code` lists the three as unused (cl-rv1/722#6), so they're said there as needed by the build, with why.
6. **The landing's steps, by the build coordinator,** in the main checkout, after `main` has moved:

   ```sh
   CI=true pnpm install --offline --frozen-lockfile
   pnpm dalbo:build
   pnpm dalbo --version
   ```

   **Then the slice's state, and the push,** so the state is written by the dalbo that landed (cl-ops1/801). The last line names the landed commit, or the landing says it doesn't. It's done at every landing, one that changed nothing of dalbo's too: it takes a few seconds, and a build says its commit.
   - **Between `main` moving and the build, nobody's dalbo changes,** where today a command run then has the new source with the old libraries. The install can still change a library under the build in use.
   - **A build that isn't used stops no landing,** and it's told to devalbo. **It does hold up a `facts migrate`:** where a store's format changes, the new build is in use first, or everyone's older one is refused by the store it migrated (cl-rp1/696#4).

7. **An install changes the libraries under every build, so an old one is tried again before it's leant on** (cl-rp1/696#1).
   - **Where the new one isn't used, the one in use is tried.** If it runs, everyone goes on with it. If it doesn't, `in-use.json` is taken away, and the main checkout runs its source, which has just landed and passed its check. What's printed says which.
   - **`pnpm dalbo:build --back` tries the one before, and then puts it in use.** The one gone back from is off the list, so a later `--back` never leads to it. With none before, or one that doesn't run, nothing changes, and it says so. Where the landing took the store to a newer format, the one before is refused by the store: going back isn't the way then, and the README says so.
8. **A landing that made no build is seen by the daily,** which looks whether `pnpm dalbo --version` names `main`'s head (cl-ops1's offer, taken). A look at every command would ask git each time.
9. **The contract:** [builtHere.contract.ts](builtHere.contract.ts).

### What it changes, and what that reaches

- **Adds:** `bin/here.ts`; `dist/in-use.json` and a folder each build; `--back`; the trial, and the refusals of a build.
- **Reworks:** `bin/build.ts`; `compileCache.ts`, where a build's cache goes; the root's `dalbo` script; the hook's line, and its copy in `skills/dalbo-work/` where a test holds the two alike. The three docs that give `node <the main checkout>/packages/dalbo/bin/dalbo.ts slice start …` name `bin/here.ts dalbo slice start …` there: they're run from a worktree's folder, where `pnpm dalbo` is that worktree's source (cl-rp1/696#5).
- **Takes out:** the emptying of `dist/`; `built.test.ts`' table of which package each library comes from. No test goes.
- **The guide's pages, and their words:**
  - `merging.md`, at the land, and a step in its flow: "**Then the build everyone runs** (slice-045d): in the main checkout, once `main` has moved, `CI=true pnpm install --offline --frozen-lockfile`, `pnpm dalbo:build`, and `pnpm dalbo --version`, which names the commit that landed; then the state and the push. A build that doesn't run isn't used, and what's printed says what everyone runs: tell devalbo. A store is migrated only once the new build is in use. `pnpm dalbo:build --back` goes back to the one before."
  - `concepts.md`, Build: "**In this repo's main checkout, `pnpm dalbo` and the poll hook run the one that last landed; a worktree runs its own source** (slice-045d)."
  - `dailies.md`, by cl-ops1: `pnpm dalbo --version` in the main checkout names `main`'s head; and part 6 times what everyone runs.
- **Reaches:** everyone's `pnpm dalbo` from the main checkout. What it prints is the same.
- **Crosses:** slice-033c changes what commands do, and not how they're started; slice-047b, `bin/check.ts`. Neither is these files.
- **Not here:** dalbo in another repo, slice-002e; the scenarios on the build, slice-045c; the commit hook, which each worktree runs from its own source.

## Implementation steps

1. The libraries named, and the build refusing one that isn't.
2. A folder each build, the trial, which is in use, what's kept, `--back`; the compile cache.
3. `bin/here.ts`, the script and the hook.
4. The docs. The first build is made by the landing itself.

## Validation

- **On the real build,** in a scratch copy: it runs where it's written, with nothing linked by hand. Today's fails there, seen first.
- **Changed over under load:** commands started one after another while builds are put in use, none failing. **And one that's held:** the poll hook with its stdin open, a change-over, then its input: it starts the dalbo beside it, of the build it began in.
- **The trial,** a file taken off each time: `pollHook.mjs`, a part it loads, `commitMsg.mjs`, `scrubCheck.mjs`, `build.json`. None is used, and each is removed. A good one, with no `DALBO_AUTHOR` in the shell, is.
- **Libraries:** one installed and not named; one named at another version; `drizzle-orm/…` and `node:fs` passed.
- **What landed:** in the main checkout, `not-on-main` and `uncommitted`, neither used; in a worktree, both.
- **An install that breaks:** the new one and the one in use both failing, and the source is run; the new one alone, and the one before stays.
- **What's kept:** a fourth put in use, and the first gone; one under way left; one that stopped an hour ago gone; a file of somebody's in `dist/` left.
- **`--back`:** once, twice, with none before, with one that doesn't run; and then a landing and `--back`, which doesn't lead to the one gone back from.
- **The first time,** over a `dist/` as it's made today; and two builds at one commit.
- **`here.ts`:** the main checkout with a build, with none, and with `in-use.json` naming a folder that's gone; a worktree with one. `pnpm dalbo` says its line on stderr, and the hook nothing.
- **The poll hook, by its line in the settings,** in each.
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
- **2026-12-27 (UTC):** added, slice-045d `Ipc-YSpY`. cl-ops1 said yes, two lines riding (801). cl-rv1 tried it in a scratch clone and sent it back (722): a link isn't safe to change over on macOS, the trial passed a build whose hook doesn't run, and a build made twice had no answer. cl-rp1 (696): the build before isn't as it was, once an install has run.
- **2026-12-27 (UTC), the second version:** all of it in. A folder each build in `dist/`, and a file that says which.
- **Next:** its readers' yes; then devalbo's, with the three libraries.
