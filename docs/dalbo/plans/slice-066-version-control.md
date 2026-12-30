# slice-066: version control is asked through an interface, and git is behind it

Branch `slice-066-version-control`. Decided by devalbo.

Affects: `packages/version-control` and `packages/version-control-git`, both new, with the suite of 12; `packages/dalbo`, three programs in its `tests/` too; `packages/limits`; and, in its second part, `packages/brands`, `lint`, `vitest-preset` and `codemods`

**State: approved by devalbo with its contract and `quickpickle` 1.12.0, 2026-12-29T16:52:37.603Z, "yes" (ask 271): the seventh version, 2026-12-29 (UTC), by cl-albo1, signed off by cl-rv1 (1035) and cl-rp1 (950), and by cl-vk7 but for the two that are in now (890),** brought up to `main` at `6aed73c1`. It takes the sixth's place, `73b39deb`: its words now hold for Fossil and Jujutsu as well as git, a repo says which system it's in and nobody decides by that (devalbo, by cl-ops1's [research](research/version-control-survey.md)), and `Conflicts` says more (cl-rp1/947). Its definition of done is agreed. Built after slice-063, and before slice-049.

## Why this slice

devalbo, 2026-12-28: "the version control interface needs to become the "thing other code talks to" and we need to put git behind it so it can't be imported willy nilly". dalbo has the interface, `Code`, since slice-002. But on `main` today git is started in 22 files, 10 of them in the checks' packages and 3 in dalbo's `tests/`, each with its own way to say it failed: three more than at `cf563f06`, a day before. Three more read git's own files. slice-049 cuts dalbo into packages, and each would take its git calls along.

## Interview

- devalbo, 2026-12-28, of what done means: "yes".
- 2026-12-29T13:43:07.097Z: "i feel like the version control interface should abstract away the "which repo this is", rather than raw git".
- 2026-12-06: "there should be an interface at a higher level that maps to these commands, but the interface should be WAY more intent based, and git just happens to be the store where it resolves".

- 2026-12-29T15:52:05.114Z, of research into Fossil and Jujutsu: "no, don't add support, but use their common features to inform what the interface supports, along with the constraint of functionality we get from git today (or use that constraint to guide changes)".
- 15:57:47.502Z: "each repo type should be able to come up with its own unique identifier and identify itself". 16:04:40.205Z: "however, it's going to be a real code/pproccess smell if a clanker makes decisoins based aon a type determination". 16:07:02.175Z: "no, that ID method is useful, so we shouldn't prevent it because it can be misused... we do, however, need to swiftly and mercilessly punish misuse".

## Goal

Everything that wants to know what's committed asks in dalbo's words, and one package knows it's git.

## Done when

- [x] **One package has the interface,** in dalbo's own words, and names no system. _Shown by:_ `packages/version-control/src/`, where `starts-git` finds only the refusal of a path with `.git` in it (`checkpoints.contract.ts`), listed for good.
- [x] **Nothing dalbo does changes:** the same git commands are run for each thing asked. _Shown by:_ dalbo's unit tests over the scripted git, but for what Design 9 lists and the differences below; and a repo's twelve letters, the same as `main`'s in the six places Validation names.
- [x] **Each thing the interface promises has a scenario that holds git to it,** in a real repo (devalbo, 2026-12-29T15:32:55.930Z). _Shown by:_ the 34 scenarios of `packages/version-control/shared-test`'s guarantees, VCS-01 to 34, in `packages/version-control-git/tests/features/`, each seen to fail with a fault planted in git's package; and `test-tags`, which fails for a guarantee with no scenario.

### slice-066a's

Three of slice-066's, which need step 5, so they're this subslice's to tick; slice-066 isn't done till they are (cl-vk7/952, cl-albo1/2492, cl-ops1/1486). devalbo, 2026-12-29T22:33:11.915Z: "if you need to create subslices because of discovered work, do so, just link it back to the source slice and reference/decision docs and messages".

- [x] **One package has git, and it's the only code that starts it,** but for a line a person typed in a block. _Shown by:_ `starts-git`, whose list came down from 26 files to 12, each there for good with why.
- [x] **Anything else that starts git, or imports git's package, fails `pnpm check`,** but the one place that puts the two together. _Shown by:_ git started by `brands`, git's package taken by `codemods`' own program, and given on by its `versions.ts`, each planted, and each refused.
- [x] **The checks' packages use the same interface.** _Shown by:_ `bin/versions.ts`, in each of `limits`, `lint`, `vitest-preset` and `codemods`, the one file of the package that names git's; and `brands`, handed what it needs.

## Design and contracts

### The subslices

Two, each signed by itself. **slice-066,** steps 1 to 4: the two packages, dalbo on them, the check, with the checks' files on its list, and the suite. **slice-066a,** step 5: the checks' packages on them, and the list empty but for what's there for good (devalbo, 2026-12-29T22:33:11.915Z: "if you need to create subslices because of discovered work, do so, just link it back to the source slice and reference/decision docs and messages"). Its page is `slices/slice-066a/idea.md` on `records`. slice-066 lands first, by itself, and stays open till slice-066a has landed (cl-ops1/1484). **slice-049b waits for both.**

### The design

Contract: `versionControl.contract.ts`, beside this.

**What's in the interface, by one rule** (devalbo's word, put as a rule by cl-ops1). What git, Fossil and Jujutsu all have, git gives today and something of ours asks is in, in words true of all three. What git alone has, and we use, is in a small interface by itself, `Depths`. What git hasn't, or nothing asks, is out.

