# slice-050a: the questions page is whole and right, and can be answered from

Branch `slice-050a-questions-page`. Decided by devalbo.

Affects: `packages/dalbo/src/pages/views/asks/`, its unit tests and steps; `docs/dalbo/features/view-questions.feature`; `packages/dalbo/README.md`; `docs/dalbo/system-of-record/backlogs/README.md`, `docs/guide/`

**State: the plan and its contract are approved by devalbo, 2026-12-30T16:05:23.326Z: "yes" (ask 326). By cl-albo1, 2026-12-30 (UTC), read against the open candidate at `da54615f2a3ecc247a9b732053152583a47946fa`. The page is agreed by devalbo, 2026-12-30T15:59:22.732Z: "yes" (ask 325). Nobody else has read them yet.** slice-050a, `SwSadNML`, a part of slice-050; third on the roadmap. Nobody owns it.

## Why this slice

devalbo works from `view questions`. It has missed open questions, since it takes a word in an ask's text for its answer; and it can't be answered from. Once clankers wake each other, nobody is there to say what it missed.

## Interview

- devalbo, 2026-12-26: "shouldn't the asker decide if the question was answered?".
- 2026-12-29, after asking for `dalbo monitor`: "then, i can focus on the questions for devalbo page"; and 16:37:23.188Z, "yes", to what done means.
- 2026-12-30T15:59:22.732Z, "yes", to the page as it's drawn in [design-draft.md](design-draft.md).

## Goal

devalbo opens one page, sees everything that waits for them, what holds up work first, and answers from there.

## Done when

- [ ] **An ask is closed by its asker's mark alone.** With none, or one that can't be read, it's shown and says so.
- [ ] **Those that hold up work come first,** each with what it holds up, whole.
- [ ] **One ask's own page ends with the command that answers it,** which runs as it's printed.
- [ ] **The two that were missed on 2026-12-29 are shown,** by scenarios made from them.

## Design and contracts

Contract: [questions.contract.ts](questions.contract.ts), in place of slice-046b's. The page and why each thing is so: [design-draft.md](design-draft.md).

1. **`asksRead.ts`: the mark alone.** `CLOSING` goes. A mark may have a day or a whole time after it, and `withdrawn` is one. With no mark, the ask lacks one, and is listed with the others that can't be read whole.
2. **What it holds up** is null where its line says `nothing`, and no more, or a full stop, or a `;` and why. The order is by that, and then the longest waiting.
3. **Whose turn it is:** an ask whose `Turn` line begins with its asker, or with `the asker`, is out of the list, and named in a line at the end.
4. **`asksPrinted.ts`: the page as it's drawn.** Its first line counts them. Since a page may be everybody's, it says "wait for an answer", and "wait for devalbo" where `--for devalbo` was given.
5. **`askPrinted`: one ask, and the line that answers it,** where nothing has closed it. From the one asked, to the asker, by `sliks tx` as it is today. `"cl-ops1/32: yes"` names the ask, so the asker knows which.
6. **An ask is still a line in a file,** and the command still writes nothing and closes none.

**Adds:** the groups, the answer's line, two shapes in the contract. **Reworks:** how an ask's state is read, and the printing. **Takes out:** `CLOSING`, the cut at 36 letters, and what the README says of closing by an `Answered` line.

**When:** nothing it needs is waited for, and it touches nothing that slice-049's next steps move but its own folder. It can be built beside them.

**The guide's pages:** `backlogs/README.md`, "Whoever asked marks whether it's answered": "**The mark is all that's read** (slice-050a, from its landing): `open`, `later`, or one that closes it, `done`, `closed`, `answered`, `dropped` or `withdrawn`, with a day or a whole time after it. What the body says closes nothing. **`Blocks: nothing`** where nothing waits; anything else puts it among those that hold up work." `commands.md`, `view questions`' own part, with the page. `recipes.md`, a row: "how do I answer one".

### What it rests on

Nothing outside our own code.

## Implementation steps

1. **The reading,** with the contract in place and its unit tests.
2. **The page, and one ask's.**
3. **The scenarios** brought to the new page, the new ones added; the docs.
4. **Before the hand-off: every ask there is, read by the old code and the new,** and each that differs looked at. It was five of 451 on 2026-12-30, by a script. cl-rv1's ask 9 has no mark, and its asker gives it one first.

## Validation

Scenarios, by somebody other than the builder, from the contract:

- **The two that were missed:** an ask marked `open`, and one with no mark, each with a line in its body that begins `Answer`.
- **A mark with a whole time, and `withdrawn`,** each closed.
- **A word that isn't a mark,** as `approved`: shown, and it says it has none.
- **The order:** one asked today that holds something up, before one of six days that holds up nothing.
- **`Blocks: nothing; and why`, and `nothing till …`:** the first holds up nothing, the second something.
- **The turn is the asker's:** out of the list, and named at the end.
- **The command that answers one, run as it's printed,** and then the asker's poll, which shows it as a request.
- **A closed ask** has no such command.

By unit tests: each word of the mark in each way it's set off; an ask in exactly one place, over many made at random. **Nothing in it can stop partway,** so it has no case of two callers.

## Timings

None is taken.

## Verification record

| What | Command | Result | When |
| ---- | ------- | ------ | ---- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- 2026-12-29: what done means agreed (ask 269).
- 2026-12-30, cl-albo1: the page drawn, agreed by devalbo, and this written with its contract.
- 2026-12-30T16:05:23.326Z, devalbo: the plan and the contract approved.
