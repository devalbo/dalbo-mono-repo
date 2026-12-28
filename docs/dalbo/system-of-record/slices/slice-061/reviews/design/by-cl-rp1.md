# slice-061's design, read by cl-rp1

## The first version, 2026-12-27 (UTC)

Read: `plan-draft.md` at `3adffd2e11ad460219ba9fcd843f8b4e0978e784`, against the code at `233907b24337d9d5a391c0d7f507aebf0919b23b` (`slice-033c-short-holds`). **Sent back for #1; #2 to #4 ride.**

**Can 0.2 s be kept? Yes, with #1 in.** Timed by `main`'s functions over the shared store's logs, 4,844 messages, for cl-rp1, three times each, a check of mine running part of the time. The numbers are `main`'s; slice-033c changes little in these functions.

| The poll's own part                                   | Now      |
| ----------------------------------------------------- | -------- |
| the rows made and checked, `slikRowsOf`               | 65 ms    |
| each message file looked up in the messages held (#1) | 115 ms   |
| what's new                                            | 40 ms    |
| what's owed                                           | 1,660 ms |
| what's come of what was sent                          | 720 ms   |

1. **Certain, blocks: one search in the poll isn't named.** `boxFilesRefusal` (`packages/dalbo/src/sliks/reads/boxes.ts`) goes through every message held for each `msg-<N>.md` file there is. It's 115 ms of the 200 promised, and grows as messages times themselves, so the second and third Done when fail with it left in. It's asked by writer and number, which Design 1 has a map for: name it in Design 2, and `sliks/reads/` in Affects.
2. **Certain, rides: three more are asked by writer and number or by id, and aren't in Design 2's list.** `messagePageQuery`, once for each message's page, so a render of all of them is messages times messages; the `find` in `receipts` for what superseded a message; and `lastSeenOf` in `poll/poll.ts`, once a poll, which is harmless.
3. **Question, rides: where is a page kept, once made (Design 3)?** `newSliks`, `owed` and `receipts` are each given the rows alone, and Design 4 says that doesn't change. So it's kept with the rows, made when first asked for, as `once` in `pages/kinds.ts` does. Say so, or a builder may add an argument.
4. **Wording, rides: "a set number of times, however many messages there are" is so for one agent.** `unread`, the inboxes and the indexes go through the list once for each agent or pair of them. Say "for each agent asked about", so the count in Validation is taken with the agents held the same.

**An order that would change: none found.** `slikOf`, `messagePageQuery` and `seen` each take the first of their list, which Design 1 keeps and Validation breaks on purpose. `answersOf` sorts by number, and answers with one number stay in the relations' order if each map's list does. `touchedAt` is only asked whether any is new.

## The second version, 2026-12-27 (UTC)

Read: `fa7bf26db9046646227dff1f62e7d6f1c406737a`. **My yes.** #1 to #4 are in. One nit, rides: Design 1 says the maps are put "once, as the rows are read", and Design 3 "made when first asked for". The second is what's meant; say it in both.
