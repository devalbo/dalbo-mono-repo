# slice-062e: no ordinary command, page, message or setting knows which store it has

Branch `slice-062e-no-store-known`. Decided by devalbo.

Affects: `packages/store-interface`; `packages/store-sqlite`, `packages/store-evolu`, `packages/store-json`: each says what a failed write was; `packages/dalbo`: `src/commands/signed`, `src/recording`, `src/pages`, `src/sliks`, `src/workspace`, `src/facts/parity`, `src/adapters`; `packages/limits`' part rules

**State: the first draft, by cl-albo1, 2026-12-29, read against `main` at `a3ebef87`, for the four to read and then devalbo.** slice-062e, `cIUIy2C3`, a subslice of slice-062. What done means is agreed (devalbo, 2026-12-29T13:36:55.886Z). Built after slice-062d and slice-070a, and before slice-062f, which does the same for the commands that make, bring up and copy stores.

## Why this slice

A command is meant to run the same on one store, any two or all three. Most do. But where a write fails, where pages are kept, and where a waiting run's row has got to, the code still asks "is it SQLite?" or "is it all of them?". slice-049 takes `dalbo` apart next, and each part moved out would take those questions with it.

## Interview

- devalbo, 2026-12-29T13:23:09.636Z, to cl-ops1: "non-store code should not be aware if they're talking to the single store or 3 store or any combination of pairs store".
- The same day: "where are we on the combined store implementing the store interface soo all calls into a store don't distinguish a store type".
- The same day: "yes, business/app logic should ask for store features (which is a bit of a smell, but i can't see a way around it for pages for now) if it needs them".

## Goal

What a command needs to know of its store, it asks the store; and a check fails where one asks which store it is.

## Done when

- [ ] **No ordinary command, page, message or setting asks which store it has, or how many:** the same code runs on one, on any two and on all three.
- [ ] **What it needs, it asks of any store,** as "do you keep pages, and where?", and a store that doesn't says so.
- [ ] **A check fails anywhere that asks.** Till slice-062f, it lets by the commands that make, upgrade and copy stores, by name, and nothing else.
- [ ] **What people see is the same as before.** A refusal, a trouble report and a write's own line still name the stores, in words the store gives.

## Design and contracts

Contract: [storeSays.contract.ts](storeSays.contract.ts).

### The subslices

This is one. A builder, and a reviewer who isn't the builder. The check's tests (6) are written by somebody other than its builder.

### The design

1. **An opened store says how far a write goes: `writesTo`.** The stores' names, which of the workspace's others it doesn't reach, and whether pages are kept. `intoOf`, which asks whether the store is `parity`, goes, and so do `kind` and `holds` from `Writer`, but for what slice-062f's commands still take. `sliks tx` asks `pages` in place of looking for the JSON store among the names.
2. **A write that failed is put to the store: `writeFailed(thrown, me)`.** It gives which store refused, where, what each has, and what's to be done. **Asked of the store, and not carried by the error,** since much of what's thrown is SQLite's, Evolu's or the computer's own, and would have to be wrapped at each throw.
   - Each store answers for itself: what `writeWhere` in `signed/faultWhere.ts` has for it moves to its package.
   - The stores together ask whichever refused, and add what the others have, which `leftBy` works out now.
   - `signed/` keeps what isn't a store's: how many rows of which kind, the row refused, and the command to type. **The store gives the reason, and the command its own words,** so no store knows a command's name.
3. **A gap says who can copy it over: `copiedBy`.** Anybody, or the fact's author alone, as Evolu's is. `copierOf` asks that, and no longer whether it's missing from Evolu.
4. **Two errors say which store they're of:** `StoreUnwritableError`, and a SQLite list that differs. They're SQLite's alone today, and `lockedWords.ts` and `setAside.ts` say so for them.
5. **Where the workspace's records are is one question, `recordsFolderOf`,** in `facts/layout`, answered from the store's config: a folder, or none. Settings, message boxes and the checkpoint ask it. It's the JSON store's root today, and only that function knows so. **The store that keeps pages is opened by one port, `openPages`,** or there's none; it opens that store alone, as now, so another store's damage stops no page. `pages render`'s refusal keeps its words.
6. **The check, `store-named`, is a rule of `part-rules`.** Outside the folders its table lets by, these fail, each with its line: a store's name as a value (`"sqlite"`, `"evolu"`, `"parity"`, `"jsonl-fs"`, `JSONL_FS`), and a call to `openJson`, `openSqlite` or `openEvolu`. **A name within a sentence passes.** A kind of problem is named `sqlite` too, SQLite's own error number, and is in reports already: `recording/trouble/problems.ts` puts words to it, and that moves to `store-interface`, beside the kinds of problem, so the rule needs no exception. The table's rows, each with why:

   | Let by                                                               | Till       | Why                                                                                   |
   | -------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------- |
   | `src/adapters`, `src/facts`                                          | slice-062f | they open the stores, and hold the stores together, which slice-062f makes a package  |
   | `src/commands/store`, `src/commands/copying`                         | slice-062f | they make, bring up and copy stores; and every command opens its store by `judged.ts` |
   | `src/cli/initCli.ts`, `src/cli/factsCli.ts`, `src/cli/migrateCli.ts` | slice-062f | they say what those did                                                               |

   `builtKindOf`, in `commands/storeChoice.ts`, is `facts import`'s alone, and moves to `commands/store`.