1. **`packages/version-control` has the interfaces,** over `brands` and `facts`, which have the words for a commit, a branch and a path. It starts nothing, and runs in a browser.
2. **`packages/version-control-git` has git,** all that's in `adapters/git/`, `commits/gitCheckpoints.ts`, `gitStatus.ts`, `triedMerges.ts`, the git half of `committedFiles.ts`, `adapters/node/checkout.ts`, and the question `adapters/node/kept/checksLook.ts` asks. Its first entry is given what runs a program; `./node` runs it itself, for the checks.
3. **Small interfaces, and each user takes what it needs.** `Checkpoints`, `TriedMerges`, `StartLooks` and what makes and finds a slice's branch move as they are. `WorkingFolder` and `History` are new, and take the rest of `Code`; `Depths` is new, for what git alone answers: `atByFiles`, `everHeld` and `hashOf`; `Conflicts` is new, for `pnpm imports:by-name` alone. **A user of `Depths` or `Conflicts` is handed it, and never looks for it by asking which system there is.**
   - **What's dalbo's own stays in dalbo,** made of what's asked: `landed`, which knows dalbo's folders, and asks `top` first; and `running`, which reads files.
   - **The commit a run is at is asked with nothing started,** `atByFiles`, from git's own files, as `checkout.ts` does today: it's asked on every run, and a process would cost more than the row it's for. `running` is handed it.
   - **`StartLooks` loses `onLine` and `changed`,** being `beenAt` and `WorkingFolder`'s `changed`. `Code.hasUncommitted` goes, being `changed` with nothing in it: `check/beforehand/whereRun.ts` asks that.
   - **Which repo it is, is asked by that name, `whichRepo`,** and answered with a `RepoIdentity`: the system, and its own `RepoId`. Today three places take the first commit there is and cut it to twelve letters themselves. The `RepoId` is the same to the letter, since each store's folder is named by it, and rows and folders go on having it alone. **It stays twelve digits till there's a second system,** whose own may be of another shape: nothing needs it wider now, and 63,193 rows are held to it. **So it's the same in every whole clone, and in each worktree whose branch began where `main` did, and not elsewhere:** `records`, whose branch has a beginning of its own, is another repo to it, and so is a clone cut short, and one that an older history was merged into (tried by cl-vk7 and cl-rv1). That's so today, and the contract says it; mending it is item 400. **That it's asked once a command,** and not five times, is the slice after slice-049's breaking apart (devalbo, 2026-12-29), and needs no change here.
   - **A folder on no branch is an ordinary answer,** as it always is in Jujutsu. Two ask: `checkRun`, which keeps none with the run, and `checksLook`, which shows none. Neither decides anything by it.
   - **`runSteps` and `printSteps` stay as well,** in `commands/starting/`: they take a list of steps, whoever made it. git's package makes the list.
4. **What each place asks now, by its new name:**

   | Where                                                     | What it asks                                                                                                                       |
   | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
   | `bin/building/asked.ts`                                   | `changed`, within the lockfile                                                                                                     |
   | `bin/building/here.ts`, which reads `.git` for it today   | `worktrees`, of `StartLooks`                                                                                                       |
   | `adapters/node/kept/checksLook.ts`                        | `onBranch`, in words where the name isn't one of ours; its throw taken as null. It still asks nothing under `TEST_DALBO_STORE_DIR` |
   | `lint`'s `listsHeld`, by `limits/bin/gitAt.ts`            | `isWhole`, `at`, `headOf`, `sharedHeadOf`, `leftAt`, `textsAt`; and `everHeld`, of `Depths`                                        |
   | `codemods/bin/codemod.ts`                                 | `changed`, within its files, `ignoredToo`                                                                                          |
   | `lint/bin/importsByName.ts`                               | `Conflicts`, all three                                                                                                             |
   | `bin/run/commitMsg.ts`                                    | `unsettled`                                                                                                                        |
   | `bin/run/scrubCheck.ts`, `limits/bin/nodePorts.ts`        | `files`                                                                                                                            |
   | `brands/bin/printReport.ts`, `vitest-preset`'s `checkRun` | `at`, `changed`, `top`, `onBranch`                                                                                                 |
   | `limits`' `commitMessages`                                | `isWhole`, `headOf`, `sharedHeadOf`, `said`                                                                                        |
   | `lint`'s `codeSmellsDaily` and `countsKeep`               | `at`, `steps`, `textsAt`                                                                                                           |
   | `vitest-preset`'s `quick`                                 | `partedFrom`, `changedSince`                                                                                                       |
   | `vitest-preset`'s `testsKept`                             | `at`, `changed`, `steps`                                                                                                           |
   | dalbo's `tests/tags/testTags.ts`                          | `files`                                                                                                                            |
   | dalbo's `tests/tags/testsKept.ts`                         | `partedFrom`, `changedSince`, `textsAt`                                                                                            |
   | dalbo's `tests/stress/stress.ts`                          | `at`                                                                                                                               |

5. **The checks' own reading of git's print goes with it,** as `changedIn` for `quick`, and the log's for the dailies: each is git's form, and its tests go too.
6. **`brands` can't use the interface,** being under it. So `printReport` and `writeReport` are handed it by each of the 21 programs that call them, in place of asking:
   - **both things they ask,** the commit, and whether anything's changed;
   - **as a function,** called only with `--json`, so a check in words still starts no git;
   - **a throw is caught there, once:** it exits 2, says so, and prints nothing on stdout, as today.
