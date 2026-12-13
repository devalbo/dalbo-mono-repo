# slice-003a2c's verification: what shows it holds as the design says

Template: verification, version 5, 2026-12-11T16:45Z.

Author: cl-rv1. Reviewer: cl-vk7, the builder.

From the design alone, as approved at `453f433` and amended seven ways at `a47da1d`
(`docs/dalbo/plans/slice-003a2c-store-config.md`), with its reviews by cl-rp1
(`slices/slice-003a2/reviews/design/store-by-cl-rp1.md` on `records`) and the code it's built on,
slice-003a1's at `9310252`. The implementation, and any message about it, unread.

**Questions asked of devalbo, and the answers** (2026-12-13); Q6 is open, found in the amendments:

- **Q1. What `facts migrate` does on a new folder,** which Design 2's first step leaves out: "agreed".
  It says there's no store yet, exits 0, and makes nothing.
- **Q2. What it prints when it brings one store up and another is missing:** "i don't see how we can get
  into this situation, i don't think dev parity stores should be aware of each other via migration". It
  takes a store that has a config, then a newer dalbo, and a file deleted before migrating: none of
  today's stores can be in it, as version 1 has no config. Read as: each store is brought up on its own,
  and `facts migrate` says nothing of one it didn't find. V25 holds that. The design's last line, "the
  store at … is current", speaks for the whole folder, so it's cl-albo1's to reword.
- **Q3. Words the design says are said, and doesn't give:** `STORE_CONFIG_INVALID`; a missing store with none left to copy from; `facts migrate`'s own refusals; a step of
  it that failed. "agreed": settled before the scenarios are written, which print them whole.
- **Q4. Putting a backup back moved away what isn't dalbo's.** The store's folder,
  `~/.local/share/dalbo/a5e9d7879587/`, holds dalbo's stores and also the archive's `facts.sqlite` and
  `aside-2026-12-05/`, which the backup leaves out and the design's two lines would move aside with the
  folder. "yes, only move dalbo's own files". V34 holds that. Answered after the amendments were
  approved: at `a47da1d` the lines still move the folder, "what else was in the folder stays in the
  -aside one", so the design is to be changed to the later answer.
- **Q5. Whether `DALBO_TIMINGS` gains a line** for the judging: "no, we should be capturing this through
  tests, shouldn't we?" No line, and ALL-18 is unchanged. V13 holds the work, the folder judged and the
  config read once a command; a test of milliseconds would fail by the machine it's on, so those are
  measured once, before and after, in the plan's Timings, from the "in all" figure.
- **Q6. Open: "put a backup back" loses facts where a store is lost or unreadable.** A backup is the whole
  store as it was at its `facts migrate`, perhaps weeks before. Put back whole for a lost Evolu folder
  (amendment 7), it replaces a SQLite file that's whole and newer, and every fact since is out of the
  store, in what was moved aside. `STORE_UNREADABLE`'s "move the store aside, or put a backup back" does
  the same to a good Evolu. Recommended: only the bad part is touched. For a lost Evolu, copy the
  backup's `dalbo-db-evolu/` alone into the store, then `facts copy`, each author for their own facts,
  fills what's newer, under the old secrets. For an unreadable SQLite, move that file aside, and
  `facts copy` fills it from Evolu.

## Acceptance criteria

The plan's "Done when", a step for each, in its order, and the checks that show it:

| #   | Done when                                                         | Checks                     |
| --- | ----------------------------------------------------------------- | -------------------------- |
| 1   | The version's cases, each opened or refused, the folder unchanged | V1 to V8; S1 to S4         |
| 2   | Two processes at a first open                                     | V9 to V11                  |
| 3   | No store opened without the folder judged, once a command         | V12, V13                   |
| 4   | The config names every store, and stores are opened from it       | V14, V15                   |
| 5   | Parsed by its schema at each open; each mistake refused in words  | V16 to V18; S5             |
| 6   | `DALBO_STORE` names an entry's id; the three sets unchanged       | V19, V20; ALL-16, ALL-19   |
| 7   | `dalbo facts migrate`                                             | V21 to V34; S6 to S10; H1  |
| 8   | An unreleased dalbo and the shared store                          | V35, V36; H2               |
| 9   | The main checkout's rule, and how a slice is started, in the docs | V37                        |
| 10  | A store for another repo refused                                  | V38, V39                   |
| 11  | `STORE_LOCKED`, `STORE_UNREADABLE`, a lost Evolu's words          | V11, V41, V42              |
| 12  | The config's JSON Schema file                                     | V40                        |
| 13  | The timings                                                       | the builder's record, read |
| 14  | Reviewed, `pnpm check`, coverage 100%                             | the sign-off               |

