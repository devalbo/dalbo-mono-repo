# slice-031a's contract

Beside [its plan](031a-sounder.plan-draft.md), and as code: [the shared test's storage](031a-sounder.storage.contract.ts), at `packages/dalbo/tests/helpers/shared-store/sharedStore.contract.ts`, which typechecks and lints on slice-033's final code. **Draft 2026-12-22,** changed after cl-vk7's, cl-rp1's and cl-rv1's reviews (msgs 297, 231, 332).

## What a store promises, and the case that holds it

Each on every store in `SharedStore`, all but `memory` as a command opens them: `Facts.look`, judged, then `Facts.open`. "New" ones were tried first ([checks/shared-cases](checks/shared-cases)).

| The promise                                                           | Its case                                                                                                                                       |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Every field kept; kinds apart; a fact once; kept after a close        | there now                                                                                                                                      |
| Rows kept by their id; a refused write keeps nothing                  | there now, and the open store is used again after the refusal, not only a new one                                                              |
| `write` refuses a fact off its schema, or a word off the repo's lists | new: each, and nothing kept after. Today `keep` alone is held to it                                                                            |
| `keep` holds others off, as `write` does                              | new: another dalbo keeps a row while the body runs, waiting 60 ms: `StoreLocked`, nothing kept                                                 |
| A write is whole whatever its body does after                         | new: in one body a write, a write refused, a write: the first and the last are there                                                           |
| `exclusive` holds others off                                          | new: another dalbo writes while the body runs, waiting 60 ms: `StoreLocked`, nothing of it kept                                                |
| Who waits goes in after                                               | new: the same, waiting as dalbo does: the body lists 0, then it ends, then the other has written                                               |
| A list is what's there now                                            | new: another dalbo writes twice, by the same author, then by another, a list after each                                                        |
| An author who comes later is seen                                     | new: a list, then another author's dalbo opened for the first time, then a list                                                                |
| A read during a write is before it or after it, never half            | new, where `THROWN_BODY` isn't `differs`: the other's read ends while the body is still running, 0 or 1                                        |
| Where the stores differ partway, a read waits for the write           | new, the three that are `differs`: given 60 ms, `StoreLocked` inside the body; given dalbo's wait, begun inside, 1 after it                    |
| A look before the open leaves nothing open                            | new: the other dalbo opens, writes and stays open, its `-wal` not empty, or the fault doesn't show; the test looks, opens, writes, and lists 2 |
| A big write is whole                                                  | new: 500 facts about one slice, in one write                                                                                                   |
| A body that throws after its write leaves what `THROWN_BODY` says     | new: `THROWN_BODY`                                                                                                                             |

- **A read that waits is right to.** SQLite has committed nothing while another store has, and a list can't tell a write partway from a real gap, so it waits its turn for the lock, as slice-033 has it.
- **"Who waits goes in after" doesn't show the lock by itself:** the other may have been slow to begin. The case before it, `StoreLocked`, does.
- **The other dalbo ends when the test does, however that is:** `await using` for a case that fails, and by itself, on `disconnect`, when the test's own process is killed (cl-vk7/318#1, after 14 were found left from the trials). Seen once by hand: a run stopped partway, and nothing left.
- **The other dalbo is a process of its own.** SQLite's wait stops the process that waits, so two stores in one process wait on each other for ever. The store that holds is the test's; the one that waits is the other.
- **No case waits a set time for something not to happen** ([principle 14](../../../../guide/software-principles.md#async-apart-from-logic)). That another waits is shown by its being refused past a short wait. Each wait has a bound: the lock's, or the test's.
- **500 facts about one slice, not 500 slices:** the JSON store gives each slice files of its own.

- **The refused write in one body** is refused by the store's own fault (`refusing`), not by its schema, or a store that undid the whole body would still pass. **SQLite alone has its trigger, planted before the body,** which refuses that type and no other; planted within it, it meets the body's own lock. **Every other set has its folders read only, put on and lifted within the body,** since before it they'd refuse the first write too. Tried on all seven by cl-rp1 (msg 234, finding 11).
- **`batches`:** one store alone, `all-or-none`; more than one, `completable`.
- **Folders of their own,** `tests/helpers/shared-store/` and `tests/unit/facts/shared-store/`, since the two above them are at their approved sizes.

## `store.ts`'s words, and no new member

What a body that throws leaves is held by the test and said in `exclusive`'s words: SQLite undoes it, the JSON store and Evolu keep it, and with SQLite beside another they may differ till copied. **Not a member of `FactStore`** (cl-rp1's 4): nothing in `src/` would read it. **`differs` is a known fault,** backlog item 206, not a promise.

**Put right in the same build,** three sentences slice-033 made untrue: "none waits for another's write to end", since parity's list does; "Evolu can't lock across authors, so there it only runs `body`", since it takes the folder's lock; "one contract suite holds all three".

## A SQLite file that can't be written

Item 54, mended here 2026-12-23 (ask 52). **Before SQLite opens the store's file, dalbo asks whether it can be written, its `-shm` and `-wal` too.** If one can't, SQLite isn't started, and nothing is left behind. Built in scratch by cl-rp1 (msg 270), whose six findings are in.

- **For a read too:** SQLite writes beside a file even to read it. Tried: a read of a read-only file worked, and the next write failed for good.
- **An error of its own, let through by the first look.** `readMigrations` takes an error it doesn't know for a file that isn't a database, and `slices` then said `STORE_UNREADABLE`, to move a good store aside. It lets this one through as it does `StoreLocked`, and one place refuses it for every command.
- **Asked of the store's own file, the backup's copy of it among them, and not of `dalbo-store.lock`:** with that read-only, a read and a write both work today, and must go on working.
- **One question a file, "can it be written?", and "it isn't there" is a yes.** Never "is it there?" first: SQLite deletes both as the last command closes, and a file gone between the two would refuse a command for nothing.
- **The folder is asked too, when there's no `-shm`,** since SQLite has to make one: a folder that can't be written crashes with Node's stack today. The refusal names the folder.
- **The refusal** exits 2, writes nothing to any store, names what can't be written, and says to make it writable and run the command again. Its code is `STORE_WRITE_FAILED`, for a read as well, and these words are in place of "they weren't written: run it again".
- **A leftover is refused in the same words:** a `-shm` left read-only by a dalbo from before this names that file.

| Case        | Given                                                | Then                                                                                   |
| ----------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------- |
| ALL-09b     | the file read-only, a write, SQLite and Evolu        | refused in the new words, and neither store has the fact                               |
| ALL-09c     | that, then made writable, and run again              | added to both; no longer `@fails`                                                      |
| ALL-09e     | the file read-only, `slices`                         | the same refusal, never "isn't a SQLite database"; no `-shm` or `-wal` beside it after |
| ALL-09f     | the file writable, its `-shm` read-only              | refused, naming the `-shm`; made writable, the command works                           |
| ALL-09g     | the file writable, its folder not, nothing beside it | refused, naming the folder                                                             |
| ALL-09h     | `dalbo-store.lock` read-only                         | a read and a write both work, as today                                                 |
| a unit test | a `-shm` gone as it's asked                          | not refused                                                                            |

The next letters, if any of these is taken. slice-031d's ALL-35 is the same on SQLite alone, and passes from the start.

## The repo's name, renamed

**`facts migrate` writes the name the repo has now into the store's config, whenever it brings a store up.** It's written from three places, `migrate.ts` twice and `rebuilding.ts`, all from `broughtUp`, so it's mended there: V38 holds one, and each of the other two gets a case. **A config whose repo is `null` stays so.** The id is what's checked, as today; no other words change. V38's own test, `repoName.test.ts`, is unmarked.

## No test expected to fail

**A check in `pnpm check` refuses a mark,** naming the test and its file.

- **For TypeScript, Vitest is asked, not the text:** each test it collects has `options.fails`. Tried by cl-rp1 on 5.1.2: true for `it.fails`, for the option, for one kept in a variable, for `it.concurrent.fails`, for one inherited from a `describe`, and for one skipped. The text has false finds, a plain object with `fails: true` among them. No test is run for it.
- **For a feature, its tag lines alone:** `@fails` and what begins `@fails-`, and `@expect:`. The same words in prose are fine.
- **A test for each,** planted, and one for each false find.
- **The marks there now go:** ALL-09c's and V38's with their mends; START-31b's `@fails-sqlite`, which stays `@e2e` and unrun. The features' README still explains `@fails` and ALL-09c: those lines go in the docs commit.

## What a failed step shows

Added 2026-12-22 (ask 47, item 219), after the reviews. Whatever a step expected of a dalbo command, its failure gives four things, each whole: the command as run, its exit, its stdout, its stderr. An author's secret in them is hidden, as dalbo's own output has it. Its layout is the builder's.

## A check that reruns when it should

Added 2026-12-22 (ask 34, item 210), after the reviews.

- **Every task that reads code names `{ project: "^", group: "sources" }` among its inputs:** `typecheck`, `lint`, `coverage`, `property`, `integration`, `seams`, `scenarios`. **Each names `/packages/*/package.json` too,** as `lint` does now: a change to a dependency's `exports` otherwise reruns no types or tests (cl-rp1/241#7).
- **A test reads the task files,** and fails on a task that names its own `@group(sources)` and not those two, so a new task can't forget it.
- **Seen by hand, once a task, and written in the hand-off:** nothing changed, cached; an export added to `packages/brands`, run again.
- **It reaches a direct dependency, a development one too.** It isn't followed through a second (cl-rp1 tried it), so a package names each one it uses.
- **`pnpm check` after a change to `packages/brands` will take longer than it does now.** That's the time it was wrongly saving.

## The seams

| Given          | To              | Its fake                                |
| -------------- | --------------- | --------------------------------------- |
| `FreshStorage` | the shared test | none: it's how each real store is given |
| `LockWait`     | `open`, `other` | 60 ms where a refusal is wanted         |

## The stubs

Each `FreshStorage`, by `notBuilt`; no new step sentence. Written when the slice starts, on the code as slice-033 leaves it.