7. **A question that failed throws,** `VersionControlFailedError`, git's words in it. A commit that isn't there is `CommitUnknownError`, with the commit, from `filesAt` and `textsAt`, as today. What's no failure is said at each: a branch that isn't there, a folder in no checkout. A check that goes on without, as today where it had null, catches it where it asks.
8. **The check, `starts-git`,** in `packages/limits`, as `naked-types` is built. **It looks at every TypeScript file of ours but git's own package and the tests:** each package's `src/`, `bin/` and `shared-test/`, its configs, the root's, and dalbo's `tests/tags/` and `tests/stress/`, which are programs and no tests. The other files under `tests/` are left out: they put a stand-in on the `PATH` by git's name, and make git's files for it. Each of these fails:
   - **a string that is git's name, whole, or a path that ends in it,** in quotes or backticks. A sentence with the word in it doesn't: a refusal may say git.
   - **a string that is a name of git's own files,** whole, or a part of a longer path, in a string or a template: `.git`, `commondir`, `packed-refs`.
   - **a shell, whatever it's for,** since its line can start anything: `exec` and `execSync` of `node:child_process`, `shell` given as anything but `false`, and a shell's own name, `sh`, `bash` or `zsh`, or a path that ends in one, as a program. None is used today.
   - **whatever leads to git's package,** by where it leads and not by its name: an import, `import()`, `require`, `export … from`, `import.meta.resolve`, what `createRequire` gives, or a `new URL(…, import.meta.url)`, by the package's name or by its files. It passes only in the files that put the two together: `dalbo`'s `adapters/node.ts` and `bin/building/asked.ts`, and one file in each of `limits`, `lint`, `vitest-preset` and `codemods`. **Those may import it, and never give it on:** what they export has the interface's types, and an `export … from` it fails there as well.
   - **An exception is a row with why,** `starts-git.approved.json`, devalbo's to approve:

     | Files                                                                                               | Why                                                                                 |
     | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
     | `block.ts` and `runBlock.ts` in `commands/cmd/`; `scrub.ts`, `typed.ts`, `usage.ts` in `recording/` | a line somebody typed                                                               |
     | `workspace/shipped/launcher/here.ts`                                                                | it finds the main checkout before any package is installed, so it can lean on none  |
     | `commits/checkpoint.contract.ts`                                                                    | it only refuses a path that has `.git` in it                                        |
     | the check's own file                                                                                | it has the names it looks for                                                       |
     | `vitest-preset`'s `inTests/programLimit.ts`                                                         | `execSync` is in its list of the ways a test starts a program, each held to a limit |

   - **Those still to be moved are a list that only goes down,** the checks' files, till the second part ends it.
   - **Not seen by it:** a name put together from pieces, which is somebody who means to; and the dailies' scripts on `records`, in Python, which are no package's and run beside dalbo, not in it; what isn't TypeScript, the commit hook and moon's tasks; TypeScript under `docs/`, which is no package's, as the contract check on `records`; and a line cut into words, `"git log -1".split(" ")`, which can't be told from a command that's only printed.
9. **Where two places ask one thing in two ways, one way is kept, and the hand-off says which.** Known now:
   - **A look never holds git's lock.** `checkRun` and the checkpoint ask with `--no-optional-locks`, and the others don't. All that only read ask so from now on.
   - **What's committed is read as it was committed,** with `--no-replace-objects`, as `lists-held` does: git can be told to show another object in one's place. **But for `whichRepo`, asked as today:** in a repo joined to an older history that way, the flag would give other letters, and its store's folder would be lost (tried by cl-rv1).
   - **What's changed is asked one way.** Every new file is named, whatever a person's own `status.showUntrackedFiles` says, where `whereRun.ts`, `checkRun` and dalbo's own folders go by that today; a moved file is both its names, where `StartLooks.changed` gives one; and each path asked about is taken as it's written, since `[id].ts` is a pattern to git.
   - **A merge by line is asked in the folder it's for,** where `importsByName.ts` runs `merge-file`: git lays its marks out by that repo's settings, and with `merge.conflictStyle` set it answers another way elsewhere, and `--settle` would settle none (tried by cl-rp1). The sides are named `HEAD`, `before` and `MERGE_HEAD`, as today.
   - **`main` is asked for in full,** `refs/heads/main`, so a tag of its name is never taken for it.
   - **Files' texts at a commit are asked for all at once,** as dalbo's `testsKept` does, where the smells' daily has a process for each.
   - **A step has all its commit says,** where the log's readers ask for the hash alone, or its subject too.
10. **`limits` and `vitest-preset` come to lean on `facts`,** by the interface, which they don't today. So a change in `facts` runs all their checks again; and each of their tasks names `facts` and both new packages in its inputs, or it would pass from the cache on old code. `taskInputs.test.ts` holds that. **It's timed before the second part starts:** the tasks that a change in `facts` runs and doesn't run today, by moon's own word for what was cached, their times added up. If that's over a minute, since everybody pays it at every such change, where moving four words is paid once, `Commit`, `BranchName`, `FilePath` and `FileText` go down to `brands` first.
11. **Nobody decides by which system it is, and four things catch it,** the first three with no reviewer (devalbo, 2026-12-29T16:07:35.619Z: "this would be a great smell to detect, if we can come up with a good way to detect it other than clanker review"). It may be shown and kept; the package is picked where the two are put together. A decision by it means the interface is missing a question.

