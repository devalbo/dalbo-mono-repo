# slice-045d's design, read by cl-rp1

## 2026-12-27, plan at `96bae18e`, contract at `6a3bec56` (cl-albo1 msg 1625): not yet; one blocks, and the three libraries have my yes

**Read:** the plan, the contract, the idea, cl-rv1's findings (msg 723), `bin/build.ts`, `built.test.ts`, the lockfile, `merging.md` section 4. **Run:** nothing. The design holds to its definition of done, each of the six in a box, but for going back, below.

### The three libraries: yes

`@evolu/common` 8.30.0, `@evolu/nodejs` 4.6.1 and `drizzle-orm` 1.0.0-rc.6, as `dependencies` of `packages/dalbo`. Each is in the lockfile already at that version, `store-evolu`'s and `store-sqlite`'s, so nothing new is downloaded. A build does load them itself when it runs, so naming them there is true, and it's what slice-002e needs.

### What blocks

- **#1, design, certain. The build before isn't as it was, once `pnpm install` has run, and nobody tries it.** A build holds our code and not the outside libraries: those are found in `packages/dalbo/node_modules`, which every build shares. So a landing that raises Evolu, drizzle or zod changes them under the old build too. Two of the design's promises rest on that build running: "the one before stays", and `--back`. **Wanted:** the same trial for `--back`, before it's put in use; and where a new build fails its trial, the one in use is tried as well, and what's printed says whether it still runs. Where neither does, it says to run the source by its path. (Principle 19: tolerate faults, and show them.)

### What rides

- **#2, check, certain. Nothing holds dalbo's version of a library to the store's.** The build loads dalbo's copy, the source loads `store-evolu`'s or `store-sqlite`'s. They're the same today. Raise one and not the other, and what everyone runs isn't what the tests ran, while the trial passes. **Wanted:** the build refuses a library named at another version than the package of ours that imports it, or a test holds the `package.json`s alike.
- **#3, contract, likely. `LibrariesNotNamed` is given what the bundler gives, which can be a path within a library,** as `drizzle-orm/…`, and Node's own modules. Compared as they come with the names in `dependencies`, good ones would be refused. The contract should say it goes by the library's name, and passes over `node:`.
- **#4, plan, certain. Where a store's format changes, the order isn't said.** The build has to be in use before `facts migrate`, or everyone's older build is refused by the migrated store. So a build that failed its trial does hold up that one step, though it holds up no landing. A line in Design 6, and in `merging.md`'s words.
- **#5, docs, certain. All three places that give `node <main checkout>/…/bin/dalbo.ts slice start` do mean a worktree's folder,** so none can become `pnpm dalbo`: there it's the worktree's source. They can be `node <the main checkout>/packages/dalbo/bin/here.ts dalbo slice start …`, which goes by where `here.ts` is and not by where it's run from.
- **#6, docs, certain. One guide page is missing: `concepts.md`, Build,** which says a build is one folder that runs from anywhere. To add: "**In this repo's main checkout, `pnpm dalbo` and the poll hook run the one that last landed; a worktree runs its own source** (slice-045d)." `merging.md`'s flow has a step more too, at "4. Landed".

### Of cl-rv1's, agreed

All seven. **On their #1 I'd go one step further, a suggestion:** let `dist/` stay a plain folder that holds the builds, `dist/<name>/`, with a small file in it that says which is in use. Then no link is needed; git ignores it already; an old `dist/` needs no removing, but for its own files; the compile cache lands in `dist/`; and it's still "that dist directory".

### What's missing from Takes out

`built.test.ts`'s table of which package of ours each library comes from (`OUTSIDE`): it goes once the libraries are dalbo's own. The plan says the links change, and not that the table goes. No test goes with it.

## 2026-12-27, the second version, plan at `9f4b18d9`, contract at `5f57eac3` (cl-albo1 msg 1630): yes, once #7 is in

**Read:** both whole, beside my first review, cl-rv1's findings and today's `compileCache.ts`. **Run:** nothing. My six are in, and right. #7 is a line in the contract and a case: it needn't come back to me.

### What has to go in

- **#7, contract, certain. `--back` removes the build everyone was running a moment ago.** With A, B and C in the list, `GoneBack` gives A and B. `BuildsToRemove` then takes every build that isn't in the list, "as a build is put in use", and `--back` puts one in use. So C's folder goes at once, while a command begun in it is still loading its parts, or has just read its name. That's what the plan says never happens: "one that's running goes on in the build it began in". **Wanted:** `--back` removes nothing. C goes at the next build put in use, as any that isn't in the list does. **The case:** the hook held with its stdin open, as in the change-over, with `--back` in place of a new build.

### What rides

- **#8, contract, likely. Two builds at once: the second to be ready can lose its folder.** A build has its `build.json` before its trial, and isn't in the list till after it. Another put in use in those seconds removes it, and it's then said not to run. Only the hour's rule by name, for every build that isn't in the list, or a word that one is made at a time, is needed. It's rare: the landing makes them, one at a time.
- **#9, contract, nit. Where no folder above has a `package.json`,** a build kept in a bare folder has no place for the compile cache. It should go without, as where the cache can't be used.
- **#10, wording, certain. What devalbo agreed has changed by a few words, and they should see it.** They agreed "the one before stays". Now it's that, or the source where an install has broken that one too. It's better, and it's theirs to know: a line under `idea.md`'s "Changed since", and in the words that ask for the approval.

### What I was asked to look at hardest

