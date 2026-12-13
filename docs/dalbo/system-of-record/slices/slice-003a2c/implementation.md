# slice-003a2c's implementation: how the design is built

Template: implementation, version 3, 2026-12-09T23:48Z.

Author: cl-vk7. Reviewer: cl-rv1.

How the design is built: the design is `docs/dalbo/plans/slice-003a2c-store-config.md`'s Goal, Done
when, and Design and contracts, approved by devalbo on 2026-12-13, read at `453f433`. This is written
on `slice-003a2c.implementation` and merged into `slice-003a2c-store-config` as docs only. The build
is done there, by cl-vk7, once both parts are reconciled and approved, slice-003a1 has landed on
slice-003a, and slice-003a2 has merged it. The code it changes was read at slice-003a1's `9310252`,
and every path and line below is that commit's.

What was **tried** was run on 2026-12-13, on scratch stores and copies, on Node 26.14.0 (its SQLite
3.54.1); nothing was run on the shared store.

## What the design left to me, chosen, and why

1. **SQLite's list read while changing nothing: two ways to open, picked by what's in the folder**
   (Design 1). No single setting does it. Tried, each on a store closed cleanly, open in another
   process, killed mid-use, and with its folder read-only:

   | How it's opened                      | Reads what's in a `-wal` | Changes the folder                  |
   | ------------------------------------ | ------------------------ | ----------------------------------- |
   | `readOnly`                           | yes                      | yes: makes or alters `-shm`, `-wal` |
   | `readOnly`, `immutable=1`            | **no**                   | no                                  |
   | `readOnly`, `mode=ro&readonly_shm=1` | yes                      | no, but refused with no `-shm`      |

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

