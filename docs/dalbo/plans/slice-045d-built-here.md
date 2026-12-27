# slice-045d: this repo runs the dalbo it built

Branch `slice-045d-built-here`. Decided by devalbo.

Affects: `packages/dalbo`: `bin/build.ts`, a bin more, `src/workspace/shipped/`, its `package.json`; the root's `package.json`; `.claude/settings.json`; the README, `AGENTS.md`, `.claude/commands/dalbo.md`

**State: approved by devalbo, 2026-12-27, with the three libraries, on condition that a worktree runs the same build** (ask 137): "yes, approve 45d with worktrees on the same install... we should brainstorm a way to have a shorthand for "dev version of dalbo" for clankers to use when doing their own testing". **The seventh version, and all four readers have said yes to it:** cl-rp1, cl-ops1, cl-rv1, and cl-vk7 (624). 2026-12-27 (UTC), by cl-albo1, up to date with `main` at `6c08355dee517260be580b8b0d48d700e9144a9c`, slice-023b1 landed. Its definition of done is agreed by devalbo. All four said yes to the third; then devalbo: "if an install fails, stay on the one from before". cl-ops1 says yes (801, 802). cl-rv1 (726) and cl-rp1 (697) said yes to the second once a line each was in, and cl-vk7 (606) sent it back for three; all of it is in. cl-rp1 says yes to the three libraries. slice-045d, `Ipc-YSpY`, a subslice of slice-045.

## Why this slice

devalbo, 2026-12-27: "we should update our landing to publish to that dist directory and use that for this repo now... what will that take?" slice-045b builds dalbo, and nobody runs what it builds. So a build that doesn't run isn't noticed, and there is one: since slice-031b, `packages/dalbo/dist/` can't find Evolu's libraries. bfg is to install this same build.

## Interview

- devalbo, 2026-12-24: "i think i'd also like the clanker /dalbo command to leverage the built/under test version of dalbo when we get that packaged up/available".
- devalbo, 2026-12-27, of the fourth: "i'd rather worktrees also run from the same install"; then "yes, approve 45d with worktrees on the same install... we should brainstorm a way to have a shorthand for "dev version of dalbo" for clankers to use when doing their own testing"; and of the shorthand, "give it all the options to propose in design to get review feedback".
- devalbo, 2026-12-27, told that an install could break the build before too: "if an install fails, stay on the one from before".
- devalbo, 2026-12-27, to the definition of done, and to this being designed next: "yes".

## Goal

What everyone here runs day to day is the dalbo that last landed, built.

## Done when