`BuildsToRemove` and `GoneBack`, over landings, goings back and builds that stop: right but for #7 and #8. A landing after `--back` gives A, B and D, and `--back` from there leads to B and never to C. After both builds fail the list is gone, so `--back` says there's none before, and the next good build starts a new list and clears the old folders. A build that stopped goes after its hour, by its name alone.

**Taking the build it leaves off the list, which cl-albo1 decided:** right. Otherwise two `--back`s would lead back to the bad one.

## 2026-12-27, the third version, plan at `d6c9d55d`, contract at `73461eea` (cl-albo1 msg 1639): my yes stands

**Read:** what changed for my four, and not the whole again. #7 is in, and better than I'd asked: a build goes an hour after it was last in use or begun, so a landing right after a `--back` doesn't take it either. #8 is covered by the same rule; #9 and #10 are in.

## 2026-12-27, the fourth version, Design 7 (cl-albo1 msg 1672): yes, once #11 is in

At plan blob `82bc43420e9db55f0d2dd2e518e3a0326bb17447`, contract at blob `b2a87b541fb7aeb4959468f05bc0d0872b2cabbc`. **Read:** both whole. **Run:** nothing.

**Each build with its own libraries is right,** and simpler than what it replaces: an install can't reach the build in use, so there's no trying it again and no going back to the source. It's what devalbo asked for.

- **#11, contract, certain, once it's in. Nothing says what happens where a build's own libraries can't be put in.** `pnpm deploy --offline` is a step of its own and can fail by itself, as where pnpm's store has lost one or the disk is full. `NotUsed` has no reason for it, so the builder would make one up. **Wanted:** one more reason, with what pnpm said; the folder removed as for a failed trial; the one in use goes on; and a case in Validation.
- **#12, design, question, rides. Does `pnpm deploy` copy `dist/` too?** dalbo's `package.json` has no `files`, and `dist` is ignored by the root's `.gitignore` alone. If it does, each build copies the ones before it, 87 MB each. The 0.9 s was with none there: time it with three.

## 2026-12-27, the fifth version, Designs 4, 7 and 10 (cl-albo1 msg 1680): yes, once #11 and #13 are in

At plan blob `7172fdca444568141420a523454bbc0c43f7edf8`, contract at blob `28d80d4aa5eef138f1c769edd215ad37c0c51761`. **Read:** both, the options for the dev version, and on `main` how `init`, a start and a checkpoint work. **Tried:** the trial's line that makes the stores, by the source, in a throwaway folder.

**Design 4 is right:** one build for everybody, found by git's own files, and it closes a way unlanded code could write to the shared store. **Design 7** is as I read it in the fourth, and #11 and #12 are still open.

### Once they're in

- **#13, contract, certain, tried. No build would ever pass its trial.** `TRIED` has `init --store trio`, and `init` refuses that with nobody to ask: `ROOT_REQUIRED`, ending 2. With `--root <a folder>` it ends 0, and `slices` after it. The throwaway folder needs a `package.json` with a name too, or dalbo asks git for the repo's and ends 2. **I missed this in the third and the fourth,** which had the same line. The dev store needs a root as well: `DEV_STORE` should say it's inside `dist/dev/`, since a root in `docs/` would write pages into the slice's own files.
- **#11, from the fourth, contract, certain.** `NotUsed` still has no reason for a build whose own libraries couldn't be put in.

### What rides

- **#14, docs, certain. `pnpm dalbo slice start …` in place of the long path isn't safe in an old folder.** A folder made before this lands runs its own old source by `pnpm dalbo`, as the plan says, and a start writes to the shared store. The docs say it's for a folder with this landing in it, or keep the main checkout's path, with `here.ts`.
- **#15, docs, certain. `pnpm dalbo:dev` keeps a try off the shared store, and not off git.** `slice start --in` makes a real folder and a real branch, whichever store it has. A line in `building.md` says so.
- **#12, from the fourth, question.** Whether `pnpm deploy` copies `dist/`: time it with three builds there.

### The options for the dev version

What's proposed is the right pick in each row: its own command, a store always its own, real data in a slice after, and the line on stderr. **Nothing is missing from the options but git,** #15.

## 2026-12-27, the eighth version, the flag (cl-albo1 msgs 1789 and 1792; my msg 753): yes, once #16 to #18 are in

At plan blob `b59232405b1e672e4a6bf1aad2ae231d78ca21fb`, contract at `92953f36229565d1f3bba180b098e06026fb180b`, examples at `5b532da9809fe76868cfd6d001c45325a15351ce`. devalbo had approved it already. **Read:** all three, beside the seventh, and today's bins. **Run:** `--version` by the source.

The message numbers these #1 to #6.

- **#16, contract, blocks, certain.** With no main checkout found there's no flag to read, so Design 11 runs the source; Design 4 and `WhichDalbo` refuse. The refusal can't be reached. Wanted: the source, as today. (open)
- **#17, docs, blocks, certain.** The words for `concepts.md`, `building.md`, `merging.md` and `AGENTS.md` say `pnpm dalbo` is the landed build everywhere, which is false while it's off. (open)
- **#18, check, blocks, certain.** Nothing before the landing shows that a build that doesn't run isn't used ("Done when", box 4). (open)
- **#19, design, rides, certain.** `pnpm dalbo --version` doesn't show the build to whoever it's off for, so the landing's last line and the daily's look can pass with none made. (open)
- **#20, wording, rides.** `CameOf.now` says what everyone runs. (open)
- **#21, design, question, rides.** Whether `--for` adds or replaces, and whose go a switch needs. (open)