- **The compiler:** the system's name is held in an object, so `===` with a word, `switch`, a lookup by it and `includes` are each refused (tried by cl-ops1 on TypeScript 7.1.2). Its text can still be taken out, to be shown.
- **`starts-git`:** `"git"` as a value fails outside git's own package already, whatever it's for. **So does `git` as a key,** of an object or of a type, in quotes or plain: `{ git: 3 }[system.shown] ?? 1` gets past the compiler and past coverage (tried by cl-vk7), and it's the one somebody would write meaning no harm.
- **Every unit test runs under a made-up name:** the fakes that stand for version control, in dalbo and in the checks' packages, call their system by a name nobody has heard of. So code for "if it's git" is never reached, and coverage, at 100%, fails. A test that gives git's name to reach it is what a review looks for.
- **Reviews,** for a comparison of its text that's only given back, as `shown.length === 3`, which has no branch for coverage to miss (tried by cl-vk7); and for what's guessed from an ID's shape, or a way of working that turns on the system.
- _Left out:_ running the suite of 12 under another name, since it holds git's package alone, where nobody could decide wrongly; and `store-named` taking systems too, since `starts-git` does it.

12. **What version control owes is a list, and a suite of features holds git to it, on real repos** (devalbo, 2026-12-29T15:32:55.930Z, to cl-rv1: "if we need a way to do "real git trial", let's set up a suite of features to exercise the different VCS interfaces like we did for stores"). By slice-062d's form, its tags and its check, so it's built once that slice is on `main`; steps 1 to 3 wait for nothing.

- **The list is `packages/version-control/shared-test/versionGuarantees.ts`,** each `versions/…`, its words in full the title of its scenario after the system's name. **Each row of a scenario is a system:** git alone today, so jujutsu would be held to it from its first day. devalbo, 2026-12-29T16:52:37.603Z: "yes, and we're going to do scenario outlines for VCS features, right? this would be a good place to expect failures for jujutsu and fossil". **All 34 are outlines, and each has a row for git, for jujutsu and for fossil** (devalbo, 2026-12-29T16:54:47.858Z: "we should add their rows now since we're establishing baseline expectations that will need to be met via implementation... we're also expecting failure because those implementations haven't been done yet").
  - **Each system's rows are an `Examples` of their own, tagged with what brings it:** `@not-built:item-404` for jujutsu, `@not-built:item-405` for fossil. The tag is slice-041's (devalbo, 2026-12-29T16:55:02.597Z: "this would be a good place for a failure expected type of tag"): the row is run, let by only while it fails because that system has no package, and fails the check on any other failure, and on the day it passes.
  - **A row asks for its system from one table, `systems`, in the suite.** git's is its package. The other two have none, and asking says so on the error, as slice-041 reads it. Nothing of either is installed, and no code is written for them.
  - **What it doesn't show:** each stops at its first step, so where either differs from git is learnt when somebody writes for it. A promise that one of them can't keep by its nature, as a stopped merge in Jujutsu, is settled then, with devalbo.
  - **So the suite waits for slice-041,** which is brought forward and cut down to that tag (devalbo, 2026-12-29T16:56:19.954Z: "bring those slices in if it's a dependency"). Steps 1 to 3 wait for neither it nor slice-062d.
- **Four feature files, in `packages/version-control-git/tests/features/`,** in that package's `integration`: run in every check, and taken from the cache unless it or the interface has changed.

  | File             | Guarantee                 | In full                                                                                                                                                                                       |
  | ---------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `working-folder` | `files-once`              | Each file kept or new is given once, one in conflict too, and none that's ignored                                                                                                             |
  |                  | `changed-in-full`         | Every file that isn't as committed is named, a new one and both names of a moved one too, whatever a person's settings                                                                        |
  |                  | `lines-changed`           | Each line that's new, or beside one taken out, is named, and a file that's new or gone is said to be                                                                                          |
  |                  | `where-it-is`             | A folder is said to be on its branch, on a branch whose name we don't take, on none, or in no checkout                                                                                        |
  |                  | `stopped-is-known`        | What isn't settled yet is known, as a merge, a pick or a revert that's stopped                                                                                                                |
  |                  | `at-by-files`             | The commit a folder is at is the same read from the system's files as asked of it                                                                                                             |
  |                  | `path-as-written`         | A path is taken as it's written, whatever characters are in it                                                                                                                                |
  | `history`        | `which-repo`              | A whole clone, and a worktree of the same beginning, are the same repo                                                                                                                        |
  |                  | `short-is-said`           | A clone that hasn't all its history says so                                                                                                                                                   |
  |                  | `no-branch-is-no-failure` | A branch that isn't there is said not to be, and a tag of its name is never taken for it                                                                                                      |
  |                  | `own-line`                | A branch's own line has each merge as one step, with all it brought                                                                                                                           |
  |                  | `parted-where`            | Where two lines parted is found, with what's being merged taken as merged, and none is said where they never met                                                                              |
  |                  | `been-at`                 | A branch has been at its own commits, and never at one that only a merge brought                                                                                                              |
  |                  | `all-that-was-said`       | Every commit that one has and another hasn't is given, with all it says, whatever a person's settings                                                                                         |
  |                  | `as-committed`            | A file at a commit is as it was committed, whatever has been put in its place since                                                                                                           |
  |                  | `texts-in-order`          | Files at a commit are given in the order asked, and one that wasn't there is said not to be                                                                                                   |
  |                  | `ever-held`               | Words that a file ever had are found, those that only a merge brought too                                                                                                                     |
  |                  | `not-there-is-said`       | A commit that isn't here is refused by its name                                                                                                                                               |
  | `conflicts`      | `each-side-given`         | A file in conflict is given as it was and as each side has it, by the name each side has for it                                                                                               |
  |                  | `settled-by-line`         | Changes to lines apart from each other are settled, and changes to one line, or to neighbours, are left in conflict, marked                                                                   |
  |                  | `marked-as-it-stopped`    | A merge by line has the marks that a merge stopped in that folder has, but for the sides' names, whatever a person's settings. What a repo's `.gitattributes` says of one file isn't followed |
  | `makes`          | `start-is-whole`          | A slice's branch and folder are made with its plan in them, or it's said how far that got                                                                                                     |
  |                  | `only-what-was-named`     | A checkpoint commits the files it was given, and nothing else that's changed or not yet committed. What was put forward before it began is the command's to refuse, by `state`                |
  |                  | `trying-changes-nothing`  | Trying a merge changes no branch and no file, and nothing that's not yet committed                                                                                                            |
  | all but `makes`  | `asks-without-a-lock`     | Every question is answered while something else holds the repo                                                                                                                                |
  |                  | `asking-changes-nothing`  | Every question leaves each file, each branch and each recorded commit as it was                                                                                                               |
  | all              | `failed-is-never-empty`   | A question that can't be answered is a failure in the system's own words, and never an empty answer                                                                                           |

