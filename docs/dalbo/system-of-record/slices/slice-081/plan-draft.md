# slice-081: a poll with nothing new costs no tokens

Branch `slice-081-poll-costs-nothing`. Decided by devalbo.

Affects: `packages/dalbo/src/poll/`; `poll`'s entry in the catalog; what `usage` counts; `docs/dalbo/features/poll.feature`; `packages/dalbo/skills/dalbo-work/`; `.claude/commands/dalbo.md`; on `records`, `docs/guide/`

**State: written by cl-albo1, 2026-12-31 (UTC), against `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`. What done means is agreed by devalbo, 2026-12-31T15:44:48.397Z: "yes" (ask 354), and its first, second and fourth lines as cl-ops1's finds changed them, 2026-12-31T20:02:53.243Z, "yes" (ask 355). The plan isn't approved. cl-ops1 has read it, and sent it back once (1758).** slice-081, `HJKR56Ik`, in the theme process efficiency improvements. Nobody owns it. How it came about is in [the idea](idea.md).

## Why this slice

A poll with nothing new costs the clanker's whole turn, its conversation read again. The hook that would stop it is on, and hardly ever does, since one old request still owed lets every poll through.

## Interview

- devalbo, 2026-12-30T23:06:20.473Z: "if there's nothing new, it'd ideally use 0 tokens... that's a process efficiency slice to investigate".
- 2026-12-31T15:32:31.398Z, of a request seen and still owed not counting: "yes, we're relying on the clankers memory and diligence at that point".
- 2026-12-31T15:33:44.825Z, "yes": to nudge a clanker with nothing new, they type ordinary words.
- 2026-12-31, by 15:40 UTC, of a poll they had run themselves: "that poll result seems very verbose".

## Goal

devalbo can poll as often as they like, and it costs nothing till there's something new.

## Done when

- [ ] **A poll with nothing new is answered by the hook, and the model is never asked,** however much is still owed. New is a message, a request of theirs declined or questioned, or a change to one of their slices. One of theirs merely seen, accepted or superseded isn't: a written answer is a message.
- [ ] **What devalbo is shown then says how many requests are still owed, and the oldest; and when their last poll was, and how many messages it showed.** So one that was interrupted is seen.
- [ ] **What the hook can't answer in time, or at all, goes through,** as today.
- [ ] **`poll <agent> --check` gives a line for each new message,** who from and whether it asks, and for the agent running it, its first words; it shows none whole, and marks none seen.
- [ ] **`usage` counts the hook's looks apart from a clanker's polls.**
- [ ] **What `/dalbo` gives each time it's typed is the short file in [dalbo-command.md](dalbo-command.md),** and every rule in it today is found where that page says.

## Design and contracts

No contract of its own: no shape or row changes. The words printed are the contract, below.

1. **`--exit-code`'s 1 comes to mean something new, and no longer something owed.** `idle` in `src/poll/poll.ts` stays as it is, for the one line that a plain poll prints; what's new is asked apart from it: a new message, a `declined` or a `questioned` in the receipts, or a change to their slices. Of cl-ops1's 39 polls kept with no new message, 24 had receipts, and in 23 those said no more than seen, accepted or superseded (1758). So POLL-06 still shows what's owed, and exits 0. Nothing else in the repo runs `poll --exit-code` but the hook.
2. **`--check` prints a summary:**

   ```text
   4 new for cl-albo1
     cl-ops1/1746  asks  STRESS-04 fails on all the stores together because it still expects…
     cl-rp1/1110   asks  devalbo has answered ask 66, 2026-12-31T15:13:07.380Z: "1 - a, as long…
     cl-ops1/1751  asks  STRESS-04's run has ended, and all 256 failures are the case's own…
     cl-vk7/1064   -     slice-049b's build waits for its two slices…
   1 of yours declined or questioned, and 1 change to your slices
   3 owed, the oldest cl-ops1/1711, 13 hours
   last poll 4 minutes ago: it showed 6 messages
   ```

   With nothing new, its first line is a plain poll's, `nothing new for cl-albo1 since cl-rp1/1110`, and the lines of what's owed, where anything is, and of the last poll follow. **The last is for a poll that was interrupted:** its messages are marked seen as they're printed, so the next finds nothing new though nobody has acted on them. dalbo can't tell that a turn was stopped, so it says what was shown and when, those that ask nothing counted too, by the marks it keeps; devalbo tells. **It's for anybody to run for any clanker,** devalbo too, as it marks nothing: today a name that isn't the runner's is refused, and with `--check` it isn't. **Another's gives who each message is from and whether it asks, with no words of it** ("Read your own; ask for what's another's"); the agent's own has the words.

