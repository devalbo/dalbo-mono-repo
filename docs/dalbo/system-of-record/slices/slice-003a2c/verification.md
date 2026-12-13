# slice-003a2c's verification: what shows it holds as the design says

Template: verification, version 5, 2026-12-11T16:45Z.

Author: cl-rv1. Reviewer: cl-vk7, the builder.

From the design alone, as approved at `453f433`, amended seven ways at `a47da1d` and changed again at
`9f8b2aa`, one store a repo, at `5230eb5`, putting a backup back deferred to backlog item 78, at `a71f84e`, `facts migrate` one
store at a time, and at `2ee9847`, `dalbo init` setting a store up (`docs/dalbo/plans/slice-003a2c-store-config.md`), with its reviews by cl-rp1
(`docs/dalbo/system-of-record/slices/slice-003a2/reviews/design/store-by-cl-rp1.md` on `records`) and
the code it's built on, slice-003a1's at `9310252`. The implementation, and any message about it,
unread.

**Questions asked of devalbo, and the answers** (2026-12-13):

- **Q1. `facts migrate` on a new folder:** "agreed", it said there was nothing to migrate. Then, with
  `dalbo init` (devalbo: "on install or setup the config should be setup, or if the config is missing,
  dalbo should walk the user through setting it up"; "dalbo init, now"), a folder with no config is
  refused by every command but `init`, `facts migrate` too (V24).
- **Q2. One store brought up and another missing:** "i don't think dev parity stores should be aware
  of each other via migration"; then, at `a71f84e`, "facts migrate shouldn't work on a pair... it should
  be done one store at a time". A run brings up the store `DALBO_STORE` names, and no other (V25).
- **Q3. Words the design promised and didn't give:** "agreed"; they're in Designs 1 and 2 now, and the
  scenarios print them whole.
- **Q4. Putting a backup back:** "yes, only move dalbo's own files". Kept for backlog item 78, as all of
  putting one back now is (devalbo: "i didn't mean backups, but figuring out automated restore logic").
- **Q5. A timings line for the judging:** "no, we should be capturing this through tests, shouldn't
  we?" None; ALL-18 is unchanged, and V13 holds the work done once a command. Milliseconds are measured
  once, before and after, in the plan's Timings.
- **Q6. Only the broken one of the pair put back from a backup,** then `facts copy` from the good store,
  so nothing since the backup is lost: "yes". Kept for item 78 too. What's here is each refusal's words,
  which name the newest backup and give no steps to put it back (V41, V42, V45).

## Acceptance criteria

The plan's "Done when", a step for each, in its order, and the checks that show it:

| #   | Done when                                                         | Checks                                      |
| --- | ----------------------------------------------------------------- | ------------------------------------------- |
| 1   | The version's cases, each opened or refused, the folder unchanged | V1 to V8; S1 to S4                          |
| 2   | Two processes setting up a store                                  | V9 to V11                                   |
| 3   | No store opened without the folder judged, once a command         | V12, V13                                    |
| 4   | The config names every store, and stores are opened from it       | V14, V15                                    |
| 5   | Parsed by its schema at each open; each mistake refused in words  | V16 to V18; S5                              |
| 6   | `STORE_NOT_SET_UP` and `dalbo init`; then `DALBO_STORE` an id     | V19, V20, V43, V46; S11, S14 to S17         |
| 7   | `dalbo facts migrate`                                             | V21 to V34; S6 to S10, S12, S13; E1, P2; H1 |
| 8   | Each refusal's words                                              | V11, V30, V36, V41, V42, V45                |
| 9   | One of the pair not stopped by the other's trouble                | V44                                         |
| 10  | An unreleased dalbo and the shared store                          | V35, V36; H2                                |
| 11  | The main checkout's rule, and how a slice is started, in the docs | V37                                         |
| 12  | A store for another repo refused                                  | V38, V39                                    |
| 13  | The config's JSON Schema file                                     | V40                                         |
| 14  | The timings                                                       | the builder's record, read                  |
| 15  | Reviewed, `pnpm check`, coverage 100%                             | the sign-off                                |

The rehearsal's report is slice-003a2's to tick now, and still mine to write.

## Unit coverage, and the kinds past it

The implementation brings `packages/dalbo`'s unit tests to 100% coverage of what it adds and changes.
The judging is a comparison of values (Design 5: free of `node:*` and `@evolu/*`), so its cases are the
unit tests' to show, marked (unit). Past them:

- **Integration, on real files:** (files) a store folder in a temporary place, SQLite and Evolu real,
  no binary: what's changed in the folder, what a WAL hides, what the backup holds. (processes) two
  real processes: the locks, which one process can't show.
- **The binary:** (feature) the scenarios, S1 to S10, in each store's set: the words and the exit code.
- **Property** (amended, template 7): P1 and P2, below, over generated cases from a seeded generator
  written in the tests, so no dependency is added. V2 needs none: every prefix and every single change
  of a list of five is all of them.
- **e2e** (amended, template 7): E1 and E2, below, as `@e2e` scenarios.
- **Conformance, browser, repo:** none. Nothing here is a wire format or a page; V40's schema file
  is held to its source by a unit test; the one thing that asks git is faked (V35) and run by hand (H2).
- **Misbehaviour:** V8, V10, V11, V27, V28, V30 to V32: stopped, killed, refused partway, a second writer.

## The tests already in the area, read

At `9310252`, under `packages/dalbo/tests`:

- **Replaced:** none.
- **Extended:**
  - `integration/bin.test.ts`'s runs: on a fresh workspace, refused `STORE_NOT_SET_UP` now, so each
    sets its store up by `dalbo init --store` first.
  - `integration/bin.test.ts:80`, the store folder's whole listing after a run: gains
    `dalbo-store.json` and `dalbo-store.lock`. It's the one test that pins the listing.
  - `integration/steps.ts`, "SQLite holds a slice with no author" (COPY-05) and "slice-001 has been
    written as …'s to SQLite and as …'s to Evolu" (ALL-14f, ALL-14g): they make the stores by opening
    them directly, so the folder has no config and would be refused `STORE_NOT_SET_UP` before what
    each scenario is about. The store is to be set up by `dalbo init --store` first, then written; **the scenarios' words
    don't change**, and one that comes to print `STORE_OLDER` is a step not mended.
  - `unit/commands/storeChoice.test.ts:47–63`: `DALBO_STORE` read as an id; the refusal names the
    config's ids. Its words for the default config are ALL-16's, unchanged.
  - `unit/adapters/facts.test.ts`, `unit/adapters/timings.test.ts`, `unit/commands/signing.test.ts:87`,
    `helpers/fakeContext.ts`: they open stores by folder alone; each comes to give the judged store.
    `facts.test.ts`'s parity case also gains V13.
  - `unit/facts/storeWhere.test.ts:27`: each of `STORE_FILES` starts with `dalbo-db`; the config and
    the lock start with `dalbo-store`. If they join `STORE_FILES`, the test says `dalbo-`; if they
    don't, it stays.
  - `unit/cli/main.test.ts` and `texts/usage.txt`: the usage's new line, which every `{{usage}}`
    scenario prints.
- **Leveraged as they are:**
  - the three feature sets: every scenario there sets up a fresh folder by `init --store`, so they're the check that
    `sqlite`, `evolu` and `parity` mean what they did (V19). `storeSteps.ts`'s "the store is the
    set's", which holds the folder empty at the start, and `featureWorld.ts`'s `expectSetStores`, which
    holds that a set opens no other store: **a config naming Evolu must not make Evolu's folder.**
  - ALL-09a to ALL-09d, the read-only stores, and ALL-14a to ALL-14e, the pair's gaps, words as now.
  - `devParityStore.test.ts` and `evoluStore.test.ts`: the stores themselves, which the design doesn't
    change. `helpers/factStoreContract.ts` and `sqliteStore.test.ts` change a little, as opening SQLite
    stops migrating it: read at the sign-off (cl-vk7's 7).
  - `helpers/storeFaults.ts`, for a step of `facts migrate` made to fail.
- **To read at the sign-off:** whatever matches `openSqliteStore\(|openEvoluStore\(|openEvoluReader\(|facts\.open|openSqlite\b|authorsIn|storeFolderOf|storeKindOf|STORE_KINDS|readdir`
  in `src` and `tests`.

**The stores the checks start from** (Design 3), each made by a helper, and each with facts of every
type, by two authors, and one fact with no author in SQLite: version 1 whole; version 1, SQLite alone;
version 1, Evolu alone; one with the first four migrations; one stopped partway; one with a migration
dalbo doesn't know. "Version 1" means **the five migrations named, and no config**: refused, not set
up, until `init` writes a config at the versions it reads, and then older. Not "whatever this
code makes less the config", or the fixture moves when slice-003a2a adds a migration. H1 uses a store
a real version-1 dalbo made.

## 1. The store's version (Design 1)

- **V1. The worst of them, in order** (unit). For each two neighbours of wrong repo, diverged, unlisted, older,
  missing, current, a folder that's both is the first. Red: two swapped.
- **V2. A list of migrations against dalbo's** (unit). Over the five: each prefix, 0 to 4, is older,
  `missing` naming the rest in order; the five are current; each one of the five changed in its name
  alone, in its hash alone, left out of the middle, or swapped with the next, is diverged, naming
  it; a sixth is diverged, naming it. Red: compared by name alone, and the hash cases pass as current.
- **V3. Every reason a store is older or diverged** (unit; rule 8, by what's said, not by its type's name): migrations missing in each; an unknown migration, `format` and store type.
  Each in words, the migrations by name, the store by its id.
- **V4. Evolu by the config, SQLite by its own list** (unit). The config's SQLite version wrong, either
  way, and the list right: current. Evolu's at an earlier migration: older, naming those after it.
- **V5. Not set up** (files). An empty folder, no folder, one with only the lock, only `dalbo-db-relay/`,
  only `facts.sqlite` and `aside-…/`, and version 1's pair and each of its stores alone: each
  `not-set-up`, `found` naming the stores there and none for the rest; `STORE_NOT_SET_UP` by a read and
  by a write, its words whole, the stores named as "made by an older dalbo", exit 2, V7's check. Red: a
  folder with stores and no config judged older.
- **V6. Each alone, and made whole** (files). V3's cases and current, for a store of SQLite alone, Evolu
  alone and the pair. **A store is made whole:** every entry has a version, and none is added later:
  on a store of SQLite alone, unset opens SQLite, and `DALBO_STORE=parity` is refused `VALUE_INVALID`,
  naming `sqlite`, as V20 and V43 (cl-vk7's 1); Evolu made by neither. **`init`
  stopped while it makes the pair,** with only its SQLite file there and no config: refused as not set
  up; `init --store parity` again finds SQLite, finishes the pair, current, the config naming both.
- **V7. A refusal changes nothing but the lock file** (files). For each refusal of V3, and missing,
  unlisted, the wrong repo and a bad config: the folder's listing, and each file's bytes, mode and
  mtime, the same before and after, at rest (no `-wal`, no `-shm`). Red: the store opened before it's
  judged; SQLite's file gains its journal's files, and the listing differs.
- **V8. A live store read right** (files). Another connection holds the store open, its newest
  migration's row only in the `-wal`, not checkpointed: judged current, the database's and the `-wal`'s
  bytes the same. Then with the `-shm` gone and the folder at rest: judged as well, and no `-shm` or `-wal` made. Red: read as immutable, the first says older. This is the case the design found by
  trying it, and the one most easily passed by a test that closes the store first.

**One lock** (processes):

- **V9. Two `init`s at once** (processes): of the same store, and of different ones (`sqlite` and
  `evolu`). One store is left, whole and current: the second finds the config the first wrote, says what
  it holds, changes nothing, exit 0. Held by making one wait at a point the test controls, not by
  running it many times and hoping. Red: the config not read again under the lock, and the folder holds
  both stores.
- **V10. A command during an `init`** sees no config, refused not set up, or the config whole, never a
  part of one; an `init` during another's waits for the lock (cl-rp1's B). Red: no second look.
- **V11. The lock let go however its holder ends:** killed with `SIGKILL` while holding it, the next
  command goes on, the lock file still there. Held past the wait, 10 seconds: `STORE_LOCKED`, its
  words whole, exit 2, nothing changed; the wait given by the test, so it doesn't take 10. An open that changes nothing doesn't take it: with the lock held by another, `slices`
  on a current store lists.

**Judged once, held by type:**

- **V12. No store opened without it** (types). A line for each of the opens a command gets,
  `ctx.facts.open`, `openSqlite` and `authorsIn`, called with a folder alone (not `openEvoluReader`,
  which `init` and `facts migrate` use on a store that isn't current; cl-vk7's 5), under `@ts-expect-error`, so `pnpm check`'s typecheck fails if one
  comes to compile; and one that a judged store can't be written by hand as an object.
- **V13. Once a command** (unit; Q5). `slices` by the pair with three other authors judges the folder
  once and reads the config once, counted on the fake. Red: judged in each open.

**Missing** (Design 1, "A lost store isn't made again in silence"):

- The pair's commands refused, naming the file, V7's check; a command opening only the store that's
  left isn't (V44).
- **`facts copy` fills a lost SQLite** (files): every fact Evolu holds, each as its own author; then
  current. **Stopped partway, it's still missing,** not a part-filled store: the pair's commands are
  refused as before, and `facts copy` again finishes. Red: filled under its own name.
- **A lost Evolu** filled for the running author; the other author's facts then refused by parity,
  naming them, as ALL-14e.
- **V45. Nothing left to copy from** (files): one store, lost, or both of the pair: `STORE_MISSING`, then
  "the newest backup", named, never a `-partial`, or "there's no backup", and "or start with an empty
  store: move dalbo-store.json aside". That advice followed: the next command, with `DALBO_STORE` set,
  is refused not set up, and `init --store` makes an empty store. **`facts copy` on one store** says there's nothing to
  copy between, exit 0.
- **V41. A lost Evolu's words** (files; amendment 7): its secrets went with it; the newest whole backup
  has them, named, never a `-partial`, or "no backup has them"; and `facts copy` under new secrets, what a
  relay holds under the old ones lost. That way followed: Evolu filled for the runner under a new group
  secret, and **every fact SQLite held is still held.**
- **V42. Unreadable** (files; amendment 6). `dalbo-db.sqlite` a text file, and one cut short in its
  header: `STORE_UNREADABLE`, naming it, exit 2, by every command that opens it, no stack; V7's check.
  For the pair, its advice followed as printed, the `mv` and then `facts copy`: every fact Evolu holds is
  in SQLite after, and what was moved aside is there, the same bytes. With one store, the newest backup
  named. An empty file is a SQLite database with no list: older.

## 1, the config (Design 1)

- **V14. Written as the design shows it** (files). After `init --store` for each of the three, the file parses, has
  the entries for the stores asked for and no other, their ids, names and versions, and `relay`;
  read back equal to what was written. No secret in it: none of the bytes of `group.secret` or any
  `authors/*.secret`.
- **V15. Written last, whole** (files). Stopped before the rename, the old file, or none, is there
  whole: with none, the folder is not set up, not older, and `init` run again finishes it, as V6 (M3);
  with the old one, `facts migrate` run again finishes it. No temporary file is left.
- **V16. Its schema** (unit). Takes: the design's example; one entry, of
  `sqlite` or `evolu`; `repo` null. Refuses, each
  naming the field in dalbo's words, no zod error's text or code in what's printed: not JSON; an empty
  file; a field left out; one too many, at each level; an id with a capital, a space, or a digit first; a file
  name that isn't its type's, `../x/dalbo-db.sqlite` among them; a repo id not 12 hex digits; an id
  given twice; a version null; two entries of one type; no store, or `parity` alone; `sqlite` and
  `evolu` with no `parity` entry;
  `parity` naming an id that isn't there, only one, or two of one type.
- **V17. A newer dalbo's isn't a mistake** (unit). `format` 2, with fields this one doesn't know beside
  it, and a `type` it doesn't know, each `STORE_DIVERGED`, naming it, not `STORE_CONFIG_INVALID`.
  `format` `"1"` or left out is a mistake. Red: parsed before `format` is looked at.
- **V18. The file unchanged by each** of V16's and V17's, its bytes and mtime (files).
- **V19. The sets still pass** (feature): each set's `DALBO_STORE` makes its store, so every scenario
  passes as before. `git diff` of `docs/dalbo/features/` since `9310252`, read at the sign-off, shows only
  what's added here, the usage, and ALL-16 and ALL-19 as the design has them now.
- **V20. An id is an id** (files). A config whose SQLite entry is `main`, and `parity`'s list with it:
  `DALBO_STORE=main` opens SQLite, `DALBO_STORE=sqlite` is refused naming `main`, `evolu` and `parity`;
  unset opens the pair though its id is another word; and
  on a store of one entry, `evolu` with the id `mine`, unset opens it. On an older store, a `DALBO_STORE` not there is
  `VALUE_INVALID`, naming the config's ids, since it opens no store to judge (M2). Red: the id compared with the type.

- **V43. Then `DALBO_STORE`** (files). After `init`, unset opens what it set up; `DALBO_STORE=sqlite`
  on the pair opens SQLite alone; on a store of SQLite alone, `DALBO_STORE=evolu` is refused naming
  `sqlite`, and nothing is made.
- **V46. `dalbo init`** (files, the terminal faked; Design 1):
  - **Says what it found:** nothing; or each store version 1 made, SQLite at the version its list reads,
    Evolu at `20261206171733_facts`.
  - **Asks in a terminal:** with nothing there, `sqlite` and `evolu`, neither picked, and the pair said
    to be for developing dalbo; with stores there, what's there, the pair only when both are. Each
    answer taken to its config.
  - **Given `--store`, nothing asked,** each of the three; not in a terminal and not given, refused,
    naming the flag, exit 2, nothing written.
  - **Writes the config whole under the lock,** each store kept at the version read, one not there made
    whole first, the `parity` entry for the pair; **no store it finds changed**, their bytes and modes
    the same; an older one judged older after, `facts migrate` its advice.
  - **A store not kept** (`--store sqlite` on version 1's pair): Evolu's folder left, the same bytes,
    named in what `init` says; after, every command refuses `STORE_UNLISTED` naming it until it's moved.
  - **On a folder with a config:** says what it holds, changes nothing (V18's check), exit 0, with
    `--store` naming another store too.
  - **The other refusals first:** a config for another repo, or one that's invalid, refused as by any
    command; `AUTHOR_REQUIRED` with no author.
- **V44. One of the pair not stopped by the other** (files; Done when 9). The pair with Evolu older,
  diverged, missing and unreadable in turn: `DALBO_STORE=sqlite` lists and writes, and changes nothing of
  Evolu's; the same with SQLite in each state and `DALBO_STORE=evolu`. The pair's commands are refused,
  naming the store in trouble. **None left behind unseen:** after `DALBO_STORE=sqlite` writes, the
  pair's next read names every fact Evolu lacks, as ALL-14a to ALL-14e. Red: the folder judged whole.

## 2. `dalbo facts migrate`

- **V21. A version-1 store brought up to date** (files). Each of the starting stores that's older, set up
  by `init` first: every
  fact's type, id, author and fields the same before and after, in SQLite and in each author's Evolu
  database, compared whole and not counted; then judged current; then `slices` lists as it did.
- **V22. A migration applied** (files). From the first four: the fifth applied, its name in SQLite's
  line, V21's comparison too.
- **V23. An invented fact** (files; Design 3). The schema given one more fact and a migration of its
  own: SQLite has the table, and a fact of it can be written and listed; each author's Evolu file grows.
  Nothing opens Evolu to look, since opening makes the tables (cl-rp1's A). Red: the database opened and
  closed with nothing listed, and the file doesn't grow.
- **V24. Current** (files): "already current", exit 0, no backup, V7's check on the folder. **Diverged
  and unlisted**: refused as any command is, no backup. **Missing**: refused, as
  any command is. **The pair named:** `DALBO_STORE=parity`, or unset with a pair, refused, naming the
  stores to run it for, `sqlite` and `evolu`, exit 2, no backup, V7's check; unset with one store, that
  store. **Not set up**: refused, `STORE_NOT_SET_UP`,
  saying `dalbo init`, exit 2, no backup, V7's check (Q1).
- **V25. One store a run** (files; Q2). A version-1 pair, `DALBO_STORE=sqlite`: SQLite backed up alone,
  its backup named with `sqlite` and holding none of Evolu's files; migrated, and its version alone
  written; Evolu's files the same bytes, and its entry in the config unchanged. Then the pair's commands
  are refused, `STORE_OLDER` naming `evolu`, and `DALBO_STORE=sqlite` lists. Then `DALBO_STORE=evolu`:
  current, and the pair lists as before. The same with Evolu first. Stopped during one store's run, the
  other's bytes unchanged, and that store still older; run again, it finishes. Red: the other store's
  version written too, or the pair made one by a stop.
- **V26. The backup whole** (files): V34, one check of the backup (cl-vk7's 4). Opened as a store, its
  facts are V21's; nothing in the folder touched.
- **V27. A second process writing to SQLite while it copies** (processes). Refused, "database is
  locked", for as long as the copy takes, and the copy whole. Red: the `BEGIN IMMEDIATE` not held through
  the `VACUUM INTO`, and the write goes through (F1, the design at `31d88d4`). Evolu's writes aren't
  refused: its copy is whole only if nothing else runs, as the usage says, and nothing checks more.
- **V28. A write between the copy and the migrations** (files): kept in the store, not in the backup,
  and the run ends current.
- **V29. Nothing written, synced or made** (files). The facts' counts and ids unchanged; no connection
  to a relay, held by a relay served by the test that counts them; no database or secret made for the
  runner, or for any author who had none.
- **V30. Stopped after each step** (files): after the backup, after the lock's let go, after SQLite's
  migrations, after the first of two authors' Evolu databases, before the config's rename. Each time:
  every fact as V21; that store judged older, the commands that open it refused; run again, current. A failure at each step
  is `MIGRATE_FAILED`, naming the step, with its words whole: at backing up, "nothing was changed"
  and no backup named; after, the backup named.
- **V31. A migration that fails partway** (files): its second statement refused, SQLite whole as it was,
  judged older, run again without the fault, current.
- **V32. The run after a stop** (files) makes a second backup, and says the first is the store as it was.
  Two runs within a second don't write over each other's.
  **Stopped while backing up** (amendment 1): what's left ends in `-partial`; the next run says it's there to
  delete, doesn't count it, and never names it as the one to keep. Stopped after the last file and
  before its permissions: still `-partial`. Red: made under its own name.
- **V33. Four backups** (files), counted a store at a time (M4): a pair's two runs make two backups, and
  neither warns. A store's third says nothing; its fourth lists that store's four, the other's not among them, oldest first, each
  with its date and size, and that they hold secrets; another repo's aren't counted; a `/` in the name is
  `-`. None is ever deleted. No other command says it. Its
  folder is `<name>-<repo id>-<store>-<time>`, and `<name>-<store>-<time>` under
  `TEST_DALBO_STORE_DIR`, where there's no id; a renamed repo's still counted is a unit check, the id
  given by the fake (cl-vk7's 6). Each test's store folder has
  a parent of its own (amendment 3), and a run of the tests leaves no `backups/` in the temporary folder.
- **V34. The backup is the store** (files). Its files and the store's compared: every file of the
  store it names there, the relay's folder with Evolu's, with the same mode, a SQLite file at 600 too; SQLite's
  as one file with no `-wal` or `-shm`, holding V21's facts; each other file the same bytes; and nothing
  that isn't dalbo's (`facts.sqlite`, `aside-…/`). No output names a step to put it back.
- **No secret printed:** the output of V21 to V34 holds none of any secret's contents (files).
- **The author's needed,** as for every command: `AUTHOR_REQUIRED` with neither (unit).

## 4. Until the release

- **V35. Released or not** (unit, git faked). Asked of dalbo's own checkout, not the repo it's run on: its
  commit on the first-parent line of `main`, released; in `main` but off that line, unreleased; no
  `main`, unreleased; git failing, unreleased, or refused, never released; in no checkout, released. **On that line with
  changes under `packages/dalbo` not committed** (amendment 5), changed, staged or a new file: unreleased; changes
  anywhere else: released. With
  `TEST_DALBO_STORE_DIR` set, git isn't asked at all, so the tests' rule holds.
- **V36. The shared store by its folder** (unit). Unreleased, with no variable: `facts migrate` refused
  `DALBO_UNRELEASED`, saying why, by its commit or by changes not committed, words whole; and any
  command's `STORE_OLDER` has its second words, which don't name `facts migrate`. `DALBO_STORE_DIR` given the
  default folder, with a `/` at its end, or through `..`: the same. Another folder: migrated, first words.
  Released: migrated everywhere. A current shared store is opened by an unreleased dalbo as by any; one not set up is refused
  `STORE_NOT_SET_UP` by any dalbo, released or not (cl-vk7's 2).
- **V37. Said in the docs** (read at the sign-off): the README, AGENTS.md, `slice-lifecycle.md` and
  `/dalbo`'s step 1 each say the main checkout is on `main` and how a slice is started, the command the
  same in each, and nothing left saying otherwise (searched: "main checkout", "slice start").

## 1, the repo

- **V38.** (files) The config for another repo's id: `STORE_WRONG_REPO`, naming both, by every command,
  `facts copy` and `facts migrate` among them; before diverged, or anything else, is said (amendment 2). The same id and
  another name: opened, and the name written anew by `facts migrate` alone. The words: move that folder aside;
  followed, the next command is refused not set up, and `init` makes this repo's (cl-vk7's 3).
- **V39.** (files) Under `TEST_DALBO_STORE_DIR`: `repo` written null; one that isn't null isn't checked;
  git not asked.
- **V40. The JSON Schema file** (unit) equal to what the schema generates, whole. Red: a field renamed in
  the source alone.

## The commands

The scenarios, words whole. In `common.feature`, a rule "Refused while the store isn't this dalbo's";
the rest in a new `facts-migrate.feature`, whose header has Design 2's usage text; ids given where they
go in. In every set unless marked; "version 1's" is the set's store or stores, made with no config, and
"set up" is `init --store` with the set's store, run on it.

| #   | Given                                                                        | When                     | Then                                                                                                                       |
| --- | ---------------------------------------------------------------------------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| S1  | the store is version 1's, set up                                             | `slices`                 | `STORE_OLDER`, its first words, one store a run; exit 2; nothing was written                                               |
| S2  | the store has a migration dalbo doesn't know                                 | `slices`                 | `STORE_DIVERGED`, naming it; exit 2; nothing was written                                                                   |
| S3  | SQLite's file has been lost (`@parity`)                                      | `slices`                 | `STORE_MISSING`, naming `dalbo-db.sqlite`; exit 2; nothing was written                                                     |
| S4  | S3's, its advice followed (rule 11) (`@parity`)                              | `facts copy`             | each fact copied to sqlite; exit 0; the stores hold them; `slices` lists                                                   |
| S5  | the config's first store is named `other` (SQLite's file, or Evolu's folder) | `slices`                 | `STORE_CONFIG_INVALID`, the file, the field, what's wrong; exit 2; nothing written                                         |
| S6  | S1's, its advice followed (rule 11)                                          | `facts migrate`          | Design 2's output, once a store (the pair's set: `sqlite`, then `evolu`); exit 0; the facts held; `slices` lists as before |
| S7  | the store is current                                                         | `facts migrate`          | "already current"; exit 0; nothing was written                                                                             |
| S8  | S2's                                                                         | `facts migrate`          | `STORE_DIVERGED`; exit 2; nothing was written                                                                              |
| S9  | three backups, and the store version 1's                                     | `facts migrate`          | S6's, then the four listed; exit 0                                                                                         |
| S10 | no author                                                                    | `facts migrate`          | `AUTHOR_REQUIRED`; exit 2                                                                                                  |
| S11 | a new folder                                                                 | `slices`                 | `STORE_NOT_SET_UP`, "and no store"; exit 2; nothing was written                                                            |
| S12 | the store is version 1's                                                     | `facts migrate`          | `STORE_NOT_SET_UP`, naming the set's stores, saying `dalbo init`; exit 2; nothing was written                              |
| S13 | S1's, `DALBO_STORE=parity` (`@parity`)                                       | `facts migrate`          | refused, naming `sqlite` and `evolu` to run it for; exit 2; nothing was written                                            |
| S14 | a new folder                                                                 | `init --store` the set's | what it found, nothing; the config written; exit 0; `slices` lists none                                                    |
| S15 | the store is version 1's                                                     | `init --store` the set's | what it found, each store and its version; exit 0; the stores unchanged; then S1                                           |
| S16 | the store is current                                                         | `init --store` the set's | what the config holds; exit 0; nothing was written                                                                         |
| S17 | a new folder, not in a terminal                                              | `init`                   | refused, naming `--store`; exit 2; nothing was written                                                                     |

**Steps they add,** to name in the plan: "the store is version 1's", "set up", "not in a terminal", "the store has a migration dalbo
doesn't know", "SQLite's file has been lost", "the config's … is …", "there are three backups". And
**"nothing was written" needs mending:** it counts facts by opening the stores (`storeCounts.ts`), and
opening an older or diverged store changes it, which is the thing under test. For these it compares the
folder, as V7 does, and the count is taken only when the store is current.

## Amended, 2026-12-13: e2e and property (template 7)

The template's version 7 (devalbo, 2026-12-13, cl-albo1's msgs 139 and 140) has integration, e2e and
property weighed every time, checks said by what's seen from outside (rule 8), and every planned test
written by the builder in the implementation's effort (rule 9). This was approved at version 5, with e2e
and property "none"; these four are added before the build, for cl-vk7 to write with the steps.

- **E1. A version-1 store, brought up and used** (`@e2e`, the pair's set; Designs 1, 2): a store version
  1 made, with facts by two authors; `slices` refused, not set up; `init --store parity`, saying what it
  found; `slices` refused, older, one store a run; `facts migrate` with `DALBO_STORE=sqlite`, then the
  pair still refused naming `evolu`; with `DALBO_STORE=evolu`; then `slices` lists what it listed before
  the migration, `slice add` writes, and `slices` lists it, by both stores. The objective: a person
  bringing their store to this dalbo and carrying on.
- **E2. A new repo's store** (`@e2e`, the SQLite set and the Evolu set; Design 1): a new folder;
  `slices` refused, not set up; `init --store <the set's>`; `slice add`, `slice assign`, `slices`;
  `facts migrate`, "already current", no backup made; `init` again, nothing changed. The objective: a
  person starting with dalbo.
- **P1. A config read back as written** (property; Design 1): for generated configs the schema takes
  (one store or the pair, ids, a repo or none, a version each), written as dalbo writes it, then read:
  equal, and taken by the JSON Schema file; for each generated one with a single field broken, refused
  in words, the file unchanged.
- **P2. A migration keeps every fact** (property; Designs 2, 3): for generated version-1 stores (some
  of each fact type, one to three authors, a fact with no author in SQLite), `init` then `facts migrate`
  for each store: every fact's type, id, author and fields the same before and after, in SQLite and in
  each author's Evolu, and the store current. Fewer cases than P1: each is a store on disk.

E1 and E2 are where a scenario says what the whole does; S1 to S17 stay, each one refusal or output.

**Corrected, 2026-12-13, building them:** a store version 1 made is **current** once `init` sets it up,
since slice-003a2c adds no migration. So S1's and E1's "older" store, and S6's, is one a migration
behind: version 1's first four migrations, Evolu's version in the config the one before the last, as
V22's. S12 is two: `slices` on a store version 1 made and not set up (ALL-21), and `facts migrate` on a
new folder (MIGRATE-01). The scenarios' ids: S1 ALL-22, S2 ALL-23, S3 ALL-24, S5 ALL-25, S6 and E1
MIGRATE-06, S7 MIGRATE-05, S8 MIGRATE-02, S10 MIGRATE-04, S11 ALL-20, S13 MIGRATE-03, S14 and E2 INIT-01,
S15 INIT-02, S17 INIT-03. Still to write: S4 with step 5, S9 once step 6 names a backup, S16 in INIT-01's
second run.

**Added, 2026-12-13, written from the design's words, not the code** (devalbo: "you're supposed to have
contract, not be looking at code"): S4 COPY-08 and S9 MIGRATE-07, and three refusals the design gives
words for that no S had: **S18** ALL-26, the one store lost, nothing to fill it from and no backup
(`@one-store`, the SQLite and Evolu sets); **S19** ALL-27, Evolu's folder lost from the pair, its
secrets with it; **S20** ALL-28, SQLite's file not a database. **P2** is
`tests/property/migrateKeepsFacts.test.ts`: ten generated stores a migration behind, slices by several
authors, each listed after `facts migrate`, through the binary; `it.fails` until step 6. Each was run
once untagged and failed where the code isn't built, none in a step of mine.

## Where each check is held, 2026-12-13

Gone through at the build's step 8 (`fbccab0`, merged in). cl-vk7's tests are read here by what they
assert; paths are under `packages/dalbo/tests/`. "Mine" are in `integration/storeRefusalsHeld.test.ts`,
`integration/storeMigrateHeld.test.ts`, `unit/facts/layout/migrateHeld.test.ts` and
`unit/commands/store/repoName.test.ts`.

| Checks             | Held by                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| V1 to V4           | cl-vk7's `version.test.ts`, `judged.test.ts`; ALL-22, ALL-23                                           |
| V5 to V7, V18      | mine: each of seven refusals by a read, a write and `facts migrate`, every file the same after         |
| V8                 | cl-vk7's `migrations.test.ts`                                                                          |
| V9 to V11          | cl-vk7's `init.test.ts`, `judged.test.ts` (integration), `lock.test.ts`                                |
| V12, V13           | cl-vk7's `judged.test.ts` (unit)                                                                       |
| V14, V20           | mine; `init.test.ts`; **V20 fails in part, below**                                                     |
| V15, V30           | mine, a stop before Evolu's version is written; `make.test.ts`; `migrate.test.ts`, each step's failure |
| V16, V17           | cl-vk7's `configRead.test.ts`; P1                                                                      |
| V19                | the three feature sets                                                                                 |
| V21, V25, V26, V34 | mine, a pair by two authors, in both orders; P2                                                        |
| V22, V24, V32, V33 | cl-vk7's `migrate.test.ts` (both), `backup.test.ts`; MIGRATE-05, MIGRATE-07                            |
| V23, V28           | mine; `bringUp.test.ts`                                                                                |
| V27                | cl-vk7's `backup.test.ts`                                                                              |
| V29                | mine, the facts, authors and files; that no relay is reached, by the reader taking none (its type)     |
| V31                | mine                                                                                                   |
| V35, V36           | cl-vk7's `gitLanded.test.ts`, `released.test.ts`                                                       |
| V37                | read: the package's README, AGENTS.md, the lifecycle and `/dalbo`; again at the sign-off               |
| V38                | order and refusal, cl-vk7's `version.test.ts`, `judged.test.ts`; **fails in part, below**              |
| V39, V46           | cl-vk7's `init.test.ts` (unit); INIT-01 to INIT-03                                                     |
| V40                | cl-vk7's `configSchemaFile.test.ts`                                                                    |
| V41, V42, V45      | mine, the advice followed; `factsCopyFill.test.ts`, `refusals.test.ts`; ALL-26 to ALL-28               |
| V43, V44           | cl-vk7's `judged.test.ts` (both)                                                                       |

**Four places the code and the design differ,** each an expected failure until settled (cl-rv1's msg 41):
`DALBO_STORE` takes only the three types, not the config's ids (V20); `facts migrate` keeps the repo's old
name in the config (V38); `STORE_WRONG_REPO` doesn't name this repo, only its id (V38); `STORE_UNREADABLE`'s
first line adds SQLite's reason (ALL-28). **Still by hand, after the reconciliation:** H1 and H2.

**Seen red:** a file made in the folder by the judging's look: all eight refusals' checks failed. Both
stores' versions written by one run of `facts migrate`: V25's failed. Each put back.

## By hand, once

By cl-rv1, at the sign-off, in scratch clones, with `HOME` set to a scratch folder so the folder dalbo
uses with no variable set is a scratch one; the real store's listing taken before and after. The log goes
with the sign-off.

- **H1. A real version-1 store.** Made by dalbo at `9310252` (two authors, every fact type), then, with
  this slice's dalbo: refused, not set up; `init`, in a terminal, keeping the pair, the stores' bytes
  unchanged; refused, older; `facts migrate`, `sqlite` then `evolu`; every fact compared by a dump of each store alone; the
  backup opened by the version-1 dalbo as a store of its own, the same facts; migrated again, and the version-1
  dalbo, which doesn't know the config, still reads and writes it (Design 1, "isn't harmed by it").
- **H2. Real git.** This slice's dalbo from its own branch's clone: refused on the scratch `HOME`'s
  store, with the second words; not refused on a `DALBO_STORE_DIR` of its own; and from a clone whose
  `main` has it as a merge, not refused.

Never required (devalbo, 2026-12-10). H1 because the fixtures are this code's idea of version 1; H2
because no test runs git.

## What it changes that it didn't say

Read at the sign-off from the whole change. Expected from the design, each to be in the hand-off and the
daily, with who it touches:

- **Every worktree's dalbo older than `main`'s** still opens a migrated store. Every worktree on this
  code refuses the shared one until the release: each clanker, told by cl-albo1 before it lands on
  slice-003a2.
- **The store's folder gains two files,** and `~/.local/share/dalbo/` a `backups/` folder with secrets in
  it: devalbo, and any script that lists either.
- **Every store is set up by `dalbo init` first,** where the first command made one: everyone, this
  repo's shared store too (set up once, keeping the pair), each test's workspace, and `bin.test.ts`;
  ALL-16's and ALL-19's words.
- **ALL-16's refusal is said after the store's own,** where it was said before anything was opened.
- **`facts copy` on one store** says there's nothing to copy between, where it opened both.
- **`facts migrate` is run once a store,** `DALBO_STORE` naming it: everyone bringing up the pair, the
  hand-off's and the release's steps.
- **A lost store is refused,** where it was made again, empty, with no word.
- `helpers/` that open stores directly: anyone writing a test.

Not held by any check here, since the design doesn't say: a folder that can't be written to
(backlog items 54 and 77 have its neighbours). ALL-09a to ALL-09d hold
what's said of read-only stores today.

## What "done" means

- Every check above built, passing at the head handed off, each shown failing once: the red runs named
  above, and for the rest the builder's, a row each in the plan's verification record.
- Nothing regressed: the search above, what matched read; `pnpm check` by its exit code, coverage 100%
  with nothing added to `coverage.exclude` and no ignore comment.
- H1 and H2 run, their log kept.
- Every change it didn't say it makes told to whoever it touches.
- The sign-off, by cl-rv1, in `slices/slice-003a2c/reviews/sign-off/` on `records`.