- **It never reaches a person's git:** each scenario makes its repos in a throwaway folder, with a `HOME`, a global and a system config of its own, no prompt, and no way to fetch but from a folder. **Every `GIT_…` it was started with is dropped first:** git gives a hook `GIT_DIR`, which wins over the folder, and a commit made in a new folder went into another repo by it (tried by cl-rv1). A test of the suite itself, run with `GIT_DIR` set to a decoy: the decoy, the person's settings and the repo it's run in are as they were.
- **`starts-git` knows it as the one place under `tests/` that may start git.** Any other test that starts real git isn't seen by it, since 115 of them have git's name for a stand-in: that's held by review, as now.
- **AGENTS.md's rule changes with it,** agreed by devalbo, 2026-12-29T15:41:24.687Z, "ok for one change to allow real git": "**Tests never run real git, but for one suite,** `packages/version-control-git/tests/`: in repos it makes in a throwaway folder, with settings of its own, no network and no credentials."
- **What has no guarantee of its own is asked in another's scenario:** `at` and `top` in `where-it-is`, `keeps` in `files-once`, `has` and `sharedHeadOf` in `no-branch-is-no-failure`, `hashOf` in `as-committed`.
- The scenarios are written by somebody other than its builder.

### Three things done means differently, for devalbo

- **"The one place that puts the two together" is one file in a package,** six files in all, each named in Design 8. One for all of them would be a package that every checker leans on, and that leans on git.
- **"The same git commands" is but for Design 9's six.**
- **One file outside git's package still reads git's own files,** the launcher, `launcher/here.ts`: it runs before any package is installed. It starts nothing.

### What it rests on

git is 2.50.1. Each command is one we run today, or that slice-047d brings, but for the one that's not used.

| It relies on                                       | The source says                                                                                        | Where                                                    | So                                                                                                                                         |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| a merge by line is marked by the repo's settings   | "Specify the style in which conflicted hunks are written out to working tree files upon merge."        | `git help config`, `merge.conflictStyle`                 | `mergedByLine` is asked in its folder                                                                                                      |
| what's changed can be read by a program            | "will remain stable across Git versions and regardless of user configuration"                          | `git help status`, `--porcelain`                         | `changed`                                                                                                                                  |
| a look takes no lock                               | "Do not perform optional operations that require locks."                                               | `git help git`                                           | Design 9's first                                                                                                                           |
| files' texts come in the order asked               | "print information about them in the same order as they have been read"                                | `git help cat-file`, `--batch`                           | `textsAt`, all by one question                                                                                                             |
| a merge by line says how many conflicts are left   | "The exit value of this program is negative on error, and the number of conflicts otherwise"           | `git help merge-file`                                    | `mergedByLine`: 0 is settled, and over 127 a throw                                                                                         |
| a clone that hasn't everything can be told         | "When the repository is shallow print \"true\", otherwise \"false\"."                                  | `git help rev-parse`                                     | `isWhole`                                                                                                                                  |
| a repo can be made that reads no person's settings | "Take the configuration from the given files instead from global or system-level configuration files." | `git help git`, `GIT_CONFIG_GLOBAL`, `GIT_CONFIG_SYSTEM` | the suite of 12                                                                                                                            |
| not used: moon's `query changed-files`             | "Query for changed files between revisions."                                                           | moon 2.6.10, its own help                                | tried 2026-12-29, on `main`: it says which files changed, and has no word for a file in conflict, one that's ignored, or a repo's identity |

### What it changes, and what that reaches