The rehearsal's report is slice-003a2's to tick now, and still mine to write.

## Unit coverage, and the kinds past it

The implementation brings `packages/dalbo`'s unit tests to 100% coverage of what it adds and changes.
The judging is a comparison of values (Design 5: free of `node:*` and `@evolu/*`), so its cases are the
unit tests' to show, marked (unit). Past them:

- **Integration, on real files:** (files) a store folder in a temporary place, SQLite and Evolu real,
  no binary: what's changed in the folder, what a WAL hides, what the backup holds. (processes) two
  real processes: the locks, which one process can't show.
- **The binary:** (feature) the scenarios, S1 to S10, in each store's set: the words and the exit code.
- **Property:** none by a library, and no dependency asked for one. V2 runs every prefix and every
  single change of a list of five, which is all of them.
- **Conformance, browser, repo, e2e:** none. Nothing here is a wire format or a page; V40's schema file
  is held to its source by a unit test; the one thing that asks git is faked (V35) and run by hand (H2).
- **Misbehaviour:** V8, V10, V11, V27, V28, V30 to V32: stopped, killed, refused partway, a second writer.

## The tests already in the area, read

At `9310252`, under `packages/dalbo/tests`:

- **Replaced:** none.
- **Extended:**
  - `integration/bin.test.ts:80`, the store folder's whole listing after a run: gains
    `dalbo-store.json` and `dalbo-store.lock`. It's the one test that pins the listing.
  - `integration/steps.ts`, "SQLite holds a slice with no author" (COPY-05) and "slice-001 has been
    written as …'s to SQLite and as …'s to Evolu" (ALL-14f, ALL-14g): they make the stores by opening
    them directly, so the folder has no config and would be refused `STORE_OLDER` before what each
    scenario is about. The store is to be made by dalbo first, then written; **the scenarios' words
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
  - the three feature sets: every scenario there opens a fresh folder, so they're the check that
    `sqlite`, `evolu` and `parity` mean what they did (V19). `storeSteps.ts`'s "the store is the
    set's", which holds the folder empty at the start, and `featureWorld.ts`'s `expectSetStores`, which
    holds that a set opens no other store: **a config naming Evolu must not make Evolu's folder.**
  - ALL-09a to ALL-09d, the read-only stores, and ALL-14a to ALL-14e, the pair's gaps, words as now.
  - `helpers/factStoreContract.ts`, `devParityStore.test.ts`, `sqliteStore.test.ts`,
    `evoluStore.test.ts`: the stores themselves, which the design doesn't change.
  - `helpers/storeFaults.ts`, for a step of `facts migrate` made to fail.
- **To read at the sign-off:** whatever matches `openSqliteStore\(|openEvoluStore\(|openEvoluReader\(|facts\.open|openSqlite\b|authorsIn|storeFolderOf|storeKindOf|STORE_KINDS|readdir`
  in `src` and `tests`.

**The stores the checks start from** (Design 3), each made by a helper, and each with facts of every
type, by two authors, and one fact with no author in SQLite: version 1 whole; version 1, SQLite alone;
version 1, Evolu alone; one with the first four migrations; one stopped partway; one with a migration
dalbo doesn't know. "Version 1" means **the five migrations named, and no config**, not "whatever this
code makes less the config", or the fixture moves when slice-003a2a adds a migration. H1 uses a store
a real version-1 dalbo made.

## 1. The store's version (Design 1)

- **V1. The worst of them, in order** (unit). For each two neighbours of wrong repo, diverged, unlisted, older,
  missing, current, a folder that's both is the first. Red: two swapped.
