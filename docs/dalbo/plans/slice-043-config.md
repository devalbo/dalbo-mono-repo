# slice-043: every setting in one place, and a way to see them

Branch `slice-043-config`. Decided by devalbo.

Affects: `packages/dalbo`: `src/workspace/`, `Context`, the catalog; `facts/parity/writes.ts`, `src/pages/renderCli.ts`, `pages-render.feature`; `packages/store-json`: the four files of `src/pages/` that read the flag, for its new name; the guide's `concepts.md` and `commands.md`; the README

**State: approved, the fifth version,** by devalbo, 2026-12-24 (UTC): "i'm good with 43", with its contract, after being walked through it. It went back to design the same day, at devalbo's word to cl-vk7: "if config.json is broken, shouldn't we fail entirely rather than try to fake it?"; then "yes" to "Do you want a broken `config.json` to refuse every command that needs a setting, `poll` included, with the backup kept only for restoring by hand?". Approved before that at blob `252020975a879cc5d0ed4443bb3af6a41b101541`, with `config.contract.ts` at `f4c2fe4dbb924e2dcf9aa6118acedd2b18d7a5db`; what's built stands at `205fcff061d21839cc9691fb27921976d2208b79`, on its branch. **[slice-043](slice.md)** (`MU9hzQHk`), the first part of backlog item 185. Before slices 035 and 042a, which each put a section in the file.

## Why this slice

What dalbo can be set to do is spread over files, and the one way to know what there is is to read the code. A slice that wants a setting makes its own way to keep and read it.

## Interview

- devalbo, 2026-12-21: "we should also have the concept of a general "config" interface, where feature flags, workflow state machines, etc, can all be loaded from".
- devalbo, 2026-12-23, of the monitor's wakes: "should also be configurable via workspace config... feel like we need a workspace config section or subsection of code area with corresponding interface to examine what knobs/dials are available for customization".

- devalbo, 2026-12-23, shown the third version: "i think we should consolidate all config files"; then, offered a folder with a file for each subject: "we should do a single file and keep a backup... i'd rather consolidate for logic and config management".

## Goal

```text
$ dalbo config
SETTING                    NOW                  SHIPPED  FROM     WHAT IT DOES
featureFlags.messagePages  true                 true     file     each message has a page of its own
branchNaming.nameRules     6 rules              same     file     which branch names mean which kind
branchNaming.branchKinds   main, records, slice…  same   file     what each kind of branch is for
```

With a comma missing, every command that reads a setting is refused, `poll` too:

```text
dalbo: CONFIG_INVALID: config.json is wrong, line 4: a comma is missing
  mend it, then: pnpm dalbo config
  the last right one, of Dec 23 18:20 UTC, is at <the store's folder>/dalbo-config.backup.json
```

## Done when

- [x] `dalbo config` lists every setting declared, its value now, what's shipped and where it's from (CONFIG-01).
- [x] A setting that isn't described fails, so the list can't miss one (CONFIG-04).
- [x] Every way the file can be wrong is said by name (CONFIG-02).
- [x] With a wrong file, or one that's gone where there was one, every command that needs a setting is refused, and says where the last right copy is; one that needs none goes on (CONFIG-03, 05).
- [ ] `config/feature-flags.json` and `dalbo/branches.json` are in `config.json`, and gone; what the flags do doesn't change.
- [ ] The guide says how a slice adds a setting, how one is retired, and who edits one.

## Design and contracts

### The subslices

One slice, whole: its two steps are verified the same way, by the same people, at the same time.

### The design

**The contract, as code:** [config.contract.ts](config.contract.ts), with [examples](config.examples.ts).

