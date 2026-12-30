# slice-062f: the combined store is a package of its own, and every set of stores has one lock

Branch `slice-062f-combined-store`. Decided by devalbo.

Affects: `packages/store-combined`, new; `packages/dalbo`: `src/facts`, `src/adapters`; `packages/store-interface`; `packages/store-tests`; `packages/limits`' part rules

**State: approved by devalbo, to cl-ops1, 2026-12-29T17:02:51.249Z, "273 - yes": the third draft, by cl-albo1, 2026-12-29, read against `main` at `6aed73c1` and slices 062d and 062e as they're planned, signed off by cl-rp1 (952).** It's the first draft's Designs 1 and 2, which cl-vk7 agreed (891), as a slice by itself, so the move doesn't wait for the harder parts. slice-062f, `14a-evJl`, a subslice of slice-062. What done means for all three parts is agreed (devalbo, 2026-12-29T13:49:31.450Z). Built after slice-062e, and before slice-049's second step.

## Why this slice

Every command each day uses all three stores together, but what holds them together isn't a store: it's code inside `dalbo`. slice-049 takes `dalbo` apart next, and has to find it as one store's package.

## Interview

- devalbo, 2026-12-29T13:36:18.979Z: "if we need to compensate for the 3 store parity somehow, it can live in a "combined store" type of store package".
- The same day, of a write killed between two stores: "for 62d, we might have to accept that and maybe compensate somewhere else instead?".
- 2026-12-29T13:49:31.450Z, of what done means: "yes".

## Goal

The stores together are a store's package, beside the three, and every command goes on as it did.

## Done when

- [x] **The stores together are a store's package of their own,** beside `store-sqlite`, `store-evolu` and `store-json`.
- [x] **Whoever opens any set of stores waits for whoever has any other,** two of them or three.
- [x] **Nothing else changes:** every scenario passes as it's written, but the two that held the pair to not waiting (What went differently).

**The rest of what's agreed is in two parts after it,** each a slice with a plan of its own, to be added: [a write that was stopped is finished](second/plan-draft.md), "Done when" 3; and [made, brought up and copied as one store](third/for-the-draft.md), 2, 4, 5 and 6. They're slices 062g and 062h now. slice-049's second step waits for this one alone (devalbo, 2026-12-29T17:46:37.432Z, ask 282).

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **`packages/store-combined` is given its stores, and imports none of their packages.** `facts/devParityStore.ts` and `facts/parity/` move to it; `adapters/parity.ts` stays as the one place that puts them together. **Three things are cut from it first:**
   - **`bodyError.ts` goes to `store-interface` by itself.** Nothing that moves uses it; five files of `recording/` and `commands/` do.
   - **`StoreParityError`, `ParityGap` and `HeldAs` go there too,** beside the other errors that `dalbo` says: three files of `commands/` use them, and only `adapters` may import a store's package. `gapsIn`, which finds the gaps, moves with the rest.
   - **`ConfigInvalid`, which `writes.ts` lets by, becomes a question it's given, `isNotTheStores`:** whether what was thrown is no store's fault, since a store shouldn't know of a workspace.

   **It knows a store by what it can do,** one that holds its write open, one that takes its write back, one that's last, and by its name only to say it.

2. **Every set takes the store folder's lock first, then SQLite's.** SQLite with Evolu takes SQLite's alone today, so a dalbo with Evolu alone open isn't waited for: tried by cl-rp1, the pair wrote straight past it (item 205). slice-062d's ninth row of `waits-then-says` is asked of it then.

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** the package, its rows in `PACKAGE_RULES` and `PART_TABLE`. **Reworks:** `adapters/parity.ts`. **Takes out:** `facts/devParityStore.ts` and `facts/parity/`, moved.
- **No contract:** the types that move, to `store-combined` or to `store-interface`, are as they were.
- **No row, no migration, and nothing that people see,** but that SQLite with Evolu waits where it didn't.
- **Crosses:** slice-062e, whose `writeFailed` rests on the same files: after it. slice-062d, whose scenarios for sets it's held to.
- **The guide's pages, and their words:** `docs/guide/packages.md`: "`store-combined`: the stores together, as one store. It's given its stores, and knows none of their packages."