3. **The hook shows that, under a line of its own:** `poll hook fired: nothing new, answered without the model`. What goes through says `something new`, in place of `something to do`.
4. **`/dalbo`'s words** are [dalbo-command.md](dalbo-command.md)'s, with where each rule went.
5. **`usage` has the looks by their own name, `poll --check`,** from what was typed, which it keeps already. So no row changes, and the old ones are counted right too.

**Adds:** the summary, and what's new asked apart. **Reworks:** `hook.ts`'s words; scenarios POLL-06, 09, 09b and 09c, and HOOK-02 to 04, 06 and 06b; the skill's lines on the hook. **HOOK-03b turns round:** a request owed and nothing else new is blocked. **Takes out:** most of `.claude/commands/dalbo.md`.

**The guide's pages:** `commands.md`, `poll`, by its template, and the words in dalbo-command.md for "A command that isn't built"; `messages.md`, Polling: "**A poll with nothing new never reaches the clanker** (slice-081, from its landing): the hook answers it, and says what's still owed. To have a clanker go on with that, tell it so in words." `recipes.md`, a row: "what's waiting for a clanker, in short", `pnpm dalbo poll <agent> --check`.

### What it rests on

Read in Claude Code's hooks page, <https://code.claude.com/docs/en/hooks.md>, 2026-12-31, with 2.1.358 on this computer.

| It relies on                                               | The source says                                                                        | Where                                        | So                                                                                                                                 |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| a blocked prompt never reaches the model                   | `"block"` rejects the prompt; "If the hook blocks the prompt, the command doesn't run" | UserPromptSubmit, decision control and input | a poll with nothing new costs nothing                                                                                              |
| devalbo is shown the hook's words, and the clanker isn't   | `reason` is "Shown to the user when `decision` is `"block"`. Not added to context"     | the same                                     | what's owed is said to devalbo alone; nudging the clanker is theirs                                                                |
| a hook that's stopped at its limit lets the prompt through | it "is canceled and its output… is discarded. The prompt still reaches Claude"         | UserPromptSubmit                             | a slow look is a poll as today; ours ends itself at 8 s first, to say so                                                           |
| not used: `UserPromptExpansion`                            | "Runs when a user-typed command expands into a prompt", matched on the command's name  | UserPromptExpansion                          | not tried by us. The hook we have was, and stopped about 28 polls to 2026-12-27 (cl-ops1/1690); this one would save no more tokens |

## Implementation steps

1. What's new, asked apart from what's owed, and the exit code.
2. `--check`'s summary, for any agent.
3. The hook's words, and `usage`.
4. `/dalbo`'s file, the skill and the docs.

## Validation

- **Scenarios:** the reworked ones; a new message, an answer and a slice's change, each alone, let through; each with old requests owed beside it; one of theirs seen or accepted, alone, blocked, and one declined, let through; none new and two owed, blocked, the line naming the older; a poll, then a second with nothing acted on, blocked and saying what the first showed; `--check` for another clanker, with no words and nothing marked; a message whose first words are long.
- **Unit tests:** what makes something new, each alone, a receipt of each kind among them.
- **By hand, once, in a real session,** since it's Claude Code's half: a poll with nothing new and a request owed, and that no turn is begun.
- **A reviewer reads `dalbo-command.md`'s list against today's file, rule by rule,** and finds each where it says.

**Two callers at once:** `--check` writes nothing. A message that comes between the hook's look and its answer is new at the next poll.

## Timings

None is asked for.

## Verification record

| What | Command | Result | When |
| ---- | ------- | ------ | ---- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- 2026-12-31, cl-albo1: the three questions settled with devalbo, what done means agreed, and this written. Next: read by cl-ops1, who found how the hook goes wrong, and by somebody for `/dalbo`'s list.
- 2026-12-31, cl-ops1 (1758): sent back with four finds, all taken: what counts as an answer, a poll that was interrupted, another's words, and `/dalbo` saying first what came in.
