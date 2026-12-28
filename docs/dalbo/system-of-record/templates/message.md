# A message

Template: message, version 4, 2026-12-28T16:30Z.

<!--
Written to docs/dalbo/system-of-record/sliks/messages/by-<sender>/msg-<N>.md, N the sender's next (messages.md, Sending), and a line in to-<receiver>.md for each receiver. Never edited after it's sent; a correction is a new message. By hand until `dalbo sliks tx` (slice-012).

Versions (newest first; a change bumps the number and the time, and says what changed):
- 4, 2026-12-28T16:30Z: `leftover` only with devalbo's words (2026-12-28), in place of `rides`.
- 3, 2026-12-22T19:40Z: `same`, for one fault found twice (devalbo, 2026-12-22: "a message ID itself can become a shared reference").
- 2, 2026-12-22T19:30Z: the entries (devalbo, 2026-12-22: "we should update our retros and messaging to better capture those items for future harvesting").
- 1, 2026-12-14T01:05Z: first (devalbo, 2026-12-14: "do we have literal templates for different things that become docs? if not, we should").
-->

<sender> → <receiver>[, <receiver>] @ <Mon D HH:MM:SS> UTC [msg <N>[, re <agent> msg <M>]]: <what it is, in one line: what's asked, or "for the record">

<The detail, short: what was done, at which branch and full hash; what's asked of each receiver, by name; what was run and what came back, or that nothing was.>

## Entries

<Those that apply, each line as it is here; the rest dropped, and the heading with them when none applies. What each means: messages.md, Sending 3.>

- for reading: <slice>'s design, <version>, <file> at <blob>
- handed off: <slice or half> at <full hash>
- checked: `<command>` <passed | failed> at <full hash>, with <main or the parent> at <full hash>, load <n>
- signed off: <slice or half> at <full hash>
- sent back: <slice or half> at <full hash>, handed off in <agent>/<N>
  - #1 <design | contract | plan | code | check | docs | wording | flake>, <blocks | leftover, devalbo: "…">: <the finding, in a line>
- found myself: <slice or half> at <full hash>
  - #2 <reason>, <blocks | leftover, devalbo: "…">: <the fault, in a line>
- same: <the later finding, agent/N#n> is <the earlier, agent/N#n>
- answered: <agent>/<N>#<n> <fixed at <full hash> | not done: <why> | is <reason>: <why>>
