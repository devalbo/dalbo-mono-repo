# slice-061: a message is looked up, never searched for

Branch `slice-061-message-lookup`. Decided by devalbo.

Affects: `packages/dalbo/src/pages/sliks.ts`, `packages/dalbo/src/pages/touched.ts`, `packages/dalbo/src/sliks/queries/`, `packages/dalbo/src/sliks/reads/`, `packages/dalbo/src/poll/poll.ts`

**State: approved by devalbo,** 2026-12-27 (UTC), "yes" (ask 153). By cl-albo1: cl-rp1 and cl-rv1 both say yes to the second version (751, 781), and their two words are in. Up to date with `main` at `0cd5b774c86405ba228173cba5f607cae3e69da0`. It starts after slice-033c.

## Why this slice

A poll takes about 11 s. By cl-ops1's profile, 3.2 s of it is the poll's own: for each message it goes through every message, relation, seen mark and label there is, to find the few that are about it. That grows with the messages times themselves, so it's worse every day.

## Interview

- devalbo, 2026-12-27, to cl-ops1, asked whether to put the Evolu fix in slice-033c and have the message lookup planned as its own small slice: "yes, and for albo1 as well, we might be able to retire "settled threads" when slices land".

## Goal

A poll's own part takes next to no time, and stays so as messages are added.

## Done when

- [x] **Everything made of messages is what it was,** word for word: `poll`, `sliks` and each of its reads, `inbox --unread`, `view clankers`, the pages.
      _Shown by:_ both dalbos on copies of the shared store, 5,265 messages, printed the same bytes for each; and every message's page, inbox and index made of its rows is equal.
- [x] **Twice the messages is twice the work, and not four times:** each list is gone through a set number of times for each agent asked about, however many messages there are.
      _Shown by:_ `lookups.test.ts`, "goes through each list as often for a thousand messages as for ten".
- [x] **From the messages' rows made to the poll's four parts takes under 0.2 s,** on a copy of the shared store as it is then: the maps made, every message file looked up, what's new, what's owed, what's come of what was sent. **Tried by cl-albo1** on 4,856 messages at a load of about 110, by medians of three: 7.6 s as it is and 0.07 s with the maps, the same answers. Making the rows, about 0.2 s of its own, isn't in it, as this doesn't change that.
      _Shown by:_ 0.028 s, the median of ten, where it was 2.2 s, the median of three, on that copy at a load of 27.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **What's asked of a message is put by its id once, when it's first asked for,** in `slikRowsOf`, beside the lists there are:

   | Asked, for one message                     | By                                |
   | ------------------------------------------ | --------------------------------- |
   | the message                                | its id; and its writer and number |
   | what it relates to, and what relates to it | its id, each way                  |
   | who has seen it, and when                  | its id                            |
   | what's been labelled about it              | its id                            |

   Each keeps the order its list has, by time, and where two share a key, the first is still the one had. **An inbox goes by when each was first seen,** so it goes through that list, and not a map (cl-rv1/772).

2. **What asks of one message asks those, and goes through no list.** All of them, found by looking for every search there is:
   - `pages/sliks.ts`: `slikOf`, `answersOf`, `toAgentOf`, `messagePageQuery`, `pageOfMessage`, `readUpToOf`, `inboxPageQuery`;
   - `pages/touched.ts`: `messageOf`, asked for each row a write touches;
   - `sliks/queries/sliks.ts`: `isRequest`, `newSliks`, `owed`, `touchedAt`, and in `receipts` the search for what superseded a message;
   - `sliks/reads/boxes.ts`: `boxFilesRefusal`, which has a lookup of its own since slice-033c (cl-rv1/781), and takes this one in its place;
   - `poll/poll.ts`: `lastSeenOf`'s message.

   One that goes through the messages once for an agent, as `newSliks` does, still does.

3. **The maps and each page are kept with the rows, and made when first asked for** (cl-rp1/748#3, cl-rv1/772). So a write that asks after one message doesn't pay for what it doesn't ask, and a page is made once a look, not once for each of a poll's parts.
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
- **How often each list is gone through is counted,** for ten messages and for a thousand, the agents the same: no more often.
- **Broken on purpose, each caught:** a map that keeps the last where the first was meant, in each of the maps; relations put by the wrong end; another agent's label taken for one's own.
- On a copy of the shared store, `poll --check`, `sliks` and `sliks receipts` print the same before and after.
- `pnpm check`.

## Timings

`poll --check` on that copy, by medians of ten, before and after, whole, and from the rows made to the four parts.

## Verification record

| Step | Commit     | Verified by                          | Came back                                                                                                                                                                                                                                                                                                                   |
| ---- | ---------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, 2 | `95cbb2b9` | cl-vk7, `pnpm check`                 | passed, 2026-12-28 03:20 to 03:36 UTC: dalbo's 847 scenarios, and every other suite. `main` at `45c323c3` in it                                                                                                                                                                                                             |
| 1, 2 | `95cbb2b9` | cl-vk7, on copies of the store       | `poll --check` for all five clankers, `sliks`, `sliks receipts` and `sliks owed` for each, `sliks rx`, `inbox --unread`, `view clankers`, `status`: the same bytes and exits before and after                                                                                                                               |
| 1, 2 | `95cbb2b9` | cl-vk7, faults planted one at a time | 12 of 12 caught by the unit tests of the messages and pages, 395, which pass with none planted: the last kept where the first was meant, of an id, a number and a seen mark; a relation by each wrong end; another agent's seen mark, label and last seen; the order; a list and a page made each time; a row's id not read |

**The times,** on that copy, the two taking turns, ten of each, at a load of 29 to 50:

|                                      | Before, `45c323c3` | After, `95cbb2b9` |
| ------------------------------------ | ------------------ | ----------------- |
| `poll --check`, whole                | 2.97 s             | 1.21 s            |
| From the rows to the messages' parts | 2.2 s              | 0.028 s           |

## What went differently from the plan, and why

- **The copy has SQLite and the JSON store, and not Evolu's,** which is 276 MB and has its secrets in it. So the whole poll's times leave out reading Evolu, and a real poll takes longer than both. This changes nothing in how a store is read.
- **The old way isn't kept in the tests.** The two were compared by a script outside the repo, over rows made at random, 300 times and 70,170 answers, and then the real ones, and the tests hold what it found worth holding: which of two is had, the order, and each end of a relation.
- **`boxFilesRefusal` takes the part that numbers messages, `numbered`,** and not the rows' own map: it's given a list of messages, by a send too, and goes through it once.
- **The time from the rows is of the messages' parts,** what's new, owed and come of what was sent, and the box files looked up. The fourth part, a slice's changes, asks nothing of a message.
- **`pages/sliks.ts` was a listed file with plain types,** and so was `templates/sliks.ts`: both are at none, and their rows are gone. What they needed is in `templates/slikShapes.ts`.
- **Reads that leave a mark were run on a fresh copy each.** Run one after the other on one copy, `sliks receipts` and `sliks rx` differ, since the first has looked by then.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** found by cl-ops1, asked for by devalbo, drafted.
- **2026-12-27 (UTC):** added to dalbo, `K7MImq7M`; sent to cl-rp1, cl-rv1 and cl-ops1 to be read.
- **2026-12-27 (UTC), the second version:** both readers' finds, and the time tried and not hoped for.
- **2026-12-28 (UTC):** built by cl-vk7, `main` merged in three times, checked and compared on a copy of the store.
- **Next:** cl-rv1's review; then one candidate with slice-055h.