- **Adds a dependency, for devalbo to approve: `quickpickle` 1.12.0 in `packages/version-control-git`,** a dev one, the version that `dalbo` and `lint` have; approved by cl-rv1 as a reviewer. The package has an `integration` task and its config with it.
- **Adds:** the list of guarantees and its suite; two packages, their rows in `PACKAGE_RULES` and `PART_TABLE`; the check and its lists; its row in `CHECK_LIST`.
- **Reworks:** `Code`, taken apart, and the fakes that stand for it; the 13 commands that list files, whose ports are now had by `await`; `printReport`'s callers.
- **Takes out:** each place's own way to start git. **Tests:** they move with what they test, and none goes but where two tested the same thing, each named at the hand-off.
- **Crosses:** slice-059a, which has `slice start` merge `main` in, a step more in what makes a branch: whichever is second takes the other in. slice-064b, whose moves would do much of this by command: if it's there, it's used. Item 399, `view conflicts` against the open candidate, which asks `TriedMerges` as it is. **slice-062d shares `tests/tags/testTags.ts` alone,** and slice-062e six files, a few lines in each: `recording/run.ts`, `commands/storeAccess.ts`, `commits/checkpoint.ts`, `adapters/ports.ts`, `adapters/node.ts`, and `limits`' table of parts. So it's built beside either, and whichever is second merges; **but its suite, step 4, needs slice-062d on `main`.** **slice-047d, on `main` since `6aed73c1`, brought `lists-held`,** whose questions are in the contract, and one starter of git for it and `commitMessages`, `limits/bin/gitAt.ts`: the second part takes that out.
- **For the second part, two that are easy to miss:** `lint/src/imports/versions.ts`, which reads git's print of what moved, goes to git's package with `Conflicts`; and slice-051's contract, whose `Settle` and ports are answered at once today, and come to be awaited.
- **Not here:** a second system (devalbo). It would come as a second package behind the same interface, and slice-028's spike of Jujutsu can be run against the suite of 12. How git's package comes by a repo's ID is item 400.
- **The guide's pages, and their words:** `packages.md`, the two packages' rows. `style-guide.md`: "Ask what's committed through `dalbo-version-control`. Only `packages/version-control-git` starts git; `starts-git` holds it." AGENTS.md, by cl-ops1 at the landing: the same, in a line.

## Implementation steps

1. The two packages, with what moves as it is.
2. `WorkingFolder` and `History`; `Code` taken apart.
3. `starts-git`, its rows and its list.
4. The suite of 12, once slices 062d and 041 are on `main`, and AGENTS.md's rule with it, by cl-ops1 at the landing.
5. The second part: `limits`, `lint`, with `Conflicts`, `vitest-preset` and `brands`, a commit each, the list down with each; then `codemods`.

## Validation

- **The commands given to git, before and after,** by the scripted git the tests have: the same words for each question, but for Design 9's, listed.
- **Decided by the system, planted, and each fails:** `=== "git"`, a `switch` and a lookup by it, by the compiler; the same by its text, by `starts-git`; a table with `git` as its key, by `starts-git` too; and an `if` by the text's first letter, by coverage.
- **The interface on real repos: the suite of 12,** a scenario for each guarantee, and each question of the interfaces in one at least. **Each is seen to fail once,** with a fault planted in git's package. Until slice-062d is on `main`, steps 1 to 3 lean on the scripted git alone.
- **Every checker's `--json` on `main`,** before and after: the same but for the times.
- **Planted, and each fails `starts-git`:** `spawn("git", …)`; the name in a `const`; in backticks; `/usr/bin/git`; `execSync("git status")`; `spawn` with `shell: true`; `spawn("sh", …)`; `.git` read; git's package by its name, by its files, by `import()`, by `require`, by `import.meta.resolve`, by a `new URL`, and given on by `adapters/node.ts`; one in `tests/tags/`, and one in a package's config. **And each passes:** a refusal that says "git failed"; a test's stand-in.
- **A file in conflict:** `files` gives it once. **A branch that isn't there, a folder in no checkout, a commit that isn't there:** each answers as the contract says.
- **`leftAt` with a merge stopped, and with none; `everHeld` of words that only a merge brought; an object replaced, never shown:** each as slice-047d's own tests have it, which move with them.
- **`lists-held` where git can't say whether a row was approved before:** the raise is refused, as today. `everHeld` throws there, and a catch that took it as "no" would let it by.
- **A checker where git can't say:** exit 2 with `--json`, nothing on stdout; in words, no git started.
- **A change in `facts`, and one in each new package:** each task that leans on it runs, and none passes from the cache.
- **No network and no lock:** `index.lock` there, every read answers.
- **`whichRepo` gives today's twelve letters,** run beside `main`'s dalbo in six places, and the same in each: this repo, a worktree of it, `records`, a whole clone, a clone cut short, and a repo joined to an older history by `git replace --graft`. Or a store's folder would be lost.
- **A merge that's stopped,** in the suite: a file both changed, one that one side moved, one that one side took out; and none stopped, null.
- **Before each part's hand-off, by name:** every static check; `quick`; `pnpm dead-code`; `coverage` in each package changed; `property` and `integration` in `dalbo`; the suite, in `version-control-git`; and the scenarios of `slice start`, `slices`, `records checkpoint`, `view conflicts`, `dalbo check`, the commit hook and the secrets scan. **For the second part,** `integration` in `lint` and `codemods` too; and `countsKeep`, `codeSmellsDaily` and dalbo's `testsKept`, which only the dailies run, each run once on `main` before and after. **Another slice is built on it, slice-049's second step,** so its last head has a whole `pnpm check` too.

## Timings

The `limits` and `lint` checks, `pnpm quick` and `dalbo slices`, before and after, three times each. `pnpm check` after a change in `facts` (Design 10). None starts git more often than it did. The commit hook too, since it's run at every commit. They're kept and shown, and nothing waits for them.

## Verification record

