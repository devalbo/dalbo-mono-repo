# slice-003a2c's implementation: how the design is built

Template: implementation, version 3, 2026-12-09T23:48Z.

Author: cl-vk7. Reviewer: cl-rv1.

How the design is built: the design is `docs/dalbo/plans/slice-003a2c-store-config.md`'s Goal, Done
when, and Design and contracts, approved by devalbo on 2026-12-13, read at `453f433`; with its seven
amendments at `a47da1d`; as devalbo changed it, one store a repo, at `9f8b2aa`; with putting a
backup back deferred to backlog item 78, at `5230eb5`; and with `facts migrate` one store at a time, at
`a71f84e`, which brings `main` and slice-003a1 in (the last section says where each went). This is
written on `slice-003a2c.implementation` and merged into `slice-003a2c-store-config` as docs only. The
build is done there, by cl-vk7, once both parts are reconciled and approved, slice-003a1 has landed on
slice-003a, and slice-003a2 has merged it. The code it changes was read at slice-003a1's `9310252`, and
every path and line below is that commit's.

What was **tried** was run on 2026-12-13, on scratch stores and copies, on Node 26.14.0 (its SQLite
3.54.1); nothing was run on the shared store.

## What the design left to me, chosen, and why

1. **SQLite's list read while changing nothing: two ways to open, picked by what's in the folder**
   (Design 1). No single setting does it. Tried, each on a store closed cleanly, open in another
   process, killed mid-use, and with its folder read-only:

   | How it's opened | Reads what's in a `-wal` | Changes the folder
   |
   | ------------------------------------ | ------------------------ | ----------------------------------- |
   | `readOnly` | yes | yes: makes or alters `-shm`,
   `-wal` |
   | `readOnly`, `immutable=1` | **no** | no
   |
   | `readOnly`, `mode=ro&readonly_shm=1` | yes | no, but refused with no `-shm`
   |

   So `readMigrations(file)`:
   - **a `-wal` with something in it, and a `-shm`** (a store in use, or one whose process was
     killed): `readonly_shm=1`;
   - **no `-wal`, or an empty one** (a store closed cleanly): `immutable=1`, since the file is then
     the whole of it;
   - **a `-wal` with something in it, and no `-shm`** (files copied by hand): the two files copied to
     the system's temporary folder, read there, and the copy deleted.

   **In the last two, the files are compared before and after** (inode, size, time), and a read during
   which either changed is thrown away and tried again. Any SQLite error but "not a database" is
   tried again too, every 2 ms for up to 10 s, as a store being opened or closed gives "locked" or
   "unable to open" for a moment. Tried against a process that wrote, checkpointed, closed and opened
   without pause for 6 s: 1,983 reads, none torn and none older than the one before. On a copy of the
   shared store a read takes 0.1 to 0.5 ms.

   A file with no `__drizzle_migrations` table is one whose making was stopped: its list is empty, so
   it's older, every migration missing.

2. **The lock: `BEGIN EXCLUSIVE` on `dalbo-store.lock`, tried without waiting inside SQLite** (Design
   1; cl-rp1's way). The connection has a timeout of 0, and dalbo tries again every 20 ms from
   JavaScript, for up to 10 s. **Why not SQLite's own wait:** it blocks the whole process, so two opens
   in one process, as a test makes, would have the waiter stop the holder from ever finishing. Tried:
   a second process waits, gets it when the first lets go, and gets it after a `kill -9`; the file
   stays at 0 bytes with nothing beside it. A comment there says nothing else may open it (H).
   **It's dalbo's one writer's lock** (Design 1, as changed; cl-vk7's msg 35): backlog item 43's writes
   take it later, through the same `holdingLock`, not a second lock.