7. **A waiting run's row waits till a write lacks no store.** Its line keeps the field it has, the stores still to reach, so an older dalbo and a newer one read each other's files. But what goes in it is the write's own `lacks`, and nothing works it out by taking one list from another. A row that has reached some is written again whole: its id is the same, so where it is already it adds nothing. **It's scrubbed only while it has reached none,** as now, since scrubbing it later would give it another id, and it would be there twice.

**Not here:** what makes, brings up and copies stores, and `judged.ts` and `refusals.ts` in `commands/store/`, through which every command opens its store. They ask for names in 13 lines, and opening is what slice-062f changes.

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** `writesTo` and `writeFailed` on every opened store; `openPages`; `recordsFolderOf`; the rule and its table. **Reworks:** the eight files of `signed/`, `signing.ts`, `render.ts` and `txCli.ts` that name a store; `problems.ts`' words, moved; what's written in the pending file, its form as it was. **Takes out:** `intoOf`, `writeWhere`, `leftBy`, `storesRefusing`, and the two questions of `Writer`.
- **No row, no migration, no word on the screen.** 68 scenarios have one of a store's refusal codes in them, and 148 name a store or a code: none is changed.
- **Crosses:** slice-070a, in `packages/store-json`, after it. slice-062d, whose scenarios ask the same interface: after it, and `writeFailed` is asked in its `trouble-names-the-store`.
- **Gives slice-062f:** the table of 6, to be emptied; and the stores together answering as one store does.
- **The guide's pages, and their words:** `docs/guide/style-guide.md`: "Outside the stores, no code asks which store it has: what it needs, it asks the store (`writesTo`, `writeFailed`), and `store-named` holds that." `docs/guide/stores.md`: "A store's name is printed, and never compared." `packages/store-interface`'s README: the two, and what each has to answer. AGENTS.md, of `part-rules`: "nor names a store as a value, but where its table lets it, till slice-062f".

## Implementation steps

1. The contract in `store-interface`; each store's `writesTo` and `writeFailed`, with unit tests; then the stores together's.
2. `signed/` asks them; `intoOf` and the rest go.
3. Pages, the records folder, the two errors, the gap's `copiedBy`.
4. The pending file.
5. The rule last, its tests written first by somebody else; then the docs.

## Validation

- **Nothing printed changes:** the scenarios as they are, on every set of stores, `check:all`'s, since a refusal's words differ by set. No `.feature` file is in the change.
- **`writeFailed`, for each store and each set,** by a table of what's thrown: a commit that failed after the others stored; an undo that failed; an Evolu secret gone; a log's bad line; a folder closed to it. What it gives is what `refusedFault` gives on `main` today: **the two are run beside each other in a throwaway copy, and the hand-off says how many cases and that none differed.**
- **The pending file:** a row that reached some stores is written again, and is there once, by its id, in each; one in no store is scrubbed as it's taken, and one in some isn't. An older file is read; and `main`'s dalbo reads a newer one. **Two of one author's writes at once,** with a row waiting: it's there once, and none is lost. Stopped between the write and the settling: the same.
- **The rule, each way:** a name as a value; `JSONL_FS`; a port that opens one; a name in a sentence, let by; a folder in the table, let by; and a row of the table that lets by a folder with nothing in it fails, so slice-062f can't leave one behind.
- **Before the hand-off, by name:** every static check; `quick`; `pnpm dead-code`; `coverage` in each of the six packages; `property`, `integration` in `dalbo`, `store-tests` and `limits`; `check:all`'s scenarios.

## Timings

`dalbo slices` and `sliks tx`, before and after, the middle of seven: neither is slower.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-29:** split from slice-062f by devalbo; what done means agreed; [the notes](for-the-design.md) and their counts; this draft and its contract.
- **Next:** read by cl-rp1, cl-rv1, cl-vk7 and cl-ops1, then devalbo's approval.
