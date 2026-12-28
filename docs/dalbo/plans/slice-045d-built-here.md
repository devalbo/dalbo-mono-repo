# slice-045d: this repo runs the dalbo it built

Branch `slice-045d-built-here`. Decided by devalbo.

Affects: `packages/dalbo`: `bin/build.ts`, a bin more, `src/workspace/shipped/`, its `package.json`; the root's `package.json`; `.claude/settings.json`; the README, `AGENTS.md`, `.claude/commands/dalbo.md`

**State: approved by devalbo, 2026-12-28 (UTC), "yes" (ask 154), the eighth version with its readers' six corrections;** its contract passes the contract check against `main` at `b88865925e03b0319a24fc75af69b17600cd131b`. **The eighth was approved 2026-12-27, "yes" (ask 150):** it lands with the built dalbo switched off, and is tried by use. The seventh was approved that day (ask 137), and cl-rv1 is building; its step 1 is as it was. By cl-albo1. What's changed: the Goal, Done when, Designs 4, 6 and 11, the steps and Validation.

## Why this slice

devalbo, 2026-12-27: "we should update our landing to publish to that dist directory and use that for this repo now... what will that take?" slice-045b builds dalbo, and nobody runs what it builds. So a build that doesn't run isn't noticed, and there is one: since slice-031b, `packages/dalbo/dist/` can't find Evolu's libraries. bfg is to install this same build.

## Interview

- devalbo, 2026-12-24: "i think i'd also like the clanker /dalbo command to leverage the built/under test version of dalbo when we get that packaged up/available".
- devalbo, 2026-12-27, of the fourth: "i'd rather worktrees also run from the same install"; then "yes, approve 45d with worktrees on the same install... we should brainstorm a way to have a shorthand for "dev version of dalbo" for clankers to use when doing their own testing"; and of the shorthand, "give it all the options to propose in design to get review feedback".
- devalbo, 2026-12-27, told that an install could break the build before too: "if an install fails, stay on the one from before".
- devalbo, 2026-12-27, to the definition of done, and to this being designed next: "yes".

## Goal

The dalbo that last landed is built, and anyone can be switched to it or back in a moment. Who is, is decided apart from the landing. slice-045e, to be added, is everyone on it for good.

## Done when

- [x] **It lands switched off, and nothing changes for anybody:** `pnpm dalbo` and the poll hook run what they ran before.
- [x] **It's switched on for one clanker, or for everyone, and off again, with one command,** which works whatever state the built dalbo is in.
- [ ] **Whoever it's on for runs the one build, the main checkout's,** in the main checkout and in every worktree, and `pnpm dalbo --version` names the commit that last landed.
- [ ] **A landing makes it,** after `main` has moved: installed, built, tried, and only then the one to use. One that doesn't run isn't, and whoever is on it goes on with the one before.
- [x] **A worktree's own source is run by a name of its own, `pnpm dalbo:dev`,** on a store of its own, and never reaches the shared one.
- [x] **A build that needs a library dalbo doesn't name, or names at another version than it's tested with, isn't used,** and says which.
- [ ] The docs in the same commits: the README, `AGENTS.md`, `.claude/commands/dalbo.md`, each saying what's so with it off and with it on; on `records`, `merging.md`, `concepts.md` and `dailies.md`.

## Design and contracts

### The subslices

