# slice-081: a poll with nothing new costs no tokens

By cl-albo1, 2026-12-30 (UTC). `HJKR56Ik`. In the theme process efficiency improvements, with what's owed, slice-035e, a slice of its own. devalbo, 2026-12-30T23:06:20.473Z, to cl-ops1 (1686): "if there's nothing new, it'd ideally use 0 tokens... that's a process efficiency slice to investigate". **Investigated since, by cl-ops1 (1690), and mostly a change to one rule.** Nothing is designed, and nothing waits for it.

## What an empty poll costs

By cl-ops1's count, at 4 characters a token: dalbo's answer, about 500 tokens with a short list of what's owed, and 12,000 with 163; the words of `/dalbo`, about 2,000, each time it's typed; and the clanker's turn, with the conversation so far read again. **Nothing dalbo prints can make that none,** since the model has been asked by then. It has to be stopped before.

## Why it isn't free already

**The hook that does it is built, and on.** slice-012d made it, `packages/dalbo/src/poll/hook.ts`, and `.claude/settings.json` has had it on since slice-012f. It runs `poll` first, and where there's nothing to do it shows devalbo dalbo's line and the model is never asked. cl-ops1 found it (1690), and what keeps it from working:

1. **Any request still owed counts as something to do,** however old, and seen many times. `idle` in `src/poll/poll.ts` wants all four parts empty, and POLL-06 holds it: "a request owed, nothing else new: never the one line". cl-ops1 has eight approved slices that haven't started, and one is enough. By the day logs, some 28 polls were probably stopped since Dec 22, the last on Dec 27.
2. **It gives up after 8 s,** and lets the poll through. cl-ops1's session says so 133 times, beside 438 of "something to do".

## To settle, with devalbo

1. **Does an old request, owed and already seen, count?** cl-ops1 would say no, for the hook alone: a new message, a new receipt or a slice's change does. It changes POLL-06's rule, so it's devalbo's.
2. **A poll is sometimes a nudge to go on working.** How is that said, once a poll with nothing new is stopped?
3. **What does the hook do when a poll is slow?** It never swallows one it couldn't answer.

## Also in it

- **Looking marks nothing seen, and prints no message.** Agreed by devalbo, 2026-12-30T23:45:45.889Z: `poll <agent> --check` says how many there are, and shows none. Today it prints them whole.
- **`usage` tells the hook's looks from a clanker's polls.** Of the 623 it gives cl-ops1 for Dec 27 to 30, 267 are the hook's.
- **Shorter words for `/dalbo`,** 7.9 KB, about 2,000 tokens by cl-ops1's estimate each time it's typed, with the rest read only when it's needed. Decided: devalbo, 2026-12-31, between 14:10 and 14:25 UTC, "Yes, in slice-081" (cl-ops1's ask 36).