- **V2. A list of migrations against dalbo's** (unit). Over the five: each prefix, 0 to 4, is older,
  `missing` naming the rest in order; the five are current; each one of the five changed in its name
  alone, in its hash alone, left out of the middle, or swapped with the next, is diverged, naming
  it; a sixth is diverged, naming it. Red: compared by name alone, and the hash cases pass as current.
- **V3. Every `OlderWhy` and every `Unknown`** (unit): no config; a store there with its version null,
  for SQLite and for Evolu; migrations missing in each; an unknown migration, `format` and store type.
  Each in words, the migrations by name, the store by its id.
- **V4. Evolu by the config, SQLite by its own list** (unit). The config's SQLite version wrong, either
  way, and the list right: current. Evolu's at an earlier migration: older, naming those after it.
- **V5. New** (files). An empty folder, no folder, one with only the lock, only `dalbo-db-relay/`, only
  `facts.sqlite` and `aside-…/`: each new, and the last two's files the same bytes after.
- **V6. Each alone** (files). V3's older cases and current, for a folder of SQLite alone, Evolu alone
  and both. A store with its version null and **no file** isn't missing and isn't older: it's not made
  yet, so the pair opened on a store made by `DALBO_STORE=sqlite` makes Evolu and is current.
- **V7. A refusal changes nothing but the lock file** (files). For each refusal of V3, and missing,
  unlisted, the wrong repo and a bad config: the folder's listing, and each file's bytes, mode and
  mtime, the same before and after, at rest (no `-wal`, no `-shm`). Red: the store opened before it's
  judged; SQLite's file gains its journal's files, and the listing differs.
- **V8. A live store read right** (files). Another connection holds the store open, its newest
  migration's row only in the `-wal`, not checkpointed: judged current, the database's and the `-wal`'s
  bytes the same. Then with the `-shm` gone and the folder at rest: judged as well, and no `-shm` or `-wal` made. Red: read as immutable, the first says older. This is the case the design found by
  trying it, and the one most easily passed by a test that closes the store first.

**One lock** (processes):

- **V9. Two first opens, each of one store,** `DALBO_STORE=sqlite` and `evolu`: both exit 0, the config
  names both with versions, and a third command finds it current. Held by making one wait at a point the
  test controls, not by running it many times and hoping. Red: the config not read again under the lock,
  and one store's version is null.
- **V10. An open during another's first waits,** and isn't told older: once with no config yet, and once
  with Evolu's folder there and its version null (cl-rp1's B). Red, for the second: the second look
  taken for `no-config` alone.
- **V11. The lock let go however its holder ends:** killed with `SIGKILL` while holding it, the next
  command goes on, the lock file still there. Held past the wait, 10 seconds: `STORE_LOCKED`, its
  words whole, exit 2, nothing changed; the wait given by the test, so it doesn't take 10. An open that changes nothing doesn't take it: with the lock held by another, `slices`
  on a current store lists.

**Judged once, held by type:**

- **V12. No store opened without it** (types). A line for each of `ctx.facts.open`, `openSqlite` and a
  reader, called with a folder alone, under `@ts-expect-error`, so `pnpm check`'s typecheck fails if one
  comes to compile; and one that a judged store can't be written by hand as an object.
- **V13. Once a command** (unit; Q5). `slices` by the pair with three other authors judges the folder
  once and reads the config once, counted on the fake. Red: judged in each open.

**Missing** (Design 1, "A lost store isn't made again in silence"):

- Every command but `facts copy` refused, naming the file, in V7's check; `DALBO_STORE` naming the store
  that's left is refused too, since the folder is judged whole.
- **`facts copy` fills a lost SQLite** (files): every fact Evolu holds, each as its own author; then
  current. **Stopped partway, it's still missing,** not a part-filled store: `DALBO_STORE=sqlite` is
  refused as before, and `facts copy` again finishes. Red: filled under its own name.
- **A lost Evolu** filled for the running author; the other author's facts then refused by parity,
  naming them, as ALL-14e.
- With neither left: refused, saying to move the folder aside (Q3).
- **V41. A lost Evolu's words** (files; amendment 7): that its secrets went with it, and the two ways on;
  with whole backups, the newest named, never a `-partial`; with none, no backup spoken of. **Both ways
  followed:** `facts copy` fills it under a new group secret; the backup's way ends with the old group
  secret, and **every fact SQLite held before is still held after,** those written since the backup too
  (Q6). Red: the whole backup put back, and the newer facts are gone.