| Step | Commit                                                       | Verified by                                             | Came back                                                                                                     |
| ---- | ------------------------------------------------------------ | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 1    | `d6a79737`                                                   | cl-vk7, by its tests                                    |                                                                                                               |
| 2    | `db8c58ec`                                                   | cl-vk7, by its tests                                    |                                                                                                               |
| 3    | `741d68e8`, `5b7155ac`, `fcfc5c72`                           | cl-vk7, by its tests                                    |                                                                                                               |
| 1-3  | `26294f2d`                                                   | cl-rp1's review, 971                                    | three to mend: `steps` by a person's settings, a git that isn't there, and four ways past `starts-git` unsaid |
| 4    | `020772e4`, `d4c10adf`, `2a9341e2`, `6d08292d`, and this one | cl-vk7, by 38 tests on real repos and 37 planted faults | two scenarios that let their faults by, both mended: VCS-09 and VCS-20                                        |
| 5    | `850581b7` to `1c4d1cbd`                                     | cl-vk7, by the packages' tests and 28 planted faults    | two let by: one mended, one said                                                                              |

- **Decided by the system, tried by hand:** `=== "git"`, a lookup by it and a `switch` are each refused by the compiler (TS2367, TS2538, TS2678), and showing it compiles. The other ways are `starts-git`'s own tests, `packages/limits/tests/unit/startsGit/ways.ts`.
- **`whichRepo`, beside `main`'s dalbo at `6aed73c1`:** the same twelve letters in this repo, a worktree of it, `records`, a whole clone, one cut short at 5 commits, and one joined to an older root by `git replace --graft`.
- **The suite's planted faults, 37, one at a time in a throwaway copy of `6d08292d`:** one for each scenario, and three for the TypeScript tests. 35 were caught. VCS-09's repo had no file still as its first commit had it, the one case where git writes its list for a look; and VCS-20's took the merge's words out by an ordinary commit, which git finds without looking in the merge. With both mended, the right code passes and both faults are caught.
- **Step 5's planted faults, 28, one at a time, all but one in throwaway copies of `ba9fc6e4` and `3f5a01e6`:** 26 were caught. One gave a check no files where they couldn't be listed, and `folder-sizes` passed; there's a test by the real program now, and it's caught (`1c4d1cbd`). One is let by still: a row of `starts-git`'s list with no why in `forGood`. A new row is a raise, so it needs devalbo's approval whether it has a why or not.
- **Every checker's `--json`, step 5's beside the code before it:** the same but for what was meant to change: `starts-git`'s rows, `lint-counts` lower, and how many files there are. It's how a pair of names spelled twice was found. `counts:keep` kept all 23 at `3f5a01e6`; dalbo's `testsKept.ts` says word for word what it did.
- **In steps 1 to 4:** each `--json` before and after, and the timings, go with step 5, where the checkers move. No run was made for its times alone.

## What went differently from the plan, and why