3. **A store is made apart from being opened, so the lock is never held while waiting for a relay.**
   `openEvoluStore` waits up to 5 s for a relay, and two opens behind it would pass the lock's 10 s.
   So making, under the lock, is: SQLite's file made and migrated, then closed; the author's Evolu
   database opened as a reader is, one fact type listed, which is what makes its tables (cl-rp1's A),
   then closed; the config written; the lock let go. The command then opens the store as now. It
   costs one more Evolu open (about 30 ms), on a store's first use only.
   - `openSqliteStore` stops running `migrate`. `makeSqliteStore` runs it, for a new store and for
     `facts migrate`. `:memory:` can't be made and then opened again, so it's still migrated as it
     opens: it's always new, and only tests use it.
   - **Only the stores the command opens are made,** so `DALBO_STORE=sqlite` on a new folder leaves
     `evolu` at `version: null` with no folder, which is current. The first command to want it makes
     it, under the lock, judged again first.

4. **The judging is a pure function over what was read** (Design 5: free of `node:*` and `@evolu/*`).
   `lookAt(folder)` reads, and gives a `StoreSeen`: the config's text or null, whether each store's
   file or folder is there, SQLite's list or null. `judge(seen, known)` takes that and the migrations
   this dalbo has, and gives the `StoreVersion` the design writes. Every case in Done when's first
   line is then a row of a table test with no disk, and a few on real folders show the reading.

5. **"Judged" held by type: a class with a private field, its instances given by the judging alone**
   (cl-rp1's 10). `JudgedStore` is exported as a type only, and `judgedStoreOf(seen, version)` gives
   one for `new` and `current`, or null. `Facts.open`, `openSqlite` and `authorsIn` take a
   `JudgedStore` where they take a `StoreFolder` today, so a folder, or an object shaped like one,
   doesn't compile: shown by `@ts-expect-error` lines, as `brandTypes.test.ts` does. `facts copy` and
   `facts migrate` are given types of their own (`FillableStore`, `OlderStore`), which the opens don't
   take. **Why a class and not a brand:** a brand is had by parsing, and its schema could be parsed
   anywhere.

6. **Told apart before the parse: a newer dalbo's config, and a mistake** (Design 1). The strict schema
   would refuse both. So the text is read in two goes: `JSON.parse` and a loose schema that looks at
   `format` and each entry's `type` alone; one that's a number or a word dalbo doesn't know is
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
   - It's asked only when the store is older and its folder is the shared one, both paths resolved
     through links, so no other command runs git for it. `git rev-list --first-parent main` is 65
     commits today, and takes 10 ms.

8. **A backup is made under a name that says it isn't whole, then renamed.** It's written to
   `backups/<name>-partial/` and renamed to `backups/<name>/` once every file and permission is in
   place, so a copy stopped partway is never taken for a backup. A `-partial` left behind is listed
   with the backups as what it is. Two backups in one second: the second takes the next free second.

9. **`facts copy` fills a lost SQLite file in a folder of its own:** `dalbo-store-filling/`, inside the
   store's folder, its file named `dalbo-db.sqlite`, since `SqliteFile` takes no other name
   (slice-003a1). It's renamed into place once closed, under the lock. One left by a stopped copy is
   deleted at the next one's start.

10. **The config written as a person would want to read it:** two spaces, its fields in the schema's
    order, a line end last. It's parsed by its own schema before it's written, to `dalbo-store.json.new`,
    then renamed.

## Where it lives

| Module                                       | Holds                                                                                             | Depends on                                |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `src/facts/layout/config.ts`, new            | `storeConfigSchema` and its types; `readConfig(text)`: the config, or why not (6)                 | `storeWhere.ts`, zod                      |
| `src/facts/layout/version.ts`, new           | `StoreSeen`, `StoreVersion`, `judge`, `JudgedStore`, `FillableStore`, `OlderStore` (4, 5)         | `config.ts`; nothing of Node's or Evolu's |
| `src/facts/layout/migrations.ts`, new        | this dalbo's migrations, by name and hash, from a folder; `readMigrations`, a store's (1)         | `node:sqlite`, `node:fs`                  |
| `src/facts/layout/look.ts`, new              | `lookAt(folder)`                                                                                  | `migrations.ts`, `node:fs`                |
| `src/facts/layout/lock.ts`, new              | `holdingLock(folder, body)` (2)                                                                   | `node:sqlite`                             |
| `src/facts/layout/make.ts`, new              | makes a store, and writes the config (3, 10)                                                      | the stores, `config.ts`                   |
| `src/facts/layout/backup.ts`, new            | the backup, and the list of a repo's (8)                                                          | `node:sqlite`, `node:fs`                  |
| `src/facts/storeWhere.ts`                    | `STORE_FILES` gains the config and the lock; `StoreId`                                            | as now                                    |
| `src/facts/sqliteStore.ts`                   | `makeSqliteStore`; `openSqliteStore` no longer migrates (3)                                       | as now                                    |
| `src/adapters/ports.ts`, and each `Facts`    | `look`, `holdingLock`, `make`, `backUp`, `bringUp`; the opens take a `JudgedStore`; `Code.landed` | `version.ts`                              |
| `src/commands/storeJudged.ts`, new           | judges once a command, the second look under the lock, makes what's missing, each refusal's words | the ports                                 |
| `src/commands/storeChoice.ts`                | `DALBO_STORE` read as an id of the config, in place of `storeKindOf`                              | `config.ts`                               |
| `src/commands/factsMigrate.ts`, new          | `dalbo facts migrate`, its steps in order                                                         | `storeJudged.ts`, the ports               |
| `src/commands/factsCopy.ts`                  | takes a store that's missing one (9)                                                              | as now                                    |
| `src/cli/factsCli.ts`, `src/cli/sliceCli.ts` | the command, its output, the usage                                                                | as now                                    |
| `packages/dalbo/schemas/`, new               | `dalbo-store.schema.json`, made by `pnpm --filter dalbo schemas:generate`                         | `config.ts`                               |

`src/facts` holds 17 files, over code-style-rule-49's twelve already, so the new ones go in a folder of
their own, `layout/`, which holds 7. `src/commands` gains two.

## The functions

```ts
// layout/version.ts: pure
type KnownMigration = { readonly name: MigrationName; readonly hash: MigrationHash };
interface StoreSeen {
  readonly folder: StoreFolder;
  readonly config: ConfigRead; // none, read, newer (a format or type unknown), or invalid with its lines
  readonly sqlite: "absent" | { readonly migrations: readonly KnownMigration[] };
  readonly evolu: "absent" | "there";
}
const judge: (seen: StoreSeen, known: readonly KnownMigration[]) => StoreVersion;
const judgedStoreOf: (seen: StoreSeen, version: StoreVersion) => JudgedStore | null;

// layout/migrations.ts
const knownMigrations: (folder: MigrationsFolder) => readonly KnownMigration[];
const readMigrations: (file: SqliteFile, waitMs?: number) => Promise<readonly KnownMigration[]>;

// layout/lock.ts; throws StoreLocked once waitMs has passed
const holdingLock: <R>(folder: StoreFolder, body: () => Promise<R>, waitMs?: number) => Promise<R>;

// layout/backup.ts
const backUp: (from: StoreFolder, repo: Repo, at: At) => Promise<BackupFolder>;
const backupsOf: (beside: StoreFolder, repo: Repo) => Promise<readonly Backup[]>;

// adapters/ports.ts, Code
readonly landed: (folder: FilePath) => Promise<"landed" | "not-landed" | "not-a-checkout">;

// commands/storeJudged.ts
const judgedFor: (ctx: Context, place: Place) => Promise<CommandResult<JudgedStore>>;
```

**The schema a store is brought to is an argument** (Design 3): `factsOver(stopper, schemas)`, with
`schemas` dalbo's own unless a test gives others, one value holding SQLite's facts, tables and
migrations and Evolu's facts and tables. `judge` gets its migrations from the same value, so a test with
an invented fact changes what's current and what's migrated together.

**Judged once a command:** `withStore` and `copyFacts` call `judgedFor` once, after the place is known and
before any open, and pass what it gives. Its order: the config's parse (`STORE_CONFIG_INVALID`), the repo
(`STORE_WRONG_REPO`), the version, then `DALBO_STORE`'s id (`VALUE_INVALID`). On a new store the id is
checked against the config it would be given, before anything is made.

**The fakes:** `fakeContext`'s `Facts` holds a `StoreSeen` a test can set, current unless it does, and goes
through the same `judge`. So a command's refusals are unit tests with no disk.

## The parts, in order

Each a commit, with its unit tests, at 100% coverage, `pnpm check` passing, and its docs in it.

1. **The config and the version, read by nothing yet:** `config.ts`, `version.ts`, the JSON Schema with
   its script and the test that holds it equal. A row a case for `judge`: new, current, each reason for
   older, each for diverged, missing, unlisted, only the relay, only the lock; and the order of the
   worst, two at a time. Each mistake in a config, in words.
2. **The folder read, and the lock:** `migrations.ts`, `look.ts`, `lock.ts`. Choice 1's states, each on a
   real store, its folder compared before and after by name, size, time and content; a reader beside a
   process that writes without pause; the lock between two processes, one killed. The processes are
   small scripts under `tests/helpers/`, started by the tests.
3. **Every command judged, and stores made under the lock:** `make.ts`, `storeJudged.ts`, the ports,
   `storeChoice.ts`, the timings (`store look`, `store make`). `@ts-expect-error` on opening what wasn't
   judged. Two first opens at once, each of one store; an open during another's first. The scenarios'
   folder check comes to allow the config and the lock (`features/README.md`, `expectSetStores`).
   **The largest step:** every test that opens a store by its folder changes, through one helper that
   makes it first.
4. **`facts copy` fills a lost store** (9), and goes on where every other command is refused; stopped
   partway, still missing.
5. **`facts migrate`:** `backup.ts`, `factsMigrate.ts`, the CLI and the usage. Version 1's stores made by
   the tests (Design 3's five), each brought up, every fact compared; the invented fact's tables in
   SQLite and Evolu; a stop after each step, then run again; a second process refused while it copies; a
   fourth backup; the printed lines followed.
6. **Only a released dalbo on the shared store:** `Code.landed`, `dalboFolder`, `STORE_OLDER`'s second
   words, `facts migrate` refused. Git faked, as every test has it. With it, Design 4's rule in the
   README, AGENTS.md, the lifecycle and `/dalbo`.
7. **The docs review,** then the timings below taken, then the validation and the closeout.

From step 3 until step 5, this branch's dalbo refuses an older store and names a command it doesn't have
yet. That's on this branch alone, where only scratch stores are opened.

## Timings

`DALBO_TIMINGS=1`, five runs each, on a copy of the shared store made for it, with a relay that isn't
there (as now) and the copy brought up by `facts migrate` before the "after" runs.

- **`slice add` and `slices`,** before (at the commit the build starts from) and after. The new line is
  `store look`: the config parsed and SQLite's list read. **Expected:** under 2 ms, from 0.1 to 0.5 ms for
  the list alone. More than 5 ms is said, and looked into.
- **A new store's first command,** before and after: one more Evolu open, about 30 ms (3).
- **`facts migrate`,** each step its own line. Nothing to compare it with.
- **`pnpm check` whole,** 33 s at `9310252`. The tests that start processes and wait on locks are the ones
  that could slow it.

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

## For cl-albo1, on the design

Four things the design doesn't settle, or that a run says otherwise. What I'd build is named for each, and
none is built unless the design says so.

- **Q1. The printed restore can put the store inside an old one.** `mv <folder> <folder>-aside` moves the
  store _into_ `<folder>-aside` if one is there already, from an earlier restore (tried). And what isn't
  dalbo's, the archive's `facts.sqlite`, and the relay's folder go aside with it and don't come back.
  **I'd** name it `<folder>-aside-<time>`, and add a line: "what else was in it stays in the `-aside`
  folder".
- **Q2. A draft migration not committed, in a checkout on `main`, counts as released,** since only the
  commit is asked about. **I'd** also count as not landed a checkout with uncommitted changes under
  `packages/dalbo`, and only there, as the main checkout often holds a plan's draft.
- **Q3. Two refusals have no code:** the lock not had in 10 s, and a `dalbo-db.sqlite` that isn't a
  database. **I'd** add `STORE_LOCKED` ("another dalbo is making or migrating the store at `<folder>`: run
  this again once it's done") and `STORE_UNREADABLE` ("`<file>` isn't a SQLite database: move the store
  aside, or put a backup back").
- **Q4. An Evolu folder that's lost has lost its secrets too.** `facts copy` makes a new `group.secret`, so
  the facts come back, but nothing the relay or another machine holds under the old one is read again.
  **I'd** have `STORE_MISSING` say so when the missing store is Evolu's, and name the backup if there is
  one, as that has the secrets.

And one correction: Design 1's note that SQLite opened read only with no `-shm` is refused isn't what
Node's does. It opens, and makes `-shm` and `-wal` (1's table). The choice there doesn't rest on it.

## Before handoff

- **Every test and fixture searched for what this changes:** `storeKindOf`, `STORE_KINDS`, `openSqliteStore(`,
  `openEvoluStore(`, `facts.open(`, `authorsIn(`, `STORE_FILES`, `expectSetStores`, and each place that
  lists a store's folder.
- **slice-003a2c's branch up to date with slice-003a2's,** merged in between steps.
- **`pnpm check --force`** at the head handed off.
- **Risk: high.** Every command goes through the judging before it opens a store, and `facts migrate` copies
  secrets and changes a store's files. Asked of cl-rv1 at the sign-off, and rehearsed on a copy before the
  release (slice-003a2's).
