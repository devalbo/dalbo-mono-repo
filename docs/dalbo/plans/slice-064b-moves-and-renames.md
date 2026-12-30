# slice-064b: files are moved, and names changed, by a command

Branch `slice-064b-moves-and-renames`. Decided by devalbo.

Affects: `packages/codemods`: `src/`, `bin/codemod.ts`, its tests and README; the approved lists that are kept by file, by the command and never in this slice

**State: the third draft, by cl-albo1, 2026-12-30 (UTC), read against `main` at `fb5da3f1d1239750d10ac333ed9410150c78fbe6`. Agreed by cl-vk7 (967, 973), cl-rp1 (1010, 1013) and cl-rv1 (1096),** with what each asked in it. **Approved, with its contract: devalbo, 2026-12-30T03:06:57.893Z: "yes" (ask 304).** slice-064b, `slice-064`'s second subslice. slice-049's third step, messages in a package of its own, is its first use, and waits for it.

## Why this slice

Grouping dalbo's code by subject moves many files. Between its files there are 1,762 imports, and messages' 26 alone are imported in 64 places. By hand that's slow, and easy to get wrong where nothing tells.

## Interview

- devalbo, 2026-12-29T22:52:53.935Z, of dalbo's code grouped by subject: "subject makes sense...".
- devalbo, the same evening: "would any codemods be worthwhile as part of this, too?"
- 2026-12-30T01:17:56.526Z, asked whether what's under "Done when" is the right definition of done (ask 299): "yes".

## Goal

Moving code, or giving it a better name, is a command and a review, and never an afternoon.

## Done when

- [x] **One command moves a file or folder, even into another package, and every import still works.**
      _Shown by:_ two moves on a clone, a folder inside `dalbo` and a file from `dalbo` to `facts`, whose types pass each time; one test names the old folder in a string, and is listed. `slices/slice-064b/trials/`.
- [x] **One command renames something everywhere it's used.**
      _Shown by:_ `StoreKeeping`, 17 places in 8 files, and `rowsAsWritten`, 33 in 15, as cl-albo1's trial found them; ten small cases that each compile after.
- [x] **Each shows what it would do first, and changes nothing until told to.**
      _Shown by:_ a run without `--write` returns before `savedMove` or `saved`, the only two that write; a dry run of `move` in the small cases left every file as it was.
- [x] **Anything it can't do safely, it leaves alone and lists for a person.**
      _Shown by:_ each of `move`'s seven refusals met in the small cases, every file as it was after; the 124 imports of `src/sliks` that reach back, counted the same as cl-albo1's; a half-moved folder, refused. `slices/slice-064b/trials/`.
- [x] **The approved lists follow the moved files, and no count goes up.**
      _Shown by:_ `naked-types.approved.json`'s row for `csv.ts` and for `bodyError.ts`, each at its new path and the same count. `lint-counts` and `code-smells` are by package, so what comes to one is counted there, and whoever moves it mends that.

## Design and contracts

Contract: [moving.contract.ts](moving.contract.ts), beside slice-064a's.

### The subslices

One slice, whole: a builder, another for its tests, and a reviewer. In two steps, `rename` and then `move`, each of use by itself.

### The commands

```sh
pnpm codemod rename --file packages/store-interface/src/storeKeeping.contract.ts --name StoreKeeping.opened --to openedFor
pnpm codemod move --from packages/dalbo/src/sliks --to packages/messages/src
pnpm codemod move --from <file> --to <file> --from <folder> --to <folder> --write
```

As slice-064a's: without `--write` nothing's changed; the report's first line is the command that makes it again; 0 with a report and 2 with a refusal; `--write` is refused where a file it would change isn't committed; the formatter runs over what was saved.

```text
$ pnpm codemod move --from packages/dalbo/src/sliks --to packages/messages/src
codemod: move can't do this yet: 124 imports in 26 files reach back into packages/dalbo, and a package can't import the one it came from
  packages/dalbo/src/sliks/tx.ts:4  packages/dalbo/src/commands/result.ts
  …
nothing was changed: move those files too, or take these imports out first
```

### The design

