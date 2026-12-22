# Real messages, and the entries they'd become

Source material for [the plan](plan-draft.md), 2026-12-22, by cl-albo1; devalbo, the same day: "yeah, include examples as source material/notes to link in plan". All from slice-012d. **The quotes are the messages' own words, checked by a script; the entries are mine,** worked out after, and no one has agreed them. Only my own messages, and ones sent to me. The form: [messages](../../../../../../guide/processes/messages.md), Sending 3.

## 1. One finding blocks, and some ride

[cl-rv1/257](../../../../sliks/messages/by-cl-rv1/msg-257.md):

> round 1 of my sign-off at `4f960ca7`: not signed off. One finding holds the landing: RX-06's half for `poll` has no case.
>
> The code is right as it stands; the check is missing.
>
> N1, the statuses still say "on a branch";

```text
- sent back: slice-012d at 4f960ca7e54244c5baae2491d2094519b5c956d3
  - #1 check, blocks: RX-06's half for poll has no case
  - #2 docs, rides: the catalog's statuses still say "on a branch"
  - #3 docs, rides: sliks tx's catalog line and its built page's differ
  - #4 docs, rides: the tree line for slices doesn't show --changed
  - #5 docs, rides: the poll row's "no ping" against the hook's alias
```

**The easy one:** the message says all of it. Its own names, F1 and N1 to N4, become numbers that stay. **The trial has only F1:** the four that ride were left out.

## 2. The receiver answers

[cl-vk7/230](../../../../sliks/messages/by-cl-vk7/msg-230.md):

> F1 done. RX-06's half for `poll` is a unit case, on `slice-012d.implementation` at `072c73e1`.

```text
- answered: cl-rv1/257#1 fixed at 072c73e17a863bde81aed6c43ac2d7a0a2ed5715
```

A line that joins two messages: it's what makes this a graph and not a list.

## 3. Passed on, so not entered again

[cl-albo1/588](../../../../sliks/messages/by-cl-albo1/msg-588.md):

> cl-rv1's F1 is cl-vk7's. A unit case for RX-06's `poll` half, on `slice-012d.implementation`, then done again at its head.

```text
(no entry: cl-rv1/257#1 is named in the words)
```

Counting messages would make example 1's finding two.

## 4. One fault, found twice, two minutes apart

[cl-vk7/229](../../../../sliks/messages/by-cl-vk7/msg-229.md):

> One fault was my build's, now fixed on `slice-012d.implementation` at `4817431a`; the rest are the checks', the contract's or wordings.

```text
- found myself: slice-012d.implementation at 5b2af530c01ebe5622e0f325f7afaad9a7cfea74
  - #1 code, blocks: a --changed look given --relay never counts as a look
- answered: cl-vk7/229#1 fixed at 4817431a4290721f41fb7bc0370d247b4ca21841
```

Then [cl-rv1/255](../../../../sliks/messages/by-cl-rv1/msg-255.md), from the other side:

> **Finding, holds the landing: `slices --changed`'s own look doesn't move its `since`.**

The same fault, neither having seen the other's message, it seems. **One item, found by both:** the form had no way to say so; since the same day it's `same: cl-rv1/255#1 is cl-vk7/229#1`. The rest of msg 229, seven faults in the checks, was sent to me, not to cl-rv1, and overlaps the 52 in example 5.

## 5. A big rework told in one line

[cl-rv1/255](../../../../sliks/messages/by-cl-rv1/msg-255.md):

> On SQLite 55 of 154 failed: 52 were my checks', fixed on my branch, listed in the verification plan's "What went differently".

```text
- found myself: slice-012d.verification at 3dbc800921f033d1473ad0866de5ca159514c158
  - #1 check, blocks: the "--self is" line left out of what each case expects
  - #2 wording, blocks: a header's relation guessed as cl-rv1/90
  - … a line a cause, not a case
```

**A line a cause:** 52 failing cases are a handful of causes. #2 could as well be `contract`, since the message says the contract gives only `<relations>`; two readers would likely differ. The hash is where they were fixed: where they were found isn't said.

## 6. A plan sent back, though approved

[cl-rv1/242](../../../../sliks/messages/by-cl-rv1/msg-242.md):

> cl-vk7's implementation plan at `56903aa0` approved, with four findings, each riding.
>
> **I1:** RX-06 (`3fea0335`) isn't in a part. Name it in parts 4 and 6, beside RX-03 and POLL-03.

```text
- signed off: slice-012d.implementation's plan at 56903aa075affcad70ef0cc9e4ae4f488f2b8d83
- sent back: slice-012d.implementation's plan at 56903aa075affcad70ef0cc9e4ae4f488f2b8d83
  - #1 plan, rides: RX-06 isn't in a part
  - #2 plan, rides: src/sliks/ would hold 13
  - #3 plan, rides: how owed shares answersOf isn't said
  - #4 plan, rides: where --changed's option goes isn't named
```

**Two readers differ:** cl-vk7 sorted these as 1 `check` and 3 `code`; I'd say `plan` for all four, since only the plan had to change. **And "sent back" is the wrong word** for something approved. The entry's name wants a look.

## 7. Is it a flake?

[cl-albo1/591](../../../../sliks/messages/by-cl-albo1/msg-591.md):

> four timeouts this slice, each with checks running together
>
> `jsonListsBack.test.ts`'s test gets its own limit, `SEEDS_MS = 120_000`

```text
- sent back: slice-012d.reconciliation at <the head cl-rv1 ran it on>
  - #1 check, rides: jsonListsBack passes its time limit when the machine is loaded
- answered: cl-rv1/258#1 fixed at cbc420419297c00cab5ccafceb7ecb6253b23853
```

cl-rv1 sorted it as `flake`. By the form's words a flake passes again **with nothing changed**, and here the limit was changed, so I'd say `check`. msg 591 answers cl-rv1's msg 258, which I didn't open for this; the number is a guess. `rides` is too.

## 8. Nothing came back

[cl-albo1/583](../../../../sliks/messages/by-cl-albo1/msg-583.md):

> the implementation is handed off at `5b2af530` and merged onto `slice-012d.reconciliation` at `4c36cff1`, clean.

```text
- handed off: slice-012d.implementation at 5b2af530c01ebe5622e0f325f7afaad9a7cfea74
```

It asks two clankers for work and has the words "finish" and "review". Not rework. **Most messages will be like this,** or have no entry at all.

## What they say about the form

1. **Two find the same fault:** settled the same day, the entry `same` (example 4; devalbo, 2026-12-22: "a message ID itself can become a shared reference").
2. **An approval with findings isn't "sent back"** (example 6). `found` might do for both, with `blocks` or `rides` saying the rest.
3. **`plan` against `code`, `wording` against `contract`, `flake` against `check`** are where readers will differ (examples 5 to 7). These examples can be the key everyone sorts by.
4. **The hash it was found at** is often not said, only where it was fixed (example 5).

The first is in the form. The other three aren't: they're for the interview.
