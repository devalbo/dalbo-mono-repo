# slice-031a's contract

Beside [its plan](031a-sounder.plan-draft.md), and as code: [the shared test's storage](031a-sounder.storage.contract.ts), at `packages/dalbo/tests/helpers/shared-store/sharedStore.contract.ts`, and [expected failures](031a-sounder.expected-failures.contract.ts), at `packages/vitest-preset/src/expectedFailures.contract.ts`. Both typecheck and lint on slice-033's build at `9bba6d60` with slice-033a's stubs, whose `sentence` they use. **Draft 2026-12-22,** changed after cl-vk7's, cl-rp1's and cl-rv1's reviews (msgs 297, 231, 332).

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
- **The other dalbo is a process of its own.** SQLite's wait stops the process that waits, so two stores in one process wait on each other for ever. The store that holds is the test's; the one that waits is the other.
- **No case waits a set time for something not to happen** ([principle 14](../../../../guide/software-principles.md#async-apart-from-logic)). That another waits is shown by its being refused past a short wait. Each wait has a bound: the lock's, or the test's.
- **500 facts about one slice, not 500 slices:** the JSON store gives each slice files of its own.

- **The refused write in one body** is refused by the store's own fault (`refusing`), not by its schema, or a store that undid the whole body would still pass. **SQLite alone has its trigger, planted before the body,** which refuses that type and no other; planted within it, it meets the body's own lock. **Every other set has its folders read only, put on and lifted within the body,** since before it they'd refuse the first write too. Tried on all seven by cl-rp1 (msg 234, finding 11).
- **`batches`:** one store alone, `all-or-none`; more than one, `completable`.
- **Folders of their own,** `tests/helpers/shared-store/` and `tests/unit/facts/shared-store/`, since the two above them are at their approved sizes.

## `store.ts`'s words, and no new member

What a body that throws leaves is held by the test and said in `exclusive`'s words: SQLite undoes it, the JSON store and Evolu keep it, and with SQLite beside another they may differ till copied. **Not a member of `FactStore`** (cl-rp1's 4): nothing in `src/` would read it. **`differs` is a known fault,** backlog item 206, not a promise.

**Put right in the same build,** three sentences slice-033 made untrue: "none waits for another's write to end", since parity's list does; "Evolu can't lock across authors, so there it only runs `body`", since it takes the folder's lock; "one contract suite holds all three".

## An expected failure

| It fails, and                                  | The run                        |
| ---------------------------------------------- | ------------------------------ |
| one key, in the file, its words in every error | passes                         |
| no key                                         | fails: `no key`                |
| two keys                                       | fails: `more than one key`     |
| a key not in the file                          | fails: `a key not in the file` |
| an error without them                          | fails: `another failure`       |

- **A key nothing names fails `pnpm check`,** by `unusedKeys`, a check of its own over the features and tests: one test file can't see the others, so the setup file can't tell.
- **The words are looked for in what was wrong, and nowhere else:** what was expected and what came. Not in a step's own text, nor in the command as run, nor in the output a failed step shows beside it (below). **Where the exit is what was wrong, that command's stderr is part of it,** since it says why.
- **A command that printed the words, then a later `Then` that fails for another reason: `another failure`** (cl-rp1/263#2). A case of its own, seen refused.
- **Every error has to have the words,** or a second, new failure hides behind the first.
- **How keys are read** is `KeysInName` and `KeysInTags`, given every one there is: `(fails with one) (fails with two)` is two.
- **The file refuses** a key there twice, and words under 8 characters, as `Error` is.
- **No key for a check that waits on its build:** those carry no mark (devalbo, 2026-12-21: "i don't know that it makes sense to mark tests to fail until merged"; building.md).
- **A test expected to fail that passes** fails, as Vitest has it now.

## What a failed step shows

Added 2026-12-22 (ask 47, item 219), after the reviews. Whatever a step expected of a dalbo command, its failure gives four things, each whole: the command as run, its exit, its stdout, its stderr. An author's secret in them is hidden, as dalbo's own output has it. Its layout is the builder's, but the four are kept apart from what was wrong, so an expected failure's words aren't found in them.

## A check that reruns when it should

Added 2026-12-22 (ask 34, item 210), after the reviews.

- **Every task that reads code names `{ project: "^", group: "sources" }` among its inputs:** `typecheck`, `lint`, `coverage`, `property`, `integration`, `seams`, `scenarios`. **Each names `/packages/*/package.json` too,** as `lint` does now: a change to a dependency's `exports` otherwise reruns no types or tests (cl-rp1/241#7).
- **Each kind of test names `/expected-failures.json` too:** a reason changed there otherwise leaves a pass in the cache.
- **A test reads the task files,** and fails on a task that names its own `@group(sources)` and not those two, so a new task can't forget it.
- **Seen by hand, once a task, and written in the hand-off:** nothing changed, cached; an export added to `packages/brands`, run again.
- **It reaches a direct dependency, a development one too.** It isn't followed through a second (cl-rp1 tried it), so a package names each one it uses.
- **`pnpm check` after a change to `packages/brands` will take longer than it does now.** That's the time it was wrongly saving.

## The seams

| Given           | To                                                        | Its fake                                |
| --------------- | --------------------------------------------------------- | --------------------------------------- |
| `FreshStorage`  | the shared test                                           | none: it's how each real store is given |
| `LockWait`      | `open`, `other`                                           | 60 ms where a refusal is wanted         |
| the file's text | `judgedFailure`, `unusedKeys`, `keysInName`, `keysInTags` | all pure, given data                    |

## The stubs

`judgedFailure`, `unusedKeys`, `keysInName`, `keysInTags` and each `FreshStorage`, by `notBuilt`; no new step sentence. Written when the slice starts, on the code as slice-033 leaves it.
