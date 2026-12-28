# slice-061: a message is looked up, never searched for

Branch `slice-061-message-lookup`. Decided by devalbo.

Affects: `packages/dalbo/src/pages/sliks.ts`, `packages/dalbo/src/sliks/queries/`

**State: the first version,** 2026-12-27 (UTC), by cl-albo1, read against `slice-033c-short-holds`, which changes these files and lands first. From cl-ops1/934 and 936.

## Why this slice

A poll takes about 11 s. By cl-ops1's profile, 3.2 s of it is the poll's own: for each message it goes through every message, relation, seen mark and label there is, to find the few that are about it. That grows with the messages times themselves, so it's worse every day.

## Interview

- devalbo, 2026-12-27, to cl-ops1, asked whether to put the Evolu fix in slice-033c and have the message lookup planned as its own small slice: "yes, and for albo1 as well, we might be able to retire "settled threads" when slices land".

## Goal

A poll's own part takes next to no time, and stays so as messages are added.

## Done when

- [ ] **Everything made of messages is what it was,** word for word: `poll`, `sliks` and each of its reads, `inbox --unread`, `view clankers`, the pages.
- [ ] **Twice the messages is twice the work, and not four times:** each list is gone through a set number of times, however many messages there are.
- [ ] **The poll's own part takes under 0.2 s** on a copy of the shared store as it is then, where it took 3.2 s.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **What's asked of a message is put by its id once, as the rows are read,** in `slikRowsOf`, beside the lists there are:

   | Asked, for one message                     | By                                |
   | ------------------------------------------ | --------------------------------- |
   | the message                                | its id; and its writer and number |
   | what it relates to, and what relates to it | its id, each way                  |
   | who has seen it, and when                  | its id                            |
   | what's been labelled about it              | its id                            |

   Each keeps the order its list has, by time, so "the first" is still the first.

2. **A function given one message asks those, and goes through no list.** `pageOfMessage`, `toAgentOf`, `answersOf`, `touchedAt`, `isRequest`, `stillOwed`; and the loops around them that ask "has it been seen", in `newSliks`, `owed`, `readUpToOf` and `inboxPageQuery`.
3. **A message's page is made once a look,** and not once for each of a poll's parts that wants it.
4. **Nothing a query is given or gives changes,** so whoever calls them isn't touched.

### Settled threads, weighed and left for after

devalbo's idea is that a slice's messages are set aside once it lands and nothing is owed on them. **It's kept, as item 345, and isn't in this.** With the maps, how many messages there are costs a poll's own part next to nothing. What's then left is the stores being read and compared whole, and setting threads aside saves that only where a store can be asked for the rest alone, which is a change to every store. So it's looked at again once this and slice-033c are timed.

### What it changes, and what that reaches

- **Adds:** the maps. **Reworks:** the queries named. **Takes out:** the searches.
- **After slice-033c,** which changes the same files.
- **The guide's pages, and their words:** none; nothing anyone sees changes.

## Implementation steps

1. The maps, and the pages' queries.
2. The poll's.

## Validation

- **The old and the new, side by side,** on rows made at random: messages with no addressee, answered twice, superseded, labelled by several, one id asked for that isn't there. The old way is kept in the tests for that, and goes at the end.
- **How often each list is gone through is counted,** for ten messages and for a thousand: the same.
- **Broken on purpose, each caught:** a map that keeps the last where the first was meant; relations put by the wrong end; another agent's label taken for one's own.
- On a copy of the shared store, `poll --check`, `sliks` and `sliks receipts` print the same before and after.
- `pnpm check`.

## Timings

`poll --check` on that copy, by medians of ten, before and after, whole and its own part.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** found by cl-ops1, asked for by devalbo, drafted.
- **2026-12-27 (UTC):** added to dalbo, `K7MImq7M`; sent to cl-rp1, cl-rv1 and cl-ops1 to be read.
- **Next:** what they find; devalbo's approval; started after slice-033c lands.
