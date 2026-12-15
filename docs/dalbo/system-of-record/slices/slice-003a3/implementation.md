# slice-003a3's implementation: how the design is built

Template: implementation, version 5, 2026-12-14T01:04Z.

Author: cl-rp1. Reviewer: cl-rv1.

How the plan's Design (`docs/dalbo/plans/slice-003a3-json-store.md`, 1 to 11 and the clarification after them, approved
by devalbo 2026-12-13, amended by the slice owner at `aaecebb` and `4e5aba6` from my Asked below) is built, with its
2026-12-14 interview row ("keep commandRan in the json store"). Written on
`slice-003a3.implementation`, from `slice-003a3-json-store` at `edd5732`, by cl-rp1 in cl-vk7's place (devalbo,
2026-12-14: "cl-rp1"; cl-albo1 msg 255). cl-vk7 builds it. Written from the plan alone: of the verification I've seen
only the first lines of cl-rv1's msg 85 and cl-albo1's msg 254, as `processes/messages.md` Receiving 6 allows, and
nothing on `slice-003a3.verification`. Built on `slice-003a3-json-store`, which lands on slice-003a's branch,
`slice-003a-format-release`; everything below is read at `edd5732`, which has `main` with slice-003a2 in. **The
build comes after slice-003a3 merges `main` with slice-013a in,** so where slice-013a changes what this plan
touches (`src/adapters/`, the recorded runs' types), it's read at `slice-013a.implementation` `0b0a37b` (cl-vk7's
read as builder, its msgs 90 and 91; cl-albo1 msg 266).

## Aligned with the code at hand

- **Soul:** I write this plan and don't build it. The builder is principal of `dalbo` (every part); concerned with
  `contracts` (the `features-json` set: cl-rv1's scenarios, the builder's wiring), `docs` (the catalog, concepts,
  README, AGENTS.md's stores line), `system-of-record` (this repo's `store/` and pages on `records`, and formats.md,
  on `records`) and `repo-tooling` (the scenarios' fourth project, in `packages/dalbo/vitest.scenarios.config.ts`,
  the package's own). Held to there: browser-ready, so the new store's core is pure over ports, and Node is only in
  `src/adapters/`; every string branded, no casts; coverage 100% from the unit tests; no test runs real git; facts
  never changed, a line never rewritten; append-only on `records`; no dependency added (Design 10).
- **Capability:** nothing the work needs that cl-vk7 can't run. I've read the code but run nothing, and none of
  the timings below is measured yet.
- **Understanding**, at `edd5732`:
  - **A store is opened by its kind.** `Facts.open(judged, { kind, author, relay })` (`adapters/facts.ts`) opens
    `sqlite`, `evolu` or a `reader`, and `parityOver` (`adapters/parity.ts`) builds `parity` over them, SQLite, the
    author's Evolu and every other's. A `JudgedStore` is a folder, judged current by `judge`
    (`facts/layout/version.ts`), and holds nothing else. The JSON store's root comes from its entry, so the open
    needs the entry, not just the folder. `facts import` and `facts migrate` open through the same port.
  - **slice-013a's recorded runs know two stores.** At `0b0a37b`, `HeldStore` is `"sqlite" | "evolu"`
    (`adapters/recordingPorts.ts`). `Judging.holds` lists the config's stores but `parity`
    (`commands/store/judged.ts`). `joinedIn`'s `into` is the pair's both, or one (`commands/signing.ts`). So a
    pending row's `missing` and the rows a write carries know nothing of the JSON store until they're told.
  - **`src/adapters/` is full once slice-013a lands:** twelve files with `checkout.ts`, `filesPort.ts` and
    `recordingPorts.ts`.
  - **`ctx.sayError` words a message and doesn't print it;** `ctx.printError` prints.
  - **`DALBO_STORE` is read two ways.** `entryFor` (`commands/store/judged.ts`) reads it as an entry's id, as Done
    when 10 wants; `storeKindOf` (`commands/storeChoice.ts`) still reads it as one of `sqlite`, `evolu` or `parity`,
    for `StoreWhere.kind`. cl-rv1's `tests/integration/storeRefusalsHeld.test.ts` holds the id reading, and is
    expected to fail.
  - **The config admits the pair only.** `facts/layout/config.ts`: `STORE_TYPES` is `sqlite`, `evolu` and `parity`.
    A refinement says "the parity entry names one sqlite and one evolu entry", and "two stores only with a parity
    entry" counts exactly two. Its JSON Schema is generated from the zod schema
    (`schemas/dalbo-store.schema.json`).
  - **The judging looks in the store's folder only.** `lookAt` (`facts/layout/look.ts`) reads the config, SQLite's
    migrations, and whether `dalbo-db-evolu/` is there. The JSON store's root is elsewhere, its `store/` too, so
    `StoreSeen` needs a field for it. Evolu's version is the config's claim (`claimAgainst`), and the JSON store's
    can be judged the same way.
  - **The pair is two by its types.** `devParityStore` (`facts/devParityStore.ts`) holds SQLite's write open while
    Evolu writes. `ParityGap.missingFrom` and `StoreWriteError` (`facts/storeWriteError.ts`) are typed
    `"sqlite" | "evolu"`, and `heldBy` is `"evolu" | null`. `facts copy`'s `copyBetween` (`commands/factsCopy.ts`) is
    pairwise: SQLite takes what the Evolu databases hold, and the author's own Evolu takes their facts from SQLite.
  - **Only some commands take the folder's lock.** `holdingLock` (`facts/layout/lock.ts`) is `BEGIN EXCLUSIVE` on
    `dalbo-store.lock`, its wait by `Date.now()` and `setTimeout`. `init`, `facts copy`, `facts import` and
    `facts migrate` take it. An ordinary write (`slice add`) doesn't: SQLite's own `BEGIN EXCLUSIVE` is its lock.
    Design 3 has every JSON write take `dalbo-store.lock`. Two things follow:
    - Every trio write now takes it, which the timings show.
    - A command already holding it (`facts copy`) that writes to the JSON store would wait on itself, a second
      connection from the same process, and be refused `STORE_LOCKED` after 10 s. Chosen 2 is my answer.
  - **`Files` can read, write whole, ask if a file exists and give its real path, and no more**
    (`adapters/ports.ts`). The durability port (Design 11) is new: append, cut back, remove, list and sync.
  - **Every kind has `atTime`,** an ISO time to the millisecond (`timestampSchema`), so a log's day is its first ten
    characters, UTC (Design 11). The kinds with a `sliceId`: the six slice kinds, the four plan and work kinds,
    and `mergeRequested`. `agentAdded` is the one agent kind. Runs are `runStarted`, `runStageReached` and
    `runEnded`; candidates, the five `candidate…`. **No kind is a decision:** after slice-003a2a's redesign, Design
    2's `decisions.log.jsonl` has nothing to hold (Asked, 2).
  - **`slice start` keeps an absolute path.** `draftOf` (`commands/slicePlan.ts`) keeps `resolve(from, planFrom)`,
    and the template's file, as `planDraftedIn`. `Code.repoRoot(cwd)` gives the repo's root, and is faked under
    `TEST_DALBO_STORE_DIR`.
  - **The test folders:** `realDalbo` (`tests/helpers/realDalbo.ts`) makes a workspace and sets
    `TEST_DALBO_STORE_DIR` to its `store/`. So Design 11's `<test folder>/records/` is that workspace's `records/`,
    beside it.
  - **The feature sets** are a project each in `vitest.scenarios.config.ts` (`SET_NAMES`), told their store by
    `DALBO_FEATURE_STORE`. `@parity` scenarios run in the parity set alone.
  - **The folders are full:** `src/facts` holds 28 entries, `src/facts/layout` 12 and `src/commands/store` 13,
    against code-style-rule-49's twelve. So the store's new files go in a folder of their own (Where it lives).
  - **What the design seemed to have wrong:** only the decisions log (Asked, 2), and the torn line's words, which
    Design 11 said were given and weren't (Asked, 3). Both are in the design now.

## Asked of the slice owner

1. **The folder of a day's log** for a kind with no log of its own (Design 2: "its day's"; the clarification:
   sliks, `commandRan`, `workSpent`, `measured`, the labels, `repoNamed`). formats.md names `runs/` and
   `candidates/` by day and no general one. I'd take `days/<yyyy-mm-dd>.log.jsonl`, beside them.
2. **`decisions.log.jsonl`:** no kind of the 36 goes there. I'd write nothing there, and say in formats.md's
   amendment (Design 9) that it waits for a kind that's a decision, rather than send `rowSettled` there.
3. **A torn line's words on stderr:** Design 11, from cl-rv1's pass (its msg 78): "a torn line is said on
   stderr, its words given". The words aren't in the plan, and msg 78 isn't mine to read now. Until given, part 3
   uses `dalbo: <log, from the root>: its last line was torn, a write stopped partway; dropped (<n> bytes)`, one line
   a log, and changes to the words given.

**Answered by the slice owner, 2026-12-14** (cl-albo1 msg 258), each in the design:

1. **`days/<yyyy-mm-dd>.log.jsonl`,** the day of the fact's own time, UTC (Design 2, `aaecebb`).
2. **`decisions.log.jsonl` waits** for a kind that's a decision; nothing is written there, and Design 9's amendment
   to formats.md says so (Design 2).
3. **The words, as written above,** on stderr, once a read (Design 3).

And chosen 3 below, `init --store trio`, is a contract, so it's taken into Design 6 (`4e5aba6`) and sent to cl-rv1.

## What the design left to me, chosen, and why

1. **The trio's order** (Design 5, "the order of writing, and which gap is said how", the builder's; amended after
   cl-rv1's findings 1 to 3, cl-albo1 msg 262):
   - **The order:** the JSON store's lock taken, then SQLite's write opened and held, then the JSON store's write,
     whole by its journal, then the author's Evolu, then SQLite's COMMIT, then the pages, then the lock let go.
   - **The lock always comes first,** before SQLite's `BEGIN EXCLUSIVE`, as `init`, `facts copy`, `import` and
     `migrate` take them (cl-rv1's 3). Taken the other way round by two processes, each would wait on the other
     until one was refused `STORE_LOCKED` at 10 s. A unit test holds it: the trio's write takes the lock before
     SQLite's write opens.
   - **A refusal writes nothing,** as the pair's does today and the scenarios' "nothing was written" says. So every
     store that took the write is undone, while the lock is still held:
     - The JSON store refusing: it undoes its own write (below), and SQLite's is rolled back.
     - Evolu refusing after the JSON store took it: the JSON store's write is undone too, and SQLite's rolled back.
       Committing SQLite instead would leave a write the command said it refused (cl-rv1's 2).
   - **The JSON store undoes its own failed or refused write** (cl-rv1's 1, the first way). It notes each log's
     length before it appends. Undoing cuts each log back to that length, syncs it, then removes the journal and
     syncs its folder. So the JSON store stays `all-or-none` (Done when 1), even when it fails after the journal's
     sync.
   - **When the undo fails too** (a second fault: the disk gone): the journal is left, and the next open replays it,
     so the JSON store then holds the facts and the others don't. The refusal says so in words: the JSON store may
     hold them after its next open, and `facts copy` makes the trio current. `heldBy` is `[json]`.
   - **The one gap no undo closes:** SQLite's COMMIT failing after Evolu stored. Evolu can't be undone, so the
     facts are held by the JSON store and Evolu: `completable`, `heldBy` `[json, evolu]`, and `facts copy` fills
     SQLite. A process killed partway (not a refusal) can likewise leave a write the JSON store holds and the
     others don't, which the next read says and `facts copy` fills.
   - `StoreWriteError.heldBy` becomes a list of stores (`readonly MissingFrom[]`). On the pair alone, nothing
     changes: no JSON store, no lock on its writes, the same order as today.
2. **The lock passed down as a handle, never counted** (Design 3, and Understanding's self-wait; amended after
   cl-rv1's finding 4). A count for the folder would let in any body in the process, not only a nested one, and
   `facts copy`, `import` and the trio's `list` do run bodies at once (`Promise.all`). So:
   - `holdLock` gives its `body` a `LockHold`, and nothing else in the process can get one.
   - The JSON store is opened with a hold or without. With one (from `facts copy`, `import`, `init`, `migrate`),
     its writes use that hold and never take the lock. Without one (`DALBO_STORE=json`), each `write`, `keep` and
     `exclusive` takes the lock for itself.
   - The trio takes the lock once around all three, and calls the JSON store's `writeHeld` and `keepHeld` with
     its hold, as it calls SQLite's `writeHeld`.
   - A take without the hold, while this process holds the lock, waits like any other and is refused
     `STORE_LOCKED` past the wait. So a path that forgets the hold fails loudly in its tests, and never deadlocks
     unseen.

3. **The trio named in `init`** (Design 6: "the pair or the trio"; now Design 6's own, `4e5aba6`): `--store` takes `json`, `sqlite`, `evolu`,
   `parity` (the pair, as today) and `trio`. Both pair and trio write a `parity` entry, over two or over three. The
   config has no `trio` type: a `parity` entry names two or three stores, one of each type (cl-rp1's 3 on the
   design).
4. **A purpose subslice's page:** its rows go in its parent's folder (Design 2), so they're on its parent's
   `slice.md`, under a heading of their own id. It gets no `slice.md` of its own, and is a line under its parent in
   `slices.md`.
5. **The pages' form:** headings and lists, never tables, so what dalbo writes is what the formatter leaves. The
   golden pages are the test (Design 11). A page's first line after its title says it's rendered, from which logs,
   and not to edit it (Design 7).
6. **`--root` asked in a terminal** (Design 6): `Ask` gains `text(question)`, answered in a terminal and refused
   elsewhere, as `choose` is. Outside one, `init --store json` with no `--root` is refused `ROOT_REQUIRED`, first in its line, naming `--root` (the reconciliation's G4). The
   root is kept as an absolute path, `realPath` of what's given, in the config, per machine (Design 1).
7. **The `store/` and its names, in `STORE_FILES`:** `store` (the folder under the root), `journal.jsonl`,
   `pages-stale.jsonl`. They're constants, as the store folder's names are.
8. **The root is what `--root` gives, under test as anywhere** (Design 11; the reconciliation's M1, cl-albo1 msg
   260): `<test folder>/records/` is where the tests put it, by `--root`, not where the binary forces it. No
   override under `TEST_DALBO_STORE_DIR`.
9. **How `Facts.open` gets the JSON root** (cl-vk7's 2): the judgment carries it. `judgedStoreOf`, `madeStoreOf`
   and `toFillOf` take the config they were judged with. The `JudgedStore` they make gives `jsonRoot`: the root of
   the config's `json` entry, or null when there's none. So a store is never opened at a root that wasn't judged,
   as a folder never is (slice-003a2c, choice 5). `StoreChoice` gains `held: LockHold | null` (chosen 2) and
   nothing else. `factsOver.open`, `kind: "json"`, opens the JSON store at `jsonRoot`, and `parityOver` adds it when
   `jsonRoot` isn't null.
   - **`facts import`** makes its store's config first, and passes it to `madeStoreOf`. Importing into a trio
     fills the JSON store at the root its config names, under the lock it already holds, by its hold.
   - **`facts migrate`** rebuilds SQLite and Evolu alone (slice-003a2a). Its judged folder's `jsonRoot` is passed
     through and nothing opens it, so the JSON store isn't touched by a migration.
10. **Node's implementations of the ports in `src/adapters/node/`** (cl-vk7's 1): `fileOps.ts` and `lock.ts`, new,
    and `filesPort.ts` moved there as `files.ts`, since it's Node's `Files`. `src/adapters/` then holds eleven files
    and the folder; `node/` holds three. Nothing else moves.

## Where it lives

| Module                                         | Holds                                                                                                                      | Depends on                                                   |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `src/facts/json/fileOps.ts`                    | The durability port, `FileOps`: its operations and paths' brands. Types only                                               | `dalbo-brands`                                               |
| `src/facts/json/logs.ts`                       | Pure: `logOf` (a row to its log), `lineOf` (a row to its line), `readLog` (a log's text to its rows, a torn last line cut) | `factId.ts`'s canonical form, `schema.ts`, `parentOf`        |
| `src/facts/json/journal.ts`                    | Pure: `replayOf` (a journal's text and the logs' rows to what to append, cut and remove)                                   | `logs.ts`                                                    |
| `src/facts/json/jsonStore.ts`                  | `openJsonStore`: the `FactStore` over `FileOps` and the lock                                                               | `logs.ts`, `journal.ts`, `pages.ts`, `store.ts`, `factId.ts` |
| `src/facts/json/pages.ts`                      | Pure: `slicePage`, `slicesPage`, `pagesTouched`; and `rewritePages`, over `FileOps`, with `pages-stale.jsonl`              | `logs.ts`, the slice kinds                                   |
| `src/facts/json/lockHeld.ts`                   | The lock's core: `holdLock(port, clock, folder, body, waitMs)`, its wait by the clock, the hold passed down (chosen 2)     | a `LockPort`, a `Clock`                                      |
| `src/adapters/node/fileOps.ts`                 | `FileOps` on `node:fs/promises`: `appendFile`, `truncate`, `rm`, `readdir`, `fsync` on the file and its folder             | Node                                                         |
| `src/adapters/node/lock.ts`                    | `LockPort` on `dalbo-store.lock`, moved from `facts/layout/lock.ts`: one try, never a wait                                 | `node:sqlite`                                                |
| `src/facts/layout/lock.ts`                     | Kept as `StoreLocked` and `holdingLock` over `holdLock` and Node's port, so its callers don't change                       | `json/lockHeld.ts`                                           |
| `src/facts/layout/config.ts`                   | The `json` entry; the refinements for two or three; `withStoreAdded` (Design 11)                                           | as today                                                     |
| `src/facts/layout/look.ts`, `version.ts`       | `StoreSeen.json`, its `store/` there or not; `judgeOne` for `json`, by the config's claim                                  | as today                                                     |
| `src/facts/layout/setUp.ts`                    | `json` kept and offered first; `trio`                                                                                      | as today                                                     |
| `src/facts/devParityStore.ts`                  | Over two or three; `gapsIn` over every store; the trio's order (chosen 1)                                                  | as today                                                     |
| `src/facts/storeWriteError.ts`                 | `MissingFrom` with `json`; `heldBy` a list                                                                                 | as today                                                     |
| `src/facts/storeWhere.ts`                      | `STORE_KINDS` with `json`; `STORE_FILES`' three new names (chosen 7)                                                       | as today                                                     |
| `src/adapters/facts.ts`, `parity.ts`           | `json` opened at `jsonRoot`; `parityOver` adding it                                                                        | `json/jsonStore.ts`, `node/fileOps.ts`                       |
| `src/adapters/node.ts`, `ports.ts`             | `TEST_DALBO_NOW`; `Ask.text`; `Environment.testNow`                                                                        | as today                                                     |
| `src/commands/storeChoice.ts`                  | `storeKindOf` gone: the kind is the entry's type, `DALBO_STORE` an id (Done when 10)                                       | `judged.ts`                                                  |
| `src/commands/factsCopy.ts`                    | Every store's facts to every store that takes them; a lost JSON store filled                                               | as today                                                     |
| `src/commands/store/init.ts`, `cli/initCli.ts` | `--root`, `json` first, `trio`                                                                                             | `setUp.ts`                                                   |
| `src/commands/slicePlan.ts`                    | `planDraftedIn` from the repo's root (Design 8)                                                                            | `Code.repoRoot`                                              |
| `tests/helpers/memoryFileOps.ts`               | `FileOps` in memory: each operation recorded, stoppable after any                                                          | `fileOps.ts`                                                 |
| `vitest.scenarios.config.ts`                   | `features-json`'s project, `json: "scenarios-on-json-store"`; the parity set's three stores                                | quickpickle                                                  |

`src/facts/json/` holds 6; `src/adapters/node/` holds 3, `src/adapters/` 11 and that folder (chosen 10); nothing new
goes in `src/facts`, `src/facts/layout`
or `src/commands/store`, each at or over twelve already.

## The functions

```ts
// json/fileOps.ts: the durability port (Design 11). Each resolves once done; none waits on another.
export interface FileOps {
  readonly read: (path: JsonPath) => Promise<FileText | null>; // null when there's no file
  readonly append: (path: JsonPath, text: FileText) => Promise<void>; // makes the file and its folders
  readonly writeWhole: (path: JsonPath, text: FileText) => Promise<void>;
  readonly cutTo: (path: JsonPath, length: number) => Promise<void>; // bytes kept
  readonly remove: (path: JsonPath) => Promise<void>;
  readonly list: (folder: JsonPath) => Promise<readonly JsonPath[]>; // every file under it, deep
  readonly sync: (path: JsonPath) => Promise<void>; // the file, then the folder it's in
}

// json/lockHeld.ts
export interface LockPort {
  readonly tryTake: (folder: StoreFolder) => Promise<(() => Promise<void>) | null>; // its release, or null when held
}
export interface Clock {
  readonly now: () => number;
  readonly sleep: (ms: number) => Promise<void>;
}
export interface LockHold { readonly folder: StoreFolder } // made by holdLock alone (a class with a private field)
export const holdLock: <R>(
  port: LockPort, clock: Clock, folder: StoreFolder, body: (hold: LockHold) => Promise<R>, waitMs?: number,
) => Promise<R>; // throws StoreLocked past waitMs; the hold passed down, never counted (chosen 2)

// json/logs.ts
export type LogPath = Branded<string, "LogPath">; // from the root's store/: "slices/slice-003a3/slice.log.jsonl"
export const logOf: (row: StoredOf<DalboFacts, FactType<DalboFacts>>) => LogPath;
//   a sliceId: slices/<parentOf if a purpose, else itself>/slice.log.jsonl; agentAdded: agents/agents.log.jsonl;
//   run…: runs/<day>; candidate…: candidates/<day>; every other: days/<day> (Design 2); day = atTime's first ten
export const lineOf: (row: StoredOf<DalboFacts, FactType<DalboFacts>>) => FileText; // RFC 8785's order, "\n" last
export interface LogRead {
  readonly rows: readonly { readonly line: number; readonly row: unknown }[]; // each parsed as JSON, its number kept
  readonly torn: { readonly keep: number; readonly dropped: number } | null; // bytes to its last newline, and after
  readonly bad: { readonly line: number; readonly why: string } | null; // a line not last and not JSON (Design 3)
}
export const readLog: (text: FileText) => LogRead;

// json/journal.ts
export interface Replay {
  readonly cuts: readonly { readonly log: LogPath; readonly to: number }[];
  readonly appends: readonly { readonly log: LogPath; readonly lines: FileText }[];
  readonly whole: boolean; // false: the journal's torn, nothing of it kept
}
export const replayOf: (journal: FileText, logs: ReadonlyMap<LogPath, LogRead>) => Replay;

// json/jsonStore.ts
export interface JsonPlace {
  readonly root: JsonRoot; // the system of record's folder; store/ and the pages under it
  readonly lockFolder: StoreFolder; // the store folder, whose dalbo-store.lock is taken
}
export const openJsonStore: <S extends FactSchemas<S>>(
  schemas: S,
  place: JsonPlace,
  ports: { readonly ops: FileOps; readonly lock: LockPort; readonly clock: Clock; readonly said: (message: Message) => void },
  author: Agent,
  held: LockHold | null, // given: its writes use it and never take the lock (chosen 2)
  lists?: RepoLists,
) => Promise<JsonStore<S>>; // replays a journal under the lock as it opens; batches "all-or-none"
export interface JsonStore<S extends FactSchemas<S>> extends FactStore<S> {
  readonly writeHeld: (facts: readonly FactOf<S>[], hold: LockHold) => Promise<JsonWritten>; // for the trio
  readonly keepHeld: (rows: readonly KeptOf<S>[], hold: LockHold) => Promise<JsonWritten>;
}
export interface JsonWritten extends Written {
  readonly undo: () => Promise<void>; // cut each log back and drop the journal, under the same hold (chosen 1)
}

// json/pages.ts
export const slicePage: (slice: SliceId, rows: readonly SliceRow[]) => FileText;
export const slicesPage: (rows: readonly SliceRow[]) => FileText;
export const pagesTouched: (rows: readonly SliceRow[]) => readonly PagePath[]; // each slice's, and slices.md if any
export const rewritePages: (ops: FileOps, root: JsonRoot, touched: readonly PagePath[], all: () => Promise<readonly SliceRow[]>) => Promise<readonly PagePath[]>; // those it couldn't write

// layout/config.ts (Design 11, cl-rv1's pass)
export const withStoreAdded: (config: StoreConfig, entry: StoreEntry) => StoreConfig; // zod-checked; its id into parity's list

// facts/devParityStore.ts
export interface ParityParts<S extends FactSchemas<S>> {
  readonly sqlite: SqliteStore<S>;
  readonly own: FactStore<S>;
  readonly others: readonly FactStore<S>[];
  readonly json: FactStore<S> | null;
}
export const gapsIn: (lists: { readonly sqlite: readonly Row[]; readonly evolu: readonly Row[]; readonly json: readonly Row[] | null }) => readonly ParityGap[];
```

Every port is in the context or built from it: `ops` and `lock` by `factsOver`, Node's; `clock` from `ctx.now` and a
`sleep` beside it; `said` as `(message) => ctx.printError(ctx.sayError(message))`, since `sayError` words a
message and doesn't print it (cl-vk7's 4). In the tests: `memoryFileOps`, a lock in memory, and a stepped clock
whose `sleep` moves `now`.

## The parts, in order

Each part is a commit, compiles, and has its unit tests at 100% coverage.

1. **The ports, and the clock under test.** `FileOps` with Node's implementation and the one in memory. `LockPort`
   and `holdLock`, `facts/layout/lock.ts` rebuilt on them and its callers unchanged. Unit tests:
   - `STORE_LOCKED` past the wait, by a stepped clock (Design 11);
   - a take without the hold, while this process holds the lock, waiting and refused like any other (chosen 2);
   - a `LockHold` made only by `holdLock`.
   - `memoryFileOps` stopping after each operation.

   Also `TEST_DALBO_NOW` in `adapters/node.ts`: under `TEST_DALBO_STORE_DIR` alone, `now` is its value, refused
   when it doesn't parse as a time. Nothing a command does changes.

2. **The pure cores:** `logOf`, `lineOf`, `readLog`, `replayOf`. A table test for every kind's log, and a
   property test: a row's line read back gives the row, under the same id. Also every replay:
   - a whole journal, its rows appended where missing by id;
   - a torn journal, nothing of it kept;
   - a log's torn last line, cut before any append (Design 3);
   - **a bad line that isn't the last** (not JSON), named by its number in `bad`, never dropped (Design 3, `7bf8478`,
     cl-rv1's 6).
3. **The JSON store.** `openJsonStore`'s write and keep:
   - checked as SQLite's, by `checkFacts` and `checkKept`;
   - ids worked out by `factId.ts`;
   - under the lock, or the hold it was given (chosen 2): a journal replayed, held ids left, each log's length
     noted, the journal written whole and synced, each line appended and synced, the journal removed and its
     folder synced;
   - a failure at any step undone before the lock goes: the logs cut back to their noted lengths, the journal
     removed (chosen 1). `writeHeld` and `keepHeld` give the trio the same undo after they've succeeded.

   `list` reads every log under `store/` but the journal and `pages-stale.jsonl`, says a torn line once a read in
   Design 3's words, and
   parses each row by its kind's schema. **A line that isn't the last and isn't a valid fact,** not JSON (`readLog`'s
   `bad`) or refused by its kind's schema, is never dropped and never repaired. Every command reading the store is
   refused `STORE_UNREADABLE`, naming the log from the root, the line's number and why, and saying what to do: put
   the line back from git (`git log -p` on the log), or move `store/` aside and fill it with `facts copy` (Design 3,
   `7bf8478`). A list that finds a journal takes the lock and replays, waiting as a writer does. `exclusive` holds
   the lock around `body`, or runs it under the hold it was given.

   Unit tests:
   - The contract suite (`tests/helpers/factStoreContract.ts`) over it, on `memoryFileOps`, `batches`
     `all-or-none` (Done when 1).
   - Every kind written and listed back, each line valid by slice-003a2a's JSON Schema file for its kind (Done
     when 2).
   - The property of Design 11: for each operation of a write, stopped there and reopened, all of the command's
     facts or none (Done when 3). **And the replay's own:** for each operation of a replay, stopped there, all or none
     after the next open (Design 3; the reconciliation's G1).
   - A write failing at each step, with nothing stopped: the logs as before it and no journal after, before the lock
     goes (chosen 1). Its undo failing too: the next open replays it, and the refusal's words say so.
   - `STORE_UNREADABLE` for a bad line mid-log, and for a valid JSON line its kind's schema refuses, with the log, the
     line and the advice.

4. **The config and the judging.**
   - The `json` entry. The refinements: a `parity` entry names two or three stores, one of each type, and a
     store set has one store at least.
   - `withStoreAdded`. The JSON Schema file regenerated.
   - `StoreSeen.json` and `judgeOne` for it, missing when `<root>/store/` isn't there.
   - `STORE_KINDS` with `json`. `storeKindOf` replaced by the entry's type, so `DALBO_STORE` names an id, refused
     naming those there are; `storeRefusalsHeld.test.ts`'s expected fail taken off (Done when 10).
   - `factsOver.open` opening `json` from its entry, its root the entry's, under test too (chosen 8).
5. **The trio.** `devParityStore` over two or three in chosen 1's order; `gapsIn` naming each gap's store;
   `StoreWriteError` and `heldBy` widened; `parityOver` opening the JSON store when the judged `jsonRoot` isn't
   null (chosen 9). **slice-013a's types over the trio** (cl-vk7's 3): `HeldStore` gains `json`; `Judging.holds`
   lists it when the config has a `json` entry; `joinedIn`'s `into` is the parity entry's stores, the JSON store
   among them, or `["json"]` alone. So a pending row's `missing` names the JSON store, and the trio's write carries
   the run's rows into all three, in the same write and under the same undo (chosen 1). Unit tests:
   - every refusal at every store, what's held after, and what's said: nothing anywhere for each refusal, `[json]`
     for a failed undo, `[json, evolu]` for SQLite's COMMIT (chosen 1);
   - the lock taken before SQLite's write opens (chosen 1, cl-rv1's 3);
   - a list with a fact missing from each store in turn;
   - a pending row missing from the JSON store named so, and carried into it by the trio's next write;
   - the pair's tests unchanged and passing (Done when 4).
6. **`facts copy` over the trio.** SQLite and the JSON store each take every signed fact another store holds, as
   its author; the author's Evolu takes theirs; another author's Evolu gap is left for them, as today. A JSON store
   listed and missing (`<root>/store/` not there) is filled under the lock, whole by its journal: one `keep`. A
   scenario of Design 6's words, by `withStoreAdded` (Done when 5).
7. **`init`.** `json` offered first, then `sqlite`, `evolu`, `parity` and `trio` (chosen 3). `--root` taken, asked
   by `Ask.text` in a terminal, `ROOT_REQUIRED` elsewhere without it (Done when 6). `<root>/store/` made.
8. **The pages.** `slicePage`, `slicesPage`, `pagesTouched`, `rewritePages`:
   - rewritten after a write's facts, under the same lock, the stale ones first;
   - a page that can't be written said and named in `pages-stale.jsonl`, the facts kept;
   - the golden pages in `tests/unit/json/pages/`, which `pnpm check`'s format step covers;
   - a test that each page written equals its golden one (Done when 7).
9. **`slice start`'s path.** `planDraftedIn` from `Code.repoRoot`, or the file's name alone when it's outside the
   repo; the template's the same (Done when 8).
10. **The feature set, the docs, the timings, formats.md.**
    - `features-json`'s project, beside the three; the parity set's stores three, by its config.
    - cl-rv1's scenarios passing in each set (Done when 9).
    - The docs (Words, in docs) and formats.md (Done when 11).
    - The timings measured (Done when 12).

**After the land, not a part:** this repo's JSON store, added by devalbo at or after slice-003's next landing on
`main` (Design 6):

1. cl-rv1 rehearses it on a copy of the shared store.
2. devalbo follows the edit's words (Words, in docs): the entry and `parity`'s list in `dalbo-store.json`, root the
   records worktree's `docs/dalbo/system-of-record/`.
3. devalbo runs `facts copy`, and `slices` reads the trio current.
4. `store/journal.jsonl` and `store/pages-stale.jsonl` go into `records`' `.gitignore`, and the first checkpoint
   after commits `store/` and the pages. That's devalbo's, by cl-ops1's block, with no dalbo command running
   (Design 1).

## Words, in docs

In the same commit as the part that makes them true:

- **`docs/guide/commands.md` on `records`** (cl-vk7's):
  - `init`: `--store json` and `trio`, `--root`, `ROOT_REQUIRED` (part 7).
  - `facts copy`: over two or three, and filling a JSON store (part 6).
  - **Every write's row** (`slice add`, `slice set`, `slice assign`, `slice start`, `facts import`): refused
    `STORE_LOCKED` on a trio, where it couldn't be before; and `STORE_UNREADABLE` (part 3, cl-rv1's 5).
  - **`slices`, and every read:** a gap naming the JSON store among `STORE_PARITY`'s words (part 5), and
    `STORE_UNREADABLE` (part 3).
  - `DALBO_STORE`: an id the config gives (part 4).
  - `slice start`: the plan's path from the repo's root (part 9).
- **`docs/guide/concepts.md`, the stores** (cl-vk7's): the JSON store, its logs and journal, the trio, its pages
  rendered and never edited (parts 3, 5, 8).
- **The data pages:** no row is added or changed; the logs each row goes to, in the data pages' index (part 2).
- **`docs/guide/processes/records.md`, Checkpoints** (cl-ops1's, given the words by cl-vk7): `store/` and the pages
  are committed with no dalbo command running; the journal is never committed (the land's steps).
- **formats.md,** `slices/slice-002/formats.md` on `records` (cl-albo1's): Design 9's amendments, the day's log
  (Asked, 1) and the decisions log (Asked, 2) (part 10).
- **The edit to add a store, as words to follow** (Design 6), in the package's README under the stores, and the
  stores' table there with the JSON store (cl-vk7's, part 6).
- **AGENTS.md's** "No database file in git" and dalbo-work's stores line: the JSON store's logs are files, and
  kept in git on `records` (cl-vk7's, part 10).
- **The features:** cl-rv1's.

## Before handoff

- **Searched for what it changes:**
  - every test and fixture that names `parity`, `MissingFrom`, `heldBy`, `storeKindOf`, `STORE_KINDS` or
    `planDraftedIn`;
  - every scenario that counts the stores ("the stores hold N");
  - `tests/fixtures/` left alone, as AGENTS.md has it.
- **Merged in:** `slice-003a-format-release` and `main`, then `pnpm check --quick`, then whole.
- **The handoff's risk: high.** It changes every write path (the trio's order, the lock on every write) and what a
  `parity` entry may name. It asks cl-rv1 for the whole review: every refusal of the trio's write, and the stopped
  write's property.