This is one, a builder and a reviewer who isn't the builder. **slice-045e follows it, to be added:** the trial by use, the tests of what goes wrong, everyone switched on, and the flag taken out.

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
4. **The launcher: who runs what is chosen by a small bin, `bin/here.ts`,** which asks git nothing and loads nothing of dalbo's, so no build can break it (devalbo, 2026-12-27: "do we need some kind of dalbo launcher proxy?"). **It asks first whether the built dalbo is on for whoever runs it (11). Where it isn't, it runs the source of the folder it's in, as today, and says nothing.** The rest of this is where it is on. **A worktree runs the main checkout's build, as the main checkout does** (devalbo: "i'd rather worktrees also run from the same install"). It finds the main checkout by files alone: `.git` is a folder there, and in a worktree a file that names git's folder for it, whose `commondir` leads to the main checkout's `.git`. **A path in either that isn't a whole one is read from the folder of the file it's in:** newer gits can write them so (cl-vk7/618#2). Tried on two of this repo's worktrees. Then it reads `in-use.json` there. **It loads `node:` alone,** and knows a build's name by a pattern of its own: it's source, so it's new the moment `main` moves, before the install (cl-vk7/606#4). Then it loads the bin that's meant, in the same process, its own first word taken off, since that one reads its words from the third on. The folder it's run in stays, so a command's repo and branch are the worktree's.
   - **`pnpm dalbo` is `node packages/dalbo/bin/here.ts dalbo`,** and the poll hook's line in `.claude/settings.json` is the same with `pollHook`.
   - **With no build there, as in a new clone, it runs the main checkout's source,** and says so in one line on stderr. Never the worktree's: that's what hasn't landed. The hook says nothing: its output is Claude Code's.
   - **A worktree whose main checkout isn't where git's files say** runs its own source, as today: the flag is in the main checkout, so there it's on for nobody (cl-rp1/753#1). What's done there once the flag has gone is slice-045e's.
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
   pnpm dalbo:use
   ```

   **Then the slice's state, and the push,** so the state is written by the dalbo that landed (cl-ops1/801). The last line names the landed commit, or the landing says it doesn't. cl-ops1 runs these, and is the first it's on for. It's done at every landing, one that changed nothing of dalbo's too: it takes a few seconds, and a build says its commit.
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
8. **A landing that made no build is seen by the daily,** which looks whether `pnpm dalbo:use` names `main`'s head (cl-ops1's offer, taken). A look at every command would ask git each time.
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

11. **The flag: who the built dalbo is on for** (devalbo, 2026-12-27: "would a feature flag for cutover help alleviate the need for some test cases?"; "more of a "test by doing" situation?"; "yes"). `packages/dalbo/dist/built-for.json` in the main checkout: everyone, or these clankers, by `DALBO_CLANKER`. **No file, or one that can't be read, is nobody,** so what goes wrong with it leads back to what works today.
    - **`pnpm dalbo:use built --for cl-ops1`, `pnpm dalbo:use built`, `pnpm dalbo:use source`.** `bin/use.ts`, `node:` alone too. It's in force at the next command, with no session started again, and prints who's on. `built` is refused where there's no build to run. **`--for` adds to who's on; `source --for cl-ops1` takes one off; `source` alone, everyone** (753#6). With no words it prints the build in use, its commit, and who's on, and changes nothing: **the landing's last line and the daily read that,** since `pnpm dalbo --version` tells the build only to whoever it's on for (753#4).
    - **Whose go:** devalbo's, for `built`; the build coordinator runs it. `source` anyone may run where the built one fails them, and says so after. **With a landing under way it's the same, `pnpm dalbo:use source`,** then the landing goes on by the source; cl-ops1 tries it once before the day begins (969).
    - **Not in `config.json`, where the other flags are:** to find that takes the store's folder, and to read it takes dalbo, and this has to work where dalbo doesn't.
    - **What ends it, by the guide's rule:** slice-045e. Everyone has been on for a week of landings with nobody put back; then `built-for.json`, `bin/use.ts`, the launcher's question and their tests go. Till then the daily's part 23 names it, by hand, since `dalbo config` doesn't show it.
    - **What it can't undo is what's been written to the shared store.** The build is made of the same source, after the same checks, and never brings the store up by itself.

### What it changes, and what that reaches

- **Adds:** `bin/here.ts`; `bin/use.ts` and `pnpm dalbo:use`; `dist/built-for.json`; `bin/dev.ts` and `pnpm dalbo:dev`; `dist/in-use.json` and a folder each build, its libraries in it; `--back`; the trial, and the refusals of a build.
- **Reworks:** `bin/build.ts`; `compileCache.ts`, where a build's cache goes; the root's `dalbo` script; the hook's line, and its copy in `skills/dalbo-work/` where a test holds the two alike. The three docs that give `node <the main checkout>/packages/dalbo/bin/dalbo.ts slice start …` say `pnpm dalbo slice start … --in <the new folder>`, typed in the main checkout, as each start has been made since `--in` was there. So no folder older than this landing starts a slice by its own source (cl-rp1/712#14), and the long path isn't needed (cl-rp1/696#5). `AGENTS.md`'s "only `main`'s dalbo is used on the shared store" says that `pnpm dalbo` is that everywhere for whoever it's switched on for, and in the main checkout for everyone, and names `pnpm dalbo:dev` for a try.
- **Takes out:** the emptying of `dist/`; `built.test.ts`' table of which package each library comes from. No test goes.
- **The guide's pages, and their words:**
  - `merging.md`, at the land, and a step in its flow: "**Then the build, for whoever it's switched on for** (slice-045d): in the main checkout, once `main` has moved, `CI=true pnpm install --offline --frozen-lockfile`, `pnpm dalbo:build`, and `pnpm dalbo:use`, which names the commit that landed and who's on; then the state and the push. A build that doesn't run isn't used, and what's printed says which is in use: tell devalbo. A store is migrated only once the new build is in use. `pnpm dalbo:build --back` goes back to the one before."
  - `concepts.md`, Build: "**In this repo, for whoever it's switched on for (`pnpm dalbo:use` says who), `pnpm dalbo` and the poll hook run the one that last landed, in the main checkout and in every worktree. For anyone else they run the source of the folder they're typed in. `pnpm dalbo:dev` runs the folder's own source, on a store of its own** (slice-045d)."
  - `building.md`: "**Try what you're writing with `pnpm dalbo:dev`** (slice-045d): your worktree's source, on a store of its own. `pnpm dalbo` there is your own source, on the shared store, unless the built one is switched on for you: don't try with it. `dalbo:dev` writes to real git all the same: try `slice start` in a scratch clone."
  - `dailies.md` and its scripts, by cl-ops1: the reads they make by a worktree's path are by `pnpm --silent dalbo` (838).
  - `dailies.md`, by cl-ops1: `pnpm dalbo:use` in the main checkout names `main`'s head; and part 6 times what cl-ops1 runs.
- **Reaches:** nobody, as it lands. Whoever it's on for: what's printed is the same, and in a worktree `pnpm dalbo` no longer runs what's being written there; `pnpm dalbo:dev` does.
- **Crosses:** slice-033c changes what commands do, and not how they're started; slice-047b, `bin/check.ts`. Neither is these files.
- **Not here:** real data for `pnpm dalbo:dev`, a subslice after this; dalbo in another repo, slice-002e; the scenarios on the build, slice-045c; the commit hook, which each worktree runs from its own source.

## Implementation steps

1. The libraries named, and the build refusing one that isn't.
2. A folder each build, the trial, which is in use, what's kept, `--back`; the compile cache.
3. The launcher and the flag: `bin/here.ts`, `bin/use.ts`, the script and the hook; `bin/dev.ts`. After the folders, since switched on it needs one to run (cl-rv1/781#1).
4. The docs. The first build is made by the landing itself.

## Validation

**Before it lands** (devalbo, 2026-12-27, of trying it by use, "yes"):

- **Switched off, all is as it was:** no `built-for.json`, one that's empty, one that isn't JSON, one naming somebody else, no `DALBO_CLANKER`, and a worktree whose main checkout can't be found. In each, in the main checkout and in a worktree, `pnpm dalbo` prints what `bin/dalbo.ts` of that folder prints, on both outputs, and so does the poll hook. With a broken build there too.
- **Switched on for one:** they run the build, another clanker the source. Off again, and they run the source, with the build's folder gone as well.
- **`pnpm dalbo:dev` never reaches the shared store:** with `DALBO_STORE_DIR`, `TEST_DALBO_STORE_DIR` and `DALBO_STORE` each naming another, that one is byte for byte as it was.
- **The real build runs where it's written,** in a scratch copy, with nothing linked by hand. Today's fails there, seen first.
- **A build with a bin that can't load isn't used,** and the one before is still named in `in-use.json` (cl-rp1/753#3).
- **Libraries:** one installed and not named; one named at another version; `drizzle-orm/…` and `node:fs` passed.
- **The rest by its unit tests,** as every line has: the rules for what's kept, removed and gone back to; a `.git` file whose path isn't whole. **Tests never run real git:** a folder with a `.git` folder or file is made by hand.
- `pnpm check`.

**By use, once it's landed: slice-045e's first part.** On for cl-ops1, for a day with a landing or more in it. In that day, on purpose and once each, with what came of it written down: a broken build put forward; an install that fails; gone back, and forward again. Then its tests of those three and of a build changed over under load, with the poll hook held open across it, before it's on for everyone.

**Not tested unless it happens:** three builds at one commit; one build's trial while another is put in use; a build that stopped an hour ago; `--back` past two that don't run. Each leaves somebody on the source at worst, by one command.

## Timings

What's known: a build 0.6 s, and its libraries 0.9 s; a start 0.22 s by the build and 0.33 s by the source, on a busy computer. Asked for: a landing's three lines, once.

## Verification record

| Step                           | Commit     | Verified by                                                                                                                               | Came back                                                                                                                                                                   |
| ------------------------------ | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 to 4                         | `f0542501` | cl-rv1, who built it: its unit run, 2,650 passed, statements at 100%; `tests/integration/bins`, 54 passed; 11 faults planted, each caught | its cleanup, below                                                                                                                                                          |
| all, with `main` at `2d92c82a` | `8d222ffb` | cl-rv1: `pnpm check`                                                                                                                      | passed at the merge, 20 m 6 s beside another whole check: 2,663 of dalbo's unit tests, 314 integration, 97 property, 847 scenarios; load 35 as it began, seen as high as 95 |
| all                            |            | cl-rp1, who didn't build it                                                                                                               |                                                                                                                                                                             |

**Not ticked in Done when:** the two that a landing alone can show, the build made by one and named by `pnpm dalbo --version`; and the docs, as `dailies.md` is cl-ops1's to write. The rest of the docs are in.

**Not shown by any test:** the trial's own store, all three kinds, syncs to a relay on this computer where one runs, with keys of its own, and to no other.

## What went differently from the plan, and why

- **`--back` threw where a build before had its `build.json` cut short,** found by trying it. It's passed over now, as one that doesn't run is, with a case.
- **A cleanup ran out of time once,** on a loaded computer, with a fault planted: `inUse.test.ts` makes some fifteen builds of 87 MB, and they were all removed in the preset's 15 s. Each test removes its own copy now, as it ends.
- **`spelled.ts` allows four option words in the source:** the contract's `--version`, `--store` and `--root`, which are what the trial types, and the launcher's `--for`. The launcher can't load the catalog.
- **Merged with slices 055h, 061 and 055i:** `AGENTS.md` has both sides, that cl-ops1 starts a build, and the command as it is here. **cl-ops1 signs it,** with devalbo's words of go (devalbo, 2026-12-28: "clankers that run commands on their own now sign it as themselves since i'm not directly approving them").
- **The guide's words** in `merging.md`, `concepts.md` and `building.md` say they're so from this slice's landing.
- **No test went.** `built.test.ts` lost its table of libraries linked by hand, as planned, and its helpers are in a file others use.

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
- **2026-12-27 (UTC), the eighth version:** a flag, by devalbo's word, so it lands sooner and is tried by use; the launcher called that.
- **2026-12-27 (UTC):** approved by devalbo, "yes", before its readers had answered.
- **2026-12-27 (UTC), corrected:** cl-rp1's six (753), cl-rv1's two (781) and cl-ops1's line (969) are in. The refusal in a worktree with no main checkout is gone, since it could never be reached; `--for` adds. Told to devalbo.
- **2026-12-28 (UTC):** built by cl-rv1, all four steps, and eleven faults planted, each caught.
- **Next:** cl-rp1's review.
