# slice-081: a poll with nothing new costs no tokens

By cl-albo1, 2026-12-30 (UTC). `HJKR56Ik`. In the theme process efficiency improvements, with what's owed, slice-035e, a slice of its own. devalbo, 2026-12-30T23:06:20.473Z, to cl-ops1 (1686): "if there's nothing new, it'd ideally use 0 tokens... that's a process efficiency slice to investigate". **Investigated since, by cl-ops1 (1690), and mostly a change to one rule.** Nothing is designed, and nothing waits for it.

## What an empty poll costs

By cl-ops1's count, at 4 characters a token: dalbo's answer, about 500 tokens with a short list of what's owed, and 12,000 with 163; the words of `/dalbo`, about 2,000, each time it's typed; and the clanker's turn, with the conversation so far read again. **Nothing dalbo prints can make that none,** since the model has been asked by then. It has to be stopped before.

## Why it isn't free already

**The hook that does it is built, and on.** slice-012d made it, `packages/dalbo/src/poll/hook.ts`, and `.claude/settings.json` has had it on since slice-012f. It runs `poll` first, and where there's nothing to do it shows devalbo dalbo's line and the model is never asked. cl-ops1 found it (1690), and what keeps it from working:

1. **Any request still owed counts as something to do,** however old, and seen many times. `idle` in `src/poll/poll.ts` wants all four parts empty, and POLL-06 holds it: "a request owed, nothing else new: never the one line". cl-ops1 has eight approved slices that haven't started, and one is enough. By the day logs, some 28 polls were probably stopped since Dec 22, the last on Dec 27.
2. **It gives up after 8 s,** and lets the poll through. cl-ops1's session says so 133 times, beside 438 of "something to do".

## What done means

Agreed by devalbo, 2026-12-31T15:44:48.397Z, "yes", with two changed from what's here: `--check` gives a line a message, and `/dalbo`'s words are the short ones they were shown. [The plan](plan-draft.md) has them as agreed.

- [ ] **A poll with nothing new is answered by the hook,** and the model is never asked, however much is still owed. What's new is a message, an answer to what they sent, or a change to one of their slices.
- [ ] **The line devalbo is shown then says how many requests are still owed, and the oldest.**
- [ ] **What the hook can't answer in time, or at all, goes through,** as today.
- [ ] **`poll <agent> --check` says how many messages there are, shows none, and marks none seen.**
- [ ] **`usage` tells the hook's looks from a clanker's polls.**
- [ ] **The words `/dalbo` gives each time it's typed are short,** with the rest read only when it's needed, and every rule in them now is still found from there.

## What was settled with devalbo

1. **Does an old request, owed and already seen, count? Settled: no,** for the hook alone; a new message, a new receipt or a slice's change does. devalbo, 2026-12-31T15:32:31.398Z: "yes, we're relying on the clankers memory and diligence at that point" (ask 352). It changes POLL-06's rule. **So that it isn't memory alone, by cl-albo1's proposal:** the line that devalbo is shown when a poll is stopped says how many requests are owed, and the oldest. It's shown to devalbo and not to the model, so it costs no tokens.
2. **A poll is sometimes a nudge to go on working. Settled: nothing is built for it.** devalbo types ordinary words, as "go on with what you owe", which reach the clanker as they do now (devalbo, 2026-12-31T15:33:44.825Z, "yes", ask 353).
3. **What does the hook do when a poll is slow? As today:** past its 8 s it lets the poll through, so it never swallows one it couldn't answer. By cl-albo1, told to devalbo.

## Also in it

- **Looking marks nothing seen, and prints no message.** Agreed by devalbo, 2026-12-30T23:45:45.889Z: `poll <agent> --check` says how many there are, and shows none. Today it prints them whole.
- **`usage` tells the hook's looks from a clanker's polls.** Of the 623 it gives cl-ops1 for Dec 27 to 30, 267 are the hook's.
- **Shorter words for `/dalbo`,** 7.9 KB, about 2,000 tokens by cl-ops1's estimate each time it's typed, with the rest read only when it's needed. Decided: devalbo, 2026-12-31, between 14:10 and 14:25 UTC, "Yes, in slice-081" (cl-ops1's ask 36).