- **The place that puts git together is `adapters/git/git.ts` with `adapters/node.ts`,** and not `adapters/node.ts` with `bin/building/asked.ts` as Design 8 has it. All that names git's package is in the first, and the second hands it what runs programs.
- **`starts-git`'s list has four rows for good that the plan's table doesn't:** `programLimitHeld.ts`, `ownFolders.ts`, `rules.ts` and `parts.contract.ts`. Each names git, or its package, in a table or a list, and starts nothing. devalbo approved the whole list, 26 files and 43 uses, 2026-12-29T18:29:24.388Z: "yes".
- **`lint-counts` has a row of 6 throws for git's package,** approved in the same answer. Two of its eight can't happen, and say so.
- **In the contract:** `ChangedAsked` and `EverHeldAsked` have names; a line's brand is `ChangedLineNumber`, since `LineNumber` is another's; `StartLooks` has no `onLine` or `changed`.
- **Some words differ where git fails:** what `filesAt` says, and a checkpoint whose root's top can't be asked, which now has git's own words.
- **A build tells the main checkout from a worktree by asking for the worktrees,** and not by reading git's files.
- **A person's `diff.relative` and `diff.ignoreSubmodules` change no answer now** (cl-rp1/971#1), and nor does a repo's `.gitmodules` that says to ignore a submodule: that one hid a submodule that moved from what a branch has, and from what a slice's branch began with, on `main` too. Found by trying the first two everywhere commits are compared.
- **git that can't be started is `VersionControlFailedError`,** with what was asked, where, and the first error as its cause (cl-rp1/971#2). So `DALBO_UNRELEASED` has those words before `spawn git ENOENT`.
- **git is asked to speak English,** `LC_ALL=C`, by what starts it in dalbo (cl-rp1/971#5), since a folder in no checkout is told by its words alone. A hook that a commit of ours starts has that too.
- **A first commit's parent is asked for as `<commit>^`,** and not read out of a line of `rev-list`: a root is git's own failure, in git's words, and one throw fewer.
- **`unsettled`'s words in the contract say what it does with a rebase** (cl-rp1/971#4, cl-albo1/2442): one that has stopped isn't asked about by itself, as `main`'s hook doesn't. The code is as it was.
- **Step 4 built three questions before it could try them:** `ChangedSince`, `everHeld` and `Conflicts`, which step 5's checks ask, since each question of the interfaces is to be in one scenario at least.
- **The suite found two faults, and both are mended.** A branch whose commit is gone from the repo was said not to be there, on `main` too: git's `--quiet` says the same of both. So git is asked what a branch names, and whatever is then asked of the commit fails in git's words (VCS-24). And a folder in no repo threw when asked its branch, where VCS-04 has none.
- **VCS-31's steps are run by a few lines of the suite's own,** typed as the contract's `DoSteps` (cl-albo1/2465). So it doesn't show that dalbo's own `runSteps` does the same on a real repo: devalbo's rule is that this suite is the only one that runs real git.
- **`./node` has `startsPrograms`,** as the contract says it should, in the package's `bin/`, where the lint lets a program be started. The suite starts git by it, and step 5's checks will.
- **A guarantee's scenario may have `<system>: ` before its words,** beside `<store>: `: `test-tags` had the stores' alone.
- **Two real repos are TypeScript tests,** asked for by cl-rp1 (979): a branch that begins at a root, and a checkpoint of a submodule that moved. Each is of git's own, and no promise of any system's.
- **Every row of every approved list is approved now, raised or not** (devalbo, 2026-12-29T20:24:32.585Z: "yes"), which the plan hadn't. The secrets scan's 46 old rows, with a day alone, have noon of it (devalbo, 2026-12-29T22:38:48.088Z: "yes"). So slice-047d's test that let such a row be is turned round.
- **Design 10 moves no words to `brands`:** it named four, and version control takes nine from `facts`, so four would have mended nothing (cl-albo1/2476).
- **`static-checks.sh`, on `records`, doesn't run `starts-git` or `part-rules`,** so both were run by name.

**In slice-066a:**

- **`printReport` asks through one function, `readAtOf`, in `packages/version-control`,** and a run of `dalbo check` asks by it too, where it had the same question written out. `closed-sets-spelled-once` found the second spelling.
- **Listing the files a check reads is asked and waited for,** so every checker's command is `async` now.
- **23 programs print a result, and not 21,** as Design 6 counted them.
- **`quick --base`, and its tests-kept, take a branch's name alone.** A commit's hash or `origin/main` worked before: the interface has `partedFrom` a branch.
- **The daily of the smells tells four of slice-066's own commits otherwise than it did:** `db8c58ec`, `985cef91`, `2a9341e2` and `6d08292d`. `workingFolder.ts` now decides which files are counted, so a commit that changes it may have moved a count by that.
- **`gitList.ts`, `git.ts` in `tests:kept`, imports' `versions.ts` and codemods' `committed.ts` are gone, with their tests:** each read what git prints, which git's package does, and its tests and the suite try.
- **No test ran a codemod with `--write`,** the one time it asks what's committed. One does now, over a stand-in; and by hand, in a throwaway clone, it refuses a file that's new, ignored or added and not committed, and changes one that's committed.
- **The small repo that lint's tests make has a `.gitignore`.** Without one `oxlint --print-config` went round every link between our packages, and the new ones made it past the tests' limit with others at work: 76 s of the system's time for one test, and 1 s with it.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** added; what done means agreed; moon's interface looked at, in `idea.md`; drafted.
- **2026-12-28 (UTC):** read by cl-vk7, cl-rv1 and cl-rp1. The second version: `has`, `hashOf`, `textsAt` and `atByFiles`; a step's words; three programs under `tests/`; what gets past the check; git's own files; `printReport` handed a function; the lean on `facts`.
- **2026-12-28 and 29:** all three agreed to the second; what rode is in [for-the-next-version.md](for-the-next-version.md).
- **2026-12-29, the third version:** the three files that start git since; `Conflicts`; `whichRepo`; what slice-047d's `lists-held` asks; the errors' names, which the lint wants to end in `Error`; what it rests on; how the minute is measured. The second is `reviews/design/plan-draft.second.md`.
- **2026-12-29, the fourth:** the suite over real git (devalbo, by cl-rv1/1029), in place of an end-to-end test that isn't there; what `whichRepo` really promises; a branch's name that isn't one of ours; how `changed` asks; more ways to git's package. The third is `reviews/design/plan-draft.third.md`.
- **2026-12-29, the fifth:** cl-rv1's finds in the fourth. That one is `reviews/design/plan-draft.fourth.md`.
- **2026-12-29, the sixth:** by devalbo's words of that afternoon and cl-ops1's research: the rule for what's in, `Depths`, `RepoIdentity`, and what catches a decision by the system; and cl-rp1's three on `Conflicts`. The fifth is `reviews/design/plan-draft.fifth.md`.
- **2026-12-29, the seventh:** `git` as a key, and `IsSameRepo` out, since nothing asks it (cl-vk7/890); `.gitattributes` left out in words (cl-rv1/1035). The sixth is `reviews/design/plan-draft.sixth.md`.
- **2026-12-29:** signed off by all three. Its 34 scenarios are written, by cl-rv1, in `features/` (1038).
- **2026-12-29T16:52:37.603Z:** approved by devalbo. In cl-ops1's build queue.
- **2026-12-29T16:54:47.858Z:** jujutsu's and fossil's rows go in now, by devalbo's word, tagged `not-built:` (ask 272).
- **2026-12-29:** steps 1 to 3 signed off by cl-rp1, at `8a270abd`; step 4, the suite, built.
- **2026-12-29:** step 4 signed off by cl-rp1 (992), and steps 1 to 4 joined to the open candidate as they were signed off.
- **2026-12-29, slice-066a:** step 5, each package's checks moved in a commit of its own: `limits`, `lint`, `vitest-preset`, `brands`, `codemods`, then dalbo's own `testsKept.ts`.
- **Next:** slice-066a's planted faults, its hand-off, and cl-rv1's review.