- **V42. Unreadable** (files; amendment 6). `dalbo-db.sqlite` a text file, and one cut short in its
  header: `STORE_UNREADABLE`, naming it, exit 2, by every command, no stack; V7's check. Its advice
  followed keeps every fact Evolu holds (Q6). An empty file is a SQLite database with no list: older.

## 1, the config (Design 1)

- **V14. Written as the design shows it** (files). After a first open in each set, the file parses, has
  the design's entries, ids, names and `relay`, the versions of the stores made, null for the one not;
  read back equal to what was written. No secret in it: none of the bytes of `group.secret` or any
  `authors/*.secret`.
- **V15. Written last, whole** (files). Stopped before the rename, the old file, or none, is there
  whole, and the folder reads as older; the next run finishes it and leaves no temporary file.
- **V16. Its schema** (unit). Takes: the design's example; `repo` null; a version null. Refuses, each
  naming the field in dalbo's words, no zod error's text or code in what's printed: not JSON; an empty
  file; a field left out; one too many, at each level; an id with a capital, a space, or a digit first; a file
  name that isn't its type's, `../x/dalbo-db.sqlite` among them; a repo id not 12 hex digits; an id
  given twice; two entries of one type; no `parity`; `parity` naming an id that isn't there, only one,
  or two of one type.
- **V17. A newer dalbo's isn't a mistake** (unit). `format` 2, with fields this one doesn't know beside
  it, and a `type` it doesn't know, each `STORE_DIVERGED`, naming it, not `STORE_CONFIG_INVALID`.
  `format` `"1"` or left out is a mistake. Red: parsed before `format` is looked at.
- **V18. The file unchanged by each** of V16's and V17's, its bytes and mtime (files).
- **V19. `DALBO_STORE` as now** (feature): the three sets, ALL-16 and ALL-19, pass with their words
  unchanged; `git diff` of `docs/dalbo/features/` since `9310252` shows only what's added here and the
  usage. The diff is read at the sign-off.
- **V20. An id is an id** (files). A config whose SQLite entry is `main`, and `parity`'s list with it:
  `DALBO_STORE=main` opens SQLite, `DALBO_STORE=sqlite` is refused naming `main`, `evolu` and `parity`;
  unset opens the pair though its id is another word. On an older store, a `DALBO_STORE` not there says
  `STORE_OLDER`, as the config is read first. Red: the id compared with the type.

## 2. `dalbo facts migrate`

- **V21. A version-1 store brought up to date** (files). Each of the starting stores that's older: every
  fact's type, id, author and fields the same before and after, in SQLite and in each author's Evolu
  database, compared whole and not counted; then judged current; then `slices` lists as it did.
- **V22. A migration applied** (files). From the first four: the fifth applied, its name in SQLite's
  line, V21's comparison too.