3. **A store is made apart from being opened, so the lock is never held while waiting for a relay.**
   `openEvoluStore` waits up to 5 s for a relay, and two opens behind it would pass the lock's 10 s.
   So making, under the lock, is: the store `DALBO_STORE` asks for, whole (Design 1, as changed): for
   `sqlite`, its file made and migrated, then closed; for `evolu`, the author's database opened as a
   reader is, one fact type listed, which is what makes its tables (cl-rp1's A), then closed; for
   `parity`, both; then the config, naming only what was made, each entry with its version; the lock
   let go. The command then opens the store as now. It costs one more Evolu open (about 30 ms), on a
   store's first use only.
   - `openSqliteStore` stops running `migrate`. `makeSqliteStore` runs it, for a new store and for
     `facts migrate`. `:memory:` can't be made and then opened again, so it's still migrated as it
     opens: it's always new, and only tests use it.
   - **Two first opens at once** (Done when): the second, under the lock, looks again and finds what
     the first made. Asking for the same store, it opens it; asking for another, its id isn't in the
     config, and it's refused naming the one that is (`VALUE_INVALID`), nothing more made.
   - **Unset on a new folder** is refused before the lock is wanted (`STORE_NOT_CHOSEN`), nothing made.

4. **The judging is a pure function over what was read** (Design 5: free of `node:*` and `@evolu/*`).
   `lookAt(folder)` reads, and gives a `StoreSeen`: the config's text or null, whether each store's file
   or folder is there, SQLite's list or null. `judge(seen, known, repo, opens)` takes that, the
   migrations this dalbo has, this repo's id and the stores the command opens, and gives the
   `StoreVersion` the design writes. Every case in Done when's first line is then a row of a table test
   with no disk, and a few on real folders show the reading.

5. **"Judged" held by type: a class with a private field, its instances given by the judging alone**
   (cl-rp1's 10). `JudgedStore` is exported as a type only, and `judgedStoreOf(seen, version)` gives
   one for `new` and `current`, or null. `Facts.open`, `openSqlite` and `authorsIn` take a
   `JudgedStore` where they take a `StoreFolder` today, so a folder, or an object shaped like one,
   doesn't compile: shown by `@ts-expect-error` lines, as `brandTypes.test.ts` does. `facts copy` and
   `facts migrate` are given types of their own (`FillableStore`, `OlderStore`), which the opens don't
   take. **Why a class and not a brand:** a brand is had by parsing, and its schema could be parsed
   anywhere.

6. **Three things told apart before the strict parse: another repo's config, a newer dalbo's, and a
   mistake** (Design 1). The strict schema would refuse all three alike. So the text is read in two
   goes: `JSON.parse` and a loose schema that looks at `repo.id`, `format` and each entry's `type`
   alone. A readable `repo.id` that isn't this repo's is `wrong-repo`, whatever else the file says,
   since it's judged first (cl-rp1's J); then a `format` or `type` that's well formed and unknown is
   `diverged`. Then the strict schema, whose issues are said in dalbo's words, one line each, as
   `<field>: <what's wrong>`, by the issue's code (tried: each kind of mistake gives a code and a path).
   Never zod's own message.

7. **What "released" asks, and of which folder** (Design 4). A new intent on the `Code` port,
   `landed(folder)`, gives `landed`, `not-landed` or `not-a-checkout`, and the environment gains
   `dalboFolder`, where dalbo's own code is.
   - **A dalbo installed as a package sits inside someone else's checkout,** in `node_modules`, where
     `git rev-parse` answers for the repo around it. Read as it stands, every installed dalbo would be
     asked whether its user's repo is on `main`. So it first asks whether git tracks dalbo's own
     `package.json` there (`git ls-files --error-unmatch`): not tracked is `not-a-checkout`, so
     released. Tried: tracked in this repo, not tracked under `node_modules`.
   - **Changes not committed under `packages/dalbo` are `not-landed` too** (Design 4, as amended): `git
     status --porcelain` run there for that folder alone, a file git doesn't know counting. A plan's
     draft elsewhere in the checkout doesn't.
   - It's asked only when the store is older and its folder is the shared one, both paths resolved
     through links, so no other command runs git for it. `git rev-list --first-parent main` is 65
     commits today, and takes 10 ms.

8. **A backup, as amended** (Design 2). It's written to `backups/<name>-partial/` and renamed to
   `backups/<name>/` once every file and permission is in place. What's left to say:
   - **What's in it:** the one store `facts migrate` was given (Design 2, as changed), and
     `dalbo-store.json` when there is one: for `sqlite`, its file through `VACUUM INTO`; for `evolu`,
     its folder and the relay's as files, the relay being Evolu's. Not the lock, which is made when it's
     wanted, nor anything that isn't dalbo's.
   - **Its name** is `<repo>-<id>-<store>-<time>`, as the design's output has it. Under
     `TEST_DALBO_STORE_DIR` there's no id, as git isn't asked, so it's `<repo>-<store>-<time>`. Two in
     one second: the second takes the next free second.
   - **A repo's backups are found by its id** where it has one, so a renamed repo's are still counted,
     and counted a store at a time: a fourth of that store's is said.
     A `-partial` one isn't counted, and is said, to delete.
   - **No lines to put it back are printed** (Design 2, as changed): that's backlog item 78's.
   - **A refusal names the newest whole backup, and no more,** by the same listing: `STORE_MISSING`'s
     for a lost Evolu and for no store left to copy from, `STORE_UNREADABLE`'s with one store; with
     none, it says there's no backup. Each path in a printed command is in double quotes, with `"`,
     `$`, `` ` `` and `\` escaped: `STORE_UNREADABLE`'s `mv` to set the file aside, with the time.

9. **`facts copy` fills a lost SQLite file in a folder of its own:** `dalbo-store-filling/`, inside the
   store's folder, its file named `dalbo-db.sqlite`, since `SqliteFile` takes no other name
   (slice-003a1). It's closed, so nothing is left in a `-wal`, then renamed into place, under the lock.
   One left by a stopped copy is deleted at the next one's start. With one store, `facts copy` says
   there's nothing to copy between, exit 0, and looks at nothing else.

10. **The config written as a person would want to read it:** two spaces, its fields in the schema's
    order, a line end last. It's parsed by its own schema before it's written, to `dalbo-store.json.new`,
    then renamed.

11. **A folder with no config, its stores there** (version 1's, or a making stopped; the design reads
    both as older). Its first `facts migrate`, for one store, writes the config whole, as making does,
    naming every store that's there: the one run for at its new version; any other at version 1's
    newest migration (`20261206171733_facts`, a constant in `version.ts`), what version 1 made it at,
    so it's judged by that and its own run brings it up; and the `parity` entry when there are two.
    **Why:** a config naming the one store alone would leave the other `unlisted`, refused; and a
    `version` can't be null. **And the next open doesn't finish a stopped making:** a folder with no
    config is older and goes through `facts migrate`, since an open can't tell a stopped making from
    version 1's store, and finishing would change that. The design's "the next open finishes what was
    asked for" is then only for a making stopped after its config was written, which has nothing left
    to do. **For cl-albo1 to confirm** (last section).

## Where it lives

| Module                                       | Holds                                                                                                     | Depends on                                |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `src/facts/layout/config.ts`, new            | `storeConfigSchema` and its types; `readConfig(text)`: the config, or why not (6)                         | `storeWhere.ts`, zod                      |
| `src/facts/layout/version.ts`, new           | `StoreSeen`, `StoreVersion`, `judge`, `JudgedStore`, `FillableStore`, `OlderStore` (4, 5)                 | `config.ts`; nothing of Node's or Evolu's |
| `src/facts/layout/migrations.ts`, new        | this dalbo's migrations, by name and hash, from a folder; `readMigrations`, a store's (1)                 | `node:sqlite`, `node:fs`                  |
| `src/facts/layout/look.ts`, new              | `lookAt(folder)`                                                                                          | `migrations.ts`, `node:fs`                |
| `src/facts/layout/lock.ts`, new              | `holdingLock(folder, body)` (2)                                                                           | `node:sqlite`                             |
| `src/facts/layout/make.ts`, new              | makes a store, and writes the config (3, 10)                                                              | the stores, `config.ts`                   |
| `src/facts/layout/backup.ts`, new            | the backup, and the list of a repo's (8)                                                                  | `node:sqlite`, `node:fs`                  |
| `src/facts/storeWhere.ts`                    | `STORE_FILES` gains the config and the lock; `StoreId`                                                    | as now                                    |
| `src/facts/sqliteStore.ts`                   | `makeSqliteStore`; `openSqliteStore` no longer migrates (3)                                               | as now                                    |
| `src/adapters/ports.ts`, and each `Facts`    | `look`, `holdingLock`, `make`, `backUp`, `bringUp`; the opens take a `JudgedStore`; `Code.landed`         | `version.ts`                              |
| `src/commands/storeJudged.ts`, new           | judges once a command, the second look under the lock, makes what's asked for, each refusal's words       | the ports                                 |
| `src/commands/storeChoice.ts`                | `DALBO_STORE` read as an id of the config, unset the `parity` entry or the one store; the stores it opens | `config.ts`                               |
| `src/commands/factsMigrate.ts`, new          | `dalbo facts migrate`, its steps in order                                                                 | `storeJudged.ts`, the ports               |
| `src/commands/factsCopy.ts`                  | takes a store that's missing one (9)                                                                      | as now                                    |
| `src/cli/factsCli.ts`, `src/cli/sliceCli.ts` | the command, its output, the usage                                                                        | as now                                    |
| `packages/dalbo/schemas/`, new               | `dalbo-store.schema.json`, made by `pnpm --filter dalbo schemas:generate`                                 | `config.ts`                               |

`src/facts` holds 17 files, over code-style-rule-49's twelve already, so the new ones go in a folder of
their own, `layout/`, which holds 7. `src/commands` gains two.

## The functions

```ts
// layout/version.ts: pure
type KnownMigration = { readonly name: MigrationName; readonly hash: MigrationHash };
interface StoreSeen {
  readonly folder: StoreFolder;
  readonly config: ConfigRead; // none, read, newer, or invalid with its lines; each with the repo id read (6)
  readonly sqlite: "absent" | "unreadable" | { readonly migrations: readonly KnownMigration[] };
  readonly evolu: "absent" | "there";
}
const judge: (
  seen: StoreSeen,
  known: readonly KnownMigration[],
  repo: RepoId | null, // null under TEST_DALBO_STORE_DIR: not checked
  opens: readonly StoreId[], // judged, and no other (Design 1)
) => StoreVersion;
const judgedStoreOf: (seen: StoreSeen, version: StoreVersion) => JudgedStore | null;

// layout/migrations.ts
const knownMigrations: (folder: MigrationsFolder) => readonly KnownMigration[];
const readMigrations: (file: SqliteFile, waitMs?: number) => Promise<readonly KnownMigration[]>;

// layout/lock.ts; throws StoreLocked once waitMs has passed
const holdingLock: <R>(folder: StoreFolder, body: () => Promise<R>, waitMs?: number) => Promise<R>;

// layout/backup.ts
interface BackupOf {
  readonly folder: StoreFolder;
  readonly repo: { readonly id: RepoId | null; readonly name: Repo };
}
const backUp: (of: BackupOf, at: At) => Promise<BackupFolder>;
const backupsOf: (of: BackupOf) => Promise<readonly Backup[]>; // oldest first, each whole or partial

// adapters/ports.ts, Code
readonly landed: (folder: FilePath) => Promise<"landed" | "not-landed" | "not-a-checkout">;

// commands/storeJudged.ts
const judgedFor: (ctx: Context, place: Place) => Promise<CommandResult<JudgedStore>>; // once a command
```

**The schema a store is brought to is an argument** (Design 3): `factsOver(stopper, schemas)`, with
`schemas` dalbo's own unless a test gives others, one value holding SQLite's facts, tables and
migrations and Evolu's facts and tables. `judge` gets its migrations from the same value, so a test with
an invented fact changes what's current and what's migrated together.

**Judged once a command:** `withStore` and `copyFacts` call `judgedFor` once, after the place is known
and before any open, and pass what it gives. Its order, the first that fails the one said: the repo
(`STORE_WRONG_REPO`), the config's parse (`STORE_CONFIG_INVALID`), `DALBO_STORE`'s id against it
(`VALUE_INVALID`; on a new folder, unset is `STORE_NOT_CHOSEN`), then for each store it opens, and no
other, SQLite's file (`STORE_UNREADABLE`) and the version. `STORE_LOCKED` is said wherever the lock was
wanted and not had, `facts copy` and `facts migrate` included. On a new folder the id is checked against
the three words, before anything is made.

**The fakes:** `fakeContext`'s `Facts` holds a `StoreSeen` a test can set, current unless it does, and
goes through the same `judge`. So a command's refusals are unit tests with no disk.

## The parts, in order

Each a commit, with its unit tests, at 100% coverage, `pnpm check` passing, and its docs in it.

1. **The config and the version, read by nothing yet:** `config.ts`, `version.ts`, the JSON Schema with
   its script and the test that holds it equal. A row a case for `judge`: another repo's, new, current,
   each reason for older (no `not-finished` now), each for diverged, missing, unlisted, only the relay,
   only the lock; and the order of the worst, two at a time; one of the pair in trouble, judged and not,
   by which the command opens. Each mistake in a config, in words, `STORE_CONFIG_INVALID`'s, two
   stores and no `parity` entry among them.
2. **The folder read, and the lock:** `migrations.ts`, `look.ts`, `lock.ts`. Choice 1's states, each on a
   real store, its folder compared before and after by name, size, time and content; a reader beside a
   process that writes without pause; the lock between two processes, one killed. The processes are
   small scripts under `tests/helpers/`, started by the tests.
3. **Every command judged, and stores made under the lock:** `make.ts`, `storeJudged.ts`, the ports,
   `storeChoice.ts`. `@ts-expect-error` on opening what wasn't judged, and a test that a command judges
   once (cl-rv1's Q5, in place of a timing line). `STORE_NOT_CHOSEN`, nothing made; each of the three
   made whole, the config naming only it; unset after, the `parity` entry or the one store. Two first
   opens at once, of the same store and of different ones; an open during another's first. The scenarios'
   folder check comes to allow the config and the lock (`features/README.md`, `expectSetStores`).
   **The largest step:** every test that opens a store by its folder changes, through one helper that
   makes it first, and each feature set's `DALBO_STORE` says which to make.
4. **`facts copy` fills a lost store** (9), and goes on where every other command is refused; stopped
   partway, still missing; with one store, nothing to copy between, exit 0. A pair's unreadable SQLite
   file set aside by `STORE_UNREADABLE`'s printed `mv`, then filled by `facts copy`. The refusals'
   wordings without a backup; with one, in step 5, which brings the listing.
5. **`facts migrate`:** `backup.ts`, `factsMigrate.ts`, the CLI and the usage. Version 1's stores made
   by the tests (Design 3's five), each brought up, every fact compared; the invented fact's tables in
   SQLite and Evolu; a stop after each step, then run again; a second process refused while it copies; a
   fourth backup; a copy stopped partway, left `-partial` and not counted; the backup's files and
   permissions compared with the store's, its relay folder with them; the refusals naming the newest
   backup. A folder with no store, "no store", exit 0, nothing made. One store at a time: `DALBO_STORE`
   `parity`, or unset with a pair, refused naming the stores to run it for; each of a pair brought up
   by its own run, the other untouched, then current; a missing store refused. A version-1 pair, with no
   config, brought up by two runs (choice 11). `MIGRATE_FAILED` at each step, a fault made there.
   Every test's store folder has a parent of its own, so `backups/` is the test's alone (cl-rp1's K):
   the features' world does already, and the unit tests' folders come from one helper.
6. **Only a released dalbo on the shared store:** `Code.landed`, `dalboFolder`, `STORE_OLDER`'s second
   words, and `facts migrate` refused (`DALBO_UNRELEASED`); by the commit, and by changes not committed.
   Git faked, as every test has it. With it, Design 4's rule in the README, AGENTS.md, the lifecycle and
   `/dalbo`.
7. **The docs review,** then the timings below taken, then the validation and the closeout.

From step 3 until step 5, this branch's dalbo refuses an older store and names a command it doesn't have
yet. That's on this branch alone, where only scratch stores are opened.

## Timings

`DALBO_TIMINGS=1`, five runs each, on a copy of the shared store made for it, with a relay that isn't
there (as now) and the copy brought up by `facts migrate` before the "after" runs.

- **`slice add` and `slices`,** before (at the commit the build starts from) and after, read from the
  whole's line: there's no line of its own for the judging (cl-rv1's Q5). **Expected:** under 2 ms more,
  from 0.1 to 0.5 ms for SQLite's list alone. More than 5 ms is said, and looked into.
- **A new store's first command,** before and after: one more Evolu open, about 30 ms (3).
- **`facts migrate`,** each step its own line. Nothing to compare it with.
- **`pnpm check` whole,** 33 s at `9310252`. The tests that start processes and wait on locks are the
  ones that could slow it.

## Words, in docs

| Doc                                                                       | What changes                                                   | Whose                  |
| ------------------------------------------------------------------------- | -------------------------------------------------------------- | ---------------------- |
| `packages/dalbo/README.md`                                                | the layout's table, the config, `facts migrate`, the refusals  | this branch            |
| `AGENTS.md`, `docs/dalbo/slice-lifecycle.md`, `.claude/commands/dalbo.md` | `main`'s dalbo on the shared store, and how a slice is started | this branch (Design 4) |
| `docs/dalbo/features/README.md`, `common.feature`, `facts-copy.feature`   | what a store's folder holds; the scenarios, cl-rv1's to name   | this branch            |
| `docs/requirements.md`                                                    | items this closes or touches: 8 (which store), 77 (below)      | this branch            |
| `docs/guide/stores.md`, `commands.md`                                     | the config, the backups, the command built                     | cl-albo1, on `records` |

**Backlog item 77 stays open:** with the store's folder read-only, the look works (tried) but the open
after it still crashes, as now. A refusal there is that item's.

## For cl-albo1, on the design: answered

The four questions this asked at `51da192`, and cl-rp1's round 3, are amendments approved by devalbo on
2026-12-13 ("yes, approve all seven amendments"), in the design at `a47da1d`. Where each is here:

| Amendment                                                             | Where                               |
| --------------------------------------------------------------------- | ----------------------------------- |
| Q1, the `-aside` folder has the time; what else was in it stays there | deferred to item 78, at `5230eb5`   |
| Q2, changes not committed under `packages/dalbo` aren't released      | choice 7; step 6                    |
| Q3, `STORE_LOCKED` and `STORE_UNREADABLE`                             | "Judged once a command"; steps 2, 3 |
| Q4, a lost Evolu's words: its secrets, and the newest backup          | choice 8; steps 4, 5                |
| I, a backup stopped partway never taken for whole                     | choice 8; step 5                    |
| J, `STORE_WRONG_REPO` judged first, its new words                     | choice 6; `judge`; step 1           |
| K, a test's store folder has a parent of its own                      | step 5                              |
| The repo's id in a backup's name, the relay's folder in a backup      | choice 8                            |

**Changed again, at `9f8b2aa`** (devalbo, 2026-12-13: "having multiple stores other than in a test or
dev setting is an anti-pattern"; cl-rv1's five questions answered):

| Change                                                                      | Where                             |
| --------------------------------------------------------------------------- | --------------------------------- |
| A store made whole, what `DALBO_STORE` asks for, the config naming only it  | choice 3; step 3                  |
| No `version: null`, no `not-finished`, no store added later                 | choice 3; `judge`; step 1         |
| Unset on a new folder, `STORE_NOT_CHOSEN`; after, `parity` or the one store | choice 3; "Judged once"; step 3   |
| A command judges only the stores it opens                                   | choice 4; `judge`; steps 1, 3     |
| `facts copy` with one store: nothing to copy between                        | choice 9; step 4                  |
| A backup put back by three commands over `dalbo-*`                          | deferred to item 78, at `5230eb5` |
| `facts migrate`: no store, said; `MIGRATE_FAILED`                           | step 5                            |
| `DALBO_UNRELEASED`; `STORE_CONFIG_INVALID`'s and `STORE_MISSING`'s words    | choice 8; steps 1, 4, 5, 6        |
| No timing line for the judging; a test holds it once a command              | step 3; Timings                   |

**Changed again, at `5230eb5`** (devalbo, 2026-12-13: "i didn't mean backups, but figuring out
automated restore logic"): how a backup is put back is backlog item 78's. The backup is still made as
designed (choice 8; step 5); no lines to put it back are printed, and a refusal names the newest backup
and no more (choice 8; steps 4, 5). `STORE_UNREADABLE` with the pair sets the file aside and fills it by
`facts copy` (step 4).

**Changed again, at `a71f84e`** (devalbo, 2026-12-13: "facts migrate shouldn't work on a pair... it
should be done one store at a time"; cl-rp1's L and M): `facts migrate` takes the store `DALBO_STORE`
names, its backup that store's and named with it (choice 8; step 5); two stores and no `parity` entry
a config's mistake (step 1); the lock dalbo's one writer's lock, with item 43 (choice 2).

**Chosen here where the design is silent, approved by cl-albo1** (msgs 119 and 123): a backup's name
with no id under `TEST_DALBO_STORE_DIR`; another repo's config said so even when it's a newer dalbo's
or has a mistake in it; and two first opens asking for different stores, the second refused
`VALUE_INVALID` by the config the first wrote (choice 3).

**Open, for cl-albo1: choice 11.** A folder with no config holding a pair can't be told by its files
from a pair whose making stopped. The design has the first read as older and `facts migrate` finishing
it, and the second finished by the next open; and `facts migrate` now writes one store's version alone.

## Before handoff

- **Every test and fixture searched for what this changes:** `storeKindOf`, `STORE_KINDS`,
  `openSqliteStore(`, `openEvoluStore(`, `facts.open(`, `authorsIn(`, `STORE_FILES`, `expectSetStores`,
  and each place that lists a store's folder.
- **slice-003a2c's branch up to date with slice-003a2's,** merged in between steps.
- **`pnpm check --force`** at the head handed off.
- **Risk: high.** Every command goes through the judging before it opens a store, and `facts migrate`
  copies secrets and changes a store's files. Asked of cl-rv1 at the sign-off, and rehearsed on a copy
  before the release (slice-003a2's).
