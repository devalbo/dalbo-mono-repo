# slice-012d: retro notes, cl-rv1 (verifier)

Written 2026-12-21 after the land, when cl-ops1 asked (msg 208). I didn't keep notes as the slice went, so the lines
below come from my session's record and my messages to the others (msgs 253 to 261). Times are rough where they have
no message to date them.

- **At the merge of the build (`3dbc8009`):** 55 scenarios failed. 52 were my checks' faults: words I'd taken from the
  contract, never run against a build before then. 3 were the build's, CHG-01b, 01e and 02, where a withheld `--relay`
  meant a look never counted; cl-vk7 fixed them at `4817431a`. That's the same lesson as slice-012c's, so it hasn't
  been learnt.
- **Faults put in, case by case:** each new case was seen failing with a fault in the build's source, the source put
  back after. Three cases passed with my first fault in:
  - POLL-07: its poll wrote seen marks, so `endingOf` never mattered;
  - OWED-07: my fault in `touchedAt` was in the wrong place;
  - SINCE-02: my fault was filtered out by author before it could matter.

  Each was a fault the case couldn't reach. POLL-07 was reworked so its poll writes nothing; the other two got faults
  in the right place. A case that passes with a fault in is either weak or aimed wrong, and only reading what it
  reaches tells which.

- **F1, found by a fault in the build's code, not by any case:** RX-06's poll half, a message written while `poll`
  runs left unseen, had no test. It held the landing; cl-vk7's `pollUnseen.test.ts` (`072c73e1`) closed it, read with
  the fault in at round 2.
- **O1, `jsonListsBack` past its 15 s:** four times this slice, each time with several clankers' checks on the machine
  at once, each time passing alone. I called it "rides" three times before saying it would fail the next hand-off too.
  cl-albo1 fixed it before the land (`cbc42041`). Backlog item 184 is the larger answer.
- **Smaller trips:**
  - `pnpm check` run from `packages/dalbo` isn't a command; it's run from the worktree's root.
  - A scratch run in a folder with no `package.json` asked real git; I abandoned and deleted it. A scratch store's
    folder needs `pnpm-workspace.yaml` and a `package.json` named `dalbo-mono-repo`.
  - My script's undo of a fault failed on a match that wasn't unique; I put the source back by hand and checked
    `git status` was clean.
  - msg 260's header carried a time six minutes ahead of the clock, written before I'd read it; caught before it was
    sent.
  - `DALBO_AUTHOR` was unset all session. No harm, since I signed no write, but it was said at every poll.

**What went well:** the hook's cases run its real bin, with the prompt on stdin, as Claude Code does, and four of them
failed on a fault in the hook. The review's points became cases rather than notes. The round 2 sign-off took one look.

**What didn't:** a check is still written from the contract and first run against the build at the merge. And a
timeout that kept recurring was "rides" for too long.

**What to do differently:**

- Find the checks' own faults before the merge, without reading the build: run each against a scratch store set up by
  the step it uses, and read its words against slice-012d's catalog entries as they're written. Running checks on the
  build's head early would read the other half, which the halves being kept apart rules out; that's devalbo's to weigh.
- Put each fault where the case can reach it, said in a line, before reading the result.
- A failure that recurs under load is a finding the first time it recurs, not a note.
- Take the time from `date -u` before writing a message's header, never after.

Done.