- **V23. An invented fact** (files; Design 3). The schema given one more fact and a migration of its
  own: SQLite has the table, and a fact of it can be written and listed; each author's Evolu file grows.
  Nothing opens Evolu to look, since opening makes the tables (cl-rp1's A). Red: the database opened and
  closed with nothing listed, and the file doesn't grow.
- **V24. Current** (files): "already current", exit 0, no backup, V7's check on the folder. **Diverged
  and unlisted**: refused as any command is, no backup. **Only missing**: refused. **New**: no store yet, exit 0,
  nothing made, the lock file aside.
- **V25. Each store on its own** (files; Q2). An older store is brought up the same whether the other is
  older, current, not made yet or missing: its facts, its line and its version the same in each, and
  nothing printed of one that isn't there. The missing one's version is kept in the config, so it's
  still missing after, and `facts copy` fills it.
- **V26. The backup whole** (files). Every file of dalbo's in the folder, the config if there was one,
  the relay's folder and the secrets among them, with its mode: a SQLite file at 600 is 600 in the copy. Opened as a store,
  its facts are V21's. What isn't dalbo's isn't in it, and isn't touched in the folder.
- **V27. A second process writing while it copies** (processes). Refused, "database is locked", for as
  long as the copy takes, and the copy whole. Red: SQLite's files copied as files, and the write goes
  through (cl-rp1's round 1, 1).
- **V28. A write between the copy and the migrations** (files): kept in the store, not in the backup,
  and the run ends current.
- **V29. Nothing written, synced or made** (files). The facts' counts and ids unchanged; no connection
  to a relay, held by a relay served by the test that counts them; no database or secret made for the
  runner, or for any author who had none.
- **V30. Stopped after each step** (files): after the backup, after the lock's let go, after SQLite's
  migrations, after the first of two authors' Evolu databases, before the config's rename. Each time:
  every fact as V21; judged older; every command refused; run again, current. The failed step and the
  backup named.
- **V31. A migration that fails partway** (files): its second statement refused, SQLite whole as it was,
  judged older, run again without the fault, current.
- **V32. The run after a stop** (files) makes a second backup, and says the first is the store as it was.
  Two runs within a second don't write over each other's.
  **Stopped while backing up** (amendment 1): what's left ends in `-partial`; the next run says it's there to
  delete, doesn't count it, and never names it as the one to keep. Stopped after the last file and
  before its permissions: still `-partial`. Red: made under its own name.
- **V33. Four backups** (files). The third says nothing; the fourth lists all four, oldest first, each
  with its date and size, and that they hold secrets; another repo's aren't counted; a `/` in the name is
  `-`. None is ever deleted. No other command says it. Its
  folder is `<name>-<repo id>-<time>`, so a renamed repo's are still counted. Each test's store folder has
  a parent of its own (amendment 3), and a run of the tests leaves no `backups/` in the temporary folder.
- **V34. Put back by the printed lines** (files; Q4). The lines printed are the ones run, by a shell,
  taken from the output and not written again in the test, on a folder whose path has a space in it: the
  store is then V21's, at its old version, and `facts migrate` runs on it again. A second time, with
  what was moved aside the first time still there, nothing is lost or put inside it.
  - The lines quote their paths, name what's moved aside with the time, and say to stop a running relay
    first (amendment 4).
  - **Only dalbo's own files move:** `facts.sqlite` and an `aside-…/` in the folder are where they were,
    the same bytes.
  - **All of dalbo's move,** `dalbo-db-relay/` and the config among them, and a `dalbo-db.sqlite-wal` and
    `-shm` too: left behind, SQLite could read the
    newer store's `-wal` into the older file put back. Checked with facts still in the `-wal`.
- **No secret printed:** the output of V21 to V34 holds none of any secret's contents (files).
- **The author's needed,** as for every command: `AUTHOR_REQUIRED` with neither (unit).

## 4. Until the release

- **V35. Released or not** (unit, git faked). Asked of dalbo's own checkout, not the repo it's run on: its
  commit on the first-parent line of `main`, released; in `main` but off that line, unreleased; no
  `main`, unreleased; git failing, unreleased, or refused, never released; in no checkout, released. **On that line with
  changes under `packages/dalbo` not committed** (amendment 5), changed, staged or a new file: unreleased; changes
  anywhere else: released. With
  `TEST_DALBO_STORE_DIR` set, git isn't asked at all, so the tests' rule holds.
- **V36. The shared store by its folder** (unit). Unreleased, with no variable: `facts migrate` refused,
  and any command's `STORE_OLDER` has its second words, which don't name `facts migrate`. `DALBO_STORE_DIR` given the
  default folder, with a `/` at its end, or through `..`: the same. Another folder: migrated, first words.
  Released: migrated everywhere. A current or new shared store is opened by an unreleased dalbo as by any.
- **V37. Said in the docs** (read at the sign-off): the README, AGENTS.md, `slice-lifecycle.md` and
  `/dalbo`'s step 1 each say the main checkout is on `main` and how a slice is started, the command the
  same in each, and nothing left saying otherwise (searched: "main checkout", "slice start").

## 1, the repo

- **V38.** (files) The config for another repo's id: `STORE_WRONG_REPO`, naming both, by every command,
  `facts copy` and `facts migrate` among them; before diverged, or anything else, is said (amendment 2). The same id and
  another name: opened, and the name written anew by `facts migrate` alone. The words: move that folder aside;
  followed, the next command makes this repo's store.
- **V39.** (files) Under `TEST_DALBO_STORE_DIR`: `repo` written null; one that isn't null isn't checked;
  git not asked.
- **V40. The JSON Schema file** (unit) equal to what the schema generates, whole. Red: a field renamed in
  the source alone.

## The commands

The scenarios, words whole. In `common.feature`, a rule "Refused while the store isn't this dalbo's";
the rest in a new `facts-migrate.feature`, whose header has Design 2's usage text; ids given where they
go in. In every set unless marked; "version 1's" is the set's store or stores, made with no config.

| #   | Given                                            | When            | Then                                                                                    |
| --- | ------------------------------------------------ | --------------- | --------------------------------------------------------------------------------------- |
| S1  | the store is version 1's                         | `slices`        | `STORE_OLDER`, its first words; exit 2; nothing was written                             |
| S2  | the store has a migration dalbo doesn't know     | `slices`        | `STORE_DIVERGED`, naming it; exit 2; nothing was written                                |
| S3  | SQLite's file has been lost (`@parity`)          | `slices`        | `STORE_MISSING`, naming `dalbo-db.sqlite`; exit 2; nothing was written                  |
| S4  | S3's, its advice followed (rule 11) (`@parity`)  | `facts copy`    | each fact copied to sqlite; exit 0; the stores hold them; `slices` lists                |
| S5  | the config's SQLite file is named `other.sqlite` | `slices`        | `STORE_CONFIG_INVALID`, the file, the field, what's wrong (Q3); exit 2; nothing written |
| S6  | S1's, its advice followed (rule 11)              | `facts migrate` | Design 2's output, the set's stores; exit 0; the facts held; `slices` lists as before   |
| S7  | the store is current                             | `facts migrate` | "already current"; exit 0; nothing was written                                          |
| S8  | S2's                                             | `facts migrate` | `STORE_DIVERGED`; exit 2; nothing was written                                           |
| S9  | three backups, and the store version 1's         | `facts migrate` | S6's, then the four listed; exit 0                                                      |
| S10 | no author                                        | `facts migrate` | `AUTHOR_REQUIRED`; exit 2                                                               |

**Steps they add,** to name in the plan: "the store is version 1's", "the store has a migration dalbo
doesn't know", "SQLite's file has been lost", "the config's … is …", "there are three backups". And
**"nothing was written" needs mending:** it counts facts by opening the stores (`storeCounts.ts`), and
opening an older or diverged store changes it, which is the thing under test. For these it compares the
folder, as V7 does, and the count is taken only when the store is current.

## By hand, once

By cl-rv1, at the sign-off, in scratch clones, with `HOME` set to a scratch folder so the folder dalbo
uses with no variable set is a scratch one; the real store's listing taken before and after. The log goes
with the sign-off.

- **H1. A real version-1 store.** Made by dalbo at `9310252` (two authors, every fact type), then, with
  this slice's dalbo: refused; `facts migrate`; every fact compared by a dump of each store alone; the
  printed lines followed, and the version-1 dalbo reads it again; migrated again, and the version-1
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
- **ALL-16's refusal is said after the store's own,** where it was said before anything was opened.
- **A lost store is refused,** where it was made again, empty, with no word.
- `helpers/` that open stores directly: anyone writing a test.

Not held by any check here, since the design doesn't say: a folder that can't be written to
(backlog items 54 and 77 have its neighbours). ALL-09a to ALL-09d hold
what's said of read-only stores today.

## What "done" means

- Every check above built, passing at the head handed off, each shown failing once: the red runs named
  above, and for the rest the builder's, a row each in the plan's verification record.
- Q3's words given and Q6 answered, and the design changed to Q1, Q2 and Q4's answers.
- Nothing regressed: the search above, what matched read; `pnpm check` by its exit code, coverage 100%
  with nothing added to `coverage.exclude` and no ignore comment.
- H1 and H2 run, their log kept.
- Every change it didn't say it makes told to whoever it touches.
- The sign-off, by cl-rv1, in `slices/slice-003a2c/reviews/sign-off/` on `records`.