1. **One file, `config.json`,** under the JSON store's root, on `records`: an object of sections by name, `featureFlags`, `branchNaming`, each an object of settings. **A section's name says what it holds, in two words or more,** and one word is refused (devalbo, 2026-12-23: "i'd like the section names to be more descriptive"); a setting's says it too. **All of dalbo's own settings are in it, or on their way there:**

   | Setting                     | Was in                                  | Moves with                                           |
   | --------------------------- | --------------------------------------- | ---------------------------------------------------- |
   | `featureFlags`              | `config/feature-flags.json`             | this slice                                           |
   | `branchNaming`              | `dalbo/branches.json`, read by nothing  | this slice                                           |
   | `sliceWorkflows`            | `dalbo/workflows.json`, read by nothing | slice-035, which reads it first and has its new form |
   | `clankerMonitor`            | nowhere yet                             | slice-042a                                           |
   | the agents' names and roles | nowhere yet                             | items 148 and 250                                    |

   **Not in it:** `dalbo-store.json`, which says where the JSON store is, so it's read before this can be found; the `DALBO_…` variables, a session's own; other tools' files, which each look for theirs by name; and the approved lists, which record what was allowed and are reviewed with the code.

2. **A copy is kept of the last right one,** `dalbo-config.backup.json`, in the store's folder, outside the repo, so no checkout takes both. dalbo writes it, whole and by a rename, whenever it reads a right file that differs. A command that can't write it says so and goes on, since the file itself is right. Older ones are in git. **It's there to restore from by hand, and never gone by.**
3. **A wrong file is refused, and nothing stands in for it** (devalbo, 2026-12-24, above). `judge` decides once what's in force: the file, where all of it is right; what's shipped, where there's no file and no copy; else nothing.
   - **Any command that needs a setting is `CONFIG_INVALID`,** saying each fault, how to put it right, and where the copy is and from when. **`poll` too,** with something new or not, and `poll --check`, which marks nothing: one rule is easier to know. No message is shown, so none is marked seen.
   - **Nearly every write is refused too** (cl-vk7/458#1): `sliks tx`, `label`, and a `slice set` where a message's page waits to be written, since those read the flag. Nothing is half written. **So nobody can send a message to say the file is wrong:** devalbo is told in person.
   - **With no copy, or one that can't be read, the refusal says so,** in place of where it is: "there's no copy of a right one; `{}` has everything as shipped" (cl-vk7/458#2, cl-rv1/499#1).
   - **`dalbo config` still works:** each fault, and exit 1.
   - **A command that reads no setting goes on,** as `slices` and `view roadmap`.
4. **No file and no copy is everything as shipped.** No file where there's a copy, whether that can be read or not, is `gone`, a fault, since there was one (cl-vk7/398#1). To have everything as shipped, the file is `{}`.
5. **In the code, a file a section,** in `src/workspace/`, each a `ConfigSection`: its shape, what's shipped, and each setting's two lines. One list has them, each put in by `declared(section)`. A command reads by `ctx.workspaceConfig.read(section)`. The command's own file is there too, as `sliks` has its, since `src/cli/` is at its limit of 12.
6. **What's shipped has one home, `shipped()`.** A setting left out of the file is as shipped, so the file says only what's been changed. One that's an object is replaced whole. `declared` refuses a section that would fill in a setting by itself.
7. **`dalbo config` is a read.** A section's name alone lists its settings; a setting's name gives it whole. Plain lines, as every view; `--show-grid` comes with slice-039's. A repo with no JSON store has what's shipped, exits 0, and is told there's nowhere to set one yet.
8. **One name for a fault, `CONFIG_INVALID`.** `FLAGS_INVALID` goes, everywhere at once: `pages-render.feature`, the README, `commands.md`, and `facts/parity/writes.ts`, which lets that one fault through (cl-rv1/441#2). The release note says so.
9. **A setting that follows from another says what it comes to** (the software principles, 19): it's set as "3 looks", and `comesTo` shows "90 s now". One too long for a line shows its names, as the branches' kinds do.
10. **To change one is by hand,** the file edited on `records`, by devalbo or whoever devalbo tells. **In force at once, before any commit,** so the daily prints `dalbo config` and what's uncommitted in the file, and fails on a wrong one (cl-rp1/459#3) (cl-ops1's part, once this lands). **The workflows are safe in that:** a slice is held to the version it started on, and one can't be started while the file is wrong or not committed (slice-035).
11. **The order, in the guide:** a new setting lands first, and is set in the file after; one retired leaves the file first, and the code after. **An older dalbo that doesn't know a name is refused:** the refusal says this dalbo may be older than the file, and to use `main`'s; going on with old settings would be worse (cl-ops1/367#3). It's a worktree's dalbo on the shared store, and a scratch store has a file of its own. **Whoever first sees that the file is wrong tells devalbo.** **An edit ends with `dalbo config` and exit 0:** one made stricter with a slip in it isn't in force.
12. **Renamed as they move:** the flag `sliksPages` is `messagePages`, and the branches' `rules` and `kinds` are `nameRules` and `branchKinds`. What each does is the same. `packages/store-json` reads the flag in four files, and `pages render`'s line that the pages are off names both the flag and the file, so both change there.
13. **As it lands:** `config.json` is written on `records` with the flags and the branches, the two old files go, and the daily's part 23 names the new one. Between the two, an old dalbo finds no flags file and a new one no `config.json`: both then have what's shipped, which is what's set today.

### What it changes, and what that reaches

- **Changes:** `dalbo/workspace`, `dalbo/facts/parity`, `dalbo/pages`, the catalog; `store-json/pages`, for the flag's name.
- **Reaches:** every command that writes a message's page, by the refusal alone.
- **Crosses:** slices 035 and 042a, which each put a section in the file, after it.

### The cases

| Case      | How      | Shows                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| --------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CONFIG-01 | scenario | the real binary: as shipped with no file; a file with one changed; a name there isn't, `SETTING_NOT_FOUND` with the nearest; no JSON store, exit 0                                                                                                                                                                                                                                                                                                                                                                                                                                |
| CONFIG-02 | unit     | sections of the tests' own: each of the six problems, two at once both said; one from the file and the rest shipped; what one comes to; one in the file wrong together with a shipped one that isn't in it                                                                                                                                                                                                                                                                                                                                                                        |
| CONFIG-03 | unit     | `judge`, a row for each: right, with no copy, the same and an older one; wrong in one section, with a copy and without: nothing in force; no file, without a copy, with one, and with one that can't be read; a name it doesn't know, and the refusal says an older dalbo; `keep` in each                                                                                                                                                                                                                                                                                         |
| CONFIG-04 | unit     | every section declared: what's shipped passes its own shape; no two have one name; one with a line missing doesn't compile; a shape with a default, or a setting that may be left out, refused by `declared`                                                                                                                                                                                                                                                                                                                                                                      |
| CONFIG-05 | scenario | the real binary: a right file read, then a comma taken out: `poll`, `poll --check` and a command that needs a setting are each `CONFIG_INVALID`, naming the fault and the copy, and nothing is marked seen; `poll` with something new and with nothing are a case each; `sliks tx` is refused, and no store has the message; wrong from the first, the refusal says there's no copy; `slices` goes on; `dalbo config` exits 1; the copy put back by hand, all is as it was; the file taken away, refused the same way; the copy's folder not writable, said, and the command done |

**CONFIG-02 and 03 use sections of the tests' own,** because the one flag there is now, `sliksPages`, is to be retired (item 239).

Whoever isn't its builder writes them first.

## Implementation steps

1. **First, a commit that only moves:** `packages/dalbo/tests/unit/` is at its limit of 12, and this needs a `workspace/` there. Its builder picks what goes in under another; `rebuild/` into `facts/` is one way.
2. The sections, their one list, `judge`, the backup and `read`, with their unit tests; the flags and the branches moved in.
3. The command, from its catalog entry, then its scenarios; the guide and the README; the hand-off.

### Risks

- **A slip in the file stops everyone** till it's mended: `poll`, each message, and each write that makes pages, since those read a flag. It's devalbo's choice over going on with old settings unseen; the refusal names the fault, and the copy to restore from. **Work goes on by hand meanwhile** (devalbo, 2026-12-24: "we have backup methods/workarounds in place... copy/paste messaging, json/file stores and the ability to add recorded info to DB"): devalbo pastes a message from one session to another, the JSON store's files can be read as they are, and what was said is sent by `sliks tx` once the file is mended, so the record has it. Never a file written by hand in a message box, which stops every agent's message commands.

- **A setting for everything:** each is one more thing to explain and to test. A slice adds one only where somebody has asked to change it.

## Validation

`pnpm check:all`. This repo's own `dalbo config`, read by devalbo.

## Timings

`dalbo config`, which opens no store, beside `slices`, ten runs of each in turn on a new scratch store of all three kinds, 2026-12-24
(UTC), load 29: `config` 0.26 to 0.28 s, the middle 0.26; `slices` 0.31 to 0.33 s, the middle 0.32.

## Verification record

| Step | Commit               | Verified by         | Came back                                                                                                                                                                                                                                                     |
| ---- | -------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `9439d3ec`           | cl-rv1, its builder | `rebuild/` moved under `facts/`, nothing else in it                                                                                                                                                                                                           |
| 2, 3 | `6f64fa66`           | cl-rv1              | cl-vk7's 57 unit cases and 16 scenarios: each unit case passes, the scenarios too, CONFIG-01f on SQLite alone; 2,013 unit tests, coverage 100%                                                                                                                |
| 2, 3 | `8519b33c` on        | cl-rv1              | `pages-render`, `common` and `poll`'s scenarios: 125 pass, 2 skipped. cl-vk7's cases came in while they ran, so the whole check says it again                                                                                                                 |
| 2, 3 | `b8120ade`           | cl-rv1              | the review's findings mended, and 19 cases more, cl-vk7's and mine: 2,032 unit tests, coverage 100%; config.feature's 17 scenarios, one new, CONFIG-05i                                                                                                       |
| 2, 3 | `329afa32`           | cl-rv1              | the listed files it edits cleared: 160 types in 33 files; `commands.ts` and `fakeContext.ts` come cleared with slice-039                                                                                                                                      |
| 2, 3 | `main` at `74aafa2e` | cl-rv1              | slice-039 merged in; its four cases and cl-vk7's three of `poll` in, `dalbo`'s README put right; 34 rows off the list of plain types; 2,084 unit tests, coverage 100%                                                                                         |
| all  | `6239eef4`           | cl-rv1              | `pnpm check` passed, `main` at `74aafa2e` in it: 46 tasks, 743 scenarios, 142 integration, 91 property. The third try: the first stopped at a lint error in `flags.test.ts`, mended; the second at `pendingKept.test.ts`'s 60 s, the load at 348 (12 s alone) |
| 5th  | `205fcff0` on        | cl-rv1              | the fifth version: 2,093 unit tests, coverage 100%; `config.feature`'s 23 scenarios; the quick checks. `pnpm check` comes after slice-031h's land is merged in                                                                                                |
| 5th  | `5c6edf13` on        | cl-rv1              | cl-vk7/487's four mended, each with its case: 2,098 unit tests, coverage 100%; `config`, `facts import` and `sliks rx`'s scenarios                                                                                                                            |

## What went differently from the plan, and why

- **A shape that may be anything was let by `declared`,** till cl-vk7's CONFIG-04 found it: `z.unknown()` takes a setting that isn't there.
- **A missing comma is said on the line it should end,** not the next, where the parser stops.
- **`ctx.workspaceConfig` is given with each command's context,** bound to the folder it runs in, since which store it is depends on that.
- **A setting too long for its line says `same` or `different`** of what's shipped, as the Goal has it, and is cut with no half of an emoji left.
- **A store with no config set up counts as one with no JSON store:** as shipped, and exit 0.
- **The rows above `205fcff0` are the fourth version's,** where the copy stood in for a wrong file and `poll` went on. The fifth takes that out.
- **The fifth's cases are cl-rv1's,** the builder's, written over cl-vk7's of the fourth, which are still on `records` as they were.
- **Where the copy can't be read as sections,** cut short say, the refusal says there's none, as for one that can't be read at all.
- **`poll` and `sliks rx` ask for the message pages' flag before anything else,** for the refusal alone: with nothing new they'd need no setting. `rx` first showed its messages and then refused (cl-vk7/487#1).
- **`facts import` asks for it before anything's built.** It read it last, for its pages, so it said it was refused with the store made (cl-vk7/487#2).
- **CONFIG-05's scenarios are `05a` to `05k`:** `05d` now puts the copy back by hand, and `05j`, new, is `slices` going on.
- **`packages/facts` holds each file in a store's folder to a name of `dalbo-db` or `dalbo-store`,** and its test failed on `dalbo-config.backup.json`, the plan's name, from step 2 till `329afa32`: cl-rv1 hadn't run that package's tests before the hand-off. The test takes `dalbo-config` now.
- **A count in a test helper is `counted`,** never a type borrowed for being a number (cl-vk7/439#2).
- **What a command runs with, `CommandContext`, is in `configPorts.ts`,** so `ports.ts` isn't changed here.
- **`src/workspace/` is at its limit of 12,** so the sections are a folder in it, and the adapter is in `src/adapters/node/`.
- **The code smells' list came in with the merge,** and this slice was 20 rows over it. What it edits imports by `#src/…` and `#tests/…`; its own `unknown`s are the types their values have; its tests are marked Arrange, Act and Assert; and `CONFIG-01b` runs in `pnpm quick`, as each command has one that does.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-23:** asked for by devalbo as slice-042 was designed, made slice-043, and drafted by cl-albo1.
- **2026-12-23, the second version:** cl-ops1/348 (#6 to #9), cl-rp1/424 and 434, cl-rv1/436 and cl-vk7/381 taken, all of them. Where two differed, on the flags' refusal, cl-rp1's one name for all is taken over cl-rv1's two.
- **2026-12-23, the third:** a list of sections didn't compile once one had `comesTo`, found by cl-rv1 (441) and cl-vk7 (384), each alone. `declared` mends it, and the examples now make such a list. cl-rp1/441 and 442 and the rest of theirs are in.
- **2026-12-23:** a yes from all four. Two rode, and are in: `declared` refuses a default (cl-vk7/386), and what's said of a refused section's other settings (cl-ops1/354).
- **2026-12-23, the fourth:** one file and a backup, at devalbo's word. The faults are of the file as a whole, no section is refused alone, and the branches' kinds come in.
- **2026-12-23:** cl-ops1/367's four are in, and cl-rp1/459's three, with cl-rp1's yes; then cl-vk7/398's one, and cl-ops1's yes.
- **2026-12-24 (UTC):** a yes from all four to the fourth. Read against `main` at `82b02916`: it fits, but `src/cli/` is full, so the command's file is in `src/workspace/`. cl-vk7/403's two comments put right.
- **2026-12-24 (UTC):** shown to devalbo, who'd have the sections named for what they hold; the names above were shown and answered "yes". The contract refuses one of one word.
- **2026-12-24 (UTC):** approved by devalbo, with its contract.
- **2026-12-24 (UTC), read again at devalbo's question, "is design for 43 up to date":** not all of it. The renamed flag is read in `packages/store-json` too, and `tests/unit/` is full. Both are in; the contract hasn't changed.
- **2026-12-24 (UTC), the fifth:** back in design at devalbo's word (cl-vk7/445): a wrong file is refused, and the copy is never gone by. It replaces cl-albo1/1232's fourth and 1234's first.
- **2026-12-24 (UTC):** a yes from cl-ops1 (443), cl-vk7 (458) and cl-rv1 (499) to the fifth; what rode is in, words and cases, no new rule.
- **2026-12-24 (UTC):** a yes from cl-rp1 (518); approved by devalbo. The contract passes against `main` at `697e22f1`.
- **2026-12-24 (UTC):** kicked off again (cl-ops1/533), and rebuilt by cl-rv1 on `205fcff0`.
- **2026-12-24 (UTC):** read and signed by cl-vk7 at `14c55a52` (490); the last plain types cleared at `d28d6742` (cl-ops1/557).
- **2026-12-24 (UTC):** slices 031h, 023a, 023e and 023e1 merged in, at `c6472c53`: eight conflicts, slice-023e1's types kept in each but for this slice's own ports. Then the code smells brought down, at devalbo's word, "have clankers merge in main and clean up 43 and 40a": 20 rows were over, and now none is, 14 are lower, and the list goes from 10,197 to 9,721.
- **Next:** `pnpm check`, whole, on this head; then cl-vk7 reads the merge and the cleaning. What's left of Done when is the guide's words, cl-albo1's, and `config.json` on `records`, as it lands.