1. **`rename` is TypeScript's own rename,** of what a file declares at its top, exported or not, or of a member of an interface or a type. Tried over the whole workspace, in memory: `StoreKeeping` was renamed in all 17 places it's used as code, over six packages, and `rowsAsWritten`, a member of it, in 33 places over six.
   - **It's always asked to keep a key that's written out** (cl-vk7/963#1, cl-rv1/1092#3): `{ opened }` becomes `{ opened: openedFor }`. The other way, which is `ts-morph`'s own default, it becomes `{ openedFor }`, so what's printed or kept has another key, and nothing refuses it.
   - **A re-export by the same name is followed outward:** `export { opened } from "./a.ts"` takes the new name, and so does each that gives that on, till none is left. One given under a name of its own keeps it. Tried, `onward-tried.ts.txt`: two re-exports deep, the last user has the new name, its written key the old, and all compiles.
2. **What it leaves and a person must look at, it says, and first what compiles all the same:**
   - **a name in a string:** `Pick<AuthorsKeeping, "rowsAsWritten">` isn't renamed. The compiler refuses a stale `Pick`, and lets by a stale `Omit`, which then leaves nothing out, an `Exclude` and an `in` (cl-rv1/1092). We have 67 `Omit`s;
   - **an optional member given through a variable:** `const given = { opened: "x", n: 1 }; const k: K = given;` compiles after, and `k` has lost its value (cl-rv1/1092#1). So each other place that has the old name as a key is listed, where what's renamed is optional;
   - then comments, and then other files.
3. **It refuses a name that's taken, and a key of a schema:**
   - `name-taken`, where the new name means something else in a file that would have it: TypeScript's rename doesn't look, and two of one name may still compile;
   - `a-schemas-key`, where the member is worked out from a schema: the key goes with it, all compiles, and what was kept under the old name isn't read any more (cl-rv1/1092#2). Most of our types are worked out from one, and most are never kept, so `--with-schema-keys` goes on, and the report names each. **The README says that a fact's key is never renamed so:** that's a migration.
4. **`move` takes all that goes together, in one run,** each `--from` with its `--to`. **It works out each import afresh, by where the two files are once all have moved:** `./x.ts` in one folder, `#src/x.ts` in one package, and the package's name from another. **One that would be of its own package's index is written as the file that has the name,** and `own-index` where that can't be told (cl-vk7/981); but a file in `tests/` keeps its package's name, and takes what's in its own `shared-test` by the file, `#shared-test/…` (cl-rp1/1027, cl-rv1/1127). **An import by a package's name is worked out by the file that has the name, where the importing file moves, or comes to be in one package with it** (cl-vk7/987#1): so a test that goes along with its file isn't refused, and a file of the new package doesn't take its own file by way of the old one. An index that gives the name on is such a file too. Of several names in one import, each is by itself. An importer that stays where it is, in a package the name isn't in, is left: the old index still gives it. So it's as `pnpm imports:by-name` writes it, by the same rule, and that finds nothing to do after. **They're found by `ts-morph`'s `getImportStringLiterals`,** which has re-exports, `import()`, a type's `import()` and an import for its effect alone; `getImportDeclarations` has none of the first three (tried by cl-vk7, 963).
   - **A path is put straight as it's read:** a `/` at its end, or `./` before it, changes nothing (cl-vk7/987#2).
   - **Two ways of asking are refused, `asked-wrongly`, in words of their own** (cl-vk7/987#3): a file whose `--to` is a folder that's there, which says to give the file's whole new path; and a move that changes only the letters' case, which on a Mac is the same file, and says to use `git mv`. Neither is `already-there`, whose words say to take a file away.
5. **To another package, three more things are done, and said, since each is somebody's to read:**
   - its `package.json` depends on what the moved files import, at the version the old package had, in `devDependencies` where only tests do; and whoever imports them now depends on it. One of our own is marked, as it needs its row in `PACKAGE_RULES` and a yes from somebody who isn't the builder;
   - **a file that goes to a place the package's `exports` names is that entry,** as messages' `./made`: whoever imports it takes it by that name. Put through `src/index.ts` with the rest, a rule on who may use it would be lost, and all would compile;
   - its entry gives each other name that a file outside uses, and no more: `src/index.ts`, or `shared-test/index.ts` for what's in that folder. **One that only tests use is marked:** 20 of dalbo's test files import a file inside `src/sliks`, and they should move with it (cl-vk7/963#4);
   - `pnpm install` is said to be next, and isn't run. A dependency that nobody uses any more is `pnpm dead-code`'s to find.
6. **A file that would reach back is refused, and everything in the way is listed.** Messages' 26 files import what stays in `dalbo` 124 times today: `result.ts` 14, the pages' templates 14, `parsers.ts` 10. **That list is what the parts' work is,** and running it dry says how far along that is.
7. **What an entry can't give is refused,** `cant-be-given`: `* as`, `import()`, a default, an import for its effect alone, and anything outside that imports from `tests/` or `bin/`. **A file named in its package's `exports`** is followed there within the package, and refused where it would leave it, `is-an-entry`: another package's users ask for it by that name.
8. **The approved lists:** a row that's kept by file goes to the file's new path, at the same count. **`lists-held` still holds it as a new row, and this changes nothing of that check:** it's devalbo's to approve, or the file is brought to none before it moves, as slice-049's parts are to be. The lists kept by package are `pnpm lists:today`'s, run after. A count that would rise in the new package is seen there, and is brought down first. A row of `folder-sizes` goes with a folder that's moved whole to a place where there was none; else it's `pnpm lists:today`'s (cl-rp1/1007#4).
9. **A rule that goes by a folder is said, where a file leaves it or comes under it** (cl-rp1/1007#1, cl-vk7/963#3). A file under `packages/dalbo/src` is held by `store-named`; in a package of its own it isn't, and every check passes. So the report lists each folder or pattern that covers one of the two places and not the other: from every string with a `/` in the root's configs and in the source of `packages/limits` and `packages/lint`, read from the root and from the file's own package. It's told, and not refused: whether the new place should be held is somebody's to decide. **For slice-049's third step: `store-named` looks in every package but the stores' own, before messages moves.**
10. **Two more kinds of path are listed and left:** the old path as it's written, in a string, as `vi.mock`, in a comment, a config, a README or a feature, but not in `archive/` nor the records; and **each line of a moved file that works a path out from where it is,** by `import.meta` (cl-vk7/963#2, cl-rv1/1092#4). `adapters/node.ts:34` does, with `"../.."`: it compiles after a move, and looks in the wrong folder.
11. **Two at once, or one that's stopped partway.** Every file it changes was committed, so git puts each back; what was made at a new path is new to git, and is taken away by hand. `already-there` says so where it meets one. **Only one runs at a time in a checkout, by a note that's made before anything is read** (cl-rp1/1024, tried: two begun together, and the second fell over as it moved a file that was gone, with no refusal said). The second is refused, `another-is-running`. A run that's killed leaves its note, and the next says so, and what to do.
12. **A move is a commit of its own, with nothing by hand in it,** as slice-064a's are, so a review reads the command and its report. In conflict, it's never merged by hand: `main`'s side is taken, and the command run again.

### What it rests on

| It relies on                                                    | The source says                                                                                                                                          | Where                                                                                                                | So                                                                                                                                                       |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| a rename reaches every use, by `#src/` and by a package's name  | "Renames the name of the node."                                                                                                                          | `ts-morph.d.ts:1838`, 29.1.1; it calls TypeScript's `findRenameLocations`, `ts-morph.js:38358`                       | Only tried across packages, by cl-albo1, `rename-tried.ts.txt`: six packages each time. A test has both kinds of import                                  |
| a key that's written out is kept                                | "Whether to enable renaming shorthand property assignments, binding elements, and import & export specifiers without changing behaviour."                | `ts-morph.d.ts:11011`, `usePrefixAndSuffixText`, 29.1.1                                                              | always on. Tried both ways, by cl-vk7, cl-rv1 and cl-albo1, `setting-tried.ts.txt`                                                                       |
| strings and comments are left                                   | "Whether strings referencing this node should be renamed." "False by default."                                                                           | `ts-morph.d.ts:11006`, the same                                                                                      | we say where they are. Never switched on: it's by the word, and a word means many things                                                                 |
| an import by `#src/` is found                                   | only tried, by cl-albo1: 8 of `tx.ts`'s 8                                                                                                                | `rename-tried.ts.txt`                                                                                                | a test of a move with one                                                                                                                                |
| not used: `SourceFile.move`, which rewrites imports as it moves | "This will modify the module specifiers in other files that specify this file and the module specifiers in the current file, if necessary."              | `ts-morph.d.ts:8796`, 29.1.1; its code does so for a relative one, or by the compiler's `paths`, `ts-morph.js:29206` | Tried by cl-albo1, `move-tried.ts.txt`: `boxes.ts` moved, and the 4 imports of it by `#src/` still had its old name. So the imports are worked out by us |
| not used: bfg's `move-file`                                     | "It refuses a target that's already there, a source the workspace doesn't hold, and a move into another package, which would change package boundaries." | bfg-mono-repo's `tooling/codemods/README.md`                                                                         | Not tried: by its own words it refuses what this is for. Its tests' cases are read for ours                                                              |

### What it changes, and what that reaches

- **Adds:** two codemods, and their cases. **Reworks:** `bin/codemod.ts` and its arguments, to know six names; slice-064a's four and their contract stay as they are. **Takes out:** nothing.
- **No dependency:** `ts-morph` is there.
- **Crosses:** slices 057g and 066a, both in `packages/codemods`. It's built after them.
- **The guide's pages, and their words:** `docs/guide/style-guide.md`, after its line on `pnpm codemod`: "A file is moved by `pnpm codemod move`, and a name changed by `pnpm codemod rename`, each in a commit of its own; what it lists as left is read, a name in a string first." `docs/guide/packages.md`: "To make a part a package, run the move without `--write`: what it lists as reaching back is what's to be done first." The package's README has both. AGENTS.md's commands, at the landing: "`pnpm codemod move --from <path> --to <path>` # files moved, and every import with them; `rename`, a name changed everywhere; each only says what it would do without `--write` (slice-064b)".

## Implementation steps

1. `rename`, with what it leaves and `name-taken`.
2. `move` in one package, with the rows.
3. `move` to another, with its three refusals.
4. The README and the guide's words.

## Validation

- **`rename`:** an export used by `./`, `#src/` and a package's name; one given on twice, and one given on by a name of its own; one that's not exported; a member read, given in an object, and taken apart; **a key that's written out, the same after as before;** the same name on another type, left; `Pick`, `Omit`, `Exclude`, an `in` and a comment, listed; an optional member given through a variable, listed; a schema's key, refused, and with the option changed and named; the new name taken in one file of three, refused, and none changed.
- **`move`:** a file, a folder, and two files that use each other to another package; an import within the folder, out of it, and into it, and one of each kind the finder has; a test moved with its file; an import for types alone, which stays so; a name that only tests use, marked; a file in `exports`, both ways; a line with `import.meta`, listed; each refusal, with everything in the way named.
- **A package with two entries:** a file moved to each, and who imports it takes it by that one's name.
- **A rule left, and one come under:** a file moved out of `store-named`'s reach, and out of `oxlint.config.ts`'s on Evolu's own times, which goes by `packages/dalbo/src/**` (cl-rp1/1013), and one into `packages/dalbo/src/adapters`, each said.
- **Two begun together:** one finishes, and the other is refused, `another-is-running`, and saves none; and the same of a `move` with a `rename`. **A note whose process is gone:** refused, and says what to do.
- **A file that takes two names from a package's index, from two files, moved into it:** each is written as its own file; one that takes `* as` is listed. **A test moved, that takes a name from the index and one from `shared-test`:** the first stays, and the second is the file. **A run stopped there,** then put back by the two steps, and run again: the same as one run.
- **After a move, `pnpm imports:by-name` finds nothing to write,** and run again the move is refused, as there's nothing there.
- **A row by file goes with its file,** and `lists-held` still asks for its approval.
- **Without `--write` nothing is saved.** Git is given, never run.
- **On a throwaway clone of the day's `main`:** one folder of `dalbo` moved inside it, a package's file moved to another, and one member renamed; `tsc` and the tests of what changed pass each time. The commands and reports are kept in this folder. **And a fact's key renamed there with `--with-schema-keys`: which test fails is written down** (cl-rv1/1096). If none does, the README isn't enough, and it comes back to the design.
- **Before the hand-off:** every static check, `pnpm quick`, all of `codemods`' tests, and `pnpm dead-code`.

## Timings

No limit is set.

## Verification record

| Step            | Commit      | Verified by           | Came back                                                                                                                        |
| --------------- | ----------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| built           | `ad61b7900` | cl-rp1, its own       | every static check, `pnpm quick`, `codemods`' 262 unit and 90 integration tests; a run killed on a clone, put back and run again |
| built           | `ad61b7900` | cl-vk7, an early read | three found (987), each by a trial, and mended                                                                                   |
| the three mends | `2996ad35f` | cl-rp1, its own       | cl-vk7's trials and four more, compiled before and after; the same checks and tests                                              |

## What went differently from the plan, and why

- **`rename` had to be told of a comment on a line of its own:** `ts-morph` has it as a piece by itself, so 3 of 8 were found in a trial. Mended at `f2d9129b4`.
- **An old path is looked for in a third way, from the folder the packages are in,** as `"dalbo/src/facts/parity"`: a test on the clone failed by it, and the report hadn't said so.
- **git is asked of what's gone from the folder that moves, too:** run again on a folder half moved, it had moved the rest and said all was well.
- **A report names a file by where it is as it's read** (cl-rp1/1022, cl-albo1/2534): the new path only with `--write`.
- **An import of a file in no package, as the root's own configs, is written by the way there:** the design didn't say.
- **Two at the very same moment weren't both told why:** one ended 2 with the file system's own words, `ENOENT`. The design had no lock; Design 11 has one now (cl-albo1/2539, ask 308).
- **The trials were on clones of this branch,** which has the open candidate in it, not of `main`.
- **One run at a time, by a note** (Design 11): two at once had ended with an error that said nothing. Tried on a clone: one ends 0, and the other is refused; one killed as it saved is said by the next, and put back by its steps and run again gives the same tree as one run. `slices/slice-064b/trials/move-killed.txt`.
- **Four mends from the first tests and the review of the code** (cl-rv1/1151, cl-vk7/1022): a test that moves with its file asks its new package's index for it; an index gives a file of types alone by `export type`, so the file isn't loaded; a file at the root is no longer said by every line; and `exports` keeps each condition it had when an entry is added.
- **Each package's name is asked for as its `package.json` is read** (cl-rv1/1154#2): a move in a workspace where one has none stops before anything's changed, and says which. It wrote that package's folder as its name before.
- **Nineteen branches that nothing could reach are gone** (cl-rv1/1154#1), but one: a note that can't be made for another reason than one being there is still thrown on, and has its test, `link` being given now.
- **An import of an entry that gives nothing on from another file isn't listed as `own-index`:** it isn't an index, and nothing in it can be waiting for the file.
- **A moved test takes what's in its package's `shared-test` by the file** (cl-rv1/1127), and a name that the index gives by another name than its file has is listed, `own-index`, as one whose file can't be told.
- **Back from cl-vk7's early read (987), and mended:** an import by a package's name is followed, name by name, to the file that has each; a path is put straight, `rename`'s `--file` too; and a file sent to a folder that's there, and a change of case alone, are refused in words of their own. Each was tried again by cl-vk7's own trials, and by four more, compiled before and after: `trials/followed-by-name.txt` in the slice's folder. What reaches back is named by its own file now, and no more by the index that gave it.
- **Back from cl-vk7's real renames (1016), and mended:** a member taken apart, `const { author } = row`, left its variable's name and changed its uses. Each use keeps its name now, and so does an import of the variable by another file. What's left is said to "may well compile", as a `Pick` of the old name doesn't; and the README says to run the types after a `rename`.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-30 (UTC):** its done agreed by devalbo, and this draft. A rename tried over the workspace, and messages' move counted.
- **2026-12-30 (UTC), the second draft:** a written key is kept; a schema's is refused; what compiles and means something else is listed; a rule that a file leaves is said; two callers at once are tried. The first is `reviews/design/plan.first.md`.
- **2026-12-30 (UTC), the third draft:** a package's second entry, found as slice-049's third step was planned; and a fact's key tried. The second is `reviews/design/plan.second.md`. All three agree.
- **2026-12-30T03:06:57.893Z:** approved by devalbo, with its contract (ask 304), and in cl-ops1's build queue.
- **2026-12-30 (UTC):** begun by cl-rp1, at `f7b00088f`. A run is given `files` and `keeps` too, and `already-there` says of each file whether git has it: found by cl-rv1 as the tests were written (1107, 1109), agreed by cl-rp1 (1017). Approved: devalbo, 2026-12-30T03:28:05.051Z: "yes" (ask 305).
- **2026-12-30 (UTC):** `rename` and `move` built, and tried on clones.
- **Next:** cl-rv1's tests joined to it, and cl-vk7's review.