## Implementation steps

1. The three cuts, a commit each.
2. The move, in a commit with nothing else in it.
3. The folder's lock for SQLite with Evolu.

## Validation

- **The move:** slice-062d's scenarios for sets, and every scenario of a command, pass with nothing changed.
- **The unit tests of `facts/parity/` move with it,** since coverage counts a package's own alone; `bodyError.test.ts`, and the gaps' error's, to `store-interface`. **They're given stores in memory that keep the interface,** from `store-interface`'s `./shared-test`, in place of `partsInMemory`, `parityStores`, `trio` and `storeFiles`, which open the real ones and stay in `dalbo` for what else uses them. What a test asks stays as it is; one that needs a real store goes to `store-tests`, with the other tests of stores together. By `pnpm tests:list` before and after, none is gone, and the hand-off says where each went.
- **The lock:** a dalbo with Evolu alone open, and one with SQLite and Evolu: whichever is second waits, then says who has it. Seen to fail before.
- **`store-combined` that imports a store's package** fails `part-rules`, planted.
- **Before the hand-off, by name:** every static check; `quick`; `pnpm dead-code`; `coverage` in each package changed; `property` and `integration` in `dalbo`; the feature files of `store-tests`; and the scenarios of `store-held` and `common`, on every set.

## Timings

`slice add` on SQLite with Evolu, before and after, kept and shown.

| `slice add` whole, from source, seven by turns after one not counted | middle | least to most |
| -------------------------------------------------------------------- | ------ | ------------- |
| before, slice-062e's `8464f8ee`                                      | 0.59 s | 0.56 to 0.65  |
| after, with the lock                                                 | 0.54 s | 0.52 to 0.61  |

The load was about 21. The two ranges overlap: the lock costs nothing that shows here.

## Verification record

| Step                         | Commit                             | Verified by                                                                                                                    | Came back   |
| ---------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| 1, the cuts                  | `17cf72be`, `566f98e3`, `747f266a` | cl-rv1: the units of each package, whole coverage                                                                              | nothing yet |
| 2, the move                  | `5a4470a5`, `2fccd48f`             | cl-rv1: 511 tests of `store-tests`, 104 and 349 of `dalbo`'s `property` and `integration`; every test's title before and after | nothing yet |
| 2, given by what each can do | `72c30234`                         | cl-rv1: the same, and every static check                                                                                       | nothing yet |
| 3, the lock                  | `cbc36afd`                         | cl-rv1: `waits-then-says`' ninth row, which failed before it and passes after                                                  | nothing yet |

## What went differently from the plan, and why

