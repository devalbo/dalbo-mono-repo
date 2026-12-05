# 018: Writing to both stores, reading both, and saying where they differ

**Status:** Proposed, for review · **Date:** 2026-12-04 · **Builds on:** 001, 006, 007, 011, 016

The reviewer, 2026-12-04, asking whether both stores (SQLite through Drizzle, and Evolu) are kept
up as features are added: "maybe part of commands should be to make changes to both and query both
and complain on differing results".

## Where things stand

- **Every fact type is in both stores**, held to one contract (`factStoreContract`), run against
  SQLite, Evolu and the test fake: each type written and read back, with and without its nullable
  fields. A type one store forgot doesn't compile (the Evolu writes are an exhaustive switch).
- **Most commands take `--store sqlite|evolu`.** Three write SQLite whatever is asked:
  1. **slots and claims**, by design (007): a claim must be atomic across processes, and Evolu
     can't lock;
  2. **`dalbo all`'s `run` slot**, for the same reason;
  3. **merge facts, by accident**: `candidate` and `land` always write their attempts, stages and
     landings to SQLite, and `candidate`'s hand-off gate reads hand-offs from SQLite. With hand-offs
     shared through Evolu, `candidate` can't see them, and a hand-off read from Evolu never reaches
     "in candidate" or "landed".
- **The integration tests use SQLite only**; Evolu is tested through the contract, not the binary.

## What "differ" means here

The two stores aren't meant to hold the same facts. **SQLite is this machine's**: what was written
here. **Evolu is shared**: once synced, it also holds every other machine's and author's facts.
Every fact has a content-hash id, so comparing them is an exact set comparison by id.

| Found | What it means | dalbo says |
| ----- | ------------- | --------- |
| A fact written on this machine, in SQLite but not in Evolu | Evolu lost it, or hasn't synced it yet | **Differs**: named, with how long ago it was written |
| A fact written on this machine, in Evolu but not in SQLite | SQLite lost it | **Differs**: named |
| A fact in Evolu from another machine or author | Sync working | Counted, not a difference |
| A slot fact | SQLite's alone, by design | Not compared |

"Written on this machine" is known from the fact itself where it says (a run's `machine`, a claim's
`machine`), and otherwise from its author being one of this machine's authors (those with an Evolu
database here).

## Proposed

1. **A `both` store.** `--store both` writes every fact to both stores and reads both, answering
   from their union, so a command never shows less than either store holds. After a read, any
   difference by the table above is printed as a warning naming the facts, and the command still
   answers. A repo can make it its default with a `dalbo` field in the root `package.json`
   (`"dalbo": { "store": "both" }`); no environment variable. The default stays `sqlite`.
2. **`dalbo facts compare`**: the same comparison on demand, for all fact types, giving what's
   missing from each side, by type, with each fact's id, author and time. Exit 1 when anything
   differs, so a check can run it.
3. **A write that fails on one side fails the command**, naming which store. The fact written to
   the other stays (facts are append-only), and the next compare names it.
4. **Merges follow `--store`**: `candidate` and `land` take the store options like every other
   command, so merge facts live with the hand-offs and verdicts they belong to. Slots stay SQLite's.
5. **Integration tests for Evolu and `both`**: the real binary writing through `--store both` and
   reading each store back, and a compare that finds a fact removed from one side.

## Costs and limits

- **Slower.** Evolu takes noticeably longer to open than SQLite, so every command in `both` costs
  both. It's a mode for proving Evolu holds up, not for every day.
- **Sync lag reads as a difference.** A fact written moments ago may not be in Evolu's synced view
  yet; the warning says how long ago it was written, so a fresh one reads as lag, not loss.

## Questions for the reviewer

1. **Warn, or fail**, when a read in `both` finds a difference?
2. **Should `dalbo facts compare` run as one of the checks** (`pnpm check`), once a repo uses Evolu?
