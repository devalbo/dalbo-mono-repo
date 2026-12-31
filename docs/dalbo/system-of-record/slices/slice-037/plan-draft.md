# slice-037: ideas, a note that's found again, and becomes work or doesn't

Added by devalbo, 2026-12-23 (`7JbbrF_g`), owned by cl-albo1. Drafted by cl-albo1, decided by devalbo. Backlog item 6, with the lists of items 53, 60 and 62.

Affects: `sliks tx`'s labels; `sliks`' filters; `slice add`; a new kind of row for what became of a note; the daily; the two backlog pages

**State: drafted,** 2026-12-23. Nothing reviewed or approved. Suggested right after slice-003b (ask 63, open).

**The command ideas `wish`, `smell` and `settle` are this slice's,** and no commands of their own (devalbo, 2026-12-31, between 14:10 and 14:25 UTC, cl-ops1's ask 30: "No new commands now").

## Why

devalbo, 2026-12-23:

- "i'm worrying about storing tasks in yet another doc"
- "so we need some type of record for an idea, concept, brainfart, what have you that might end up in planned work, ops change, or task"
- "i like idea of adding idea label to a note, then being able to promote a note to a slice"
- "i like the idea of daily helping maintain unhandled ideas as well"
- "also, keeping findings and asks separate is fine"

What's there today: `sliks tx --to nobody` writes a note. `--label` takes `nit`, `smell`, `wish` or `finding`, and none had been used by 2026-12-23. Nothing lists notes by label, says what became of one, or makes a slice from one. The backlog is two pages kept by hand; that day 23 finished items were still open in them.

## Design, so far

1. **An idea is a note to nobody, labelled `idea`.** Words are all it needs: `--about` is optional, and nobody sorts it as it's written. This widens "only the four" (slice-012d, Design 1).
2. **`sliks --label <label>` lists notes by label,** and `--open` those with no outcome yet. One list serves ideas, nits, wishes and smells, in place of `nits`, `wishes` and `smells`, each designed apart.
3. **A note is open until something is said to have become of it.** Each is a row of its own, signed and added to, never a change to the note:

   | It became        | Names                                           |
   | ---------------- | ----------------------------------------------- |
   | a slice          | the slice; several notes to one, one to several |
   | a process change | the page or commit                              |
   | a task           | who has it                                      |
   | part of another  | that note                                       |
   | dropped          | why                                             |
   | not now          | when to show it again; it stays open            |

4. **`slice add --from <note>[,<note>]` makes a slice from notes,** the link written with the slice, all or none. The slice shows its notes, and a note its slices.
5. **A slice's landing doesn't close its notes.** It lists them, and asks of each: done, partly, or still wanted. Closing them unasked would hide what was left out, as with items 4, 25, 61 and 71.
6. **The daily shows a few open notes, the oldest first,** each with the clanker's suggestion; devalbo places or drops them. "Not now" brings one back later. **Nothing is dropped for its age.** It joins part 13, the backlog tended, and part 19, command ideas aged.
7. **Findings and asks stay apart.** A finding is a fault in a piece of work and can block it (slice-035); an ask waits on one person. `finding` stays among the labels as slice-035's contract leaves it.
8. **The backlog moves in once:** each open item a note labelled `idea`, its number kept so that "item 159" is still found, its words whole. Then both pages go, and the clusters page is made from what's left or goes too.

## The commands, a sketch

```text
pnpm dalbo sliks tx "poll could say who's waiting on me" --to nobody --label idea --author devalbo
pnpm dalbo sliks --label idea --open
pnpm dalbo slice add --name "who's waiting" --from devalbo/12 --author devalbo
```

The command that says what became of a note has no name yet. Options, words and refusals are the contract's.

## Not decided: a ranked backlog

devalbo, 2026-12-23: "so we need a backlog concept in terms of ranked item priorities, still". Nothing above ranks anything; today the order is `roadmap.md`'s, kept by hand.

cl-albo1 suggests: **ideas aren't ranked; work decided on and not started is.** The backlog is that ranked list, devalbo's to order. Each move is a row, placed beside another slice ("after slice-003b") and not given a number or a high, medium or low. What a slice needs first (item 36) stays apart from its rank, so the list can say what's next and what's next that can start. Whether it's this slice's or one of its own is open.

**What can be on it, a closed list** (devalbo, 2026-12-23: "also with an exhaustive list of things that can BE on the backlog"). cl-albo1 suggests three, dalbo refusing any other:

| Kind           | What it is                                                       | Done when                        |
| -------------- | ---------------------------------------------------------------- | -------------------------------- |
| slice          | a change to code, or a spike; it has a branch                    | it lands, or a spike is answered |
| process change | a change to how we work: the guide, AGENTS.md, a soul, a setting | the change is in, and named      |
| task           | a small job with one owner, no branch and no design              | its owner says so, with proof    |

A subslice is ranked within its parent, never on the list itself. **Not on it:** an idea, till it's made one of the three; a finding, till it's put off and becomes one; an ask or a message's request, which waits on a person; a step of a slice under way; what recurs, as the dailies; what's parked or dropped.

## OK for now, looked at again in planning

devalbo, 2026-12-23: "smaller choices in draft are OK for now and will be re-reviewed with planning". The third was in this draft and not in what devalbo was shown, so it's still a suggestion.

- **Whether `idea` has a short way to be written,** as `finding` has in slice-035: `dalbo idea "<words>"`. Suggested: yes, since catching one should take seconds.
- **Who may say what became of a note.** Suggested: anyone may place one; only its writer or devalbo drops one.
- **slice-035's `placed on item N`** names a backlog item by number. Suggested: it keeps doing so, the numbers being kept (Design 8), and takes a note's name too.
- **The slice state `backlog`,** which means parked, renamed `parked`. cl-albo1's idea; it could go apart from this.

## The story so far

- **2026-12-23:** Asked for by devalbo, of four ways cl-albo1 gave: a note to nobody with a label, a record of its own, everything a slice, a file each. The note was chosen, with the second's outcomes.
- **2026-12-23:** Added as slice-037, at the top and not under slice-012: that one is finished, and this also changes `slice add`, the daily and the backlog.
- **2026-12-23:** The smaller choices OK for now, by devalbo, and looked at again in planning.
- **Next:** devalbo's word on where it goes in the order (ask 63); then feedback from the other clankers, and the contract.