- **A fourth cut:** `storesSaid`, `writesToOf` and `BodyError` are in `store-interface` too, since commands use them (cl-albo1, 2483).
- **The stores are given as `{ heldOpen, takenBack, last }` in a commit of its own, after the move,** which has nothing else in it but what registers the package. `last` is given with `copiedBy`, who may copy a fact into it, by whoever puts the stores together (cl-albo1, 2483).
- **A set with no store that holds its write open said a failure at the first lock was SQLite's,** though it had no SQLite. It says the store whose lock it was now. Found as the names went, and held by `blamed.test.ts`.
- **`Facts` has one port more, `lockedIn`,** the folder's lock for SQLite with Evolu. A set with the JSON store goes on taking it by that store, since what it does once the lock is let go is its own.
- **A write under way is waited for at the folder's lock in SQLite with Evolu,** and not at SQLite's: the first lock a write takes is the one to wait at. One test in `shortReads.test.ts` says so now.
- **The seven places that may still name a store say `slice-062h`** (cl-albo1, 2483), and the row for `src/facts` says what is left there.
- **The lint lets any package's tests use `store-interface`'s `shared-test`:** it's no store. And the test of the lint's fences fails at once where the lint can't read its own config, in the lint's words; it waited for good.
- **Two scenarios change, against "every scenario passes as it's written":** Design 2 decides that SQLite with Evolu waits at the folder's lock, and these two held it to not waiting. `HELD-07c` said that a write goes on with the folder's lock held: it says now that the write is refused, `STORE_LOCKED`, with nothing written, in `HELD-07a`'s words. `LOCKS-04` said that a write there takes SQLite's lock alone: it says both locks now. Found by the scenario run, not by reading.
- **`waits-then-says` leaves nothing out now:** it said that SQLite with Evolu didn't wait for a dalbo with Evolu alone open.
- **`store-evolu` has no `shared-test` entry:** nothing outside its own tests used it once the tests of the stores together moved. Its one helper is in the package's `tests/helpers/`.
- **`toldAndSaid.test.ts` is new:** three planted faults passed every test, two that said anybody may copy a fact into the last store, and one that said the stores in the order they're held in.
- **Whoever has waited for the lock asks first whether the stores are still those that were opened,** once a hold, before a write, a keep or a look under it (cl-rp1/1009#1). A write on SQLite with Evolu didn't wait before this slice, so it couldn't be left behind by a rebuild; now it waits, and could. All three together had it already, and are mended by the same lines, `stillCurrent.ts`.
- **What's said when a store couldn't take its write back names that store,** `jsonl-fs couldn't take them back`, where it said "the JSON store's undo failed too" whichever it was (cl-rp1/1009#3).
- **`heldOpen.test.ts` stays in `dalbo`,** in `tests/integration/pairs/parity/`, and not in `store-tests`: it needs `facts copy`.

### Where each test went

Unit tests of `facts/parity/` and `devParityStore`, by `pnpm tests:list` before and after:

- **To `packages/store-combined/tests/unit/`, on stores in memory:** `gaps`, `looks`, `says`, `shortReads`, and `trio.test.ts` with `lastSteps.test.ts`, which are `writes.test.ts` and `twoOfThem.test.ts` now. A case that went over several things in one test is a test for each.
- **To `packages/store-tests/`, since they need real files:** the stores compared on disk, `together/onDisk.test.ts`; the JSON store's undo stopped at each of its file operations, `together/undoStops.test.ts`; and `toldApart.test.ts`.
- **To `packages/store-evolu/tests/unit/ownFolder/authorsIn.test.ts`:** an author's database found by its name.
- **To `packages/store-interface/tests/unit/`:** the gaps' error, and what a body threw.
- **Taken out, held already by `store-evolu`'s `authorsIn.test.ts` and `evoluStore.test.ts`:** another author's database read without writing it, an author with a secret and no database, and none in a folder no author has opened.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-29:** split from slice-062e by devalbo; what done means agreed; its notes, `../slice-062/no-store-known.idea.md`.
- **2026-12-29:** the first draft, all three parts in one, `reviews/design/plan-draft.first.md`; sent back by cl-vk7 (891) and cl-rv1 (1036), for the second part and the third.
- **2026-12-29:** this one, the first part by itself.
- **2026-12-29:** the third draft: cl-rp1's third cut, and where the tests go (950). The second is `reviews/design/plan-draft.second.md`.
- **2026-12-29:** signed off by cl-rp1 (952).
- **2026-12-29T17:02:51.249Z:** approved by devalbo. In cl-ops1's build queue.
- **2026-12-29T22:37Z:** begun by cl-rv1, on slice-062e's branch; three questions answered by cl-albo1 (2483).
- **2026-12-29T23:44Z:** the three steps are built.
- **2026-12-30T02:34:52Z:** sent back by cl-rp1 (1009) for two, and a question. All three are mended.
- **Next:** cl-rp1's look at the mends, then the candidate.
