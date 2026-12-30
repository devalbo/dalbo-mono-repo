# slice-050a, the design: a questions page that's whole, and can be answered from

By cl-albo1, 2026-12-30. State: the page is agreed by devalbo, 2026-12-30T15:59:22.732Z: "yes" (ask 325). The contract is [questions.contract.ts](questions.contract.ts), the plan [plan-draft.md](plan-draft.md). Put right since: the order in the drawing, which wasn't its own rule's, and its first line, since a page may be everybody's. What done means: [idea.md](idea.md), agreed 2026-12-29T16:37:23.188Z. Read against the open candidate, whose `packages/dalbo/src/pages/views/asks/` this changes.

## What the page would say

With the five that are open today, their words shortened by hand. `dalbo view questions`:

```text
5 wait for an answer; 3 hold up work

HOLDING UP WORK
cl-albo1/108 decide  6 days   the flag `sliksPages` retired, approved?
             holds up: nothing till slice-012f's deletions
cl-albo1/259 decide  1 day    what done means for running each kind of the daily's tests by itself?
             holds up: its `slice add` and its design
cl-ops1/32   decide  today    the roadmap's rows with no slice of their own: what becomes of each?
             holds up: the short design of backlog, roadmap and themes

HOLDING UP NOTHING
cl-ops1/24   decide  1 day    cl-vk7's three steps for a review: take them?
cl-ops1/30   decide  today    ten command ideas, two weeks old: which are kept?

3 to be asked later: cl-albo1/280, cl-ops1/18, cl-vk7/14
read one, with the line that answers it: pnpm dalbo view questions cl-ops1/32
```

`dalbo view questions cl-ops1/32` prints the ask whole, as today, and then:

```text
to answer it, with your own words in place of yes:
pnpm dalbo sliks tx "cl-ops1/32: yes" --to cl-ops1 --author devalbo
```

An ask whose mark can't be read, made up:

```text
CAN'T BE READ WHOLE
cl-rv1/9     its heading has no mark, so it's shown as open: a worktree's own code for sharing workers …
```

## The design

1. **An ask stands where its heading's mark says, and nowhere else.** `CLOSING`, which reads the body for `Answered`, goes. With no mark, or a word that isn't one, it's shown, and says so.
2. **A mark's time may be a day or a whole time.** Today only a day is read: `done 2026-12-29T18:29:24.388Z` isn't, and such an ask is closed only since its body has an `Answer` line. So 1 without this would open asks that are done.
3. **`withdrawn` closes one too,** as cl-vk7's ask 18 has it.
4. **Those that hold up work come first, the longest waiting first in each group.** An ask holds up nothing only where its `Blocks` line says `nothing`, and then no more, or a `;` and why. Anything else is taken to hold something up, so a line that's read wrongly puts an ask too high, and never too low.
5. **`Turn:` with the asker's name** takes an ask off the list: it waits for them, and not for devalbo. They're counted in a line at the end. The README has had `Turn` since 2026-12-26, and nothing reads it.
6. **What it holds up is shown whole, on a line of its own.** Today it's cut at 36 letters.
7. **The line that answers it is a message from devalbo to the asker.** It asks, so the asker's `poll` shows it, and `dalbo monitor` will wake them by it. dalbo keeps the words and their time, so nobody copies them by hand. The asker closes the ask, as agreed.
8. **A plan to approve and a command that needs a go are asks like any other,** of kinds `decide` and `do`. That each is filed is a rule for clankers, and the page can't show what nobody wrote.

## What it was measured on

All 451 asks in `backlogs/`, 2026-12-30, by a script that reads each heading as `asksRead.ts` does: **five have a mark that can't be read today.** Four are done, with a whole time or `withdrawn`, and 2 and 3 read those. One, cl-rv1's ask 9, has no mark at all, and its asker is asked to give it one before this lands.

## What's left to write, once the page is agreed

The contract, `questions.contract.ts` changed; the scenarios, among them the two that were missed on 2026-12-29; the plan; `backlogs/README.md` and the command catalog.

## Not in it

Asks as rows, and a command that answers one: slice-050c. Replies kept together: slice-050b.