- [ ] **In the main checkout and in every worktree, `pnpm dalbo`, `/dalbo` and the poll hook run the one build,** the main checkout's.
- [ ] **`pnpm dalbo --version` there names the commit that last landed.**
- [ ] **A landing makes it,** after `main` has moved: installed, built, tried, and only then used. One that doesn't run isn't used, and everyone goes on with the one before, whatever the install did.
- [ ] **Nobody's command fails while it's changed over,** one that's running nor one that starts.
- [ ] **The one before is put back with one command.**
- [ ] **A worktree's own source is run by a name of its own, `pnpm dalbo:dev`,** on a store of its own, and never reaches the shared one.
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
   - **The file has the last three put in use, in order.** A new one goes at the end. **One made again at a commit takes the place of the one there,** or building twice when something's wrong would push out what there is to go back to (cl-vk7/606#2).
   - **One rule for what's removed: a build goes an hour after it was last in use, or was begun, whichever is later.** One that's taken off the list, by a fourth, by one at its own commit or by `--back`, is named in the file with when, and the next build put in use after that hour removes it. So a command still running in it, as a hook waiting for its input, always finds the rest of its build (cl-vk7/606#1, cl-rp1/697#7, cl-rv1/726#2); and one on its trial is never removed by another's (cl-rp1/697#8). `--back` removes nothing. One that fails its trial is removed by the build that made it, since nobody ever ran it.
   - **An old `dist/`,** as it's made until now, has its own four parts and `build.json` removed the first time, by name. Nothing else there is touched.
   - **A folder that's named still gets a build,** as today, and nothing's put in use: slice-045b's tests do that, and slice-002e1 will.
   - **Node's compile cache goes where the source's is,** `packages/dalbo/node_modules/.cache/dalbo`: a build looks up from itself for the first folder with a `package.json`, in place of counting three; with none above it, in its own folder.
2. **It's tried before it's used, every bin of it** (cl-rv1/722#2): `--version`, which has to name this build; `help`; `init --store trio --root json` and `slices`, so all three stores are made and read; the poll hook with `{}` on its stdin; `commitMsg` and `scrubCheck` with nothing, which give their usage and end 2. `commitMsg` on a subject asks git, and the folder is in no checkout, so every build would have been turned away (cl-rv1/726#1). In a throwaway folder with its own `pnpm-workspace.yaml`, a `package.json` with a name, a store and an author, so nothing in the shell turns a good one away. **Without the root or the name `init` ends 2, and no build would ever have passed** (cl-rp1/712#13); with both it ends 0, tried.
3. **In the main checkout only what landed is used:** a build that's `not-on-main` or `uncommitted` isn't put in use there. In a worktree any is, in its own `dist/`, and nothing runs it but by its path.
4. **Who runs what is chosen by a small bin, `bin/here.ts`,** which asks git nothing. **A worktree runs the main checkout's build, as the main checkout does** (devalbo: "i'd rather worktrees also run from the same install"). It finds the main checkout by files alone: `.git` is a folder there, and in a worktree a file that names git's folder for it, whose `commondir` leads to the main checkout's `.git`. **A path in either that isn't a whole one is read from the folder of the file it's in:** newer gits can write them so (cl-vk7/618#2). Tried on two of this repo's worktrees. Then it reads `in-use.json` there. **It loads `node:` alone,** and knows a build's name by a pattern of its own: it's source, so it's new the moment `main` moves, before the install (cl-vk7/606#4). Then it loads the bin that's meant, in the same process, its own first word taken off, since that one reads its words from the third on. The folder it's run in stays, so a command's repo and branch are the worktree's.
   - **`pnpm dalbo` is `node packages/dalbo/bin/here.ts dalbo`,** and the poll hook's line in `.claude/settings.json` is the same with `pollHook`.
   - **With no build there, as in a new clone, it runs the main checkout's source,** and says so in one line on stderr. Never the worktree's: that's what hasn't landed. The hook says nothing: its output is Claude Code's.
   - **A worktree whose main checkout isn't where git's files say** is refused, naming `git worktree repair`; the hook says nothing and lets the prompt go on.
   - **It closes a way to do harm that's there today:** a worktree's own dalbo, not landed, writes to the shared store unrefused where the format is the same. Tried on a scratch store, and `released.ts` is asked only where a store is older.
   - **A worktree made before this lands** goes on running its own source by `pnpm dalbo`, till it has `main` in it. The hand-off of this landing says so.
   - **Not in `bin/dalbo.ts` itself:** the tests run that by its path. So `node packages/dalbo/bin/dalbo.ts` is that folder's source, always.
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
   - **Between `main` moving and the build, nobody's dalbo changes,** where today a command run then has the new source with the old libraries. The install changes no library under the build in use (7).
   - **A build that isn't used stops no landing,** and it's told to devalbo. **It does hold up a `facts migrate`:** where a store's format changes, the new build is in use first, or everyone's older one is refused by the store it migrated (cl-rp1/696#4).

7. **Each build has its own libraries, so an install that fails, or changes one, leaves everybody on the build from before** (devalbo: "if an install fails, stay on the one from before").
   - **They're put in the build's own folder, `node_modules`,** by `pnpm --filter ./packages/dalbo deploy --prod --offline --config.inject-workspace-packages=true` into a throwaway folder on the same disk, and that folder's `node_modules` moved in. By the folder and not by its name, since the archive's is `dalbo` too. They're the lockfile's versions.
   - **dalbo's `package.json` gets `files`, `installed` alone,** which slice-002e1 needs as well. Without it `deploy` copies `dist/` too, and every build before: with three there 272 MB of them and 2.8 s, and with it none and 0.5 s (cl-rp1/711#12, tried).
   - **Where `deploy` fails,** as with a library gone from pnpm's store, the build isn't used, what pnpm said is shown, its folder is removed, and the one in use goes on (cl-rp1/711#11). It ends 1 then, tried.
   - **Tried by cl-albo1, 2026-12-27:** 0.9 s, 87 MB, 79 links and none leading out of the build. With all the repo's own libraries taken away, that build made all three stores, added a slice and listed it; the source didn't start.
   - **They're put in after the content is worked out,** so `build.json` says what it does today.
   - **Where the landing's `pnpm install` itself fails,** no build is made, and the one in use goes on.
   - **`pnpm dalbo:build --back` tries the ones before, the newest first, and puts the first that runs in use** (cl-rv1/726#4). The one gone back from and any passed over are off the list, so a later `--back` never leads to them. Where none before runs, or there's none, nothing changes, and what's printed says so. Where the landing took the store to a newer format, the ones before are refused by the store: going back isn't the way then, and the README says so.
   - **The source is run only till a first build is made in the main checkout.**
8. **A landing that made no build is seen by the daily,** which looks whether `pnpm dalbo --version` names `main`'s head (cl-ops1's offer, taken). A look at every command would ask git each time.
9. **The contract:** [builtHere.contract.ts](builtHere.contract.ts).
10. **`pnpm dalbo:dev` is the dev version: the source of the folder it's typed in, on a store of its own** (devalbo: "a shorthand for "dev version of dalbo" for clankers to use when doing their own testing"). `bin/dev.ts`. Every option is in [dev-dalbo.options.md](dev-dalbo.options.md), and this is what's proposed, for the readers to weigh:

    | The question   | Proposed                                                                      | Why                                                                                                                                                                                             |
    | -------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
    | How it's typed | `pnpm dalbo:dev slices`                                                       | it can't be typed by mistake for `pnpm dalbo`, and nothing's left on in a shell                                                                                                                 |
    | Which store    | always its own, `packages/dalbo/dist/dev/`, which git ignores                 | a try can't send a real message. Whatever store the shell names is set aside, and which kind of store too, `DALBO_STORE` (cl-rv1/735#3)                                                         |
    | Set up         | by itself, the first time: the JSON store alone, its root in the same folder  | with none there every command is refused, `STORE_NOT_SET_UP`. It took 0.4 s, once. **No Evolu, so nothing is synced to any relay** (cl-ops1/838#1); and it writes pages, as the shared one does |
    | Real data      | not here: a subslice after this one                                           | how big a copy is and how long it takes isn't known, and nothing waits for it                                                                                                                   |
    | Does it say so | one line on stderr: `dev: this folder's source, on its own store, <its path>` | nobody takes one for the other                                                                                                                                                                  |
    - **It's kept off the shared store, and not off git:** `slice start --in` makes a real folder and branch (cl-rp1/712#15). `building.md` says so.
    - **For a try on any other store,** or on all three, the path, `node packages/dalbo/bin/dalbo.ts`, with the store named, as today.
    - **It's named to dalbo by `DALBO_STORE_DIR`,** and not by the tests' variable, so the runs waiting to be written are in its folder too, and go with it (cl-rv1/735#4).
    - **To begin again,** its folder is removed: the line says where it is. A build never touches it, as its name isn't a build's.

### What it changes, and what that reaches

- **Adds:** `bin/here.ts`; `bin/dev.ts` and `pnpm dalbo:dev`; `dist/in-use.json` and a folder each build, its libraries in it; `--back`; the trial, and the refusals of a build.
- **Reworks:** `bin/build.ts`; `compileCache.ts`, where a build's cache goes; the root's `dalbo` script; the hook's line, and its copy in `skills/dalbo-work/` where a test holds the two alike. The three docs that give `node <the main checkout>/packages/dalbo/bin/dalbo.ts slice start …` say `pnpm dalbo slice start … --in <the new folder>`, typed in the main checkout, as each start has been made since `--in` was there. So no folder older than this landing starts a slice by its own source (cl-rp1/712#14), and the long path isn't needed (cl-rp1/696#5). `AGENTS.md`'s "only `main`'s dalbo is used on the shared store" says that `pnpm dalbo` is that everywhere, and names `pnpm dalbo:dev` for a try.
- **Takes out:** the emptying of `dist/`; `built.test.ts`' table of which package each library comes from. No test goes.
- **The guide's pages, and their words:**
  - `merging.md`, at the land, and a step in its flow: "**Then the build everyone runs** (slice-045d): in the main checkout, once `main` has moved, `CI=true pnpm install --offline --frozen-lockfile`, `pnpm dalbo:build`, and `pnpm dalbo --version`, which names the commit that landed; then the state and the push. A build that doesn't run isn't used, and what's printed says what everyone runs: tell devalbo. A store is migrated only once the new build is in use. `pnpm dalbo:build --back` goes back to the one before."
  - `concepts.md`, Build: "**In this repo, `pnpm dalbo` and the poll hook run the one that last landed, in the main checkout and in every worktree. `pnpm dalbo:dev` runs the folder's own source, on a store of its own** (slice-045d)."
  - `building.md`: "**Try what you're writing with `pnpm dalbo:dev`** (slice-045d): your worktree's source, on a store of its own. `pnpm dalbo` there is the one that last landed. It writes to real git all the same: try `slice start` in a scratch clone."
  - `dailies.md` and its scripts, by cl-ops1: the reads they make by a worktree's path are by `pnpm --silent dalbo` (838).
  - `dailies.md`, by cl-ops1: `pnpm dalbo --version` in the main checkout names `main`'s head; and part 6 times what everyone runs.
- **Reaches:** everyone's `pnpm dalbo`, wherever it's typed. What it prints is the same. **In a worktree it no longer runs what's being written there:** `pnpm dalbo:dev` does.
- **Crosses:** slice-033c changes what commands do, and not how they're started; slice-047b, `bin/check.ts`. Neither is these files.
- **Not here:** real data for `pnpm dalbo:dev`, a subslice after this; dalbo in another repo, slice-002e; the scenarios on the build, slice-045c; the commit hook, which each worktree runs from its own source.

## Implementation steps

1. The libraries named, and the build refusing one that isn't.
2. A folder each build, the trial, which is in use, what's kept, `--back`; the compile cache.
3. `bin/here.ts`, the script and the hook; `bin/dev.ts`.
4. The docs. The first build is made by the landing itself.

## Validation

- **On the real build,** in a scratch copy: it runs where it's written, with nothing linked by hand. Today's fails there, seen first.
- **Changed over under load:** commands started one after another while builds are put in use, none failing. **And one that's held:** the poll hook with its stdin open, a change-over, then its input: it starts the dalbo beside it, of the build it began in.
- **The trial,** a file taken off each time: `pollHook.mjs`, a part it loads, `commitMsg.mjs`, `scrubCheck.mjs`, `build.json`. None is used, and each is removed. A good one, with no `DALBO_AUTHOR` in the shell, is.
- **Its own libraries can't be put in:** pnpm failing, its words shown, the folder gone, the one in use still run. With three builds there, none of them is copied.
- **Libraries:** one installed and not named; one named at another version; `drizzle-orm/…` and `node:fs` passed.
- **What landed:** in the main checkout, `not-on-main` and `uncommitted`, neither used; in a worktree, both.
- **An install that fails or breaks:** the repo's own libraries taken away, and the build in use still does all of its trial; the new one failing, and the one before stays; no link in a build leads out of it.
- **What's kept:** a fourth put in use, the first off the list and its folder there; the next build after an hour, and it's gone; one on its trial left by another put in use; one that stopped an hour ago gone; a file of somebody's in `dist/` left.
- **`--back`:** once, twice, with none before; past one that doesn't run to one that does; none before that runs, and nothing changed; the hook held with its stdin open, `--back`, then its input; and then a landing and `--back`, which doesn't lead to the one gone back from.
- **The first time,** over a `dist/` as it's made today; and three builds at one commit, the two before it still there to go back to.
- **`here.ts`:** the main checkout with a build, with none, and with `in-use.json` naming a folder that's gone; a worktree of each, which runs the same, though something was built in the worktree and its source is broken; a worktree whose main checkout is gone; one whose `.git` file has a path that isn't whole. `pnpm dalbo` says its line on stderr, and the hook nothing. A command run in a worktree has the worktree's folder as its own.
- **`dev.ts`:** the folder's own source, seen by a word changed in it; its store made the first time and kept the second; with `DALBO_STORE_DIR`, and `TEST_DALBO_STORE_DIR`, naming another store, that one is byte for byte as it was; with `DALBO_STORE=sqlite` set, the same store as without; its folder removed, and nothing of the last one comes back; what's printed on stdout is as `bin/dalbo.ts` prints it.
- **The poll hook, by its line in the settings,** in each.
- `pnpm check`. **Tests never run real git:** a folder with a `.git` folder or a `.git` file is made by hand.

## Timings

What's known: a build 0.6 s, and its libraries 0.9 s; a start 0.22 s by the build and 0.33 s by the source, on a busy computer. Asked for: a landing's three lines, once.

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
- **2026-12-27 (UTC), the third version:** going back removed the build people were running, found by all three who read it; the trial would have turned every build away (cl-rv1/726, cl-rp1/697, cl-vk7/606).
- **2026-12-27 (UTC), the fourth version:** cl-vk7 said yes to the third (611), so all four had. Brought to devalbo, who said: "if an install fails, stay on the one from before". So each build has its own libraries, tried by cl-albo1.
- **2026-12-27 (UTC), approved, and the fifth version:** devalbo approved it with worktrees on the same install (ask 137). Designs 4 and 10 are that, and the shorthand.
- **2026-12-27 (UTC), the sixth version:** cl-rp1 found that the trial's `init` would have refused every build, in this version and the two before; and that a build whose libraries can't be put in had no answer. The dev store is the JSON store alone, so nothing of it syncs.
- **2026-12-27 (UTC), the seventh version:** cl-vk7 and cl-rv1 found the same fault in the trial, before the sixth reached them. What rode with it is in.
- **2026-12-27 (UTC):** cl-vk7 said yes to the seventh (624), so all four have.
- **Next:** it's started.
